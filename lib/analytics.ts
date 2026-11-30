import posthog from "posthog-js";

// What the site tells PostHog (set up in instrumentation-client.ts). Without a project token
// PostHog never loads, and every call here does nothing.

type Props = Record<string, string | number | boolean | null | undefined>;

const ready = () => typeof window !== "undefined" && posthog.__loaded;

export function track(event: string, props?: Props) {
  if (ready()) posthog.capture(event, props);
}

const seen = new Set<string>();
/** Track something once per visit, such as a popup opened by hovering. */
export function trackOnce(key: string, event: string, props?: Props) {
  if (seen.has(key)) return;
  seen.add(key);
  track(event, props);
}

/** The name the viewer typed: on their person in PostHog, and on every event after this one. */
export function setViewer(name: string) {
  if (!ready() || !name) return;
  posthog.setPersonProperties({ name });
  posthog.register({ viewer_name: name });
}

// Time on each page: a `page_read` event when the viewer leaves a page (or the tab), with the
// seconds spent on it. Pages flipped past on the way to a bookmark don't count (under a second).
let reading: { props: Props; since: number } | null = null;

function endRead() {
  if (!reading) return;
  const seconds = (performance.now() - reading.since) / 1000;
  if (seconds >= 1) track("page_read", { ...reading.props, seconds: Math.round(seconds) });
}

/** The page showing now, or null when the book is closed. */
export function pageShown(props: Props | null) {
  endRead();
  reading = props ? { props, since: performance.now() } : null;
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!reading) return;
    if (document.visibilityState === "hidden") endRead();
    reading.since = performance.now();
  });
}
