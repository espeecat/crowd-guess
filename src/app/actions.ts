"use server";

import { cookies } from "next/headers";
import { GameError, getDay, recordPredictions, recordVotes } from "@/lib/game.server";
import type { ActionResult, DayData, PlayResult } from "@/lib/types";

const PLAYER_COOKIE = "cg_pid";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function readPlayerId(): Promise<string | null> {
  const value = (await cookies()).get(PLAYER_COOKIE)?.value;
  return value && UUID_RE.test(value) ? value : null;
}

/** Anonymous player identity: a random UUID in an httpOnly cookie, created on first write. */
async function ensurePlayerId(): Promise<string> {
  const existing = await readPlayerId();
  if (existing) return existing;
  const id = crypto.randomUUID();
  (await cookies()).set(PLAYER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 400,
    path: "/",
  });
  return id;
}

async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    if (err instanceof GameError) return { ok: false, error: err.message };
    console.error(err);
    return { ok: false, error: "Something went wrong — please try again" };
  }
}

export async function loadDay(date: string): Promise<ActionResult<DayData>> {
  return run(async () => getDay(date, await readPlayerId()));
}

export async function submitVotes(date: string, answers: Record<number, number>): Promise<ActionResult<null>> {
  return run(async () => {
    await recordVotes(date, await ensurePlayerId(), answers);
    return null;
  });
}

export async function submitPredictions(
  date: string,
  guesses: Record<number, number>,
): Promise<ActionResult<PlayResult>> {
  return run(async () => recordPredictions(date, await ensurePlayerId(), guesses));
}
