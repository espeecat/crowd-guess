"use client";

import { useState, useSyncExternalStore } from "react";
import { readConsent, saveConsent } from "@/lib/analytics";
import type { Consent } from "@/lib/analytics-config";

const noopSubscribe = () => () => {};

export function ConsentBanner() {
  const stored = useSyncExternalStore(noopSubscribe, readConsent, () => "pending" as const);
  const [answered, setAnswered] = useState(false);
  if (answered || stored !== null) return null;

  const choose = (choice: Consent) => {
    saveConsent(choice);
    setAnswered(true);
  };

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))]"
    >
      <div className="animate-toast-in mx-auto flex max-w-xl flex-col gap-3 rounded-2xl bg-surface p-4 shadow-2xl ring-1 ring-line-soft sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-ink-soft">
          Can we use analytics cookies to see how people play and make Moosense better? Your votes and scores work
          either way.
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="flex-1 rounded-full px-4 py-2 text-sm font-bold text-ink-soft ring-1 ring-line-soft hover:bg-surface-2"
          >
            No thanks
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="btn-chunky flex-1 rounded-2xl bg-accent px-4 py-2 text-sm font-bold text-accent-ink"
          >
            Allow
          </button>
        </div>
      </div>
    </div>
  );
}
