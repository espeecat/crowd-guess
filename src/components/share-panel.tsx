"use client";

import { CheckIcon, CopyIcon, Share1Icon } from "@radix-ui/react-icons";
import { useState, useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";
import { shareTargets, shareText } from "@/lib/share";
import type { PlayResult } from "@/lib/types";
import { useToast } from "./toast";

const noopSubscribe = () => () => {};

export function SharePanel({ number, play }: { number: number; play: PlayResult }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const canNativeShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function",
    () => false,
  );
  const url = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => "",
  );
  const text = shareText(number, play, url);

  // GA4's recommended "share" event.
  const logShare = (method: string) =>
    track("share", { method, content_type: "round_result", item_id: `round_${number}` });

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      logShare("copy");
      setCopied(true);
      toast("Copied results to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Couldn't copy — try another option");
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ text });
      logShare("native");
    } catch {
      // Share sheet dismissed — nothing to do.
    }
  }

  const primary =
    "flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 font-display font-bold shadow-key active:scale-95";

  return (
    <div className="space-y-3">
      <pre className="overflow-x-auto rounded-xl bg-surface-2 p-3 font-sans text-[13px] leading-relaxed whitespace-pre-wrap">
        {text}
      </pre>
      <div className="flex gap-2">
        {canNativeShare && (
          <button type="button" onClick={nativeShare} className={`${primary} bg-accent text-accent-ink`}>
            <Share1Icon className="size-4" /> Share
          </button>
        )}
        <button
          type="button"
          onClick={copy}
          className={`${primary} ${canNativeShare ? "bg-surface-2 text-ink" : "bg-accent text-accent-ink"}`}
        >
          {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
          {copied ? "Copied" : "Copy result"}
        </button>
      </div>
      <div className="flex flex-wrap justify-center gap-1.5" aria-label="Share to">
        {shareTargets(number, play, url).map((t) => (
          <a
            key={t.name}
            href={t.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => logShare(t.name.toLowerCase())}
            style={{ backgroundColor: t.color }}
            className="rounded-full px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/10 transition-opacity hover:opacity-85"
          >
            {t.name}
          </a>
        ))}
      </div>
    </div>
  );
}
