/**
 * Adds fake players' votes for a day, roughly following each question's seed split.
 * For local testing only.
 *
 *   npm run db:simulate -- 2026-12-17 200
 */

import { eq } from "drizzle-orm";
import { isDateKey } from "../src/lib/dates";
import { close, db, schema } from "./db";

function pick(weights: number[]): number {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r < 0) return i;
  }
  return weights.length - 1;
}

async function main() {
  const [date, countArg = "100"] = process.argv.slice(2);
  if (!date || !isDateKey(date)) throw new Error("Usage: npm run db:simulate -- YYYY-MM-DD [players]");
  const players = Number(countArg);

  const qs = await db.select().from(schema.questions).where(eq(schema.questions.voteDate, date));
  if (qs.length === 0) throw new Error(`No questions on ${date}`);

  const values = [];
  for (let p = 0; p < players; p++) {
    const playerId = crypto.randomUUID();
    for (const q of qs) values.push({ questionId: q.id, playerId, optionIndex: pick(q.seedCounts) });
  }
  for (let i = 0; i < values.length; i += 1000) {
    await db.insert(schema.votes).values(values.slice(i, i + 1000));
  }
  console.log(`Added ${players} players × ${qs.length} votes for ${date}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(close);
