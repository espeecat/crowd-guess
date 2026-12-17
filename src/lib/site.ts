/** Site-wide settings. Shared by server and client code. */

export const SITE_NAME = "Moosense";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://crowd-guess.vercel.app";

/** Shown on the privacy page — set NEXT_PUBLIC_CONTACT_EMAIL to a mailbox you read before launch. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

/** AdSense publisher ID (ca-pub-…). Ads, ads.txt and Google's consent message are off when unset. */
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

/** Ad unit IDs from AdSense → Ads → By ad unit. A slot without an ID renders nothing. */
export const AD_SLOTS = {
  results: process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULTS,
  content: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT,
} as const;

export const POLICY_UPDATED = "17 December 2026";
