// Paper sounds for the page turns and the covers (synthesized by scripts/sfx/page-flip.py).
// They play through Web Audio, so quick turns can overlap and each one varies a little in pitch
// and level. Browsers keep audio off until the first tap or key press; the sounds start then.

const PAGES = ["/sfx/page-1.m4a", "/sfx/page-2.m4a", "/sfx/page-3.m4a"];
const COVER = "/sfx/cover.m4a";
const VOLUME = 0.32;

let ctx: AudioContext | null = null;
const buffers = new Map<string, AudioBuffer>();

if (typeof window !== "undefined") {
  // Decoding needs no permission (an offline context), so the sounds are ready before the first turn.
  const decoder = new OfflineAudioContext(1, 1, 44100);
  for (const url of [...PAGES, COVER]) {
    fetch(url)
      .then((r) => r.arrayBuffer())
      .then((data) => decoder.decodeAudioData(data))
      .then((buffer) => buffers.set(url, buffer))
      .catch(() => {});
  }
  const unlock = () => {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  };
  window.addEventListener("pointerdown", unlock, { capture: true, passive: true });
  window.addEventListener("keydown", unlock, { capture: true });
}

/** A page turning (`quick` while flipping past pages to a bookmark), or a cover swinging. */
export function playTurn(kind: "page" | "quick" | "cover") {
  if (!ctx) return;
  const url = kind === "cover" ? COVER : PAGES[Math.floor(Math.random() * PAGES.length)];
  const buffer = buffers.get(url);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = (kind === "quick" ? 1.15 : 1) * (0.92 + Math.random() * 0.16);
  const gain = ctx.createGain();
  gain.gain.value = VOLUME * (kind === "quick" ? 0.55 : kind === "cover" ? 1.1 : 0.85 + Math.random() * 0.3);
  source.connect(gain).connect(ctx.destination);
  source.start();
}
