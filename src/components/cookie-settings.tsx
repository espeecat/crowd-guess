"use client";

import { GA_ID, CONSENT_KEY } from "@/lib/analytics-config";
import { ADSENSE_CLIENT } from "@/lib/site";

declare global {
  interface Window {
    googlefc?: { callbackQueue: unknown[]; showRevocationMessage: () => void };
  }
}

/** Lets visitors change their cookie choice later, as consent rules require. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  if (!GA_ID && !ADSENSE_CLIENT) return null;

  function open() {
    if (ADSENSE_CLIENT) {
      // Google's consent message (AdSense → Privacy & messaging).
      window.googlefc = window.googlefc || ({ callbackQueue: [] } as unknown as NonNullable<Window["googlefc"]>);
      window.googlefc.callbackQueue.push(() => window.googlefc?.showRevocationMessage());
      return;
    }
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch {
      // ignore
    }
    window.location.reload();
  }

  return (
    <button type="button" onClick={open} className={className}>
      Cookie settings
    </button>
  );
}
