import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/ad-slot";
import { HowToPlayContent } from "@/components/how-to-play";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "How to play — Moosense",
};

export default function HowToPlayPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">How to play</h1>
      <div className="mt-6 rounded-2xl bg-surface p-5 shadow-key">
        <HowToPlayContent />
      </div>
      <Link
        href="/"
        className="mt-6 inline-block rounded-full bg-accent px-5 py-2.5 font-bold text-accent-ink shadow-key"
      >
        Play today&apos;s round
      </Link>
      <AdSlot slot="content" className="my-8" />
      <SiteFooter />
    </main>
  );
}
