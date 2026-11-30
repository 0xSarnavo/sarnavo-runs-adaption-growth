import type { NextRequest } from "next/server";
import { serveDoc } from "@/lib/ai-docs";
import { notebookMarkdown } from "@/lib/notebook-md";

// The whole notebook as Markdown, for AI assistants (proxy.ts sends them here from the pages).
export function GET(request: NextRequest) {
  return serveDoc(request, "notebook", notebookMarkdown(request.nextUrl.origin));
}
