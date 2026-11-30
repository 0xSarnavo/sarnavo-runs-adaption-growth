import { NextResponse, type NextRequest } from "next/server";
import { aiAgent } from "@/lib/ai-agents";

// AI assistants that open a page get the Markdown notebook instead: the pages are a 3D book that
// draws with JavaScript, which most of them can't run. People and search engines get the pages.
// app/notebook.md records the read (lib/ai-docs.ts).
export function proxy(request: NextRequest) {
  const wantsMarkdown = request.headers.get("accept")?.includes("text/markdown");
  if (!aiAgent(request.headers.get("user-agent")) && !wantsMarkdown) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.searchParams.set("via", url.pathname);
  url.pathname = "/notebook.md";
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/", "/plan", "/content"],
};
