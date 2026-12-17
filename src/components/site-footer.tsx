import Link from "next/link";
import { CookieSettingsButton } from "./cookie-settings";

const LINKS = [
  ["/how-to-play", "How to play"],
  ["/privacy", "Privacy"],
] as const;

export function SiteFooter() {
  const link = "rounded px-1 hover:text-ink hover:underline underline-offset-4";
  return (
    <footer className="mt-8 border-t border-line-soft pt-5 pb-2 text-center text-sm text-ink-soft">
      <nav aria-label="Site" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className={link}>
            {label}
          </Link>
        ))}
        <CookieSettingsButton className={link} />
      </nav>
      <p className="mt-3 text-xs">Moosense · the daily game of reading the herd</p>
    </footer>
  );
}
