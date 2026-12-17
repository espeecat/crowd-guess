"use client";

import { QuestionMarkCircledIcon } from "@radix-ui/react-icons";
import { useCallback, useEffect, useState } from "react";
import { loadDay, submitPredictions, submitVotes } from "@/app/actions";
import { track } from "@/lib/analytics";
import { formatLong, isDateKey, localTodayKey } from "@/lib/dates";
import type { DayData, PlayResult } from "@/lib/types";
import { HowToPlayContent } from "./how-to-play";
import { Modal } from "./modal";
import { PredictStep } from "./predict-step";
import { Results } from "./results";
import { SiteFooter } from "./site-footer";
import { useToast } from "./toast";
import { VoteStep } from "./vote-step";

type Step = "vote" | "predict" | "results" | "done";

function stepFor(day: DayData): Step {
  if (day.play) return "results";
  if (day.vote.length > 0 && !day.myVotes) return "vote";
  if (day.predict.length > 0) return "predict";
  return "done";
}

/** `?date=` is honoured only when the server allows it (ALLOW_ANY_DATE), for testing. */
function requestedDate(): string {
  const param = new URLSearchParams(window.location.search).get("date");
  return param && isDateKey(param) ? param : localTodayKey();
}

export function Game() {
  const toast = useToast();
  const [day, setDay] = useState<DayData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("vote");
  const [play, setPlay] = useState<PlayResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    const res = await loadDay(requestedDate());
    if (!res.ok) return setError(res.error);
    setDay(res.data);
    setPlay(res.data.play);
    setStep(stepFor(res.data));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch of today's round
    load();
  }, [load]);

  async function onVote(answers: Record<number, number>) {
    if (!day) return;
    setBusy(true);
    const res = await submitVotes(day.date, answers);
    setBusy(false);
    if (!res.ok) return toast(res.error, 2500);
    track("votes_submitted", { round_number: day.number });
    toast("Votes in! Now read the crowd");
    setStep(day.predict.length > 0 ? "predict" : "done");
    window.scrollTo({ top: 0 });
  }

  async function onPredict(guesses: Record<number, number>) {
    if (!day) return;
    setBusy(true);
    const res = await submitPredictions(day.date, guesses);
    setBusy(false);
    if (!res.ok) return toast(res.error, 2500);
    track("round_complete", { round_number: day.number, score: res.data.score });
    setPlay(res.data);
    setStep("results");
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between gap-3 py-2">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG, no optimisation needed */}
          <img src="/moosense-mark.svg" alt="" width={48} height={48} className="size-12 -rotate-3 rounded-2xl shadow-key" />
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Moo<span className="text-accent">sense</span>
            </h1>
            {day && (
              <p className="text-sm text-ink-soft">
                #{day.number} · {formatLong(day.date)}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          aria-label="How to play"
          className="grid size-10 place-items-center rounded-full text-ink-soft hover:bg-surface"
        >
          <QuestionMarkCircledIcon className="size-6" />
        </button>
      </header>

      <Modal open={helpOpen} onOpenChange={setHelpOpen} title="How to play">
        <HowToPlayContent />
      </Modal>

      {day && <Progress step={step} hasVote={day.vote.length > 0} hasPredict={day.predict.length > 0} />}

      <main className="mt-4 flex-1">
        {error ? (
          <div className="rounded-2xl bg-surface p-6 text-center shadow-key">
            <p className="font-bold">{error}</p>
            <button
              type="button"
              onClick={load}
              className="btn-chunky mt-4 rounded-2xl bg-accent px-5 py-2 font-bold text-accent-ink"
            >
              Try again
            </button>
          </div>
        ) : !day ? (
          <Skeleton />
        ) : step === "vote" ? (
          <VoteStep questions={day.vote} busy={busy} onSubmit={onVote} />
        ) : step === "predict" ? (
          <PredictStep questions={day.predict} busy={busy} onSubmit={onPredict} />
        ) : step === "results" && play ? (
          <Results number={day.number} play={play} />
        ) : (
          <div className="rounded-2xl bg-surface p-6 text-center shadow-key">
            <p className="font-display text-lg font-bold">You&apos;re all done for today</p>
            <p className="mt-2 text-ink-soft">Come back tomorrow to see how the crowd voted.</p>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Progress({ step, hasVote, hasPredict }: { step: Step; hasVote: boolean; hasPredict: boolean }) {
  const steps: { key: Step; label: string }[] = [
    ...(hasVote ? [{ key: "vote" as const, label: "Vote" }] : []),
    ...(hasPredict ? [{ key: "predict" as const, label: "Predict" }] : []),
    { key: "results", label: "Results" },
  ];
  const order: Step[] = ["vote", "predict", "results", "done"];
  const current = order.indexOf(step);
  return (
    <ol className="mt-3 flex gap-2" aria-label="Progress">
      {steps.map((s) => {
        const idx = order.indexOf(s.key);
        const state = idx < current ? "done" : idx === current ? "current" : "todo";
        return (
          <li
            key={s.key}
            aria-current={state === "current" ? "step" : undefined}
            className={`flex-1 rounded-full py-1.5 text-center text-xs font-bold uppercase tracking-wide ${
              state === "current"
                ? "bg-pick text-pick-ink"
                : state === "done"
                  ? "bg-pick/20 text-[var(--pick-dark)]"
                  : "bg-surface text-ink-soft"
            }`}
          >
            {s.label}
          </li>
        );
      })}
    </ol>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading today's round">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface" />
      ))}
    </div>
  );
}
