import { GoogleAnalytics } from "@next/third-parties/google";
import { CONSENT_KEY, GA_ID } from "@/lib/analytics-config";
import { ADSENSE_CLIENT } from "@/lib/site";
import { ConsentBanner } from "./consent-banner";

/** EEA, UK and Switzerland: where consent is required before cookies are used. */
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
  "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

/**
 * Consent Mode defaults must be set before any Google tag loads.
 *
 * - With AdSense: Google's certified consent message (AdSense → Privacy & messaging)
 *   asks visitors in consent regions and updates these defaults itself.
 * - Analytics only: our own banner asks, and its stored answer is applied here.
 */
function consentDefaults(): string {
  if (ADSENSE_CLIENT) {
    return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
gtag('consent', 'default', {
  analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  region: ${JSON.stringify(CONSENT_REGIONS)}, wait_for_update: 500
});`;
  }
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
var stored = null;
try { stored = localStorage.getItem(${JSON.stringify(CONSENT_KEY)}); } catch (e) {}
gtag('consent', 'default', {
  analytics_storage: stored === 'granted' ? 'granted' : 'denied',
  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
});`;
}

export function AnalyticsHead() {
  if (!GA_ID && !ADSENSE_CLIENT) return null;
  return (
    <>
      <script id="consent-defaults" dangerouslySetInnerHTML={{ __html: consentDefaults() }} />
      {ADSENSE_CLIENT && (
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      )}
    </>
  );
}

export function Analytics() {
  return (
    <>
      {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
      {/* Google's consent message replaces our banner once AdSense is on. */}
      {GA_ID && !ADSENSE_CLIENT && <ConsentBanner />}
    </>
  );
}
