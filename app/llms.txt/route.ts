import type { NextRequest } from "next/server";
import { serveDoc } from "@/lib/ai-docs";
import { site } from "@/lib/content";

// llms.txt (llmstxt.org): where an AI assistant finds the readable versions of this site.
export function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const body = `# ${site.title}

> A growth plan for ${site.company} by ${site.name}, written as an interactive notebook. The pages
> are a 3D book, so read the Markdown versions below instead.

- [The notebook](${origin}/notebook.md): what I found, the Day 1 fixes, paid ads and rivals, Google keywords, creators, the funnel and budget, experiments, why me, questions for the team
- [How I made it](${origin}/process.md): the research, the tools and agents used, what failed and how I got round it
- [Research data and code](${site.repo}): the raw research in docs/research, every number with its source
`;
  return serveDoc(request, "llms.txt", body, "text/plain");
}
