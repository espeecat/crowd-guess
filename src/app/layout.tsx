import type { Metadata, Viewport } from "next";
import { Comfortaa, Nunito } from "next/font/google";
import { ToastProvider } from "@/components/toast";
import "./globals.css";

const comfortaa = Comfortaa({ variable: "--font-comfortaa", subsets: ["latin"], weight: ["500", "700"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Crowd Guess — the daily game of reading the crowd",
  description: "Vote on today's questions, then guess how everyone else voted yesterday. A new round every day.",
  openGraph: { siteName: "Crowd Guess", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1eff4" },
    { media: "(prefers-color-scheme: dark)", color: "#141218" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${comfortaa.variable} ${nunito.variable} h-full antialiased`}>
      <body className="min-h-dvh bg-bg font-sans text-ink">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
