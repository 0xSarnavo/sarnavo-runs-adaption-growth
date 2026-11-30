"use client";

import { MotionConfig, motion, useReducedMotion, useSpring } from "motion/react";
import { usePathname, useRouter, useServerInsertedHTML } from "next/navigation";
import {
  createContext,
  use,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AskAiNote } from "@/components/ask-ai";
import { BackCover, CoverShadow, FrontCover } from "@/components/book-cover";
import { StickyNotes } from "@/components/sticky-notes";
import { useCovers, type Stage } from "@/components/use-covers";
import { pageShown, track } from "@/lib/analytics";
import { readBookState, reopenScript, saveBookState } from "@/lib/book-state";
import { cn } from "@/lib/cn";
import { sections } from "@/lib/content";
import { isSinglePage, PORTRAIT, Turner, type Pos, type TurnerHooks } from "@/lib/turner";
import { useFinePointer } from "@/lib/use-fine-pointer";

// Phone page numbers run across all sections; this is where each section starts.
const firstPage = sections.map((_, i) => sections.slice(0, i).reduce((n, s) => n + s.pages, 0));
const totalPages = sections.reduce((n, s) => n + s.pages, 0);
const pageCounts = sections.map((s) => s.pages);
const allNotes = sections.map((_, i) => i);
/** Left alone this long, the open book lifts a page corner again to show the pages turn. */
const REMIND_MS = 8000;
/**
 * At rest the book keeps a tilt far too small to see (degrees). With no 3D transform, Chrome draws
 * the pages at the canvas's own size and stretches that to the fitted screen, so the text goes soft.
 */
const REST_TILT = 0.001;

const TurnContext = createContext<(step: 1 | -1) => void>(() => {});

/** The voiceover tour is playing (components/tour.tsx marks <html> data-touring). */
const touring = () => document.documentElement.hasAttribute("data-touring");

function subscribePortrait(onChange: () => void) {
  const media = window.matchMedia(PORTRAIT);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * A leather hardcover notebook. It starts closed; opening it shows the spread (landscape)
 * or one page at a time (portrait). Pages turn like paper: drag a corner or swipe, click
 * near an edge, or use the arrow keys. Turning past the last page closes it onto the back cover.
 *
 * Every section's spread stays mounted (hidden) so a turning page can show the real page
 * on its back and the next page underneath. lib/turner.ts draws the turns.
 */
export function Book({ spreads, children }: { spreads: ReactNode[]; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const single = useSyncExternalStore(subscribePortrait, isSinglePage, () => false);
  const [stage, setStage] = useState<Stage>("front");
  const [pos, setPos] = useState<Pos>(() => ({
    spread: Math.max(0, sections.findIndex((s) => s.href === pathname)),
    chunk: 0,
  }));

  const pagesRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<HTMLDivElement>(null);
  const paperBackRef = useRef<HTMLDivElement>(null);
  const bareRef = useRef<HTMLDivElement>(null);
  const bareStripRef = useRef<HTMLDivElement>(null);
  const castRef = useRef<HTMLDivElement>(null);
  const castClipRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const shadeStripRef = useRef<HTMLDivElement>(null);

  // When a turn changes the open page: show it, and put its section in the URL (not for
  // pages flipped past on the way to a bookmark). `url` is the path last asked for: the address
  // bar only catches up once the router's transition lands, so it can't be compared against.
  // A press that waited for a page to land is replayed through go().
  const url = useRef(pathname);
  const hooks = useRef<TurnerHooks>({ commit: () => {}, replay: () => {} });
  useLayoutEffect(() => {
    hooks.current = {
      commit: (to, passing) => {
        setPos(to);
        if (passing) return;
        const href = sections[to.spread].href;
        if (href !== url.current) {
          url.current = href;
          router.push(href, { scroll: false });
        }
      },
      replay: (step) => go(step),
    };
  });

  const turnerRef = useRef<Turner | null>(null);
  if (turnerRef.current === null) turnerRef.current = new Turner(pos, pageCounts, hooks);

  useLayoutEffect(() => {
    const turner = turnerRef.current;
    const parts = {
      pages: pagesRef.current,
      layers: layersRef.current,
      paperBack: paperBackRef.current,
      bare: bareRef.current,
      bareStrip: bareStripRef.current,
      cast: castRef.current,
      castClip: castClipRef.current,
      shade: shadeRef.current,
      shadeStrip: shadeStripRef.current,
    };
    if (!turner || Object.values(parts).some((el) => !el)) return;
    turner.attach(parts as { [K in keyof typeof parts]: HTMLDivElement });
    return () => turner.detach();
  }, []);

  // Content animations follow the page showing. A turn laid out for the other
  // orientation can't continue, and closing the book sets down any lifted page.
  useLayoutEffect(() => turnerRef.current?.syncLive(), [pos]);
  useLayoutEffect(() => {
    turnerRef.current?.finish();
    turnerRef.current?.syncLive();
  }, [single]);
  useEffect(() => {
    if (stage !== "open") turnerRef.current?.finish();
  }, [stage]);

  // Covers: the closed cover lifts under the mouse. A key, pager button or tap during a swing
  // replays when it lands; dragging or lifting a page waits until then (canTurn).
  const [coverHover, setCoverHover] = useState(false);
  const covers = useCovers({
    stage,
    single,
    reduceMotion: !!reduceMotion,
    hover: coverHover,
    page: () => pagesRef.current?.querySelector<HTMLElement>("[data-current]") ?? null,
    onLanded: (step) => go(step),
  });

  // A reload reopens the book where this tab left it, with no cover swing; a new visit starts closed.
  // The section comes from the URL, the store adds the phone page and whether the book was open.
  // The script ahead of the book's HTML hides it until this has run (data-reopen), so the closed
  // cover never shows first. It goes in the first page load only.
  const reopenSent = useRef(false);
  useServerInsertedHTML(() => {
    if (reopenSent.current) return null;
    reopenSent.current = true;
    return <script dangerouslySetInnerHTML={{ __html: reopenScript }} />;
  });
  useLayoutEffect(() => {
    document.documentElement.removeAttribute("data-reopen");
    const saved = readBookState();
    const turner = turnerRef.current;
    if (!saved || saved.stage === "front" || !turner) return;
    const spread = turner.pos.spread;
    const chunk = saved.spread === spread && saved.chunk < pageCounts[spread] ? saved.chunk : 0;
    turner.set({ spread, chunk });
    covers.settle(saved.stage);
    setStage(saved.stage);
    // Once, on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => saveBookState({ stage, ...pos }), [stage, pos]);

  // Analytics (lib/analytics.ts): time on each page, and how the book was left.
  useEffect(() => {
    if (stage !== "open") return pageShown(null);
    pageShown({
      section: sections[pos.spread].name,
      page: single ? firstPage[pos.spread] + pos.chunk + 1 : null,
      layout: single ? "phone" : "laptop",
    });
  }, [stage, pos, single]);
  const lastStage = useRef(stage);
  useEffect(() => {
    if (stage === lastStage.current) return;
    if (stage === "back") track("book_finished");
    if (stage === "front" && lastStage.current === "open") track("book_closed", { section: sections[pos.spread].name });
    lastStage.current = stage;
  }, [stage, pos.spread]);

  // The first time the book opens, lift the next page's corner once to show it turns; after
  // that, lift it again whenever the book has been left alone for a while.
  const settled = stage === "open" && !covers.moving;
  useEffect(() => {
    if (!settled || reduceMotion) return;
    turnerRef.current?.active();
    const first = setTimeout(() => turnerRef.current?.hint(), 900);
    const again = setInterval(() => !touring() && turnerRef.current?.remind(REMIND_MS), 1000);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [settled, reduceMotion]);

  function go(step: 1 | -1) {
    if (covers.defer(step)) return;
    if (stage === "front") {
      if (step === 1) setStage("open");
      return;
    }
    if (stage === "back") {
      if (step === -1) setStage("open");
      return;
    }
    if (!turnerRef.current?.step(step, !reduceMotion)) setStage(step === 1 ? "back" : "front");
  }

  function jumpTo(spread: number) {
    const turner = turnerRef.current;
    if (!turner) return;
    if (stage === "open") turner.jump({ spread, chunk: 0 }, !reduceMotion);
    else turner.set({ spread, chunk: 0 });
  }

  function tabClick(e: ReactMouseEvent, spread: number) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (covers.moving) return;
    // Only a reader's own click counts; the tour opens the book through this note too.
    if (e.isTrusted) track("tab_clicked", { section: sections[spread].name });
    jumpTo(spread);
    // Tabs stick out of the closed book too: pulling one opens it at that section.
    if (stage !== "open") setStage("open");
  }

  // The back and forward buttons: turn to the section in the URL. (Every other URL change is the
  // book's own push.)
  const onHistory = useEffectEvent(() => {
    const path = window.location.pathname;
    url.current = path;
    const i = sections.findIndex((s) => s.href === path);
    if (i >= 0 && i !== turnerRef.current?.pos.spread) jumpTo(i);
  });
  useEffect(() => {
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, []);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    // During the voiceover tour the reader's keys are off; the tour turns pages itself (untrusted presses).
    if (e.isTrusted && touring()) return;
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Pointer: drag or swipe a page, tap near an edge, or lift the corner under the mouse.
  // Pressing on a corner folds it up; the pointer is held so letting go anywhere sets it down.
  // Pages move under the pointer only with the book open and its covers still.
  const canTurn = stage === "open" && !covers.moving && !reduceMotion;
  function pointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || (e.target as HTMLElement).closest("a, button")) return;
    if (turnerRef.current?.down(e, canTurn)) e.currentTarget.setPointerCapture(e.pointerId);
  }
  function pointerMove(e: PointerEvent<HTMLDivElement>) {
    const turner = turnerRef.current;
    if (!turner) return;
    if (e.buttons === 0) {
      // No button held: a drag still going was let go off the book.
      turner.dropStale(e.pointerId);
      tilt(e);
      if (finePointer && e.pointerType === "mouse" && canTurn) turner.hover(e);
      return;
    }
    if (turner.move(e, canTurn)) {
      e.currentTarget.setPointerCapture(e.pointerId);
      untilt();
    }
  }
  function pointerUp(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    const step = turnerRef.current?.up(e, stage === "open", e.type === "pointercancel") ?? 0;
    if (step) go(step);
  }
  function pointerLeave() {
    untilt();
    turnerRef.current?.leave();
  }

  // Gentle tilt toward the mouse, held still while a page is lifted.
  const rotateX = useSpring(REST_TILT, { stiffness: 140, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 140, damping: 18 });
  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (!finePointer || reduceMotion || turnerRef.current?.holding) return untilt();
    const box = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - box.left) / box.width - 0.5) * 5);
    rotateX.set(-((e.clientY - box.top) / box.height - 0.5) * 4);
  }
  function untilt() {
    rotateX.set(REST_TILT);
    rotateY.set(0);
  }

  const page = firstPage[pos.spread] + pos.chunk;
  // Bookmarks on pages already turned (left-hand stack) and still ahead (right-hand stack).
  const behind = allNotes.filter((i) => i < pos.spread);
  const ahead = allNotes.filter((i) => i >= pos.spread);

  return (
    <TurnContext value={go}>
      <MotionConfig reducedMotion="user">
        <div
          data-book-frame
          className="absolute left-[90px] top-[50px] h-[760px] w-[1100px] phone:left-[10px] phone:top-[46px] phone:h-[680px] phone:w-[400px]"
          style={{ perspective: 3600 }}
        >
          {/* Closed, the book slides so its single cover sits in the middle (landscape only). It
              follows the cover's swing, so it glides in exactly as the cover settles. */}
          {/* This wrapper takes no pointer input: in the shared 3D space it's a flat plane, and
              when the book tilts toward the mouse, the half under the cursor dips behind it. */}
          <motion.div
            style={{ x: covers.slide, transformStyle: "preserve-3d" }}
            className="pointer-events-none h-full phone:[transform:none]!"
          >
            <motion.div
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              onPointerMove={pointerMove}
              onPointerLeave={pointerLeave}
              onPointerDown={pointerDown}
              onPointerUp={pointerUp}
              onPointerCancel={pointerUp}
              data-book
              className="pointer-events-auto relative h-full touch-pinch-zoom select-none"
            >
              {/* The open book: leather boards around the page block. Closed, only the covered half
                  is there (plus the sticky notes standing out of it); while a cover swings, the side
                  it swings over stays bare until it lands. */}
              <div
                className={cn(
                  "leather board absolute inset-0 rounded-[16px] p-[14px] phone:rounded-[14px] phone:p-[11px] phone:[clip-path:inset(-600px)]",
                  covers.clip === "front" && "[clip-path:inset(-60px_0_0_50%)]",
                  covers.clip === "open" && "[clip-path:inset(-600px)]",
                  covers.clip === "back" && "[clip-path:inset(-60px_50%_0_0)]",
                )}
              >

                <div ref={pagesRef} className="paper book-pages relative h-full rounded-[3px]">
                  {spreads.map((spread, i) => (
                    <div
                      key={sections[i].href}
                      data-spread={i}
                      data-current={i === pos.spread ? "" : undefined}
                      data-last={i === spreads.length - 1 ? "" : undefined}
                      data-chunk={pos.chunk}
                      className="spread-slot absolute inset-0"
                    >
                      {spread}
                    </div>
                  ))}
                  {children}

                  {/* What a turn draws with. Shown only while a page is turning. */}
                  <div ref={layersRef} aria-hidden className="pointer-events-none absolute inset-0 hidden">
                    <div ref={bareRef} className="absolute inset-0 z-[2]">
                      <div ref={bareStripRef} className="turn-strip bare-shadow" />
                    </div>
                    <div ref={castRef} className="absolute inset-0 z-[4] blur-[7px]">
                      <div ref={castClipRef} className="absolute inset-0">
                        <div className="absolute -inset-[1200px] bg-black/45" />
                      </div>
                    </div>
                    <div ref={paperBackRef} className="sheet-back paper absolute inset-0 hidden rounded-[3px]" />
                    <div ref={shadeRef} className="absolute inset-0 z-[6]">
                      <div ref={shadeStripRef} className="turn-strip flap-shade" />
                    </div>
                  </div>
                </div>

                {/* Sticky-note bookmarks standing out of the top of the book. The open pages draw their
                    own notes (globals.css), so those turn with them; underneath the paper are the notes
                    on pages further down: on the right for sections ahead, on the left for sections
                    already turned. Phones show one page, so all stay on the right. A cover carries the
                    notes on the pages it carries while it swings or lies closed. */}
                <nav aria-label="Notebook sections" className="pointer-events-none absolute inset-0 z-[-1]">
                  <div className="absolute inset-y-[14px] left-1/2 right-[14px] phone:inset-[11px]">
                    <StickyNotes
                      items={allNotes}
                      current={pos.spread}
                      onPick={tabClick}
                      noteClass={(i) => (i < pos.spread ? "landscape:hidden" : i === pos.spread && "note-ghost")}
                    />
                  </div>
                  <div className="absolute inset-y-[14px] left-[14px] right-1/2 phone:hidden">
                    <StickyNotes
                      items={behind}
                      current={pos.spread}
                      onPick={tabClick}
                      mirrored
                      noteClass={(i) => i === pos.spread - 1 && "note-ghost"}
                    />
                  </div>
                </nav>

                {/* Shadows the covers cast on the pages as they lift and come down. */}
                <CoverShadow angle={covers.front} spine={550} width={550} className="phone:hidden" />
                <CoverShadow angle={covers.front} spine={0} width={400} className="hidden phone:block" />
                <CoverShadow angle={covers.back} spine={550} width={550} className="phone:hidden" />
              </div>

              <FrontCover
                angle={covers.front}
                visible={covers.showFront}
                interactive={!covers.moving && (single ? stage !== "open" : stage === "front")}
                label="Open the notebook"
                onActivate={() => {
                  setCoverHover(false);
                  go(stage === "front" ? 1 : -1);
                }}
                replica={covers.frontReplica}
                onHover={(on) => setCoverHover(on && finePointer)}
                fades={single}
              >
                <div className="absolute inset-y-[14px] left-0 right-[14px]">
                  <StickyNotes items={behind} current={pos.spread} onPick={tabClick} copy />
                </div>
              </FrontCover>
              <BackCover
                angle={covers.back}
                visible={covers.showBack}
                interactive={!covers.moving && stage === "back"}
                label="Open the notebook again"
                onActivate={() => go(-1)}
                replica={covers.backReplica}
                note={<AskAiNote />}
              >
                <div className="absolute inset-y-[14px] left-0 right-[14px]">
                  <StickyNotes items={ahead} current={pos.spread} onPick={tabClick} copy />
                </div>
              </BackCover>
            </motion.div>
          </motion.div>

          <div data-pager className="absolute inset-x-0 top-full mt-[10px] hidden h-[40px] items-center justify-between px-1 phone:flex">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={stage === "front"}
              aria-label="Previous page"
              className="px-2 text-white/85 disabled:opacity-25"
            >
              <PagerArrow dir="back" />
            </button>
            <div aria-hidden className="flex items-center gap-[6px]">
              {Array.from({ length: totalPages }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-[8px] rounded-full transition-all duration-300",
                    stage === "open" && i === page ? "w-[22px] bg-white/90" : "w-[8px] bg-white/25",
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              disabled={stage === "back"}
              aria-label="Next page"
              className="px-2 text-white/85 disabled:opacity-25"
            >
              <PagerArrow dir="next" />
            </button>
          </div>
        </div>
      </MotionConfig>
    </TurnContext>
  );
}

/**
 * Keyboard way to the next page (landscape). It stays invisible until focused and lets
 * the mouse through: with a mouse you lift the page corner, with a finger you swipe.
 */
export function TurnPage() {
  const go = use(TurnContext);
  return (
    <button
      type="button"
      onClick={() => go(1)}
      className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink px-3 py-1 font-hand text-[18px] text-[#f2ebdd] opacity-0 outline-none focus-visible:opacity-100 phone:hidden"
    >
      Next page →
    </button>
  );
}

function PagerArrow({ dir }: { dir: "back" | "next" }) {
  return (
    <svg viewBox="0 0 32 20" fill="none" aria-hidden className="h-5 w-8">
      <path
        d={dir === "next" ? "M3 10 C 12 9, 20 11, 28 10 M21 4 L28 10 L21 16" : "M29 10 C 20 9, 12 11, 4 10 M11 4 L4 10 L11 16"}
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
