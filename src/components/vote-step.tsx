"use client";

import { useState } from "react";
import type { VoteQuestion } from "@/lib/types";

export function VoteStep({
  questions,
  busy,
  onSubmit,
}: {
  questions: VoteQuestion[];
  busy: boolean;
  onSubmit: (answers: Record<number, number>) => void;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const answered = questions.filter((q) => answers[q.id] !== undefined).length;
  const complete = answered === questions.length;

  return (
    <section>
      <h2 className="font-display text-xl font-bold">What do you think?</h2>
      <p className="mt-1 text-ink-soft">Answer honestly — tomorrow, everyone guesses how the crowd voted.</p>

      <div className="mt-4 space-y-3">
        {questions.map((q, n) => (
          <fieldset key={q.id} className="rounded-2xl bg-surface p-4 shadow-key">
            <legend className="sr-only">{q.text}</legend>
            <p aria-hidden className="font-bold">
              <span className="mr-1.5 text-ink-soft">{n + 1}.</span>
              {q.text}
            </p>
            <div className={`mt-3 grid gap-2 ${q.options.length === 2 ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
              {q.options.map((option, i) => {
                const selected = answers[q.id] === i;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                    className={`rounded-xl px-3 py-2.5 font-display text-[17px] font-semibold ${
                      selected
                        ? "btn-pick translate-y-0 bg-pick text-pick-ink"
                        : "btn-option bg-surface-2 text-ink ring-1 ring-line-soft hover:ring-pick"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="sticky bottom-0 -mx-4 mt-4 bg-gradient-to-t from-[var(--bg-2)] via-[var(--bg-2)] to-transparent px-4 pt-6 pb-2">
        <button
          type="button"
          disabled={!complete || busy}
          onClick={() => onSubmit(answers)}
          className="btn-chunky w-full rounded-2xl bg-accent py-3.5 font-display text-xl font-semibold tracking-wide text-accent-ink disabled:opacity-40"
        >
          {busy ? "Saving…" : complete ? "Lock in my votes" : `${answered}/${questions.length} answered`}
        </button>
      </div>
    </section>
  );
}
