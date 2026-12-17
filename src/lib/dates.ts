/** Date helpers. Round dates are plain `YYYY-MM-DD` strings (no time zone). */

export const FIRST_PUZZLE_DATE = "2026-12-17";

const DAY_MS = 86_400_000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateKey(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  return toDateKey(parseDateKey(value)) === value;
}

/** Midnight UTC for the given key, so arithmetic never crosses DST. */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Today's key in the viewer's local time zone. */
export function localTodayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(key: string, days: number): string {
  return toDateKey(new Date(parseDateKey(key).getTime() + days * DAY_MS));
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseDateKey(to).getTime() - parseDateKey(from).getTime()) / DAY_MS);
}

export function puzzleNumber(key: string): number {
  return daysBetween(FIRST_PUZZLE_DATE, key) + 1;
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(key: string): number {
  return parseDateKey(key).getUTCDay();
}

export function formatLong(key: string): string {
  return parseDateKey(key).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export function formatWeekday(key: string): string {
  return parseDateKey(key).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
}

export function utcTodayKey(now = new Date()): string {
  return toDateKey(now);
}
