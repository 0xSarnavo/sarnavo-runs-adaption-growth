import type { NextRequest } from "next/server";
import { serveDoc } from "@/lib/ai-docs";
import { processMarkdown } from "@/lib/process-md";

// How the notebook was made: the research, tools and agents, as Markdown.
export function GET(request: NextRequest) {
  return serveDoc(request, "process", processMarkdown(request.nextUrl.origin));
}
