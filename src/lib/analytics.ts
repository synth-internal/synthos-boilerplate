// Google Analytics (GA4) seam. The Measurement ID is a PUBLIC value baked in at
// build time (see vite.config.ts). When it's empty this is a safe no-op — no
// script is injected and no gtag calls fire.
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...a: unknown[]) => void; push?: unknown };
    _fbq?: unknown;
  }
}

function initGoogle(): void {
  const id = import.meta.env.GA4_MEASUREMENT_ID;
  // The Google Ads conversion id (AW-…) is also PUBLIC and baked in per project;
  // empty when the project has no Google Ads account. When Tag Manager is wired
  // the container already fires this tag — loading it here too is harmless.
  const adsId = import.meta.env.GOOGLE_ADS_CONVERSION_ID;
  const gtagId = id || adsId;
  if (!gtagId) return; // nothing configured — no-op

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gtagId}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  if (id) window.gtag("config", id);
  if (adsId) window.gtag("config", adsId);
}

// Meta (Facebook/Instagram) Ads pixel seam. The numeric pixel id is a PUBLIC
// value baked in at build time (see vite.config.ts), connected per project from
// Settings → Meta Ads. Empty is a safe no-op — no fbevents.js is loaded and no
// fbq calls fire. Mirrors Meta's standard base snippet, fires a PageView.
function initMetaPixel(): void {
  const pixelId = import.meta.env.META_PIXEL_ID;
  if (!pixelId) return; // no pixel connected — no-op
  if (window.fbq) return; // already initialised

  const n: NonNullable<Window["fbq"]> = function fbq(...args: unknown[]) {
    if (n.callMethod) n.callMethod.apply(n, args);
    else (n.queue as unknown[]).push(args);
  } as NonNullable<Window["fbq"]>;
  if (!window._fbq) window._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = "2.0";
  n.queue = [];
  window.fbq = n;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  window.fbq("init", pixelId);
  window.fbq("track", "PageView");
}

export function initAnalytics(): void {
  initGoogle();
  initMetaPixel();
}
