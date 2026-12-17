"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { CONSENT_KEY, GA_ID, type Consent } from "./analytics-config";

/** Sends a GA4 event; a no-op when analytics isn't configured. */
export function track(name: string, params: Record<string, string | number | boolean> = {}): void {
  if (!GA_ID || typeof window === "undefined") return;
  sendGAEvent("event", name, params);
}

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: Consent): void {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage unavailable — the banner will simply ask again next visit.
  }
  sendGAEvent("consent", "update", { analytics_storage: choice });
}
