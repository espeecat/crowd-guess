/** Shared by server and client code, so it must not be a "use client" module. */

/** Google Analytics measurement ID (G-XXXXXXX). Analytics is off when unset. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const CONSENT_KEY = "moosense-consent";
export type Consent = "granted" | "denied";
