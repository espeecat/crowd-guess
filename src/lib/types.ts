/** Shapes shared between server actions and client components. */

export interface VoteQuestion {
  id: number;
  text: string;
  options: string[];
}

/** Yesterday's question, asking what share of the crowd picked `options[targetIndex]`. */
export interface PredictQuestion extends VoteQuestion {
  targetIndex: number;
}

export interface QuestionResult {
  id: number;
  text: string;
  options: string[];
  targetIndex: number;
  /** Player's guess, 0–100. */
  guess: number;
  /** Share of the crowd per option, 0–100 (one decimal). */
  percents: number[];
  /** Total votes counted, including the seed baseline. */
  total: number;
  points: number;
}

export interface PlayResult {
  score: number;
  max: number;
  results: QuestionResult[];
}

export interface DayData {
  date: string;
  number: number;
  vote: VoteQuestion[];
  predict: PredictQuestion[];
  /** The player's votes for today, if they've already voted. */
  myVotes: Record<number, number> | null;
  /** The player's scored round, if they've already predicted. */
  play: PlayResult | null;
}

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };
