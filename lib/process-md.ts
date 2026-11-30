import { site } from "@/lib/content";

// "How I made this" (app/process.md): the tools and the research behind the notebook, from the
// session logs of 26 to 30 Nov 2026. Counts are rounded down; keep them true if you edit.

export function processMarkdown(origin: string) {
  return `# How I made this

${site.name}'s growth notebook for ${site.company} (${origin}), built over one weekend, 26 to 30 Nov 2026.
I paired with Claude Code the whole way, sent work to agents in parallel, and switched to a real
browser whenever agents hit a wall. The numbers here come from the session logs.

The raw research is public: ${site.repo}/tree/main/docs/research (ads, keywords, creators, the site
audit and the paid-ads research, each with its sources).

## Tools at a glance

- **Claude Code** (Claude Opus 5.5): my pair for research and build, with 26 sub-agents run in parallel
- **TinyFish**: about 950 web searches and 270 page fetches
- **Orca's built-in browser**: about 790 commands, for the ad libraries, SpyFu, LinkedIn posts and testing this site
- **Claude in Chrome**: the first real-browser try on LinkedIn's Ad Library
- **curl and Python**: sitemaps, a crawl of 163 site pages and 324 docs pages, structured data, Google's Ads Transparency Center
- **fxtwitter** (X numbers), **yt-dlp** (YouTube), signed-out LinkedIn post pages
- **SpyFu** (free view): which searches rivals pay for
- **Codex**: stickers, plus the leather and paper textures; a small magenta-key script and rembg for cut-outs
- **VocalCord**, my own Mac app running Breeze TTS 2: the cloned voice in the tour; Whisper to check it, Pedalboard to master it
- **Next.js 16, React 19, motion, Tailwind**, on GitHub and Vercel
- **PostHog**: visits, pages read, how much of the tour people hear, and AI reads of the notebook

## 1. Pulling data on Adaption

- 3 agents in parallel mapped programs and channels, the team's public profiles, and backlinks: 9 programs, 13 official accounts, 8 GitHub repos, about 80 sites mentioning Adaption
- 3 more ran a market scan, a head-to-head ranking matrix and audits of 9 sites (headers, robots.txt, llms.txt, sitemaps, JSON-LD); Adaption came out the best-built of the 9
- Counted every sitemap: Adaption 52 blog posts vs Together 274, Snorkel 317, Baseten 736
- Crawled adaptionlabs.ai (163 pages) and its docs (324 pages): 17 pages with no internal links, 24 of 52 posts missing from /blog, /invent-a-dataset missing from the sitemap
- Social numbers for 27 companies: X followers through fxtwitter, LinkedIn page followers where LinkedIn allowed it
- Staff posting, Clay as the benchmark: 4 agents, 425 searches, 271 LinkedIn posts by 162 people at 27 companies, each one opened to confirm author, date and likes

## 2. Checking how AI reads the site

- I gave an AI tool the Adaption homepage and asked what stops it being cited. It blamed JavaScript counters showing "0%"
- Claude checked every claim with curl, the site's /index.md and /llms.txt: 8 homepage numbers read "0" in the raw HTML and the AI copy, menu links don't exist until clicked, the homepage links nowhere near the blog
- Some of the AI's claims were wrong (the docs and the technical report do exist, they're just not linked), so only checked findings made the notebook
- Every AI crawler (GPTBot, ClaudeBot, PerplexityBot and others) gets the full page; the gaps are in what the page says
- The official MCP Registry has 0 servers for "adaption"
- No Search Console access, so indexing was checked from outside: status codes, canonicals, robots.txt, sitemap, internal links

## 3. Agents that failed until they had a browser

- The first agents had no real browser: Google's and Meta's ad libraries "could not be checked", Adaption's LinkedIn ads came out at about 24 (really 48), and SpyFu, Semrush and Similarweb blocked them
- Google's Ads Transparency Center: read with a small Python script
- LinkedIn's Ad Library blocked the fetch tool, Claude in Chrome worked until a burst got rate-limited, then Orca's browser, run slowly, finished it
- In the end: 25 companies (Adaption, 17 rivals, 7 frontier labs) checked on Google, LinkedIn and Meta, a link behind every count, LinkedIn searched by company ID so the counts are exact
- Ads over 30 days missed who's committed, so I redid everything for the past year too

## 4. Keywords

- Google doesn't publish what an advertiser bids on, so I read SpyFu's free view in the browser for Adaption and 8 rivals, and rivals' ad headlines, which usually repeat the search they target
- Adaption's top searches are "ai", "learn ai" and "ai for everyone", where the other advertisers are AI courses: that's paying for students
- Rivals spend far more, on buyer searches: Together about $50K a month, Fireworks $41K, CoreWeave $245K (SpyFu estimates)
- Saved as a Block, Replace, Add table, now the Google keywords page of the notebook

## 5. Creators

- YouTube: 27 yt-dlp searches on fine-tuning topics, 402 channels, then 76 checked on their 12 latest long videos (median views, pace, sponsors)
- X: about 70 candidates through fxtwitter, rival and product-company staff filtered out by bio
- LinkedIn: public post pages read signed out, never from my account
- Cost: median views times $30 to $60 per 1,000 views
- Ranked 29 creators who really teach fine-tuning, 10 of them in India or Southeast Asia

## 6. Building the notebook

- Next.js 16 with a real page-turn: every spread stays mounted, so a turning page shows the real page on its back
- Codex drew the stickers and textures on a flat magenta background, a small script keyed it out, rembg cut out 5 meme faces
- Tested in Orca's browser at laptop and phone sizes on every change; a review agent found 6 animation bugs, all fixed
- Public repo on GitHub, deployed to Vercel
- This page and /notebook.md exist because the notebook is a 3D book most AI tools can't read: AI assistants that open the site get the Markdown version

## 7. The voice

- A 3-minute tour in my voice, cloned with VocalCord, which I built: Breeze TTS 2 running locally, driven by Claude
- 37 lines, about 470 words; first the 4-bit model, then the 8-bit one for a closer match
- Whisper transcribed every render and was diffed against the script word by word; bad lines were re-rendered and spliced in
- Mastered with Pedalboard: 7% faster, one semitone deeper, EQ, de-essing, compression, -16 LUFS

## What failed and how I got round it

- LinkedIn's Ad Library blocked the fetch tool, then rate-limited Chrome: slowed down in Orca's browser
- Agents without a browser undercounted ads and got blocked by SEO tools: redone with a real browser
- LinkedIn name search is fuzzy ("adaption" returns 2,619 other companies' ads): searched by company ID
- LinkedIn company pages and profiles hit sign-up walls: used public post pages, left the rest marked "not read" instead of forcing it
- SpyFu returned empty to the fetch tool: read it in the browser
- Google site: searches and Bing CAPTCHAs blocked automated index checks: stopped there, no bypass
- The AI-written audit was partly wrong: checked every claim before using it
- The first ads pass covered only 30 days: added the past year
- Codex images have no transparency: magenta background plus a key-out script
- The first 8-bit voice came out at 243 words a minute: re-rendered, and the speed-up moved into mastering
`;
}
