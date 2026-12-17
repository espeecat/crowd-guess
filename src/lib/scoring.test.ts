import { describe, expect, it } from "vitest";
import { isCalledIt, resultEmoji, scoreGuess, standout, toPercents } from "./scoring";
import type { QuestionResult } from "./types";

function result(guess: number, percents: number[], targetIndex = 0): QuestionResult {
  return { id: 1, text: "Q", options: percents.map((_, i) => `O${i}`), targetIndex, guess, percents, total: 100, points: 0 };
}

describe("toPercents", () => {
  it("splits counts into one-decimal percentages", () => {
    expect(toPercents([1, 2])).toEqual([33.3, 66.7]);
  });
  it("returns zeros when nobody voted", () => {
    expect(toPercents([0, 0, 0])).toEqual([0, 0, 0]);
  });
});

describe("scoreGuess", () => {
  it("gives 100 for a perfect guess", () => {
    expect(scoreGuess(45, 45)).toBe(100);
  });
  it("loses a point per percentage point missed", () => {
    expect(scoreGuess(38, 45)).toBe(93);
    expect(scoreGuess(50, 37.6)).toBe(88);
  });
  it("never goes below zero", () => {
    expect(scoreGuess(0, 100)).toBe(0);
  });
});

describe("called it and emoji tiers", () => {
  it("counts a guess within 3 as called it", () => {
    expect(isCalledIt(40, 43)).toBe(true);
    expect(isCalledIt(40, 43.6)).toBe(false);
  });
  it("maps misses to emoji", () => {
    expect(resultEmoji(result(50, [52, 48]))).toBe("🎯");
    expect(resultEmoji(result(50, [60, 40]))).toBe("🟩");
    expect(resultEmoji(result(50, [75, 25]))).toBe("🟨");
    expect(resultEmoji(result(50, [90, 10]))).toBe("🟥");
  });
});

describe("standout", () => {
  it("picks the result furthest from 50/50", () => {
    const a = result(50, [55, 45]);
    const b = result(50, [12, 88]);
    expect(standout([a, b])).toBe(b);
  });
});
