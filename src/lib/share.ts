/** Share text and per-network share links. */

import { resultEmoji, standout, standoutLine } from "./scoring";
import type { PlayResult } from "./types";

export function shareSummary(number: number, play: PlayResult): string {
  const top = standout(play.results);
  return [
    `👥 Crowd Guess #${number} — ${play.score}/${play.max}`,
    play.results.map(resultEmoji).join(""),
    top ? standoutLine(top) : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function shareText(number: number, play: PlayResult, url: string): string {
  return `${shareSummary(number, play)}\n${url}`;
}

export interface ShareTarget {
  name: string;
  href: string;
  /** Brand-ish colour for the button background. */
  color: string;
}

export function shareTargets(number: number, play: PlayResult, url: string): ShareTarget[] {
  const text = encodeURIComponent(shareSummary(number, play));
  const full = encodeURIComponent(shareText(number, play, url));
  const link = encodeURIComponent(url);
  return [
    { name: "X", href: `https://x.com/intent/post?text=${text}&url=${link}`, color: "#000000" },
    { name: "Bluesky", href: `https://bsky.app/intent/compose?text=${full}`, color: "#1185fe" },
    { name: "Threads", href: `https://www.threads.net/intent/post?text=${full}`, color: "#101010" },
    { name: "WhatsApp", href: `https://wa.me/?text=${full}`, color: "#1fa855" },
  ];
}
