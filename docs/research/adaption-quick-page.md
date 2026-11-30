# Adaption online: what works and what to fix

Checked 29 Nov 2026. Full data: `adaption-digital-presence-data.md` and `adaption-rival-ad-channels.html`.

## What Adaption does well

1. **SEO.** The best-built website for search of the 9 audited. #1 on Google for "AI training data platform", ahead of Scale AI at #14.
2. **Shipping.** 4 products in 2026 (Adaptive Data, AutoScientist, Invent a Dataset, Visualize), plus new features about every month.
3. **Programs.** 4 open programs (Startups, Research Grants, Public Sector, Ambassadors), hackathons across India and Southeast Asia, and a Discord with 2,592 members.

## What to fix

### 1. AEO: search is strong, but AI answers struggle to quote Adaption

| Problem | Fix |
|---|---|
| **Headline numbers read "0%".** The four big stats are animated counters. The raw HTML and Adaption's own copy for AI tools (`/index.md`) both say 0%. | Put the final numbers (82%, 242) in the HTML so the animation starts from them. |
| **No plain sentence saying what Adaption does.** Headings are slogans ("An Intelligence Platform That Adapts at Every Layer"). 58% of the homepage's words are a language list. | Add a 40–60 word "Adaption is…" paragraph under the main heading (`llms.txt` already says it well). Move the language list to `/languages`. |
| **Claims without proof.** "82% better data quality" has no method or source. The homepage doesn't link the docs or the technical report. Three value cards are images. | Link the 82% to a method page or the technical report. Turn the image cards into text. |
| **Loses its own category.** Trajectory is #1 for "continual learning platform". Adaption isn't in the top 10 for "what is continual learning". No glossary or "Adaption vs X" pages (Snorkel has 6, Tonic has a /vs page). | Write definition pages ("What is continual learning?") and comparison pages, answer-first. |
| **Too few pages to quote.** About 52 blog posts vs Prime Intellect 55, Fireworks 170, distil labs 197, Together 274, Snorkel 317, Baseten 736. | Every weekly update and both weekly datasets also become a blog post: 3 a week, about 150 a year. |
| **AI agents can't find it.** The MCP server isn't in the MCP Registry, Smithery or Glama. | List it in all three. |

### 2. Shipping: ships a lot, posts little

| Problem | Fix |
|---|---|
| **Posts only on launch day.** 7 staff posted 12 times in 90 days, mostly on launch days. | Ship an update every week and post it as daily content: one feature, demo or fix a day. Keep Hot Takes alongside. |
| **"We can build any dataset" is never shown.** | Invent 2 datasets every week: one useful (cancer markers, Alzheimer's brain scans, human ageing), one unusual (GTA 6 car crashes, people singing happy birthday). The best become community challenges. |
| **The founders' audience goes unused.** Sara Hooker has 65K LinkedIn followers, almost 5x the company page, and posted once in 90 days. Clay's co-founder has 68K and gets about 960 likes a post. | Founders post weekly. The researcher behind each update posts their own explainer (Shivalika Singh's got 225 likes, Adaption's best staff post). |

### 3. Programs: open, but waiting for people to come

| Problem | Fix |
|---|---|
| **Ambassadors aren't visible online.** | Rebuild for research students: credits for their research, like Codex's $100 for verified students, or credits to a university lab. In return, a short monthly update. Later, sell the university research program through those labs. |
| **The startup program waits for applications.** | Get into accelerator perk lists: YC, a16z speedrun, Techstars, Antler. |
| **Events reach only ML engineers.** | One event a month in NYC and one in Bengaluru (HQ is San Francisco; NYC already hosts the 3 Dec evening). Open to anyone building an AI product: "Need a dataset or a fine-tuned model? We automate it." |

### 4. Onboarding: new users are left to figure it out

| Problem | Fix |
|---|---|
| **New users aren't told they have 1,000 free credits.** | Show the credits on the first screen, with what they can do with them. |
| **No guided start.** After signup you have to discover everything yourself, so people drop. | Ask 2–3 quick questions (what are you building, which industry, which language), then go straight into Invent a Dataset with the answers filled in. Add a skip button for people who already know what they want. |
| **The first result takes too long.** Everyone starts from a blank page. | Keep ready-made sample datasets (the 2 weekly datasets can be these). One click opens one, so users see a result in minutes. |
| **No next step after the first one.** | After the first dataset, prompt the next move: improve it with Adaptive Data, then train with AutoScientist. Email anyone who stops, on day 1, 3 and 7. |
| **Nobody knows where people drop.** | Track each onboarding step in PostHog (already installed). Watch two numbers: first dataset in the first session, and first training job within 7 days. |

### 5. Also found in the research

| Problem | Fix |
|---|---|
| **The free credits are invisible before signup too.** `/pricing` returns 404, and the site never mentions the 1,000 credits. distil labs advertises $200 free with no card; Together, Fireworks and Tinker publish prices. | A pricing page, and "1,000 free credits" on the homepage. |
| **Almost no proof.** About 1 customer story vs Together 22, Fireworks 22, Tonic 17, Snorkel 15. | One customer story a month, starting with AI Singapore and NCS. |
| **The referral program is hidden.** It's built into the app with no limit, but no public page mentions it. | A public referral page, and a prompt when users hit their credit limit. |
| **Small on X and YouTube.** X 11K vs Prime Intellect 90K and Unsloth 109K. YouTube has 46 subscribers. | Post the daily content on X too. Cut each weekly demo into a short video. |
| **Loose ends hurt search.** `adaptionlabs.com` is a separate site that doesn't redirect. `/contact-us` is a 404. Fortune, Forbes and CNBC mention Adaption without linking. | Redirect the .com, fix the 404, ask for the links. |

### 6. Ads

To be added.
