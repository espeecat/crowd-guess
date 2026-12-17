/**
 * Loads src/data/questions.json, five questions per day starting at SEED_START
 * (default: the day before round #1, so round #1 has something to predict).
 * Re-running updates question text/options in place; votes are kept.
 *
 *   npm run db:seed
 *   SEED_START=2027-02-01 npm run db:seed
 */

import { sql } from "drizzle-orm";
import { addDays, FIRST_PUZZLE_DATE, isDateKey } from "../src/lib/dates";
import questionsJson from "../src/data/questions.json";
import { close, db, schema } from "./db";

const PER_DAY = 5;
/** Total weight of the seed baseline. Small, so real votes soon dominate. */
const SEED_WEIGHT = 40;

interface SeedQuestion {
  text: string;
  options: string[];
  split: number[];
  target?: number;
}

function seedCounts(split: number[]): number[] {
  const sum = split.reduce((a, b) => a + b, 0);
  return split.map((s) => Math.max(1, Math.round((s / sum) * SEED_WEIGHT)));
}

async function main() {
  const start = process.env.SEED_START ?? addDays(FIRST_PUZZLE_DATE, -1);
  if (!isDateKey(start)) throw new Error(`Bad SEED_START: ${start}`);

  const data = questionsJson as SeedQuestion[];
  const rows = data.map((q, i) => {
    if (q.options.length !== q.split.length) throw new Error(`Option/split mismatch: ${q.text}`);
    const target = q.target ?? 0;
    if (target < 0 || target >= q.options.length) throw new Error(`Bad target: ${q.text}`);
    return {
      voteDate: addDays(start, Math.floor(i / PER_DAY)),
      position: i % PER_DAY,
      text: q.text,
      options: q.options,
      targetIndex: target,
      seedCounts: seedCounts(q.split),
    };
  });

  await db
    .insert(schema.questions)
    .values(rows)
    .onConflictDoUpdate({
      target: [schema.questions.voteDate, schema.questions.position],
      set: {
        text: sql`excluded.text`,
        options: sql`excluded.options`,
        targetIndex: sql`excluded.target_index`,
        seedCounts: sql`excluded.seed_counts`,
      },
    });

  const last = rows[rows.length - 1].voteDate;
  console.log(`Seeded ${rows.length} questions: ${start} → ${last} (${Math.ceil(rows.length / PER_DAY)} days)`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(close);
