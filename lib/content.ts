// Site content lives here. Pages are plain for now, ready for new data.
//
// The whole site fits one screen with no scrolling, so keep text short.
// After adding words, check that each page still fits on a phone and a laptop.

export const site = {
  name: "Sarnavo",
  company: "Adaption Labs",
  title: "Sarnavo runs Adaption growth",
  /** The live site, for links that leave it (the Ask an AI prompt). */
  url: "https://sarnavo-runs-adaption-growth.vercel.app",
  /** The public repo: the code, and the research data in docs/research. */
  repo: "https://github.com/0xSarnavo/sarnavo-runs-adaption-growth",
};

// The diary's sections, in reading order. `name` is for screen readers and the browser tab.
// `pages` is how many phone pages the section splits into: each route lays out that many
// <Chunk>s, numbered from 0. `tab` is the word or two written on its sticky note.
export const sections: { href: string; name: string; pages: number; tab?: string }[] = [
  { href: "/", name: "What I found", pages: 4, tab: "Day 1 Fixes" },
  { href: "/plan", name: "What I'll do", pages: 6, tab: "Paid Ads" },
  { href: "/content", name: "Funnel", pages: 5, tab: "Funnel" },
];

// Spread 1, left: what Adaption already does well.
export const great = [
  { label: "SEO", line: "#1 for \u201cAI training data platform\u201d, ahead of Scale AI (#14)" },
  { label: "Shipping", line: "4 products in 2026, new features roughly monthly" },
  { label: "Programs", line: "4 open programs, hackathons in India and SE\u00a0Asia, 2,592 on Discord" },
];

// The issues and their fixes, by area, in the order I'd fix them: every area leads to a sale.
// A {name} token in a point shows that accelerator's logo (components/program-logos.tsx).
// Spread 1, left: each area's issues as short points. Spread 1, right ("Day 1 fixes"): every area's
// fixes, split over two phone pages (areas 1–2, then 3–4).
export const areas = [
  {
    label: "Onboarding flow",
    issues: [
      "New users are never told they have 1,000 free credits",
      "After signup you land on a page of options, nothing guides the first step",
    ],
    fixes: [
      "Show new users their 1,000 free credits up front, so they know they can try things out",
      "A free guided first run on prebuilt data for everyone, right now people spend credits just figuring out how things work",
      "Set up PostHog to see where people drop off, and email them based on where they stopped",
    ],
  },
  {
    label: "AEO",
    issues: [
      "AI tools don\u2019t run the site\u2019s code, so the homepage results read \u201c0%\u201d",
      "13 sitemap pages have no link from any other page, 5 more are only in click menus (check indexing in Search\u00a0Console)",
    ],
    fixes: [
      "The site\u2019s JavaScript hides key content from AI tools, 8 homepage numbers read \u201c0\u201d and the menu links don\u2019t exist until clicked, fix the counters and menus, link all 18 unlinked pages, list every post on /blog, then request indexing in Search\u00a0Console",
      "Too little content, ~52 blog posts vs Together 274, Snorkel 317, Baseten 736, and ~1 customer story vs 15\u201322, publish 3 posts a week, 1 customer story a month, \u201cvs\u201d pages, and get links from press and partners",
      "AI agents can\u2019t find the MCP server, list it in the Official MCP Registry, Smithery and Glama",
    ],
  },
  {
    label: "Programs",
    issues: [
      "The startup program waits for applications",
      "Ambassadors are hard to find and quiet, few people post or talk about being one",
      "Hackathons get little buzz, Adaption posted 0 times about its live Adaptive Intelligence Challenge in 30 days",
    ],
    fixes: [
      "Rebuild Ambassadors for research students, research credits for a short monthly update",
      "Post every hackathon from launch to winners, reshare the partner\u2019s posts",
      "A weekly Discord challenge on the 2 new datasets",
      "Get into {yc} {speedrun} {techstars} {antler} perk lists",
    ],
  },
  {
    label: "Socials",
    issues: [
      "Posts a third as much, 30 posts in 30 days vs Together\u00a0AI 95+, Baseten 95, CoreWeave 87",
      "Staff post only on launch days, at a startup everyone should be posting",
    ],
    fixes: [
      "Ship weekly, post one feature, demo or fix a day, keep Hot Takes",
      "Invent 2 datasets a week, one useful, one unusual, the best become community challenges",
      "Post the daily content on X, cut weekly demos into short videos",
    ],
  },
];

// Spread 2 ("Paid Ads"), left: "Current status" (Adaption's ads now, one sentence each), then
// "Rivals currently" (the top 5 rivals plus Cohere and Mistral, last 30 days and longer). A {name}
// token draws that logo in place of the word (components/program-logos.tsx). `[words](key)` links
// the words to sources[key] below (components/source-links.tsx). Sources: research/
// adaption-paid-ads-blueprint.md, adaption-rival-ad-channels.html, adaption-best-ads-research.md,
// adaption-creators.html, and an X and YouTube check on 30 Nov 2026.
export const adsToday = [
  {
    label: "{google}",
    href: "https://adstransparency.google.com/advertiser/AR02539676499280134145?region=anywhere",
    line: "5 text ads are live, headlined \u201cFine-Tune AI, Stay in Control\u201d, \u201cBuild vs. Buy? Own Your AI\u201d, \u201cTrain a Model You Own\u201d, \u201cTrain AI Without Real Data\u201d and \u201cSelf-Improving AI Systems\u201d",
  },
  {
    label: "{linkedin}",
    href: "https://www.linkedin.com/ad-library/search?companyIds=109279924",
    line: "48 ads ran in the past year but only 4 in the last 30 days, mostly image and video, plus 3 boosted people\u2019s posts",
  },
];

// Google counts are Google's own: ads seen live in the last 30 days, and all-time ranges (it gives
// no 1-year count). LinkedIn's past-year counts include some job ads for CoreWeave and Cohere.
export const rivalAds = [
  {
    label: "{google}",
    lead: "Fireworks and Together have the most ads live",
    points: [
      "Last 30 days: [Fireworks](gFireworks) 108 live, [Together](gTogether) 100, [Baseten](gBaseten) 71, [CoreWeave](gCoreWeave) 55, [Prime\u00a0Intellect](gPrime) 54, [Mistral](gMistral) 29",
      "All time: [Cohere](gCohere) 300\u2013400, Together and CoreWeave 200\u2013300, Fireworks, Baseten and Prime\u00a0Intellect 100\u2013200, Mistral 32, Baseten\u2019s [\u201cWhisper at 1/5 the price of OpenAI\u201d](gWhisper) has run 8+ months",
    ],
  },
  {
    label: "{linkedin}",
    lead: "Fireworks, Cohere and CoreWeave run the most",
    points: [
      "Last 30 days: [Fireworks](lFireworks) and [Cohere](lCohere) 741, [CoreWeave](lCoreWeave) 412, [Baseten](lBaseten) 158, [Mistral](lMistral) 120, [Together](lTogether) 114, [Tonic](lTonic) 30, best reach [Baseten\u2019s free guide](basetenGuide) at 100k\u2013150k",
      "Past year: CoreWeave 2,418, Cohere 1,406, Fireworks 935, Mistral 406, Baseten 398, Together 314, Tonic 171, best reach [Modal\u2019s Kimi K3 video](modalKimi) at 500k\u20131M",
    ],
  },
  {
    label: "Collaborations",
    lead: "Fireworks and Crusoe pay creators, Together boosts staff",
    points: [
      "Last 30 days: [Santiago Valdarrama](santiago) (457K on {x}) posted 4 times for Fireworks, 7\u20138K views each, Crusoe sponsored [NeuralNine\u2019s video](neuralNine) on {youtube} (73K views), Together boosted [a product lead\u2019s post](lTogether) to 20k\u201330k",
      "Past year: Fireworks sponsored [Julia Turc\u2019s LoRA video](juliaTurc) on {youtube}, 50K views",
    ],
  },
];

// Spread 2, right: content formats by reach and cost, recreated from the user's reference image
// (components/content-map.tsx). `dot` is the format's point and `icon_at` where its icon sits, as
// fractions of the plot (x from the left, y from the top); `side` is where the label goes.
export type ContentFormat = {
  label: string;
  cost: "$" | "$$" | "$$$";
  note: string;
  icon: "mic" | "drama" | "speech" | "handshake" | "laugh" | "phone" | "map" | "podcast";
  dot: [number, number];
  icon_at: [number, number];
  side: "left" | "right";
};

export const contentMap: ContentFormat[] = [
  { label: "Street interviews", cost: "$", note: "viral ceiling", icon: "mic", dot: [0.714, 0.176], icon_at: [0.751, 0.176], side: "right" },
  { label: "Skits", cost: "$$", note: "viral ceiling", icon: "drama", dot: [0.362, 0.411], icon_at: [0.334, 0.311], side: "left" },
  { label: "Founder talking head", cost: "$", note: "builds the brand", icon: "speech", dot: [0.521, 0.327], icon_at: [0.556, 0.327], side: "right" },
  { label: "Creator collabs", cost: "$$$", note: "borrowed reach", icon: "handshake", dot: [0.064, 0.434], icon_at: [0.099, 0.459], side: "right" },
  { label: "Meme edits", cost: "$", note: "viral, short-lived", icon: "laugh", dot: [0.769, 0.454], icon_at: [0.742, 0.477], side: "left" },
  { label: "Build-in-public vlog", cost: "$", note: "loyal following", icon: "phone", dot: [0.626, 0.626], icon_at: [0.665, 0.626], side: "right" },
  { label: "Map / data animation", cost: "$$", note: "very shareable", icon: "map", dot: [0.204, 0.669], icon_at: [0.241, 0.669], side: "right" },
  { label: "Podcast clips", cost: "$$", note: "steady reach", icon: "podcast", dot: [0.362, 0.904], icon_at: [0.4, 0.904], side: "right" },
];

// Spread 2, right: the next Google keywords, from the user's table, as three comma lines of quoted
// searches. Hovering (or tapping) a search shows why: the table's who and why, in a few words.
const migrate = "No one runs it yet, run until 14\u00a0Jan, OpenAI stops new fine-tuning jobs on 15\u00a0Dec";
const languages = "No rival seen, for India and Southeast Asia";
const tonic = "Tonic runs it, its ad uses Invent a Dataset\u2019s pitch";
const newModels = "Baseten, Fireworks and Prime Intellect run it, swap in each new model in its launch week";
const alternative = "Prime Intellect\u2019s \u201calternative\u201d pattern, legal check first, never Together AI";

export const googleKeywords: { label: string; terms: { term: string; why: string }[] }[] = [
  {
    label: "Running now",
    terms: [
      { term: "ai", why: "Block, far too broad (115K a month, $3.09 a click)" },
      { term: "learn ai", why: "Block, students" },
      { term: "ai for everyone", why: "Block, a beginner course\u2019s name" },
      { term: "training ai", why: "Replace with \u201cai training data\u201d or \u201cllm training data\u201d ($9.69 a click)" },
      { term: "build ai", why: "Replace with \u201cbuild custom ai model\u201d, like ad 2" },
    ],
  },
  {
    label: "Others run",
    terms: [
      { term: "synthetic data for llm", why: tonic },
      { term: "synthetic training data", why: tonic },
      { term: "fine-tune open-source llms", why: "Prime Intellect runs it since 12\u00a0Nov, the only paid rival on fine-tuning" },
      { term: "fine-tune glm", why: newModels },
      { term: "fine-tune qwen", why: newModels },
      { term: "rl post-training", why: "Baseten runs it, technical buyers" },
      { term: "predibase alternative", why: alternative },
      { term: "openpipe alternative", why: alternative },
    ],
  },
  {
    label: "I\u2019ll add",
    terms: [
      { term: "openai fine tuning alternative", why: migrate },
      { term: "openai fine tuning deprecated", why: migrate },
      { term: "migrate fine tuned model", why: migrate },
      { term: "hindi training dataset", why: languages },
      { term: "low resource language llm", why: languages },
      { term: "multilingual fine tuning", why: languages },
    ],
  },
];

// Spread 2, right, under the content chart: creator marketing, one line for what rivals do and one for
// what we should do. No list of names: the user wants to be free to target any creator.
export const creatorMarketing = [
  {
    label: "What rivals do",
    line: "Fireworks pays [Santiago Valdarrama](santiago) on {x} and [Julia Turc](juliaTurc) on {youtube}, Crusoe sponsored [NeuralNine](neuralNine), Together boosts staff posts, Adaption pays no one yet",
  },
  {
    label: "What we should do",
    line: "pay creators to build something real with Adaption, in credits plus ad spend, then run the best posts as ads",
  },
  {
    label: "Creator suggestions",
    line: "[{x}](suggestX), [{linkedin}](suggestLinkedIn), [{youtube}](suggestYouTube)",
  },
];

// Spread 3, left: how it comes together. We can't make all the content, so the ads run on what
// creators, researchers and users post (the user's funnel point).
export const funnelFeed = ["Creator videos", "Researcher posts", "User builds", "Challenge entries", "Founder posts"];
// Each stage carries its own number. Budgets are the user's month-1 test; cost targets are estimates
// from research ($300 per activated org, $2,000 per qualified sales lead; research/adaption-paid-ads-
// plan.html). The $1M ARR pipeline is the user's own goal.
export const funnel = [
  {
    stage: "TOFU",
    job: "get seen",
    items: ["Creator videos", "boosted LinkedIn posts", "Google search ads"],
    target: "Month 1: {google} $7,500, {linkedin} $5,000, creators $3,000",
  },
  {
    stage: "MOFU",
    job: "get them to try",
    items: ["Demo video for engagers", "matching landing pages", "1,000 free credits"],
    target: "Target: about 35 active teams at $300 or less each",
  },
  {
    stage: "BOFU",
    job: "get them to stay",
    items: ["OpenAI migration ads", "LinkedIn call invites", "drop-off emails"],
    target: "Target: 2\u20133 qualified sales leads at $2,000 or less",
  },
];
export const funnelGoal = "Goal: get $1M ARR in pipeline (my own goal)";
export const funnelScale = "Months 2\u20133: double what hits these costs, cut the rest after 4 weeks";

// Spread 3, under the funnel: the user's experiments (30 Nov 2026), each with the number that
// decides keep or kill. The user set the numbers; an active team is one still using it after 7 days.
export const experiments = [
  {
    label: "IRL spaces",
    line: "AI founders and AI leaders first, plus ML engineers, in San Francisco, New York, London, Bengaluru (roundtables, podcasts, fun challenges, honest reviews of the latest feature or update)",
    win: "at least 2 qualified leads an event, 1 at worst",
  },
  {
    label: "Ambassador program",
    line: "research students, credits for university research",
    win: "2 links a month from credible university sites",
  },
  {
    label: "Monthly fun challenge",
    line: "Invent a Dataset or AutoScientist, new domain each month",
    win: "100 submissions, 10 active teams",
  },
];

// Spread 3, right: why me (the user's points, 30 Nov 2026), then questions for the two teams.
/** Shown on hover over "delusionally optimistic", in the user's words. */
export const delusionalOptimism =
  "holding massive, seemingly unrealistic goals and believing in your ability to achieve them long before you have proof or conventional resources";

export const teamQuestions = [
  {
    team: "Marketing team",
    questions: [
      "What do you want to offload? I see good openings in community, content and programs, but what's the biggest issue to fix right now?",
      "Apart from paid ads, what else do you have in mind?",
      "Which of these plans would you put first?",
    ],
  },
  {
    team: "Platform team",
    questions: [
      "Where in the platform do people drop off?",
      "Which features get used most, and which do you need users to test more?",
      "Are PostHog and the tracking pipeline set up: where people come from, sign-up, drop-off, buying?",
    ],
  },
];

const googleAds = (id: string) => `https://adstransparency.google.com/advertiser/${id}?region=anywhere`;
const linkedinAds = (id: string) => `https://www.linkedin.com/ad-library/search?companyIds=${id}`;

/** One page, or a few (they open as a box under the words). */
export type Source = string | { label: string; href: string }[];

export const sources: Record<string, Source> = {
  gFireworks: googleAds("AR13253488851697008641"),
  gTogether: googleAds("AR17167662139620458497"),
  gBaseten: googleAds("AR16248902741617803265"),
  gCoreWeave: googleAds("AR05210666839041900545"),
  gPrime: googleAds("AR16680135969445249025"),
  gMistral: googleAds("AR15860149686695362561"),
  gCohere: googleAds("AR04089377639721074689"),
  gWhisper:
    "https://adstransparency.google.com/advertiser/AR16248902741617803265/creative/CR10486016710195281921?region=anywhere",
  lFireworks: linkedinAds("91174981"),
  lCohere: linkedinAds("24024765"),
  lCoreWeave: linkedinAds("36121341"),
  lBaseten: linkedinAds("73802019"),
  lMistral: linkedinAds("94273421"),
  lTogether: linkedinAds("89816302"),
  lTonic: linkedinAds("18621512"),
  basetenGuide: "https://www.linkedin.com/ad-library/detail/1624871114",
  modalKimi: "https://www.linkedin.com/ad-library/detail/1526220096",
  santiago: [
    { label: "13 Nov, Fireworks adds 31 partners to its benchmark", href: "https://x.com/svpino/status/2121250624834863113" },
    { label: "16 Nov, picking a model with that benchmark", href: "https://x.com/svpino/status/2122335129008042045" },
    { label: "26 Nov, Forge\u201926 talks, \u201cpartnering with me\u201d", href: "https://x.com/svpino/status/2125970341428388028" },
    { label: "27 Nov, Fireworks events at re:Invent", href: "https://x.com/svpino/status/2126331461787943246" },
  ],
  neuralNine: "https://www.youtube.com/watch?v=nMVFSVIXIBc",
  // Creator suggestions: the top five per platform in the influencer plan's ranking
  // (research/adaption-influencer-ugc-plan.md), shown on hover as name and followers on that platform.
  suggestX: [
    { label: "Santiago Valdarrama, 457K", href: "https://x.com/svpino" },
    { label: "Akshay Pachaar, 293K", href: "https://x.com/akshay_pachaar" },
    { label: "Avi Chawla, 81K", href: "https://x.com/_avichawla" },
    { label: "Piyush Garg, 39K", href: "https://x.com/piyushgarg_dev" },
    { label: "Sam Witteveen, 23K", href: "https://x.com/Sam_Witteveen" },
  ],
  suggestLinkedIn: [
    { label: "Santiago Valdarrama, 124K", href: "https://www.linkedin.com/in/svpino" },
    { label: "Krish Naik, 416K", href: "https://www.linkedin.com/in/naikkrish" },
    { label: "Dhaval Patel, 254K", href: "https://www.linkedin.com/in/dhavalsays" },
    { label: "Aurimas Gri\u010di\u016bnas, 191K", href: "https://www.linkedin.com/in/aurimas-griciunas" },
    { label: "Aishwarya Naresh Reganti, 134K", href: "https://www.linkedin.com/in/areganti" },
  ],
  suggestYouTube: [
    { label: "Krish Naik, 1.54M", href: "https://www.youtube.com/@krishnaik06" },
    { label: "codebasics, 1.59M", href: "https://www.youtube.com/@codebasics" },
    { label: "CampusX, 784K", href: "https://www.youtube.com/@campusx-official" },
    { label: "Piyush Garg, 430K", href: "https://www.youtube.com/@piyushgargdev" },
    { label: "Sam Witteveen, 144K", href: "https://www.youtube.com/@samwitteveenai" },
  ],
  juliaTurc: "https://www.youtube.com/watch?v=ug9el1OGGEw",
};
