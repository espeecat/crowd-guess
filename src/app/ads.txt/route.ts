import { ADSENSE_CLIENT } from "@/lib/site";

/** Authorises Google to sell ads on this domain. Generated from NEXT_PUBLIC_ADSENSE_CLIENT. */
export function GET() {
  if (!ADSENSE_CLIENT) return new Response("Not found", { status: 404 });
  const publisher = ADSENSE_CLIENT.replace(/^ca-/, "");
  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
