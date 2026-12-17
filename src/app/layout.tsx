import type { Metadata, Viewport } from "next";
import { Fredoka, Rubik } from "next/font/google";
import { Analytics, AnalyticsHead } from "@/components/analytics";
import { ToastProvider } from "@/components/toast";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Moosense — the daily game of reading the herd",
  description: "Vote on today's questions, then guess how everyone else voted yesterday. A new round every day.",
  openGraph: { siteName: "Moosense", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6f3fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1a2b" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fredoka.variable} ${rubik.variable} h-full antialiased`}>
      <head>
        <AnalyticsHead />
      </head>
      <body className="min-h-dvh bg-bg font-sans text-ink">
        <ToastProvider>{children}</ToastProvider>
        <Analytics />
      </body>
    </html>
  );
}
