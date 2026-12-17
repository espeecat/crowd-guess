"use client";

import { useState } from "react";
import { miss, resultEmoji, standout, standoutLine, targetPercent } from "@/lib/scoring";
import type { PlayResult, QuestionResult } from "@/lib/types";
import { AdSlot } from "./ad-slot";
import { HurdleRun } from "./hurdle-run";
import { SharePanel } from "./share-panel";

export function Results({ number, play }: { number: number; play: PlayResult }) {
  const top = standout(play.results);
  const [cleared, setCleared] = useState(0);
  const finished = cleared >= play.results.length;
  const shown = play.results.slice(0, cleared);
  const score = shown.reduce((a, r) => a + r.points, 0);

  return (
    <section className="space-y-4">
      <div className="overflow-hidden rounded-3xl bg-surface shadow-key">
        <HurdleRun results={play.results} onCleared={setCleared} />
        <div className="p-5 text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-ink-soft">Your score</p>
          <p className="mt-1 font-display text-5xl font-bold tabular-nums" aria-live="polite">
            {finished ? play.score : score}
            <span className="text-2xl text-ink-soft">/{play.max}</span>
          </p>
          <p className="mt-2 min-h-8 text-2xl" aria-label="Per-question results">
            {shown.map((r) => (
              <span key={r.id} className="animate-pop-in mx-0.5 inline-block">
                {resultEmoji(r)}
              </span>
            ))}
          </p>
          {top && (
            <p className={`mt-3 text-ink-soft transition-opacity duration-500 ${finished ? "opacity-100" : "opacity-0"}`}>
              {standoutLine(top)}
            </p>
          )}
        </div>
      </div>

      {play.results.map((r) => (
        <ResultCard key={r.id} r={r} />
      ))}

      <div className="rounded-2xl bg-surface p-4 shadow-key">
        <h2 className="mb-3 font-display text-lg font-bold">Share your result</h2>
        <SharePanel number={number} play={play} />
      </div>

      <p className="text-center text-sm text-ink-soft">
        Come back tomorrow to see how today&apos;s votes turned out.
      </p>

      {/* Below everything interactive, so it can't be tapped by accident. */}
      <AdSlot slot="results" className="pt-4" />
    </section>
  );
}

function ResultCard({ r }: { r: QuestionResult }) {
  const actual = targetPercent(r);
  const off = miss(r.guess, actual);
  return (
    <div className="rounded-2xl bg-surface p-4 shadow-key">
      <div className="flex items-start justify-between gap-3">
        <p className="font-bold">{r.text}</p>
        <p className="shrink-0 text-right">
          <span className="text-lg">{resultEmoji(r)}</span>{" "}
          <span className="font-display font-bold tabular-nums">+{r.points}</span>
        </p>
      </div>
      <p className="mt-1 text-sm text-ink-soft">
        You guessed <strong className="text-ink">{r.guess}%</strong> picked “{r.options[r.targetIndex]}” — it was{" "}
        <strong className="text-ink">{Math.round(actual)}%</strong>
        {off === 0 ? ". Perfect!" : ` (off by ${off}).`}
      </p>

      <ul className="mt-3 space-y-1.5">
        {r.options.map((option, i) => {
          const pct = r.percents[i];
          const isTarget = i === r.targetIndex;
          return (
            <li key={option} className="text-sm">
              <div className="flex justify-between">
                <span className={isTarget ? "font-bold" : "text-ink-soft"}>{option}</span>
                <span className="tabular-nums text-ink-soft">{Math.round(pct)}%</span>
              </div>
              <div className="relative mt-0.5 h-2.5 rounded-full bg-surface-2">
                <div
                  className={`h-full rounded-full ${isTarget ? "bg-pick" : "bg-line-soft"}`}
                  style={{ width: `${pct}%` }}
                />
                {isTarget && (
                  <div
                    className="absolute -top-1 h-4.5 w-1 -translate-x-1/2 rounded-full bg-ink"
                    style={{ left: `${r.guess}%` }}
                    title={`Your guess: ${r.guess}%`}
                    aria-label={`Your guess: ${r.guess}%`}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-ink-soft">{r.total.toLocaleString()} votes · ▍ marks your guess</p>
    </div>
  );
}
