import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { CONTACT_EMAIL, POLICY_UPDATED, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy — Moosense",
  description: "What Moosense stores, the cookies it uses for analytics and advertising, and your choices.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Privacy policy</h1>
      <p className="mt-2 text-ink-soft">Last updated {POLICY_UPDATED}.</p>

      <div className="prose-moo mt-6">
        <p>
          This policy explains what information Moosense (<a href={SITE_URL}>{SITE_URL.replace(/^https?:\/\//, "")}</a>)
          collects, how it is used, and the choices you have. Moosense has no accounts and never asks for your name,
          email address or any other personal details to play.
        </p>

        <h2>Your votes and scores</h2>
        <p>
          The first time you vote, we set a cookie called <code>cg_pid</code> containing a random ID. It lets us count
          one vote per player per question and show you your results when you come back. It is needed for the game to
          work, does not identify you, and is not used for advertising.
        </p>
        <p>
          Your votes, predictions and scores are stored on our server against that random ID, and votes are added up
          anonymously to make the next day&apos;s puzzle. We also store your cookie choice in your browser so we
          don&apos;t ask again on every visit.
        </p>

        <h2>Analytics</h2>
        <p>
          We use Google Analytics to understand how Moosense is used — for example, how many people play each day,
          typical scores, and which share buttons are used. Google Analytics may collect your IP address (which it does
          not log or store in full), device and browser type, approximate location, pages visited, and these game
          events. It uses cookies such as <code>_ga</code> to recognise returning visitors.
        </p>
        <p>
          Where the law requires it (including the UK, EU and Switzerland), analytics cookies are only set after you
          agree. Until then, Google may receive limited, cookieless measurements. You can read{" "}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">
            how Google uses information from sites that use its services
          </a>
          .
        </p>

        <h2>Advertising</h2>
        <p>Moosense is free to play and may be supported by advertising provided by Google AdSense.</p>
        <ul>
          <li>
            Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website
            or other websites.
          </li>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your
            visits to this site and/or other sites on the Internet.
          </li>
          <li>
            You may opt out of personalised advertising by visiting{" "}
            <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">
              Google&apos;s Ads Settings
            </a>
            . You can also opt out of some third-party vendors&apos; use of cookies for personalised advertising at{" "}
            <a href="https://www.aboutads.info/choices" rel="noopener noreferrer" target="_blank">
              aboutads.info
            </a>{" "}
            or, in Europe,{" "}
            <a href="https://www.youronlinechoices.eu" rel="noopener noreferrer" target="_blank">
              youronlinechoices.eu
            </a>
            .
          </li>
          <li>
            In the UK, EU and Switzerland, a consent message from Google asks for your permission before advertising
            cookies are used. If you decline, you may still see non-personalised ads.
          </li>
        </ul>

        <h2>Changing your choices</h2>
        <p>
          You can change your cookie choices at any time using the <strong>Cookie settings</strong> link at the bottom
          of every page, or by clearing cookies and site data in your browser.
        </p>

        <h2>Hosting</h2>
        <p>
          Moosense is hosted by Vercel, with its database on Neon. Like most hosts, they process technical information
          such as IP addresses and request details to deliver the site and protect it from abuse. These logs are kept
          for a short period and are not used to identify you.
        </p>

        <h2>Legal basis (UK and EU visitors)</h2>
        <p>
          We rely on your consent for analytics and advertising cookies, and on our legitimate interest in running the
          game (the <code>cg_pid</code> cookie and your stored votes) and a secure website (hosting logs). You have the
          right to access, correct or delete personal data held about you, to object to or restrict its processing, and
          to complain to your data protection authority (in the UK, the Information Commissioner&apos;s Office).
        </p>

        <h2>Children</h2>
        <p>Moosense is not directed at children under 13, and we do not knowingly collect personal information from them.</p>

        <h2>Changes to this policy</h2>
        <p>We may update this policy from time to time. The date at the top shows when it last changed.</p>

        <h2>Contact</h2>
        <p>
          {CONTACT_EMAIL ? (
            <>
              Questions about privacy? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.{" "}
            </>
          ) : null}
          See also <Link href="/how-to-play">How to play</Link>.
        </p>
      </div>
      <SiteFooter />
    </main>
  );
}
