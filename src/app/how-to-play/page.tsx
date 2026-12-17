import type { Metadata } from "next";
import Link from "next/link";
import { HowToPlayContent } from "@/components/how-to-play";

export const metadata: Metadata = {
  title: "How to play — Crowd Guess",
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
    </main>
  );
}
