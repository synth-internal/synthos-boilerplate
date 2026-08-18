import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// SynthOS hosting publishes the committed `dist/` as static files, with no
// build at deploy time — so the build must be committed, and asset URLs must be
// relative (`base: './'`) so the bundle works from any path.
//
// A static bundle has no runtime environment, so the handful of PUBLIC values
// the app needs are baked in here at build time from the build environment.
// NEVER expose a secret this way — only these public identifiers.
//
// The Supabase coordinates accept aliased spellings because the platform
// exports all three; a spelling mismatch once baked in empty values and
// shipped a product with an unconfigured backend.
const firstRawEnv = (...names: string[]) =>
  names.map((n) => process.env[n]).find((v) => v) ?? "";
const firstEnv = (...names: string[]) => JSON.stringify(firstRawEnv(...names));

// The deployed site serves this project's backend at /api/* on its own domain
// (a hosting rewrite proxies it to the Supabase edge functions). Proxying /api
// in the dev server too means `fetch("/api/<fn>")` works the same locally. The
// proxy key is a regex (`^` prefix) so paths like /api-docs aren't proxied —
// plain string keys match by prefix, which would diverge from hosting's /api/*.
const supabaseUrl = firstRawEnv("SUPABASE_URL", "VITE_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL");

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { outDir: "dist" },
  ...(supabaseUrl
    ? {
        server: {
          proxy: {
            "^/api(/|$)": {
              target: `${supabaseUrl.replace(/\/+$/, "")}/functions/v1`,
              changeOrigin: true,
              rewrite: (p) => p.replace(/^\/api/, ""),
            },
          },
        },
      }
    : {}),
  define: {
    "import.meta.env.SUPABASE_URL": firstEnv("SUPABASE_URL", "VITE_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"),
    "import.meta.env.SUPABASE_ANON_KEY": firstEnv("SUPABASE_ANON_KEY", "VITE_SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    "import.meta.env.SENTRY_DSN": JSON.stringify(process.env.SENTRY_DSN ?? ""),
    "import.meta.env.GA4_MEASUREMENT_ID": JSON.stringify(process.env.GA4_MEASUREMENT_ID ?? ""),
    "import.meta.env.GOOGLE_ADS_CONVERSION_ID": JSON.stringify(process.env.GOOGLE_ADS_CONVERSION_ID ?? ""),
    "import.meta.env.META_PIXEL_ID": JSON.stringify(process.env.META_PIXEL_ID ?? ""),
    // The live site origin — auth email links anchor to this (see lib/auth.ts).
    "import.meta.env.APP_BASE_URL": JSON.stringify(process.env.APP_BASE_URL ?? ""),
    "import.meta.env.FEEDBACK_PROJECT_ID": JSON.stringify(process.env.FEEDBACK_PROJECT_ID ?? ""),
    "import.meta.env.FEEDBACK_WIDGET_URL": JSON.stringify(process.env.FEEDBACK_WIDGET_URL ?? ""),
  },
});
