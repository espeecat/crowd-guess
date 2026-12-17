"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT, AD_SLOTS } from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * A responsive AdSense unit. Renders nothing until both the publisher ID and the
 * slot's ad unit ID are configured. Keep these away from the vote and predict
 * controls — accidental taps break AdSense policy.
 */
export function AdSlot({ slot, className = "" }: { slot: keyof typeof AD_SLOTS; className?: string }) {
  const id = AD_SLOTS[slot];
  const pushed = useRef(false);

  useEffect(() => {
    if (!ADSENSE_CLIENT || !id || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Blocked by an ad blocker or not yet approved — leave the space empty.
    }
  }, [id]);

  if (!ADSENSE_CLIENT || !id) return null;

  return (
    <aside aria-label="Advertisement" className={`overflow-hidden ${className}`}>
      <p className="mb-1 text-center text-[10px] font-bold uppercase tracking-widest text-ink-soft">Advertisement</p>
      <ins
        className="adsbygoogle block min-h-[100px]"
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={id}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
