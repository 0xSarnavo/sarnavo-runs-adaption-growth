import posthog from "posthog-js";

// PostHog: who visits, what they pick, which pages they read and for how long, how much of the
// voiceover they hear, plus session replays. Events go out through /ingest (next.config.ts) so
// tracker blockers leave them alone. Without a project token nothing is sent; lib/analytics.ts
// then does nothing.

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

if (token) {
  posthog.init(token, {
    api_host: "/ingest",
    ui_host: host.replace(".i.posthog.com", ".posthog.com"),
    defaults: "2026-05-30",
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });
  // A personal link carries a short code (?r=...) instead of a name; the code is matched to a
  // person inside PostHog only. It rides on every event of the visit and on the person, then leaves
  // the address bar so it isn't copied on.
  const url = new URL(window.location.href);
  const link = url.searchParams.get("r");
  if (link) {
    posthog.register({ link });
    posthog.setPersonProperties({ last_link: link }, { first_link: link });
    url.searchParams.delete("r");
    window.history.replaceState(window.history.state, "", url);
  }
} else if (process.env.NODE_ENV === "development") {
  console.error(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}
