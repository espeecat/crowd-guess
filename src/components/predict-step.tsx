"use client";

import { useState } from "react";
import type { PredictQuestion } from "@/lib/types";

export function PredictStep({
  questions,
  busy,
  onSubmit,
}: {
  questions: PredictQuestion[];
  busy: boolean;
  onSubmit: (guesses: Record<number, number>) => void;
}) {
  const [guesses, setGuesses] = useState<Record<number, number>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, 50])),
  );

  return (
    <section>
      <h2 className="font-display text-xl font-bold">Read the crowd</h2>
      <p className="mt-1 text-ink-soft">Yesterday&apos;s questions. What percentage picked the highlighted answer?</p>

      <div className="mt-4 space-y-3">
        {questions.map((q, n) => {
          const value = guesses[q.id];
          const inputId = `guess-${q.id}`;
          return (
            <div key={q.id} className="rounded-2xl bg-surface p-4 shadow-key">
              <p className="font-bold">
                <span className="mr-1.5 text-ink-soft">{n + 1}.</span>
                {q.text}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {q.options.map((option, i) => (
                  <span
                    key={option}
                    className={`rounded-full px-2.5 py-1 text-sm font-bold ${
                      i === q.targetIndex ? "bg-pick text-pick-ink" : "bg-surface-2 text-ink-soft"
                    }`}
                  >
                    {option}
                  </span>
                ))}
              </div>
              <label htmlFor={inputId} className="mt-4 flex items-baseline justify-between gap-3">
                <span className="text-sm text-ink-soft">
                  How many picked <strong className="text-ink">“{q.options[q.targetIndex]}”</strong>?
                </span>
                <span className="font-display text-3xl font-bold tabular-nums">{value}%</span>
              </label>
              <input
                id={inputId}
                type="range"
                min={0}
                max={100}
                step={1}
                value={value}
                onChange={(e) => setGuesses((g) => ({ ...g, [q.id]: Number(e.target.value) }))}
                className="mt-2 w-full accent-[var(--pick)]"
              />
              <div className="flex justify-between text-xs text-ink-soft">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-0 -mx-4 mt-4 bg-gradient-to-t from-[var(--bg-2)] via-[var(--bg-2)] to-transparent px-4 pt-6 pb-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => onSubmit(guesses)}
          className="btn-chunky w-full rounded-2xl bg-accent py-3.5 font-display text-xl font-semibold tracking-wide text-accent-ink disabled:opacity-40"
        >
          {busy ? "Scoring…" : "Reveal the crowd"}
        </button>
      </div>
    </section>
  );
}
