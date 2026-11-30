"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AskAiRow } from "@/components/ask-ai";
import { setViewer, track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { tourCues, tourLines, type TourCue, type TourTarget } from "@/lib/tour";

// The auto tour. While the book lies closed, a card on its cover asks the viewer's name and how
// they want to read it: flip through themselves, or a three-minute walkthrough in Sarnavo's own
// (cloned) voice.
// The walkthrough opens the book, turns the pages and moves a camera over each section in time
// with the voiceover, with captions. Pages turn through the same arrow-key path a reader uses, so
// every turn looks and behaves as usual. The camera wraps the whole book; the captions and
// controls sit outside it, so they never zoom.

type Mode = "manual" | "tour" | "done" | null;

/** The viewer's name, kept in this browser so it's still there on a reload or a later visit. */
const NAME_KEY = "viewer-name";
function savedName() {
  try {
    return localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return ""; // the server, or storage blocked
  }
}

const press = (key: "ArrowRight" | "ArrowLeft") => window.dispatchEvent(new KeyboardEvent("keydown", { key }));
const isPhone = () => window.matchMedia("(orientation: portrait)").matches;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The front cover is up (the book lies closed on it, or it is swinging). */
const frontCoverUp = () =>
  !document.querySelector('[aria-label="Open the notebook"]')?.classList.contains("invisible");

/** Where the book is open: spread and phone page. */
function position() {
  const el = document.querySelector<HTMLElement>("[data-current]");
  return { spread: Number(el?.dataset.spread ?? 0), chunk: Number(el?.dataset.chunk ?? 0) };
}
const settled = () => document.querySelectorAll("[data-turning]").length === 0;

export function Tour({ children }: { children: ReactNode }) {
  const camera = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const run = useRef(0);
  const fired = useRef(new Set<number>());
  /** Quarter marks of the voiceover already reported (25, 50, 75). */
  const heard = useRef(new Set<number>());
  const [mode, setMode] = useState<Mode>(null);
  // The card isn't drawn until after hydration (it waits for the cover slot), so this can't mismatch.
  const [name, setName] = useState(savedName);
  const [line, setLine] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [hint, setHint] = useState(false);
  // The start card sits on the closed front cover, so it moves, tilts and lifts with the book.
  // The slot is on the front cover's outside (components/book-cover.tsx), there once the book mounts.
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- a portal target, read from the DOM after mount
  useEffect(() => setSlot(document.querySelector<HTMLElement>("[data-cover-slot]")), []);

  /** Move the camera so `s`, `x`, `y` map the book onto the screen (origin top left). */
  function aim(s: number, x: number, y: number) {
    const el = camera.current;
    if (!el) return;
    // Zoomed in, the book lies flat so its text stays sharp (globals.css, [data-zoomed]).
    el.toggleAttribute("data-zoomed", s > 1);
    el.style.transition = `transform ${reducedMotion() ? 0.01 : 1.5}s cubic-bezier(0.65, 0, 0.35, 1)`;
    el.style.transform = s === 1 && x === 0 && y === 0 ? "" : `translate(${x}px, ${y}px) scale(${s})`;
  }

  /** Frame part of the book: the camera's own transform is taken out of the measurement first. */
  function frame(target: TourTarget) {
    if (target === "wide") return aim(1, 0, 0);
    const rects: DOMRect[] = [];
    if (target === "cover") {
      const cover = document.querySelector('[aria-label="Open the notebook"]');
      if (cover) rects.push(cover.getBoundingClientRect());
    } else {
      const spread = document.querySelector(`[data-spread="${target.spread}"]`);
      const parts = target.page
        ? [spread?.querySelector(`.page-${target.page}`)]
        : (target.chunks ?? []).map((i) => spread?.querySelector(`.chunk[data-i="${i}"]`));
      for (const p of parts) if (p) rects.push(p.getBoundingClientRect());
    }
    if (!rects.length) return;
    // Where the camera is right now, even mid-glide: its live transform, not the one it's heading to.
    const live = camera.current ? new DOMMatrixReadOnly(getComputedStyle(camera.current).transform) : null;
    const s0 = live?.a ?? 1;
    const x0 = live?.e ?? 0;
    const y0 = live?.f ?? 0;
    const left = (Math.min(...rects.map((r) => r.left)) - x0) / s0;
    const top = (Math.min(...rects.map((r) => r.top)) - y0) / s0;
    const right = (Math.max(...rects.map((r) => r.right)) - x0) / s0;
    const bottom = (Math.max(...rects.map((r) => r.bottom)) - y0) / s0;
    const vw = window.innerWidth;
    const vh = window.innerHeight - 110; // the captions keep the bottom strip
    const s = Math.min(Math.max(Math.min((vw - 96) / (right - left), (vh - 56) / (bottom - top)), 1), 2.3);
    aim(s, vw / 2 - s * (left + right) / 2, vh / 2 - s * (top + bottom) / 2);
  }

  /** Open the book at the first section (the first sticky note opens it there). */
  async function openAtStart(token: number) {
    if (!frontCoverUp()) return;
    document.querySelector<HTMLElement>("nav a.note-0")?.click();
    for (let i = 0; i < 40 && run.current === token && frontCoverUp(); i++) await wait(100);
    await wait(300);
  }

  /** Turn page by page to a spread (and, on phones, a page), waiting for each turn to land. */
  async function goTo(token: number, spread: number, chunk = 0) {
    for (let guard = 0; guard < 20 && run.current === token; guard++) {
      const at = position();
      const phone = isPhone();
      if (at.spread === spread && (!phone || at.chunk === chunk)) return;
      const ahead = at.spread < spread || (at.spread === spread && phone && at.chunk < chunk);
      press(ahead ? "ArrowRight" : "ArrowLeft");
      const before = `${at.spread}/${at.chunk}`;
      for (let i = 0; i < 40 && run.current === token; i++) {
        await wait(80);
        const now = position();
        if (`${now.spread}/${now.chunk}` !== before && settled()) break;
      }
      await wait(120);
    }
  }

  async function play(cue: TourCue, token: number) {
    const phone = isPhone();
    if (cue.open) await openAtStart(token);
    if (run.current !== token) return;
    if (phone) {
      if (cue.phone) await goTo(token, cue.phone.spread, cue.phone.chunk);
      return;
    }
    const target = cue.zoom;
    if (target && target !== "wide" && target !== "cover" && position().spread !== target.spread) {
      aim(1, 0, 0);
      await goTo(token, target.spread);
      await wait(250);
    }
    if (run.current === token && target) frame(target);
  }

  // Keep captions and cues in step with the voiceover.
  useEffect(() => {
    if (mode !== "tour") return;
    const token = run.current;
    let raf = 0;
    const tick = () => {
      const t = audio.current?.currentTime ?? 0;
      let now = -1;
      for (let i = 0; i < tourLines.length; i++) if (t >= tourLines[i].start - 0.05) now = i;
      setLine(now);
      const length = audio.current?.duration;
      for (const mark of [25, 50, 75]) {
        if (length && t / length >= mark / 100 && !heard.current.has(mark)) {
          heard.current.add(mark);
          track("tour_progress", { percent: mark });
        }
      }
      for (let i = 0; i < tourCues.length; i++) {
        const cue = tourCues[i];
        if (!fired.current.has(i) && now >= cue.line) {
          fired.current.add(i);
          void play(cue, token);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // play() and frame() read refs only; the loop restarts with each new run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // While the tour runs, the book ignores the reader's mouse and keys (globals.css, book.tsx).
  useEffect(() => {
    document.documentElement.toggleAttribute("data-touring", mode === "tour");
  }, [mode]);

  // Esc leaves the tour, Space pauses it.
  useEffect(() => {
    if (mode !== "tour") return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.isTrusted) return;
      if (e.key === "Escape") stop("done", "esc");
      if (e.key === " ") {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function start(choice: "manual" | "tour", e?: { preventDefault(): void }) {
    e?.preventDefault();
    run.current++;
    setViewer(name.trim());
    track("start_choice", { mode: choice, name: name.trim() || null });
    if (choice === "manual") {
      setMode("manual");
      press("ArrowRight");
      setHint(true);
      setTimeout(() => setHint(false), 7000);
      return;
    }
    fired.current = new Set();
    heard.current = new Set();
    setLine(-1);
    setPaused(false);
    setMode("tour");
    const a = audio.current;
    if (a) {
      a.currentTime = 0;
      void a.play();
    }
  }

  /** End the tour: it finished (`ended`), or the viewer left it with Esc or the close button. */
  function stop(next: Mode, how: "ended" | "esc" | "close") {
    const a = audio.current;
    if (mode === "tour" && a) {
      const at = { second: Math.round(a.currentTime), line, percent: Math.round((a.currentTime / (a.duration || 1)) * 100) };
      if (how === "ended") track("tour_completed");
      else track("tour_exited", { ...at, via: how });
    }
    run.current++;
    audio.current?.pause();
    aim(1, 0, 0);
    setMode(next);
    if (mode === "tour") void backToStart(run.current);
  }

  /**
   * After the tour, back to the first page: the first sticky note flips there (or opens the book
   * there). Waits for any turn still landing, then checks it got there and tries once more if not.
   */
  async function backToStart(token: number) {
    await wait(600); // the camera pulls out a little first
    for (let attempt = 0; attempt < 2 && run.current === token; attempt++) {
      for (let i = 0; i < 40 && !settled(); i++) await wait(100);
      const at = position();
      if (at.spread === 0 && at.chunk === 0 && !frontCoverUp()) return;
      document.querySelector<HTMLElement>("nav a.note-0")?.click();
      await wait(1500);
    }
  }

  function togglePause() {
    const a = audio.current;
    if (!a) return;
    const at = { second: Math.round(a.currentTime), line };
    if (a.paused) {
      void a.play();
      setPaused(false);
      track("tour_resumed", at);
    } else {
      a.pause();
      setPaused(true);
      track("tour_paused", at);
    }
  }

  const caption = line >= 0 ? tourLines[line]?.text : "";
  const greeting = name.trim() ? `Hi ${name.trim()}` : "Hi there";

  return (
    <>
      <div ref={camera} className="absolute inset-0 origin-top-left">
        {children}
      </div>

      {/* Captions are drawn below, from the same script. */}
      <audio ref={audio} src="/tour/voiceover.m4a" preload="auto" onEnded={() => stop("done", "ended")} />

      {/* On the front cover, so it shows whenever the book lies closed on it (and swings away with it). */}
      {mode !== "tour" &&
        slot &&
        createPortal(
          <form
            onSubmit={(e) => start("tour", e)}
            className="pointer-events-auto relative w-[320px] -translate-y-[24px] rotate-[-1.5deg] rounded-[4px] bg-[#fbf7ee] px-[24px] pb-[22px] pt-[20px] text-ink shadow-[0_14px_28px_-10px_rgb(0_0_0/0.7)] transition-opacity duration-500 starting:opacity-0 phone:w-[300px]"
          >
            <span aria-hidden className="absolute -top-[10px] left-1/2 h-[22px] w-[90px] -translate-x-1/2 rotate-[-3deg] bg-white/60" />
            <p className="font-marker text-[22px] leading-tight">Before you open it</p>
            <label className="mt-[12px] block font-hand text-[19px] font-bold leading-none" htmlFor="viewer-name">
              What&rsquo;s your name?
            </label>
            <input
              id="viewer-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                try {
                  localStorage.setItem(NAME_KEY, e.target.value);
                } catch {}
              }}
              autoComplete="given-name"
              // Arrow keys move the caret here; they mustn't reach the book's page-turn keys.
              onKeyDown={(e) => e.key.startsWith("Arrow") && e.stopPropagation()}
              placeholder="Your name"
              className="mt-[8px] w-full border-b-2 border-ink/30 bg-transparent pb-[4px] font-pen text-[18px] outline-none select-text placeholder:text-ink/35 focus:border-marker"
            />
            <p className="mt-[5px] font-pen text-[13px] leading-tight text-ink/55">I&rsquo;ll see your name, so I know who stopped by.</p>
            <button
              type="submit"
              className="mt-[16px] w-full rounded-full bg-ink px-[14px] py-[9px] text-left font-hand text-[19px] font-bold leading-tight text-[#f2ebdd]"
            >
              &#9654; Walk me through it
              <span className="block font-pen text-[13px] font-normal opacity-75">3 minutes, in my own (cloned) voice</span>
            </button>
            <button
              type="button"
              onClick={(e) => start("manual", e)}
              className="mt-[8px] w-full rounded-full border-2 border-ink/70 px-[14px] py-[8px] text-left font-hand text-[19px] font-bold leading-tight"
            >
              I&rsquo;ll flip through myself
            </button>
            <AskAiRow />
          </form>,
          slot,
        )}

      {mode === "manual" && hint && (
        <p className="pointer-events-none fixed bottom-[24px] left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink/90 px-[16px] py-[8px] font-hand text-[18px] text-[#f2ebdd] shadow-lg phone:bottom-[64px] phone:w-[calc(100%-32px)] phone:text-center">
          {greeting}! <span className="phone:hidden">Turn pages with &larr; &rarr; or click a page corner.</span>
          <span className="hidden phone:inline">Swipe, or tap the arrows below.</span>
        </p>
      )}

      {mode === "tour" && (
        <div className="fixed inset-x-0 bottom-[18px] z-50 flex justify-center px-[16px]">
          <div className="flex w-full max-w-[760px] items-center gap-[12px] rounded-[14px] bg-ink/90 px-[16px] py-[10px] text-[#f2ebdd] shadow-[0_10px_30px_-8px_rgb(0_0_0/0.7)]">
            <p aria-live="polite" className="min-h-[2.4em] flex-1 font-hand text-[20px] leading-[1.2] phone:text-[17px]">
              {line < 1 ? <span className="opacity-80">{greeting}. </span> : null}
              {caption}
            </p>
            <button
              type="button"
              onClick={togglePause}
              aria-label={paused ? "Play" : "Pause"}
              title={paused ? "Play (Space)" : "Pause (Space)"}
              className="grid size-[38px] shrink-0 place-items-center rounded-full bg-[#f2ebdd]/15 font-hand text-[18px] hover:bg-[#f2ebdd]/25"
            >
              {paused ? "▶" : "❚❚"}
            </button>
            <button
              type="button"
              onClick={() => stop("done", "close")}
              title="Exit the tour (Esc)"
              className="flex h-[38px] shrink-0 items-center gap-[6px] rounded-full bg-[#f2ebdd] px-[14px] font-hand text-[18px] font-bold text-ink hover:bg-white"
            >
              <span aria-hidden className="text-[20px] leading-none">&times;</span>
              Exit<span className="phone:hidden">&nbsp;tour</span>
            </button>
          </div>
        </div>
      )}

      {mode === "done" && (
        <div className="fixed bottom-[18px] left-1/2 z-50 flex -translate-x-1/2 items-center gap-[12px] rounded-full bg-ink/90 px-[18px] py-[8px] font-hand text-[18px] text-[#f2ebdd] shadow-lg phone:bottom-[64px] phone:w-[calc(100%-32px)]">
          <span className="flex-1">
            Thanks{name.trim() ? `, ${name.trim()}` : ""}! Flip through it yourself:{" "}
            <span className="phone:hidden">&larr; &rarr; or a page corner.</span>
            <span className="hidden phone:inline">swipe or the arrows.</span>
          </span>
          <button type="button" onClick={() => setMode(null)} aria-label="Close" className={cn("shrink-0 text-[20px]")}>
            &times;
          </button>
        </div>
      )}
    </>
  );
}
