# Adaption paid ads blueprint: Google and LinkedIn

Checked 29 Nov 2026. Builds on `adaption-paid-ads-plan.html` (28 Nov), `adaption-paid-ads-research.md`, `adaption-rival-ad-channels.html` and `adaption-creators.html`. Numbers marked "assumption" need real account data.

## 0. Short version

1. **Run Google Search and LinkedIn only.** Skip X and Meta for now (section 3).
2. **Fix the basics first.** Add a conversion tag, landing pages per ad group, a /pricing page and the free-credit offer. Every live Google ad sends people to the homepage today.
3. **Google catches people already searching:** OpenAI fine-tuning migration (deadline 15 Dec), fine-tuning tasks, training data, and multilingual in India and Singapore.
4. **LinkedIn warms up named companies:** posts by founders, engineers and outside creators as Thought Leader Ads, then retargeting, then an inbox invite.
5. **Count activated orgs, not signups.** Free credits burn GPU, so cheap signups can be the most expensive.

## 1. Adaption today

### Google: 5 text ads, all live

Read from Google's Ads Transparency Center on 29 Nov 2026 ([see the ads](https://adstransparency.google.com/advertiser/AR02539676499280134145?region=anywhere)).

| # | Headline | Description | Shown URL | Last shown |
|---|---|---|---|---|
| 1 | Fine-Tune AI, Stay in Control, Fine-Tune AI on Regulated Data | "Tired of one-size-fits-all models? Fine-tune any base model into your own." Sitelinks: No ML Team? Fine-Tune Anyway, Fine-Tune an LLM Automatically, AutoScientist, Invent a Dataset | adaptionlabs.ai | 29 Nov |
| 2 | Build vs. Buy? Own Your AI, Not Sure How to Create an AI? Build A Custom AI Model | "Stay in control of your data, IP, and costs. Custom enterprise-grade AI. SOC 2 certified." | adaptionlabs.ai | 29 Nov |
| 3 | Train a Model You Own, Model Training, Automated | "Tuning data and training recipes by hand is slow. AutoScientist runs the experiments." Sitelinks: Start Training Your Model, Sign Up | adaptionlabs.ai | 28 Nov |
| 4 | Train AI Without Real Data, Training Data for Any Task | "Can't use real patient or customer data? Generate the training data without it." | adaptionlabs.ai/synthetic/data | 28 Nov |
| 5 | Self-Improving AI Systems, Update AI Without Retraining | "Retraining is slow and costly. Adaption adapts your data and automates the research loop." | adaptionlabs.ai | 28 Nov |

What's missing:
- **No landing pages.** Four ads show the homepage. Ad 4 shows `/synthetic/data`, which returns 404 if typed. That may only be a display path, so check the real final URL in the account.
- **No offer.** No ad mentions the 1,000 free credits, a price, or "start free".
- **No proof.** No numbers, apart from "SOC 2 certified".
- **No migration ad,** although OpenAI stops new fine-tuning jobs on 15 Dec.
- **No conversion tag on the site** (28 Nov audit), so Google doesn't know what a good click is.

### LinkedIn: 48 ads in 12 months, 4 in the last 30 days

Read from the LinkedIn Ad Library on 29 Nov 2026, newest 24 ([see the ads](https://www.linkedin.com/ad-library/search?companyIds=109279924)).

- **Formats:** 13 single-image, 10 video. No document ads, no Conversation Ads, no Lead Gen Forms seen.
- **Thought Leader Ads:** 3 already, 2 of them from an outside person.
  - Ben Rycroft (Senior GTM Engineer at Ironclad): "JPMorgan priced out frontier intelligence…" and "Five of Ramp's ten fastest-trending software vendors…".
  - Sudip Roy (co-founder): the Southeast Asia languages post.
- **Messages:**
  - Launches: Invent a Dataset, Visualize, AI Singapore.
  - AutoScientist: "Fewer than 1,000 people… know how to build frontier AI", "Frontier AI Training Without a Frontier Team".
  - Token costs: "Phase 3: the token hangover".
  - The AutoScientist Challenge ($50,000 in prizes, 10 categories, 4 weeks).
- **Button:** "Learn more" on almost every ad. None says "Start free" or mentions credits.
- **Pace:** only 4 ads in the last 30 days. Rivals ran 114 (Together), 158 (Baseten), 412 (CoreWeave) and 741 (Fireworks) in the same period.

### Meta and X

- **Meta:** 0 ads (the page exists).
- **X:** no ads, and no X pixel on the site.

## 2. Competitors and frontier labs

### Who advertises where

Ad libraries, read 28 Nov 2026. Google = all time. LinkedIn = last 12 months (last 30 days in brackets). Full table with links: `adaption-rival-ad-channels.html`.

| Company | Google | LinkedIn | Meta | What they push |
|---|---|---|---|---|
| **Adaption** | 5 | 48 (4) | 0 | Own your model, AutoScientist, training data |
| **Direct rivals** | | | | |
| Prime Intellect | 100–200 (54 live) | 0 | 0 | "Fine-Tune Open-Source LLMs" (since 12 Nov), "Own Your Intelligence", ads on Groq, DeepInfra, TensorWave and Together AI names |
| Trajectory | 3 (none live) | 0 | ~4 (none live) | Nothing live |
| Applied Compute, distil labs, PerceptEye | 0 | 0–4 | — | Nothing live |
| CoreWeave (with OpenPipe) | 200–300 | 2,418 (412) | ~3 | GPU cloud, some job ads |
| **Infrastructure** | | | | |
| Together AI (partner) | 200–300 | 314 (114) | ~32 | Cheap OpenAI-compatible inference |
| Fireworks AI | 100–200 | 935 (741) | ~25 | Inference, AI coding |
| Baseten | 100–200 | 398 (158) | ~110 | Inference, 29 video ads on Google |
| Modal | 10 | 55 (9) | — | Serverless GPUs |
| Tinker, Unsloth, Predibase | 0 | 0 | — | Nothing |
| **Data rivals** | | | | |
| Tonic.ai | 100–200 | 171 (30) | ~26 | Synthetic test data, on the same searches as Adaption's ad 4 |
| Snorkel AI | 45 | 275 (10) | 0 | Gated data reports |
| **Frontier labs** | | | | |
| OpenAI | 40,000–50,000 | 2,025 (77) | ~19,000 | ChatGPT, mostly consumer |
| Anthropic | 2,000–3,000 | 1,144 (60) | ~1,700 | Claude |
| xAI | 2,000–3,000 | 3,174 (2,138) | ~5,000 | Grok |
| Cohere | 300–400 | 1,406 (741) | ~260 | Enterprise AI, aimed at the buyers Adaption wants on LinkedIn |
| Mistral | 32 (since 17 Oct) | 406 (120) | 0 | Enterprise AI |

### What it means

- **Fine-tuning searches have one paid rival,** Prime Intellect, since 12 Nov. Migration searches ("openai fine-tuning alternative") have none.
- **The inference clouds own inference keywords.** Don't fight them there.
- **On LinkedIn, Cohere and Mistral target Adaption's enterprise buyers.** Adaption's edge there is people (founders, researchers), not volume.
- **Frontier labs sell chat apps,** not fine-tuning. Their spend doesn't compete for the same searches.
- **Most rivals already promote their people's posts.** Clay, Together, Modal, Cohere, Mistral, Tonic, CoreWeave and Snorkel all run Thought Leader Ads. Clay promotes 21 people, 6 of them outsiders, and pays creators in credits plus ad spend on their own posts.

### What their best ads do

The libraries don't show clicks or sales. "Best" here means the advertiser kept paying: long runs, high reach, or many copies. LinkedIn shows dates and reach only for ads served in the EU. Full detail, with library links: `adaption-best-ads-research.md`.

| Ad | Platform, format | Ran | Reach | Why it works |
|---|---|---|---|---|
| Modal: "Kimi K3 is live on Modal with 460 TPS on release day" ([ad](https://www.linkedin.com/ad-library/detail/1526220096)) | LinkedIn video | 28 Jul to 14 Aug 2026 | 500k–1M (much of it cheap countries: Turkey 8%, Egypt 8%) | Hits a model launch on the day, with one hard number and "$30 free" |
| Clay: "Most GTM stacks weren't built for Europe…" ([ad](https://www.linkedin.com/ad-library/detail/1362791966)) | LinkedIn image | 6 Mar to 29 Jul 2026 (146 days) | 200k–300k | Names a regional pain. The same frame fits "training data wasn't built for Tamil or Bahasa". |
| Baseten: "A guide to evaluating open models for coding agents" ([ad](https://www.linkedin.com/ad-library/detail/1624871114)) | LinkedIn document | 3 to 29 Nov 2026, live | 100k–150k | A useful free asset for the reader's exact job |
| Snorkel: "We analyzed 740 frontier-model trajectories… get the sample data" ([ad](https://www.linkedin.com/ad-library/detail/1626505996)) | LinkedIn carousel | 18 Sep to 4 Nov 2026 | 100k–150k | Original data plus a free sample |
| Together: "Hedra cut cloud costs 60%. Decagon achieved 6× cost reduction per turn." ([ad](https://www.linkedin.com/ad-library/detail/1703487396)) | LinkedIn image | Jul to Nov 2026, 26 copies | 1k–5k (EU copy) | Two named customers, two numbers, no adjectives |
| Together: Hassan El Mghari launching "Together Link" ([ad](https://www.linkedin.com/ad-library/detail/1633450636)) | LinkedIn Thought Leader Ad | 6 Oct to 29 Nov 2026, live | 10k–20k | An engineer launching his own tool reads as news, not an ad |
| Clay: named-sender inbox ad ("Saw you're running RevOps at…") ([ad](https://www.linkedin.com/ad-library/detail/1565459866)) | LinkedIn message ad | Sep to Nov 2026 (US, dates estimated) | not shown | Role personalization plus peer logos, from a person |
| Prime Intellect: "Together AI Alternative, Together AI vs Prime Intellect" ([ad](https://adstransparency.google.com/advertiser/AR16680135969445249025/creative/CR00076822370626568193?region=anywhere)) | Google search | live in last 30 days | not shown | Catches people already shopping for a rival |
| Fireworks: "GLM 4.6 from Z.ai is now Live" ([ad](https://adstransparency.google.com/advertiser/AR13253488851697008641/creative/CR00692517211092287489?region=anywhere)) | Google search | early 2026 to 29 Nov | not shown | Model-name searches keep coming long after launch |
| Baseten: "Fastest, most accurate Whisper, 1/5 the price of OpenAI" ([ad](https://adstransparency.google.com/advertiser/AR16248902741617803265/creative/CR10486016710195281921?region=anywhere)) | Google search | early 2026 to 29 Nov | not shown | A price comparison against the default choice |
| CoreWeave: "Starting at $2.23/hr" ([ad](https://adstransparency.google.com/advertiser/AR05210666839041900545/creative/CR03388736944665001985?region=anywhere)) | Google search | early 2026 to 29 Nov | not shown | Price in the headline filters the click |

**Watch:** Tonic now runs "Synthetic Data for LLMs… From a prompt to a dataset" on Google ([ad](https://adstransparency.google.com/advertiser/AR11381757256744828929/creative/CR07067227716151410689?region=anywhere)). That's Invent a Dataset's pitch, on the same searches as Adaption's "Train AI Without Real Data" ad.

**Patterns to copy**
- **Google:**
  - Name the rival ("X alternative", "X vs Y", never the bare brand).
  - Put new open-model names in headlines in launch week.
  - Remove friction in the headline ("Try free, no card", "No minimums").
  - Mirror the exact search ("Synthetic Data for LLMs").
  - Add one checkable technical line.
  - Run native-language ads per market, as Mistral does in French and German.
  - Keep one evergreen ad running while rotating the rest.
- **LinkedIn:**
  - Lead with a customer number.
  - Hit launch day.
  - Name a regional gap.
  - Give away a useful asset (a guide, sample data).
  - "Keep your tool, change the bill."
  - Let engineers and founders carry the message.
  - Make many copies of one message instead of many messages.

**Avoid**
- Abstract brand lines with no claim, like Cohere's "Your AI. Your rules."
- Video Thought Leader Ads for clicks.
- "Book a demo" buttons for engineers.
- Bare rival brand terms.
- Trusting Google's "ad strength" score.

## 3. Why Google and LinkedIn, and not X or Meta

| Platform | Use? | Why |
|---|---|---|
| **Google Search** | Yes, core | People type the problem. Intent is highest, and fine-tuning and migration searches have almost no paid rivals. |
| **LinkedIn** | Yes | The only platform that targets by company, job function, skills and seniority. Adaption already has the tag on the site, 48 ads of history, and founders with big audiences (Sara Hooker 65K). |
| **X** | No | No job or skill targeting. "Optimized Targeting" is on by default and serves ads outside your choices. Bot traffic is a common complaint. Heavy AI users often pay for Premium, which shows fewer ads. X's ad revenue fell (H1 2026 $710M vs $870M). Better used organically: founders and engineers post, the company reposts. |
| **Meta** | No | No job or skill targeting, and it needs a steady stream of new creative. Direct rivals don't use it (Prime Intellect 0, Trajectory nothing live). The inference clouds do, for cheap reach. Revisit later only for retargeting site visitors with creator videos. |

## 4. Things to keep in mind

### Before any money moves

1. **Tracking.** Add a Google Ads conversion tag with enhanced conversions, and keep the LinkedIn Insight Tag. Send back 4 server events with click IDs: signup_verified, activated (first job within 7 days), first_purchase and SQL (from HubSpot). Use the Data Manager API for Google and the Conversions API for LinkedIn. Turn on Consent Mode v2 for the EEA and UK.
2. **Landing pages.** One page per ad group, one button ("Start free"). Ship `/pricing` (404 today) and an OpenAI migration page. Developer pages should look like docs, code first. Keep "Book a demo" for enterprise pages only.
3. **Make the offer visible.** "1,000 free credits" on the ad, the landing page and the first screen after signup.
4. **Protect the credits.** Verify email before credits, block disposable email domains, and give half the credits at signup and half after the first finished job.
5. **Fix the site issues that hurt ads too.** Homepage numbers read "0" without JavaScript, and `/pricing` and `/contact-us` are 404s. Google judges landing-page experience.

### While running

6. **Bid on activated orgs, not signups.** Signups find students and credit farmers. Until activations reach 30 a month, bid on verified signups with a value (about $60, an assumption).
7. **Wait before judging.** Read a channel after about 50 conversions or 2 weeks. Enterprise pipeline on LinkedIn needs 6–8 weeks.
8. **Watch the defaults.** Google turns on AI Max, final URL expansion and Search Partners by itself. LinkedIn turns on Audience Network and Audience Expansion by default.
9. **Deadlines.**
   - OpenAI stops new self-serve fine-tuning jobs on 15 Dec 2026, and fine-tuned GPT-4o and 4.1 models stop on 14 Jan 2027. That's the window for the migration campaign.
   - NeurIPS (6–13 Dec) and the holidays distort results. Cut budgets about 30% from 20 Dec to 2 Jan, except migration.
10. **Relationships.**
    - No "Together AI alternative" ads: Together is a partner and shares an investor.
    - Prime Intellect's "Own Your Intelligence" is close to Adaption's "own your AI", so keep wording distinct.
11. **Claims.** Every number in an ad (82%, +35%, 242 languages) needs a page that backs it, plus founder approval.
12. **Brand ads.** Keep the brand budget small and run a holdout in one country, or brand ads take credit for people who'd come anyway.

## 5. Settings

### Google Ads

**Account**

| Setting | Value |
|---|---|
| Auto-apply recommendations | Off |
| Automatically created assets | Off. Leaving it on triggers the AI Max auto-upgrade. |
| Conversions | Primary: `activated` (or `signup_verified` with a value until 30+ activations a month). Secondary: signups, pricing views, SQL. |
| Enhanced conversions | On |
| Offline conversions | Through the Data Manager API (required for new setups since 15 Jun 2026) |
| Customer Match | Exclusion only (targeting needs $50K+ lifetime spend) |

**Campaigns:** keep them few so each gets enough conversions to learn.

| Campaign | Ad groups | Where | Landing page |
|---|---|---|---|
| 1. Brand | "adaption", "adaption labs", "adaptionlabs", "autoscientist" | All | Homepage, signup |
| 2. OpenAI migration (until 14 Jan) | "openai fine tuning alternative", "openai fine tuning deprecated", "migrate fine tuned model" | US, UK, CA, EU, AU, SG, IN | Migration page |
| 3. Train your own model | Fine-tune tasks ("fine-tune llama on my data", "fine-tuning api"), no ML team ("train custom llm without ml team"), training data ("generate training data", "synthetic training data for llm") | US, UK, CA, EU, AU | One page per ad group |
| 4. Multilingual (India and Southeast Asia) | "hindi training dataset", "low resource language llm", "multilingual fine tuning" | IN, SG, ID, MY, PH, VN | Languages page, Startups program |

**Campaign settings**

| Setting | Value |
|---|---|
| Networks | Search only. Search Partners off, Display off. |
| Locations | "Presence: people in or regularly in your locations", not "interest" |
| AI Max | Off at the start. Google now claims +27% conversions (its own figure, up from 7%). But one agency found 99% of AI Max search-term impressions in lead-gen accounts had no conversions. Test it later as a 50/50 experiment, once 30+ activations a month flow back. |
| Final URL expansion | Off |
| Match types | Exact and phrase only at first. In one B2B account ($1.3M spend), broad match gave the cheapest leads but exact returned 4x the pipeline per dollar. Test: if a keyword still makes sense without the word "AI", keep it. |
| Bidding | Maximize conversions, no target. Add target CPA only after 30–50 conversions a month. Since 17 Aug 2026, budget-limited campaigns spend up to the target, so don't set a loose one. |
| Budget | Monthly ÷ 30.4 per day |
| Ads | 2 responsive search ads per ad group (the second adds about 6.6% conversions). Headlines under 20 characters where possible, sentence case, descriptions of 61–70 characters. Pin only the keyword headline. Ignore "ad strength": in 2026 studies, "Excellent" ads had the worst cost per conversion. |
| Assets | Sitelinks (Quickstart, Docs, Pricing, Free credits), callouts ("1,000 free credits", "242 languages", "SOC 2", "Download your weights"), structured snippets (Models) |

**Starter negative keywords:** free course, tutorial, jobs, salary, careers, colab, notebook, pdf, github, login, what is, meaning, certification, internship. "Free" alone stays allowed, since the offer is free credits.

**Ad copy rules**
- One checkable claim per ad: "1,000 free credits", "Download your weights", "242 languages".
- Say the task, not the slogan: "Fine-tune Llama on your data" beats "Self-Improving AI Systems".
- The headline matches the search, and the landing page matches the headline.

**Kill and scale:** scale a campaign under $300 per activated org (assumption). Kill one with no path to $300 after 4 weeks.

### LinkedIn

**Account**

| Setting | Value |
|---|---|
| Insight Tag | Already on the site. Add Conversions API events for MQL and SQL through HubSpot. |
| Retargeting audiences | Site visitors (all, docs, pricing), video viewers 50%+, company page engagers, Thought Leader Ad engagers, lead form openers |
| Company list | 300–1,000 target accounts from HubSpot plus site visitor data. An audience needs 300 matched members to serve. |
| Exclusions | Customers, employees, rival employees, seniority "Unpaid" and "Training", job seekers (careers-page visitors) |

**Campaign settings**

| Setting | Value |
|---|---|
| Audience Network | Off |
| Audience Expansion | Off |
| Bidding | Manual. Maximum delivery cost about 2x per click across 90 accounts. |
| Targeting logic | Same box = OR, separate boxes = AND. Use skills and job function, not job titles (titles cost 28–38% more). |
| Locations | US, Canada, UK, EU, Singapore, India. APAC costs about $16.60 per 1,000 impressions vs $84 in the US. |
| Minimum | $10 a day per campaign. About $5K a month is a test budget, $10K a working program. |
| Frequency | Check at account level, not campaign level. Fatigue follows frequency, not time: an audience under 10,000 burns a creative in about 14 days, one of 100,000 in about 53. |
| Seniority filter | Always set one. It's free: campaigns without one paid the most per click. |

**Two audiences**

| Audience | Box 1 (AND) | Box 2 (AND) | Box 3 | Size |
|---|---|---|---|---|
| Self-serve AI engineers | Job function: Engineering, Research, IT | Skills: Machine Learning, Deep Learning, LLMs, NLP, PyTorch, Hugging Face, MLOps | Seniority: Entry, Senior | 50K–300K |
| Enterprise ML leads | Company list (target accounts) | Job function: Engineering, Research, IT, or skills as above | Seniority: Manager, Director, VP, CXO | 5K–20K |

**Sequence:** warm up, retarget, then ask.

1. **Warm up:** Thought Leader Ads from founders, researchers and outside creators (section 7), on the engagement goal. That goal gets cheaper landing-page clicks than the same post from the company page.
   - Use image posts, not video: about $13.51 vs $32.34 per landing-page click.
   - The author explains about 67% of engagement, so test many authors and cut weak ones fast.
2. **Retarget engagers:** a demo video (Invent a Dataset or AutoScientist), on the website-visits goal, to signup or docs.
3. **Ask (enterprise only):** a Conversation Ad to engagers, inviting them to a roundtable or a call. Demo leads from the inbox cost about $175–365 vs $350+ from the feed. Lead Gen Forms cut cost per lead by about 55%, so use them for enterprise, never a gated PDF for developers.

**Formats to add:**
- **Document ads:** the Invent tech report as a document, with a link to try it.
- **Conversation Ads:** for enterprise invites (one per member every 30 days, and EEA members only if they opted in).
- **More Thought Leader Ads:** from staff and users, not just the company page.

**Kill and scale:** a target of $2,000 per SQL (enterprise benchmarks run $2,000–6,000). Read it at weeks 6–8.

**What each LinkedIn format costs** (Kiin agency panel, Sep 2025 to Sep 2026, landing-page clicks only)

| Format | Landing-page CTR | Cost per landing-page click | Cost per lead (content / demo) |
|---|---|---|---|
| Single image | 0.37% | $13.63 | $189 / $600 |
| Carousel | 0.34% | $14.01 | n/a |
| Video | 0.12% | $33.68 | $119 / $283 |
| Document | 0.06% | $101 | $180 / n/a |
| Thought Leader Ad, image | 0.30% | $25.02 | $94 / $1,025 |
| Thought Leader Ad, video | 0.08% | $73.56 | n/a |
| Conversation ad | inbox, 41% open | n/a | $35 / $365 |
| Message ad | inbox, 50% open | n/a | $56 / $175 |

### Ad concepts

Each one copies a pattern from section 2. Confirm every date, number and customer name before launch.

**Google**

| # | Campaign | Keywords | Headlines | Description | Landing page |
|---|---|---|---|---|---|
| G1 | OpenAI migration (copies "keep your tool" and "swap your base URL") | openai fine-tuning alternative, openai fine tuning deprecated, migrate fine-tuned gpt-4o | "Leaving OpenAI Fine-Tuning?", "Keep Your Data, Own Weights", "1,000 Free Credits to Start" | "OpenAI stops new fine-tuning jobs on 15 Dec. Move your JSONL and train an open model." | Migration page (to build) |
| G2 | Synthetic training data, against Tonic | synthetic training data, synthetic data for llm, generate training dataset | "Synthetic Data for LLMs", "Describe It. Get a Dataset.", "Free to Start, No Card" | "Invent a Dataset turns a one-line description into training data you can fine-tune on." | Invent a Dataset page, prompt box first |
| G3 | Rival alternatives (copies Prime Intellect and Baseten) | predibase alternative, openpipe alternative, fireworks fine-tuning alternative. **Never Together AI** (partner). | "Fine-Tune Without an ML Team", "Pay per Job, No Minimums" | "AutoScientist runs the training experiments and evals for you. You keep the weights." | One comparison page per rival. Legal check before using rival names in ad text. |
| G4 | Multilingual, India and Southeast Asia (copies Mistral's native-language ads) | multilingual llm fine-tuning, fine-tune llm hindi, indic language dataset, bahasa indonesia llm | "Train AI in 242 Languages", "Hindi, Tamil, Bahasa, Thai" | "Create training data for low-resource languages, then fine-tune an open model." | A page per language family with a sample dataset |
| G5 | New open models (copies "Kimi K3 API", "RL Post-Training for GLM 5.3") | fine-tune qwen, fine-tune glm 5, fine tune deepseek v4, rl post-training, plus each new model in launch week | "Fine-Tune Qwen on Your Data", "Download Your Weights" | "AutoScientist picks the recipe, runs the experiments and reports evals on your task." | Docs-style quickstart per model. Swap the model name within a day of each launch. |

**LinkedIn**

| # | Format | Audience | Hook | Button or link |
|---|---|---|---|---|
| L1 | Founder Thought Leader Ad, image (Sara Hooker) | ML skills, Engineering or Research, Senior+, US, India, Singapore | "We trained models on data we invented from a one-line description. Here's where it beat real data, and where it didn't." | Tech report and free-credits link in the last line |
| L2 | Document ad: OpenAI migration guide (copies Baseten's guide) | Target accounts, Director+, plus site visitors | "OpenAI fine-tuning ends for new jobs on 15 Dec. A 12-page guide to moving your fine-tunes to open models you own." | Lead form, 3 fields, no phone (a phone field raises cost per lead 135%) |
| L3 | Sample-dataset carousel (copies Snorkel and Clay's regional opener) | AI engineers in India, Singapore, Indonesia, Philippines, plus US multilingual teams | "Most training data wasn't built for Tamil, Bahasa or Tagalog. We generated 10,000 support conversations in each." (needs a real dataset) | Ungated sample, then "Train on it free" |
| L4 | Message ad from a named Adaption person, warm audiences only (copies Clay) | Target-account people who engaged with L1 or L2, or visited in 90 days | "Saw you lead ML at %COMPANYNAME%. Teams at [real customers] turn their docs into training data and keep the weights. Worth 20 minutes on your own data?" | "Book a working session", "Send me the tech report" |
| L5 | Engineer and creator Thought Leader Ads (copies Together's DevEx posts and Clay's paid creators) | AI engineer skills, Entry to Senior | "I typed 'angry support tickets in Tagalog' into Invent a Dataset and had 5,000 training rows in N minutes." (real timings) | Signup link with 1,000 free credits, one tracked link per author |

## 6. Tech influencers to reach out to

The full plan, with outreach message, brief, tracking and disclosure rules, is in `adaption-influencer-ugc-plan.md`.

29 creators, all checked against their own bios. None works at a rival, a frontier lab or an AI product company. Audience sizes were read on 29 Nov 2026. Rates marked "est." are estimates from 2026 benchmarks. Ask each creator.

**Rules for the ads side**
- **LinkedIn:** any creator's original public post can run as a Thought Leader Ad once they approve it inside LinkedIn. They can revoke at any time.
  - Reposts can't run.
  - Neither can authors in EU (DMA) countries. So pay EU creators for organic posts only.
- **Google:** a creator's YouTube video can run in Demand Gen once it's linked to Adaption's Google Ads account. This is open to every advertiser since June 2026. Getting usage rights in writing is Adaption's job.
- **Brief:** pay creators to build something real with Adaption as one tool, not to read a script. Clerk's product-only videos did nothing. Real builds lifted YouTube signups 30%.

### Macro (100K+)

| Creator | Where | Audience | Rate | Region | Why |
|---|---|---|---|---|---|
| Santiago Valdarrama | X, LinkedIn | X 457K, LinkedIn 124K | **Public:** $1,200 quote post, $2,100 post, $4,200 video | US | Top pick for X and LinkedIn |
| Daily Dose of Data Science (Akshay Pachaar, Avi Chawla) | X, LinkedIn, newsletter | X 293K + 81K, LinkedIn 183K + 179K, newsletter ~100K | Ask | India (unverified) | LLM, RAG and fine-tuning tutorials. One deal covers both people and the newsletter. |
| Krish Naik | YouTube, LinkedIn | YouTube 1.54M, LinkedIn 416K | Est. $740–1,480 | Bengaluru | His Llama 2 fine-tuning tutorial has 248K views |
| codebasics (Dhaval Patel) | YouTube, LinkedIn | YouTube 1.59M, LinkedIn 254K | Est. $1,270–2,540 | India, US | Fine-tuning crash course, ranks in 14 of 27 fine-tuning searches |
| CampusX (Nitish Singh) | YouTube | 784K | Est. $1,160–2,310 | India (Hindi) | Deep learning and LLM courses in Hindi |
| Piyush Garg | YouTube, X | YouTube 430K, X 39K | Est. $1,270–2,540 | India | Agents and MCP audience. Weaker fit. Has his own product, so check for overlap. |
| Sam Witteveen | YouTube, X | YouTube 144K, X 23K | Est. $1,630–3,260 | Singapore, SF | LoRA and fine-tuning videos (196K, 61K) |
| Aurimas Griciūnas | LinkedIn, newsletter | LinkedIn 191K | Est. €960 | Lithuania (**EU, no TLA**) | LLM systems |
| Aishwarya Naresh Reganti | LinkedIn, YouTube | LinkedIn 134K, YouTube 24K | Est. €960 a post | San Francisco | Enterprise AI engineering |
| Paul Iusztin | LinkedIn, newsletter | LinkedIn 117K | Est. €960 | Romania (unverified, EU) | Co-author of the LLM Engineer's Handbook |
| Brij Kishore Pandey | LinkedIn | 743K | Ask | US | Enterprise AI architects, fits the enterprise plan |
| Sebastian Raschka | X, LinkedIn, newsletter | X 544K, LinkedIn 280K | Collaborate, don't sponsor | US | The most trusted "LLM from scratch" teacher. Ask for a guest notebook or review. |
| AlphaSignal | Newsletter, X | ~200K–350K readers | **Public:** $6K main, $3K secondary, $10K dedicated | SF | AI developer newsletter, fits launches and the hackathon |
| Rohan Paul | X, newsletter | X 162K | Ask | Unverified | Daily papers and models |
| MilerDev | YouTube | 198K | Est. $260–520 | Thailand | Thai LLM and fine-tuning explainers |
| Vizuara | YouTube | 233K | Est. $290–570 | India | Pre-training Gemma 3 from scratch |
| Shaw Talebi | YouTube | 103K | Est. $60–110 for a new video | US | Old fine-tuning video still gets found (585K). Buy a pinned link on it. |

### Mid (10K–100K)

| Creator | Where | Audience | Rate | Region | Why |
|---|---|---|---|---|---|
| Neural Breakdown with AVB | YouTube | 40K | Est. $820–1,650 | Unverified | "Finetune LLMs to teach them anything" (169K) |
| Julia Turc | YouTube, X | YouTube 87K, X 28K | Est. $1,490–2,980 | SF | LoRA and GRPO explainers. **Fireworks sponsored her 25 Oct video**, so ask about exclusivity. |
| Deep Learning with Yacine | YouTube | 46K | Est. $380–760 | Unverified | DeepSeek R1, GRPO and SFT explainers |
| Pau Labarta Bajo | X, LinkedIn | X 80K, LinkedIn 71K | Est. €960 | Spain (unverified, EU) | Posted that nobody explains how to generate the data, which is Adaptive Data's pitch |
| Sumanth P | X, LinkedIn | X 78K, LinkedIn 95K | Ask | India (unverified) | Open-source AI tutorials. Takes paid posts. |
| DataTalks.Club | Newsletter, Slack | 130K+ newsletter | **Public:** €1,500, €2,500 dedicated | Berlin | Free LLM course. Pitch Adaption as one module. Nebius is current partner, ask about exclusivity. |
| Mì AI | YouTube | 53K | Est. $70–140 | Vietnam | Vietnamese fine-tuning tutorials |
| Poo Kuan Hoong | LinkedIn, X | LinkedIn 16K | Est. €450, or pay in credits | Malaysia | Runs GenAI and AWS AI/ML meetups in Kuala Lumpur |
| Oumayma Essarhi | LinkedIn | 12.7K | Credits + €450 | Morocco | Already an Adaption ambassador who runs workshops |

### Micro (under 10K, high engagement)

| Creator | Where | Audience | Rate | Region | Why |
|---|---|---|---|---|---|
| Bhavishya Bharadwaj | LinkedIn | 9.1K | Credits + €250 | India | Ambassador, "Zero to Fine-Tuned Model" workshops |
| Asad Ullah Dogar | LinkedIn | 4.1K | Credits + €188 | Pakistan | Won 1st in Finance at AutoScientist. Ambassador. |
| Jainam Shah | LinkedIn | 1.1K | Credits + €188 | Canada | Three hackathon wins, including Adaption's. 5.9% engagement. |

**Month 1, about $3,000:**
- One build video from AVB (~$1,200) or Sam Witteveen.
- A quote post from Santiago ($1,200).
- Three micro creators, paid in credits plus about €200 each.

**Month 2:** a Hindi build with CampusX or Krish Naik, plus cheap tests with MilerDev and Mì AI. Ask each creator for their audience split by country before paying.

**Price benchmarks (2026):**
- YouTube integration: $800–1,800 under 25K views, $2,500–5,000 at 25–100K.
- LinkedIn post: median €313, €960 at 50K+ followers.
- Using the content as ads adds 30–100% to the fee.

**Tracking:** one UTM link and one credit code per creator (like `AVB1000`), judged on activated orgs within 30 days.

## 7. People whose posts we can run as ads

### Ready now (original posts, verified signed out on 29 Nov 2026)

| Post | Author | Date | Likes | Use it for |
|---|---|---|---|---|
| [Patra, an Odia model](https://www.linkedin.com/posts/maheswar-sah00_adaptiveintelligence-hackculture-share-7531071314246234112-Qa9b) | Maheswar Sahoo, hackathon entrant (865 followers) | 24 Nov | 14 | **The best ad found.** A 2B model's wrong numbers fell from 20.1 to 0.7 per 100 answers on Odisha government notices, matching GLM-5.2. India, public sector, 242 languages. Confirm the numbers with him first. |
| [Invent a Dataset tech report](https://www.linkedin.com/posts/shivalika-singh_excited-to-share-our-technical-report-on-activity-7511466610096939008-jhHb) | Shivalika Singh, staff | 1 Oct | 225 | Research proof for ML researchers |
| [Ambassador recruiting](https://www.linkedin.com/posts/sararosehooker_if-your-a-rising-ai-researcher-or-builder-activity-7452367763647385600-kPzt) | Sara Hooker, CEO (65K) | 21 Apr | 261 | Ambassador and student recruiting in India and Southeast Asia |
| [Invent a Dataset launch](https://www.linkedin.com/posts/sudip-roy-81a23b15_today-were-launching-invent-a-dataset-at-activity-7501330277667909632-fOHa) | Sudip Roy, CTO (14K) | 3 Sep | 97 | Product explainer from a founder |
| [AutoScientist workshop](https://www.linkedin.com/posts/oumayma-essarhi_last-thursday-as-an-adaption-ambassador-activity-7507852506807398400-3XFU) | Oumayma Essarhi, ambassador | 21 Sep | 75 | Community proof: a live demo |
| [HelaLM, a Sinhala model, 1st place](https://www.linkedin.com/posts/jainamshahh_super-happy-to-finally-share-this-helalm-activity-7483602530753486848-Rw0W) | Jainam Shah, winner | 16 Jul | 59 | The languages story, South Asia |
| ["A FASTag lane for AI"](https://www.linkedin.com/posts/bhavishyabharadwaj_theres-a-fastag-lane-for-ai-almost-nobody-activity-7513120661893115905-sv_f) | Bhavishya Bharadwaj, ambassador | 6 Oct | 59 | An Indian hook for top of funnel |
| [Invent tech report explainer](https://www.linkedin.com/posts/gbemileke-onilude-242ba8b2_invent-a-dataset-measuring-dataset-generation-activity-7511421337316454405-tp0E) | Gbemileke Onilude, staff | 1 Oct | 57 | A/B test against Shivalika's post |
| [1st in Finance at AutoScientist](https://www.linkedin.com/posts/asad-ullah-dogar_autoscientist-artificialintelligence-ai-activity-7498731238141177856-Cc4v) | Asad Ullah Dogar, winner | 27 Aug | 43 | Finance use case |
| [Challenge announcement, ₹3,00,000](https://www.linkedin.com/posts/gowrishhb5_hackculture-adaption-hackathon-activity-7530701104733388800--ODC) | Gowrish H B, outsider | 23 Nov | 9 | Hackathon sign-ups in India until 17 Dec |

Already running as ads: Ben Rycroft's 2 posts and Sudip Roy's Southeast Asia post (section 1).

**First tests:**
- Research proof: Shivalika vs Gbemileke.
- Builder result: Patra vs HelaLM.
- India and Southeast Asia: Patra and FASTag, aimed at developers in IN, SG, MY, ID, VN and TH.

### Can't run as they are

- **Reposts:** Parul Pandey (112K followers, ambassador post), Shreyas Aradhya (HackCulture founder), Sara Hooker's AutoScientist reposts and Sudip Roy's Invent API repost. Ask Parul and Shreyas for original posts. Parul is the highest-value ask. Check her employer before calling her independent.
- **Company Page posts:** HackCulture, 3SVK, NexFellow and Crane AI Labs. Thought Leader Ads take posts by people. Adaption should post its own version, and ask the organisers to post from their personal profiles.
- **No post yet:** Nachammai Palaniappan lists her Uncharted Data Challenge award but has no public post. Ask her to write one about her fraud model.

### Get more of these: the UGC engine

| Source | Ask | Reward |
|---|---|---|
| Hackathon entrants (closes 17 Dec) | A before and after number plus a 30-second screen recording, tagging Adaption | Weekly giveaways, credits, prizes |
| Past winners (7+) | "What I built next" posts | Credits, a judge seat at the next challenge |
| Ambassadors (7+, only 4 posting) | 2 posts a month, 1 workshop a quarter | Credits, event grants |
| Research-grant recipients | A results post within 60 days, written into the grant terms | Part of the grant |
| Startup-program members | A short case post: problem, number, model they now own | Extra credits |
| Discord (2,592) | Builds shared in a `#ship-it` channel | Build of the Week, office hours |

- **Build of the Week:** pick on Thursday, announce on Friday. Send the winner a Thought Leader Ad request the same day, and spend about $150–300 a week to run it.
- **Two dataset challenges every Monday:** one useful, one unusual. For example, Alzheimer's signs in speech transcripts (synthetic only) next to video-game car crashes. Leave brand names like GTA out of anything that may become an ad.
- **Credits for posts:** about 2,000 for a build post with a number, +1,000 with a demo video, 5,000 for a winner or for approving an ad request. These are placeholders for finance to set.
- **Disclosure:** every rewarded post turns on LinkedIn's "Brand partnership" label and says #ad. Pay for the post, never for praise; the FTC bans rewards that depend on a positive opinion.
- **Consent note:** a one-page note covers platforms, a 6-month term, cutdowns and revoking. Templates for posts, the consent note and a 45-second video are in `adaption-influencer-ugc-plan.md`.

## 8. Funnel

To be discussed later.

## 9. Money and how to read results

| | Month 1 | Judged on |
|---|---|---|
| Google Search | $7,500 | Cost per activated org (target ≤ $300, an assumption) |
| LinkedIn | $5,000 | Cost per SQL (target ≤ $2,000) |
| Creators and UGC | see section 6 | Activated orgs per creator, through one UTM link and one credit code each |

- **Source of truth:** PostHog plus HubSpot, plus a "How did you hear about us?" field at signup. Ad dashboards are only for steering bids, and they overclaim.
- **Every 2 weeks:** kill one thing, scale winners by 20–30%, launch one new test.
- **Holdouts:**
  - Pause brand ads in one country for 4 weeks.
  - Keep 20% of target accounts out of LinkedIn targeting and compare pipeline after 60–90 days.
