# Sarnavo runs Adaption growth

A growth plan for Adaption Labs, made as an interactive notebook: https://sarnavo-runs-adaption-growth.vercel.app

- **Read it as text:** [/notebook.md](https://sarnavo-runs-adaption-growth.vercel.app/notebook.md) (what I found, the Day 1 fixes, paid ads and rivals, keywords, creators, the funnel, experiments, why me)
- **How I made it:** [/process.md](https://sarnavo-runs-adaption-growth.vercel.app/process.md) (the research, the tools, agents and skills, what failed)
- **The raw research:** [docs/research](docs/research) (every number with its source)

AI assistants that open the site get the Markdown version automatically.

## The code

Next.js 16, React 19, motion and Tailwind. The notebook's words and numbers live in `lib/content.ts`; the page turns are drawn by `lib/turner.ts`; the voiceover tour is `components/tour.tsx`, made with the scripts in `scripts/tour`.

```bash
npm install
npm run dev
```

Tracking (PostHog) is off unless `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` are set.
