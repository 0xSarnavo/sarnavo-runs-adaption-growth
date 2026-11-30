import timing from "./tour-timing.json";

// The auto tour's script and camera cues (components/tour.tsx). The voiceover is rendered with
// Sarnavo's VocalCord voice clone by scripts/tour/render.py from scripts/tour/script.json; its
// timing file becomes lib/tour-timing.json (each line's words, start and end in seconds).

export const tourLines: { text: string; start: number; end: number }[] = timing;

/** What the camera frames: the closed cover, the whole book, a page, or some phone pages (chunks). */
export type TourTarget =
  | "wide"
  | "cover"
  | { spread: number; page?: "left" | "right"; chunks?: number[] };

/**
 * Starting at script line `line`: open the book, frame `zoom` (turning to its spread first), and
 * on phones go to `phone`, the page (spread and chunk) shown full screen there.
 */
export type TourCue = { line: number; open?: boolean; zoom?: TourTarget; phone?: { spread: number; chunk: number } };

export const tourCues: TourCue[] = [
  { line: 0, zoom: "wide" },
  // Day 1 fixes: what's great, the issues, then the fixes on the right.
  { line: 2, open: true, zoom: { spread: 0, chunks: [0] }, phone: { spread: 0, chunk: 0 } },
  { line: 4, zoom: { spread: 0, chunks: [1] }, phone: { spread: 0, chunk: 1 } },
  { line: 7, zoom: { spread: 0, chunks: [2] }, phone: { spread: 0, chunk: 2 } },
  // Paid ads: status, rivals, the creators rivals pay, keywords, the chart, creator marketing.
  { line: 8, zoom: { spread: 1, chunks: [0] }, phone: { spread: 1, chunk: 0 } },
  { line: 11, zoom: { spread: 1, chunks: [1] }, phone: { spread: 1, chunk: 1 } },
  { line: 14, zoom: { spread: 1, chunks: [2] }, phone: { spread: 1, chunk: 2 } },
  { line: 15, zoom: { spread: 1, chunks: [3] }, phone: { spread: 1, chunk: 3 } },
  { line: 17, zoom: { spread: 1, chunks: [4] }, phone: { spread: 1, chunk: 4 } },
  { line: 18, zoom: { spread: 1, chunks: [5] }, phone: { spread: 1, chunk: 5 } },
  // The funnel, the experiments, the tools (whole book), the questions, then why me.
  { line: 19, zoom: { spread: 2, chunks: [0] }, phone: { spread: 2, chunk: 0 } },
  { line: 23, zoom: { spread: 2, chunks: [1] }, phone: { spread: 2, chunk: 1 } },
  { line: 26, zoom: "wide" },
  { line: 29, zoom: { spread: 2, chunks: [4] } },
  { line: 30, zoom: { spread: 2, chunks: [2, 3] }, phone: { spread: 2, chunk: 2 } },
  { line: 33, phone: { spread: 2, chunk: 3 } },
  { line: 36, zoom: "wide" },
];
