import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { plays, questions, votes } from "@/db/schema";
import { addDays, daysBetween, isDateKey, puzzleNumber, utcTodayKey } from "./dates";
import { POINTS_PER_QUESTION, scoreGuess, toPercents } from "./scoring";
import type { DayData, PlayResult, PredictQuestion, QuestionResult, VoteQuestion } from "./types";

export class GameError extends Error {}

/**
 * Rounds follow the player's local date, so accept anything within a day of UTC today.
 * `ALLOW_ANY_DATE=1` lifts this for local testing (e.g. playing "tomorrow").
 */
export function assertPlayableDate(date: string): void {
  if (!isDateKey(date)) throw new GameError("Invalid date");
  if (process.env.ALLOW_ANY_DATE === "1") return;
  if (Math.abs(daysBetween(utcTodayKey(), date)) > 1) throw new GameError("That round isn't open");
}

async function questionsFor(date: string) {
  return db.select().from(questions).where(eq(questions.voteDate, date)).orderBy(asc(questions.position));
}

export async function getDay(date: string, playerId: string | null): Promise<DayData> {
  assertPlayableDate(date);
  const [voteRows, predictRows] = await Promise.all([questionsFor(date), questionsFor(addDays(date, -1))]);

  const vote: VoteQuestion[] = voteRows.map(({ id, text, options }) => ({ id, text, options }));
  const predict: PredictQuestion[] = predictRows.map(({ id, text, options, targetIndex }) => ({
    id,
    text,
    options,
    targetIndex,
  }));

  let myVotes: Record<number, number> | null = null;
  let play: PlayResult | null = null;
  if (playerId) {
    const ids = vote.map((q) => q.id);
    const [voteMine, playRow] = await Promise.all([
      ids.length
        ? db
            .select({ questionId: votes.questionId, optionIndex: votes.optionIndex })
            .from(votes)
            .where(and(eq(votes.playerId, playerId), inArray(votes.questionId, ids)))
        : Promise.resolve([]),
      db.query.plays.findFirst({ where: and(eq(plays.playerId, playerId), eq(plays.date, date)) }),
    ]);
    if (ids.length && voteMine.length === ids.length) {
      myVotes = Object.fromEntries(voteMine.map((v) => [v.questionId, v.optionIndex]));
    }
    if (playRow) play = toPlayResult(playRow.results);
  }

  return { date, number: puzzleNumber(date), vote, predict, myVotes, play };
}

export async function recordVotes(date: string, playerId: string, answers: Record<number, number>): Promise<void> {
  assertPlayableDate(date);
  const rows = await questionsFor(date);
  if (rows.length === 0) throw new GameError("No questions today");
  for (const q of rows) {
    const choice = answers[q.id];
    if (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length) {
      throw new GameError("Answer every question");
    }
  }
  await db
    .insert(votes)
    .values(rows.map((q) => ({ questionId: q.id, playerId, optionIndex: answers[q.id] })))
    .onConflictDoNothing();
}

/** Scores the player's guesses against the crowd so far and freezes the result. */
export async function recordPredictions(
  date: string,
  playerId: string,
  guesses: Record<number, number>,
): Promise<PlayResult> {
  assertPlayableDate(date);
  const existing = await db.query.plays.findFirst({ where: and(eq(plays.playerId, playerId), eq(plays.date, date)) });
  if (existing) return toPlayResult(existing.results);

  const today = await getDay(date, playerId);
  if (today.vote.length > 0 && !today.myVotes) throw new GameError("Vote first, then predict");

  const rows = await questionsFor(addDays(date, -1));
  if (rows.length === 0) throw new GameError("Nothing to predict today");
  for (const q of rows) {
    const g = guesses[q.id];
    if (!Number.isInteger(g) || g < 0 || g > 100) throw new GameError("Make a guess for every question");
  }

  const counts = await db
    .select({ questionId: votes.questionId, optionIndex: votes.optionIndex, n: sql<number>`count(*)::int` })
    .from(votes)
    .where(inArray(votes.questionId, rows.map((q) => q.id)))
    .groupBy(votes.questionId, votes.optionIndex);

  const results: QuestionResult[] = rows.map((q) => {
    const tally = [...q.seedCounts];
    for (const c of counts) {
      if (c.questionId === q.id && c.optionIndex < tally.length) tally[c.optionIndex] += c.n;
    }
    const percents = toPercents(tally);
    const guess = guesses[q.id];
    return {
      id: q.id,
      text: q.text,
      options: q.options,
      targetIndex: q.targetIndex,
      guess,
      percents,
      total: tally.reduce((a, b) => a + b, 0),
      points: scoreGuess(guess, percents[q.targetIndex]),
    };
  });

  const result = toPlayResult(results);
  const inserted = await db
    .insert(plays)
    .values({ playerId, date, guesses, results, score: result.score })
    .onConflictDoNothing()
    .returning();

  // Lost a race with a double submit — return whichever round was stored first.
  if (inserted.length === 0) {
    const stored = await db.query.plays.findFirst({ where: and(eq(plays.playerId, playerId), eq(plays.date, date)) });
    if (stored) return toPlayResult(stored.results);
  }
  return result;
}

function toPlayResult(results: QuestionResult[]): PlayResult {
  return {
    score: results.reduce((a, r) => a + r.points, 0),
    max: results.length * POINTS_PER_QUESTION,
    results,
  };
}
