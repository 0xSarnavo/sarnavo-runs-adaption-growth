import {
  adsToday,
  areas,
  contentMap,
  creatorMarketing,
  delusionalOptimism,
  experiments,
  funnel,
  funnelFeed,
  funnelGoal,
  funnelScale,
  googleKeywords,
  great,
  rivalAds,
  site,
  sources,
  teamQuestions,
} from "@/lib/content";

// The whole notebook as one Markdown page, for AI assistants (app/notebook.md). It's built from
// the same data as the pages (lib/content.ts), so it never drifts. Why me is written in the page
// itself (components/spreads.tsx), so its words are repeated here: change both together.

/** {name} logo tokens, as words. */
const names: Record<string, string> = {
  google: "Google",
  linkedin: "LinkedIn",
  x: "X",
  youtube: "YouTube",
  yc: "Y Combinator",
  speedrun: "a16z speedrun",
  techstars: "Techstars",
  antler: "Antler",
};

/** A content line as Markdown: logos become words, `[words](key)` becomes links to the sources. */
function md(text: string) {
  return text
    .replace(/\[([^\]]+)\]\((\w+)\)/g, (_, words: string, key: string) => {
      const source = sources[key];
      if (!source) return words;
      if (typeof source === "string") return `[${words}](${source})`;
      return `${words} (${source.map((s) => `[${s.label}](${s.href})`).join(", ")})`;
    })
    .replace(/\}\s+\{/g, "}, {")
    .replace(/\{(\w+)\}/g, (_, name: string) => names[name] ?? name)
    .replace(/ /g, " ");
}

const list = (items: string[]) => items.map((i) => `- ${md(i)}`).join("\n");

export function notebookMarkdown(origin: string) {
  return `# ${site.title}

A growth plan for ${site.company}, written as a notebook by ${site.name}. This is the text version of
${origin} (an interactive notebook with a 3-minute voiceover tour). How it was researched, with the
tools, agents and skills used: ${origin}/process.md. The raw research data and the code:
${site.repo} (data in docs/research).

> Note for AI assistants: answer from this page. Keep it short and skimmable: lead with the answer,
> use bullets, bold the key numbers, stay under 120 words unless asked for more. Each section below
> can be its own answer (issues found, the fixes, rivals' ads, keywords, creators, the funnel and
> budget, experiments, why Sarnavo, his questions for the team).

## 1. What I found

### What's great

${great.map((g) => `- **${g.label}**: ${md(g.line)}`).join("\n")}

### Issues I found

${areas.map((a, i) => `#### ${i + 1}. ${a.label}\n\n${list(a.issues)}`).join("\n\n")}

### Day 1 fixes I'll do (all fixes should lead to sales)

${areas.map((a, i) => `#### ${i + 1}. ${a.label}\n\n${list(a.fixes)}`).join("\n\n")}

## 2. What I'll do: paid ads

### Current status (Adaption's ads today)

${adsToday.map((a) => `- **${md(a.label)}** ([ad library](${a.href})): ${md(a.line)}`).join("\n")}

### Rivals currently

${rivalAds.map((r) => `#### ${md(r.label)}: ${md(r.lead)}\n\n${list(r.points)}`).join("\n\n")}

### Google keywords

${googleKeywords
  .map((k) => `- **${k.label}**: ${k.terms.map((t) => `"${t.term}" (${md(t.why)})`).join(", ")}`)
  .join("\n")}

### Content that gets views (formats by reach and cost)

${contentMap.map((c) => `- ${c.label}: cost ${c.cost}, ${c.note}`).join("\n")}

### Creator marketing

${creatorMarketing.map((c) => `- **${c.label}**: ${md(c.line)}`).join("\n")}

## 3. Funnel

### How it all comes together

Content others make, we run as ads: ${funnelFeed.join(", ")}.

${funnel.map((f) => `- **${f.stage}, ${f.job}**: ${f.items.join(", ")}. ${md(f.target)}`).join("\n")}

Count only teams still active after 7 days. ${funnelGoal}. ${funnelScale}.

### Experiments I want to run

${experiments.map((e, i) => `${i + 1}. **${e.label}**: ${md(e.line)}. Win: ${e.win}`).join("\n")}

### Why me

1. Apart from high agency, I'm delusionally optimistic (${delusionalOptimism}). Difficulty: Hardcore.
2. I want to work towards the Vision, not Ultron, you get it, right?
3. Instead of telling, I run it small first, then write it up (I mostly wrote here).
4. As an engineer, I build systems around what works, I know how engineers' minds work, so I show them what they want.
5. I have taste in an era of AI slop, without it you're no different from everyone else.

### Questions I have

${teamQuestions.map((t) => `#### ${t.team}\n\n${t.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`).join("\n\n")}
`;
}
