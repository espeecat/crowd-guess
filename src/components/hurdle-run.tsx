"use client";

import { useEffect, useRef, useState } from "react";
import { isCalledIt, targetPercent } from "@/lib/scoring";
import type { QuestionResult } from "@/lib/types";
import { CowSprite } from "./cow-sprite";

/**
 * Results reveal: the cow runs along the field and jumps one hurdle per question.
 * Jump height follows the points scored; a weak guess clips the hurdle and knocks it over.
 */

const W = 640;
const H = 230;
const GROUND = 196;
const HURDLE_H = 34;
const COW_SCALE = 0.55;
/** Distance from the cow's body centre down to its hooves, at COW_SCALE. */
const COW_FEET = 22;
const FIRST_X = 112;
const GAP = 100;
const RUN_IN = 0.38;
const JUMP = 0.75;
const RUN_OUT = 0.5;
const KNOCK_BELOW = 40;

const hurdleX = (i: number) => FIRST_X + i * GAP;
/**
 * Peak lift of the hooves above the ground for a jump worth `points`. Most scores land
 * between 40 and 100, so that range is stretched over the full height of the sky.
 */
const apex = (points: number) =>
  points < KNOCK_BELOW ? HURDLE_H * 0.75 : HURDLE_H + 12 + ((points - KNOCK_BELOW) / (100 - KNOCK_BELOW)) * 92;

interface Pose {
  x: number;
  lift: number;
  angle: number;
  /** Index of the last hurdle fully cleared, or -1. */
  cleared: number;
  done: boolean;
}

function poseAt(t: number, results: QuestionResult[]): Pose {
  let start = 24;
  let clock = t;
  for (let i = 0; i < results.length; i++) {
    const takeoff = hurdleX(i) - 52;
    if (clock < RUN_IN) {
      const s = clock / RUN_IN;
      return { x: start + (takeoff - start) * s, lift: Math.abs(Math.sin(s * Math.PI * 2)) * 4, angle: 0, cleared: i - 1, done: false };
    }
    clock -= RUN_IN;
    if (clock < JUMP) {
      const s = clock / JUMP;
      const h = apex(results[i].points);
      return { x: takeoff + 104 * s, lift: 4 * h * s * (1 - s), angle: -22 * (1 - 2 * s), cleared: i - 1, done: false };
    }
    clock -= JUMP;
    start = takeoff + 104;
  }
  const s = Math.min(clock / RUN_OUT, 1);
  return { x: start + (W - 52 - start) * s, lift: Math.abs(Math.sin(s * Math.PI * 2)) * 4, angle: 0, cleared: results.length - 1, done: s >= 1 };
}

export const runDuration = (n: number) => n * (RUN_IN + JUMP) + RUN_OUT;

export function HurdleRun({
  results,
  onCleared,
}: {
  results: QuestionResult[];
  /** Called with the number of hurdles cleared so far (0…n) as the run progresses. */
  onCleared?: (count: number) => void;
}) {
  const total = runDuration(results.length);
  const [t, setT] = useState(0);
  const [run, setRun] = useState(0);
  const lastCleared = useRef(-2);
  const onClearedRef = useRef(onCleared);
  useEffect(() => {
    onClearedRef.current = onCleared;
  });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let begin: number | null = null;
    const step = (now: number) => {
      begin ??= now;
      const elapsed = reduce ? total : Math.min((now - begin) / 1000, total);
      setT(elapsed);
      if (elapsed < total) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [run, total]);

  const pose = poseAt(t, results);
  useEffect(() => {
    if (pose.cleared !== lastCleared.current) {
      lastCleared.current = pose.cleared;
      onClearedRef.current?.(pose.cleared + 1);
    }
  }, [pose.cleared]);

  function replay() {
    lastCleared.current = -2;
    setT(0);
    setRun((r) => r + 1);
  }

  const cowY = GROUND - COW_FEET - pose.lift;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label="Your cow jumping one hurdle per question — higher jumps for more points">
        {/* Sky + hills */}
        <rect width={W} height={H} rx={18} fill="var(--sky)" />
        <path d={`M0 ${GROUND - 26} Q160 ${GROUND - 56} 330 ${GROUND - 30} T${W} ${GROUND - 34} V${H} H0 Z`} fill="var(--hill)" />
        <path d={`M0 ${GROUND} H${W} V${H} H0 Z`} fill="var(--grass)" />
        <path d={`M0 ${GROUND} H${W}`} stroke="var(--grass-dark)" strokeWidth={3} />

        {results.map((r, i) => {
          const x = hurdleX(i);
          const knocked = r.points < KNOCK_BELOW && pose.x > x;
          const revealed = pose.cleared >= i;
          const labelY = GROUND - apex(r.points) - 34;
          const called = isCalledIt(r.guess, targetPercent(r));
          return (
            <g key={r.id}>
              {/* Height marker: dashed line from the bar up to this jump's peak */}
              {revealed && !knocked && (
                <path
                  d={`M${x} ${GROUND - HURDLE_H - 4} V${labelY + 14}`}
                  stroke="var(--ink-soft)"
                  strokeWidth={1.5}
                  strokeDasharray="3 4"
                  opacity={0.5}
                />
              )}
              <g
                style={{
                  transform: knocked ? "rotate(68deg)" : "none",
                  transformOrigin: `${x + 26}px ${GROUND}px`,
                  transition: "transform 300ms ease-in",
                }}
              >
                <rect x={x - 22} y={GROUND - HURDLE_H + 6} width={5} height={HURDLE_H - 6} rx={1.5} fill="var(--hurdle-post)" />
                <rect x={x + 17} y={GROUND - HURDLE_H + 6} width={5} height={HURDLE_H - 6} rx={1.5} fill="var(--hurdle-post)" />
                <rect x={x - 27} y={GROUND - HURDLE_H} width={54} height={9} rx={2} fill="#fff" stroke="#2a2438" strokeWidth={2} />
                {[-18, -2, 14].map((dx) => (
                  <rect key={dx} x={x + dx} y={GROUND - HURDLE_H + 1} width={7} height={7} fill="#e0533d" />
                ))}
              </g>
              <text x={x} y={GROUND + 24} textAnchor="middle" className="fill-[var(--grass-ink)] text-[13px] font-bold">
                Q{i + 1}
              </text>
              {revealed && (
                <g className="animate-pop-in" style={{ transformOrigin: `${x}px ${labelY}px` }}>
                  <rect x={x - 28} y={labelY - 16} width={56} height={26} rx={13} fill={called ? "#ffd84d" : "#fffdf6"} stroke="#2a2438" strokeWidth={2} />
                  <text x={x} y={labelY + 2} textAnchor="middle" className="fill-[#2a2438] font-display text-[15px] font-bold">
                    {called ? `🎯${r.points}` : `+${r.points}`}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        <g transform={`translate(${pose.x} ${cowY}) rotate(${pose.angle}) scale(${COW_SCALE})`}>
          <CowSprite />
        </g>
      </svg>
      {pose.done && (
        <button
          type="button"
          onClick={replay}
          aria-label="Replay"
          title="Replay"
          className="absolute top-2 left-2 grid size-8 place-items-center rounded-full bg-surface/90 text-base font-bold text-ink shadow-key"
        >
          ↻
        </button>
      )}
    </div>
  );
}
