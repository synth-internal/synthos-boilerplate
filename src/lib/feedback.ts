// Feedback widget seam. The project id and widget URL are PUBLIC values baked
// in at build time (see vite.config.ts). When either is empty this is a safe
// no-op — no script is injected and no global is set.
import { getSession, onAuthChange } from "./auth";
import type { User } from "@supabase/supabase-js";

declare global {
  interface Window {
    __SYNTH_FEEDBACK__?: {
      projectId: string;
      url: string;
      accent?: string;
      intro?: string;
      // The signed-in end-user, so feedback is attributed automatically. Kept
      // fresh on sign-in/out below; the widget reads it lazily at submit time.
      user?: { id: string; name: string | null; email: string | null } | null;
    };
  }
}

const SCRIPT_ID = "synth-feedback-widget";

/** A friendly display name from a Supabase user — metadata name, else the
 *  email's local part, else null. */
function nameOf(user: User): string | null {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const named = meta.full_name ?? meta.name ?? meta.user_name;
  if (typeof named === "string" && named.trim()) return named.trim();
  if (user.email) return user.email.split("@")[0];
  return null;
}

/** Push the current user (or null) onto the widget config. */
function setWidgetUser(user: User | null): void {
  if (!window.__SYNTH_FEEDBACK__) return;
  window.__SYNTH_FEEDBACK__.user = user
    ? { id: user.id, name: nameOf(user), email: user.email ?? null }
    : null;
}

export function initFeedbackWidget(): void {
  const projectId = import.meta.env.FEEDBACK_PROJECT_ID;
  const url = import.meta.env.FEEDBACK_WIDGET_URL;
  if (!projectId || !url) return; // widget not configured — nothing to do

  try {
    if (document.getElementById(SCRIPT_ID)) return; // already injected

    window.__SYNTH_FEEDBACK__ = { projectId, url, user: null };

    // Attribute feedback to the signed-in user when there is one. Seed from the
    // current session, then keep it in sync — auth may resolve after load, and
    // sign-in/out during the visit should be reflected on the next submit.
    getSession().then((session) => setWidgetUser(session?.user ?? null)).catch(() => {});
    onAuthChange((user) => setWidgetUser(user));

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `${url}?asset=js`;
    document.head.appendChild(script);
  } catch {
    // The widget must never break the app — swallow and move on.
  }
}
