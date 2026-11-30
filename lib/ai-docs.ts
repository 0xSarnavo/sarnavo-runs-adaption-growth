import { after, type NextRequest } from "next/server";
import { PostHog } from "posthog-node";
import { aiAgent } from "@/lib/ai-agents";

// Serves the Markdown pages AI assistants read (app/notebook.md, app/process.md, app/llms.txt) and
// records each read in PostHog as `ai_doc_read`: which assistant, which page, and `ref` when the
// link came from the "Ask Claude / Ask ChatGPT" buttons. Without a project token nothing is sent.

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const posthog = token
  ? new PostHog(token, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
      flushAt: 1,
      flushInterval: 0,
    })
  : null;
if (!token && process.env.NODE_ENV === "development") {
  console.error(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}

export function serveDoc(request: NextRequest, doc: string, body: string, type = "text/markdown") {
  const userAgent = request.headers.get("user-agent");
  const agent = aiAgent(userAgent);
  const url = request.nextUrl;
  if (posthog) {
    // After the response is sent, so the reader never waits on it.
    after(() =>
      posthog.captureImmediate({
        // One "person" per assistant (or per unknown reader), with no profile.
        distinctId: `doc-reader:${agent ?? "other"}`,
        event: "ai_doc_read",
        properties: {
          doc,
          agent: agent ?? "other",
          is_ai: agent !== null,
          ref: url.searchParams.get("ref"),
          // A personal link's code, when someone pasted their link into an assistant.
          link: url.searchParams.get("r"),
          // proxy.ts sends AI agents that opened a page here; `via` is the page they asked for.
          via: url.searchParams.get("via"),
          user_agent: userAgent,
          $process_person_profile: false,
        },
      }),
    );
  }
  return new Response(body, {
    headers: {
      "content-type": `${type}; charset=utf-8`,
      // Never cached at the edge, so every read reaches this function and gets counted.
      "cache-control": "no-store",
    },
  });
}
