/**
 * Drafts new questions with Claude for you to review before they go live.
 *
 *   npm run questions:generate              # 7 days (35 questions) → src/data/questions.draft.json
 *   npm run questions:generate -- --days 14 --theme "winter and holidays"
 *   npm run questions:accept                # append the reviewed draft to questions.json, then db:seed
 *
 * Two ways to reach Claude (--via):
 *   subscription  your Claude Pro/Max login, through the Claude Code CLI (`claude -p`). Counts toward
 *                 your plan's usage limits; no API billing.
 *   api           an Anthropic API key (ANTHROPIC_API_KEY in .env.local) — pay-as-you-go API billing.
 * Default (auto): api if ANTHROPIC_API_KEY is set, otherwise subscription.
 */

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { config } from "dotenv";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { parseArgs } from "node:util";
import { z } from "zod";

config({ path: ".env.local" });

const QUESTIONS_PATH = "src/data/questions.json";
const DRAFT_PATH = "src/data/questions.draft.json";
const PER_DAY = 5;
const API_MODEL = "claude-opus-5";
/** Claude Code alias for the latest Opus available on your plan. */
const SUBSCRIPTION_MODEL = "opus";

type Via = "api" | "subscription";

const QuestionSchema = z.object({
  text: z.string(),
  options: z.array(z.string()),
  split: z.array(z.number()),
  target: z.number().int(),
});
const ResponseSchema = z.object({ questions: z.array(QuestionSchema) });

type Question = z.infer<typeof QuestionSchema>;
/** questions.json omits `target` when it's the first option. */
type StoredQuestion = Omit<Question, "target"> & { target?: number };

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function loadQuestions(path: string): StoredQuestion[] {
  return JSON.parse(readFileSync(path, "utf8")) as StoredQuestion[];
}

/** Returns a reason the question is unusable, or null if it's fine. */
function problem(q: StoredQuestion, seen: Set<string>): string | null {
  const target = q.target ?? 0;
  if (q.options.length < 2 || q.options.length > 4) return "needs 2–4 options";
  if (q.split.length !== q.options.length) return "split doesn't match options";
  if (new Set(q.options.map(normalize)).size !== q.options.length) return "duplicate options";
  const sum = q.split.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 100) > 2) return `split sums to ${sum}`;
  if (!Number.isInteger(target) || target < 0 || target >= q.options.length) return "target out of range";
  const t = q.split[target];
  if (t < 5 || t > 95) return `target share ${t}% is too predictable`;
  if (seen.has(normalize(q.text))) return "duplicate of an existing question";
  return null;
}

const SYSTEM = `You write questions for Crowd Guess, a daily web game. Each day players vote on five light-hearted opinion or habit questions; the next day everyone guesses what percentage of players picked one highlighted answer ("target"). Good questions:

- Split people genuinely: the target answer should land roughly between 20% and 80%, ideally 30–70%.
- Are quick to read on a phone (under ~90 characters), with short options (1–4 words).
- Are fun to argue about in a group chat: everyday habits, food debates, "would you rather", harmless hypotheticals.
- Are family-friendly and avoid politics, religion, health conditions, money stress, and anything that could upset someone.
- Are fresh: not copies of the existing questions you're shown, and not just a reworded version of one.
- Use neutral international English (avoid region-specific words like "crisps", "lift" or "trolley" unless the question is about that difference).

Mix formats: most questions are two options (often Yes/No or A vs B); about one in five has 3–4 options. Vary the target so it isn't always the first option.

For each question give "split": your honest best estimate of the percentage of a broad online audience choosing each option, in option order, summing to 100. These seed the game before real votes arrive, so calibrate rather than defaulting to 50/50.`;

interface Generated {
  questions: Question[];
  /** Model and usage, for the summary line. */
  note: string;
}

async function viaApi(prompt: string): Promise<Generated> {
  const client = new Anthropic();
  const response = await client.beta.messages.parse({
    model: API_MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    // On a safety decline, re-run on Anthropic's recommended fallback model instead of failing.
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(ResponseSchema) },
    system: SYSTEM,
    messages: [{ role: "user", content: prompt }],
  });

  if (response.stop_reason === "refusal") throw new Error("Claude declined the request");
  if (response.stop_reason === "max_tokens") throw new Error("Response was cut off — try fewer --days");
  if (!response.parsed_output) throw new Error("Couldn't parse Claude's response");
  const { input_tokens, output_tokens } = response.usage;
  return {
    questions: response.parsed_output.questions,
    note: `${response.model}, ${input_tokens} in / ${output_tokens} out tokens`,
  };
}

/** Headless Claude Code, signed in with your claude.ai account. No tools; structured JSON output. */
async function viaSubscription(prompt: string): Promise<Generated> {
  if (spawnSync("claude", ["--version"]).status !== 0) {
    throw new Error("Claude Code CLI not found — install it (npm i -g @anthropic-ai/claude-code) and run `claude` to sign in");
  }
  // Claude Code's validator doesn't know zod's draft-2020-12 `$schema` URI; the schema itself is plain.
  const schema = z.toJSONSchema(ResponseSchema);
  delete schema.$schema;
  const args = [
    "-p",
    "--output-format", "json",
    "--model", SUBSCRIPTION_MODEL,
    "--tools", "",
    "--no-session-persistence",
    "--system-prompt", SYSTEM,
    "--json-schema", JSON.stringify(schema),
  ];
  // Drop API credentials so Claude Code uses the subscription login rather than billing an API key.
  const env = { ...process.env };
  delete env.ANTHROPIC_API_KEY;
  delete env.ANTHROPIC_AUTH_TOKEN;

  // Run outside the repo so project instructions (AGENTS.md etc.) aren't pulled into the prompt.
  const child = spawn("claude", args, { cwd: tmpdir(), env, stdio: ["pipe", "pipe", "pipe"] });
  child.stdin.end(prompt);
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (d) => (stdout += d));
  child.stderr.on("data", (d) => (stderr += d));
  const code: number = await new Promise((resolve) => child.on("close", resolve));

  let result: { is_error?: boolean; result?: string; structured_output?: unknown; modelUsage?: Record<string, unknown> };
  try {
    result = JSON.parse(stdout);
  } catch {
    throw new Error(`Claude Code failed (exit ${code}): ${(stderr || stdout).trim().slice(0, 500)}`);
  }
  if (result.is_error) throw new Error(`Claude Code error: ${result.result ?? "unknown"}`);
  const parsed = ResponseSchema.safeParse(result.structured_output);
  if (!parsed.success) throw new Error("Claude Code didn't return questions in the expected format");
  const models = Object.keys(result.modelUsage ?? {}).join(", ") || SUBSCRIPTION_MODEL;
  return { questions: parsed.data.questions, note: `${models} via Claude subscription` };
}

async function generate(days: number, theme: string | undefined, via: Via) {
  const existing = loadQuestions(QUESTIONS_PATH);
  const draft = existsSync(DRAFT_PATH) ? loadQuestions(DRAFT_PATH) : [];
  const seen = new Set([...existing, ...draft].map((q) => normalize(q.text)));
  const want = days * PER_DAY;

  const prompt = [
    `Existing questions (do not repeat these):\n${[...existing, ...draft].map((q) => `- ${q.text}`).join("\n")}`,
    `Write ${want} new questions${theme ? `, loosely themed around: ${theme}` : ""}. Write a few extra in case some get filtered out.`,
  ].join("\n\n");

  console.log(`Asking Claude via ${via === "api" ? "the Anthropic API" : "your Claude subscription (Claude Code)"}…`);
  const { questions, note } = via === "api" ? await viaApi(prompt) : await viaSubscription(prompt);

  const kept: Question[] = [];
  for (const q of questions) {
    const reason = problem(q, seen);
    if (reason) {
      console.warn(`  skipped (${reason}): ${q.text}`);
      continue;
    }
    seen.add(normalize(q.text));
    kept.push(q);
    if (kept.length === want) break;
  }

  // Keep whole days only, so the 5-per-day schedule stays aligned.
  const whole = kept.slice(0, Math.floor(kept.length / PER_DAY) * PER_DAY);
  writeFileSync(DRAFT_PATH, JSON.stringify([...draft, ...whole], null, 2) + "\n");

  console.log(`Drafted ${whole.length} questions (${whole.length / PER_DAY} day${whole.length === PER_DAY ? "" : "s"}) → ${DRAFT_PATH} [${note}]`);
  if (whole.length < want) console.log(`Fewer than requested (${want}) — run again to top up.`);
  console.log("Review/edit the draft, then run: npm run questions:accept");
}

/** One line, matching questions.json; `target` is omitted when it's the first option. */
function formatQuestion(q: StoredQuestion): string {
  const list = (xs: (string | number)[]) => `[${xs.map((x) => JSON.stringify(x)).join(", ")}]`;
  const target = q.target ? `, "target": ${q.target}` : "";
  return `{ "text": ${JSON.stringify(q.text)}, "options": ${list(q.options)}, "split": ${list(q.split)}${target} }`;
}

function accept() {
  if (!existsSync(DRAFT_PATH)) throw new Error(`No draft at ${DRAFT_PATH} — run questions:generate first`);
  const existing = loadQuestions(QUESTIONS_PATH);
  const draft = loadQuestions(DRAFT_PATH);
  if (draft.length % PER_DAY !== 0) {
    throw new Error(`Draft has ${draft.length} questions; it must be a multiple of ${PER_DAY} (whole days)`);
  }
  const seen = new Set(existing.map((q) => normalize(q.text)));
  for (const q of draft) {
    const reason = problem(q, seen);
    if (reason) throw new Error(`Fix this draft question (${reason}): ${q.text}`);
    seen.add(normalize(q.text));
  }
  // Append as text so the existing file keeps its hand-edited layout (one question per line, days separated).
  const current = readFileSync(QUESTIONS_PATH, "utf8").trimEnd();
  if (!current.endsWith("]")) throw new Error(`${QUESTIONS_PATH} doesn't end with a JSON array`);
  const days: string[] = [];
  for (let i = 0; i < draft.length; i += PER_DAY) {
    days.push(draft.slice(i, i + PER_DAY).map((q) => `  ${formatQuestion(q)}`).join(",\n"));
  }
  const body = current.slice(0, -1).trimEnd();
  writeFileSync(QUESTIONS_PATH, `${body},\n\n${days.join(",\n\n")}\n]\n`);
  rmSync(DRAFT_PATH);
  console.log(`Added ${draft.length} questions (${draft.length / PER_DAY} day${draft.length === PER_DAY ? "" : "s"}). Now run: npm run db:seed`);
}

async function main() {
  const { values } = parseArgs({
    options: {
      days: { type: "string", default: "7" },
      theme: { type: "string" },
      accept: { type: "boolean", default: false },
      via: { type: "string", default: "auto" },
    },
  });
  if (values.accept) return accept();

  const days = Number(values.days);
  if (!Number.isInteger(days) || days < 1 || days > 30) throw new Error("--days must be 1–30");
  const via = values.via === "auto" ? (process.env.ANTHROPIC_API_KEY ? "api" : "subscription") : values.via;
  if (via !== "api" && via !== "subscription") throw new Error("--via must be api, subscription or auto");
  await generate(days, values.theme, via);
}

main().catch((err) => {
  if (err instanceof Anthropic.AuthenticationError) {
    console.error("Anthropic API key missing or invalid — set ANTHROPIC_API_KEY in .env.local");
  } else if (err instanceof Anthropic.RateLimitError) {
    console.error("Rate limited by the Anthropic API — wait a moment and try again");
  } else if (err instanceof Anthropic.APIError) {
    console.error(`Anthropic API error ${err.status}: ${err.message}`);
  } else if (err instanceof Anthropic.AnthropicError) {
    // Raised before any request is sent — most often no credentials configured.
    console.error(`${err.message}\nSet ANTHROPIC_API_KEY in .env.local, or run \`ant auth login\`.`);
  } else {
    console.error(err instanceof Error ? err.message : err);
  }
  process.exitCode = 1;
});
