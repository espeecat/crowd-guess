/** Pure scoring rules — no DB access, so they can be unit tested and shared with the client. */

import type { QuestionResult } from "./types";

export const CALLED_IT_WITHIN = 3;
export const POINTS_PER_QUESTION = 100;

/** Per-option percentages (one decimal) from raw counts. All zero if nobody voted. */
export function toPercents(counts: number[]): number[] {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total === 0) return counts.map(() => 0);
  return counts.map((c) => Math.round((c / total) * 1000) / 10);
}

/** How far off a guess was, in whole percentage points. */
export function miss(guess: number, actual: number): number {
  return Math.round(Math.abs(guess - actual));
}

/** 100 for a perfect guess, minus one point per percentage point missed. */
export function scoreGuess(guess: number, actual: number): number {
  return Math.max(0, POINTS_PER_QUESTION - miss(guess, actual));
}

export function isCalledIt(guess: number, actual: number): boolean {
  return miss(guess, actual) <= CALLED_IT_WITHIN;
}

export function targetPercent(r: QuestionResult): number {
  return r.percents[r.targetIndex];
}

/** 🎯 within 3, 🟩 within 10, 🟨 within 25, 🟥 beyond. */
export function resultEmoji(r: QuestionResult): string {
  const m = miss(r.guess, targetPercent(r));
  if (m <= CALLED_IT_WITHIN) return "🎯";
  if (m <= 10) return "🟩";
  if (m <= 25) return "🟨";
  return "🟥";
}

/** The result furthest from a 50/50 split — the most surprising thing to share. */
export function standout(results: QuestionResult[]): QuestionResult | null {
  let best: QuestionResult | null = null;
  for (const r of results) {
    if (!best || Math.abs(targetPercent(r) - 50) > Math.abs(targetPercent(best) - 50)) best = r;
  }
  return best;
}

export function standoutLine(r: QuestionResult): string {
  const pct = Math.round(targetPercent(r));
  const option = r.options[r.targetIndex];
  return `${pct < 50 ? "Only " : ""}${pct}% picked “${option}” for “${r.text}”`;
}
