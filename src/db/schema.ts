import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { QuestionResult } from "@/lib/types";

/**
 * A question is voted on on `voteDate`, then predicted the following day.
 * `seedCounts` is a per-option baseline added to real votes so early days have a crowd.
 */
export const questions = pgTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    voteDate: date("vote_date").notNull(),
    position: smallint("position").notNull(),
    text: text("text").notNull(),
    options: jsonb("options").$type<string[]>().notNull(),
    targetIndex: smallint("target_index").notNull(),
    seedCounts: jsonb("seed_counts").$type<number[]>().notNull(),
  },
  (t) => [unique("questions_slot").on(t.voteDate, t.position)],
);

export const votes = pgTable(
  "votes",
  {
    questionId: integer("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    playerId: uuid("player_id").notNull(),
    optionIndex: smallint("option_index").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    unique("votes_one_per_player").on(t.questionId, t.playerId),
    index("votes_question_idx").on(t.questionId),
    check("votes_option_nonneg", sql`${t.optionIndex} >= 0`),
  ],
);

/** A player's scored prediction round. Results are frozen at submit time. */
export const plays = pgTable(
  "plays",
  {
    id: serial("id").primaryKey(),
    playerId: uuid("player_id").notNull(),
    date: date("date").notNull(),
    guesses: jsonb("guesses").$type<Record<string, number>>().notNull(),
    results: jsonb("results").$type<QuestionResult[]>().notNull(),
    score: integer("score").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [unique("plays_one_per_day").on(t.playerId, t.date)],
);
