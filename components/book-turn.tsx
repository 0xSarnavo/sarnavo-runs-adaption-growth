"use client";

// Currently unused (lib/turner.ts draws the page turns); kept on purpose.

import { animate } from "motion/react";
import { useEffectEvent, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { cloneContent, fillSlots } from "@/lib/clone";
import { castShadow, facing, shade, type Hinge } from "@/lib/light";

/** One page turn: direction, and how many sheets flip (more when jumping sections). */
export type Turn = { id: number; dir: 1 | -1; count: number };

/** What a sheet face shows: the page we left, the page we arrived at, an empty page, or bare paper. */
type Face = "old" | "new" | "blank" | "plain";

type Plan = {
  hinge: Hinge;
  /** Spine position and sheet width, as fractions of the paper width. */
  spine: number;
  width: number;
  /** Sheets fall onto the page instead of lifting off it (phone, turning back). */
  reverse: boolean;
  /** Stretch of the old page(s) held under the sheets until they land, as [from, to] fractions. */
  underlay: [number, number] | null;
  front: (sheet: number) => Face;
  back: (sheet: number) => Face;
};

function planFor(single: boolean, dir: 1 | -1, count: number): Plan {
  const last = count - 1;
  if (single) {
    // Phones: one page, bound on the left. Forward lifts it off to the left;
    // back brings the previous page down over it.
    return dir === 1
      ? { hinge: "left", spine: 0, width: 1, reverse: false, underlay: null, front: (j) => (j === 0 ? "old" : "blank"), back: () => "plain" }
      : { hinge: "left", spine: 0, width: 1, reverse: true, underlay: [0, 1], front: (j) => (j === last ? "new" : "blank"), back: () => "plain" };
  }
  return {
    hinge: dir === 1 ? "left" : "right",
    spine: 0.5,
    width: 0.5,
    reverse: false,
    underlay: dir === 1 ? [0, 0.5] : [0.5, 1],
    front: (j) => (j === 0 ? "old" : "blank"),
    back: (j) => (j === last ? "new" : "blank"),
  };
}

const STAGGER = 0.14;

/**
 * Angle of each vertical strip of the sheet, spine to edge, at progress u (0..1). The free
 * edge leads while the sheet lifts and trails as it falls, so the paper bends through the turn.
 */
function pose(u: number, strips: number) {
  const base = (1 - Math.cos(Math.PI * u)) / 2;
  const bend = Math.sin(2 * Math.PI * u) * (u < 0.5 ? 0.3 : 0.16);
  return Array.from({ length: strips }, (_, i) => 180 * Math.min(1, Math.max(0, base + bend * ((i + 0.5) / strips) ** 1.6)));
}

/** Phones fade a sheet once it passes the binding, where it would leave the page. */
const fadePast = (deg: number) => Math.max(0, Math.min(1, 1 - (deg - 95) / 40));

/**
 * The turning sheet(s), drawn over the paper. The live pages underneath already show the
 * new spread; the sheets carry snapshots of the old one, so nothing changes when they land.
 */
export function PageTurn({
  turn,
  single,
  from,
  content,
  onDone,
}: {
  turn: Turn;
  single: boolean;
  /** Snapshot of the page content, refreshed after every commit. */
  from: RefObject<HTMLElement | null>;
  /** The live page content (already showing the new pages). */
  content: RefObject<HTMLElement | null>;
  onDone: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const before = useRef<HTMLElement | null>(null);
  const done = useEffectEvent(onDone);
  const plan = planFor(single, turn.dir, turn.count);
  const strips = single ? 8 : 10;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const p = planFor(single, turn.dir, turn.count);
    const n = single ? 8 : 10;

    // Child layout effects run before the Book's, so on this commit `from` still holds the
    // page we're leaving. Keep it, in case this effect runs again (Strict Mode, rotation).
    before.current ??= from.current;
    fillSlots(el.querySelectorAll('[data-content="old"]'), before.current);
    fillSlots(el.querySelectorAll('[data-content="new"]'), content.current && cloneContent(content.current));

    const paper = el.offsetWidth;
    const w = (p.width * paper) / n;
    const spine = p.spine * paper;
    const out = p.hinge === "left" ? 1 : -1;
    const sign = p.hinge === "left" ? -1 : 1;
    const toOuter = p.hinge === "left" ? "right" : "left";
    const toInner = p.hinge === "left" ? "left" : "right";

    const sheets = [...el.querySelectorAll<HTMLElement>(":scope > [data-strip]")].map((top) => {
      const parts = [top, ...top.querySelectorAll<HTMLElement>("[data-strip]")];
      return { top, parts, faces: parts.map((s) => [...s.querySelectorAll<HTMLElement>(":scope > [data-face]")]) };
    });
    const casts = [...el.querySelectorAll<HTMLElement>(":scope > [data-cast]")];

    const apply = (j: number, u: number) => {
      const sheet = sheets[j];
      const theta = pose(u, n);

      let prev = 0;
      sheet.parts.forEach((s, i) => {
        s.style.transform = `rotateY(${(sign * (theta[i] - prev)).toFixed(3)}deg)`;
        prev = theta[i];
      });

      // Light each strip with a gradient between the angles at its two edges, so the curve reads smooth.
      const edge = (b: number) => (b === 0 ? theta[0] : b === n ? theta[n - 1] : (theta[b - 1] + theta[b]) / 2);
      const fade = single ? String(fadePast(theta[n >> 1])) : "";
      sheet.faces.forEach(([front, back], i) => {
        const [f0, b0] = facing(edge(i), p.hinge);
        const [f1, b1] = facing(edge(i + 1), p.hinge);
        (front.lastElementChild as HTMLElement).style.background = `linear-gradient(to ${toOuter}, ${shade(f0)}, ${shade(f1)})`;
        (back.lastElementChild as HTMLElement).style.background = `linear-gradient(to ${toInner}, ${shade(b0)}, ${shade(b1)})`;
        if (single) front.style.opacity = back.style.opacity = String(fadePast(theta[i]));
      });

      // Stack sheets in the order they lie: first lifted on top before the spine, last landed on top after it.
      const lifted = theta[n >> 1] >= 90;
      sheet.top.style.zIndex = String(lifted ? (p.reverse ? 200 - j : 200 + j) : p.reverse ? 100 + j : 100 - j);

      // Shadow from the sheet's profile onto whatever lies under it.
      let x = 0;
      let z = 0;
      const profile: [number, number][] = [[spine, 0]];
      for (const t of theta) {
        const r = (t * Math.PI) / 180;
        x += w * Math.cos(r);
        z += w * Math.sin(r);
        profile.push([spine + out * x, z]);
      }
      casts[j].style.background = castShadow(profile, single ? Number(fade) : 1);
    };

    const start = p.reverse ? 1 : 0;
    sheets.forEach((_, j) => apply(j, start));
    const runs = sheets.map((_, j) =>
      animate(0, 1, {
        duration: single ? 0.9 : 1.1,
        delay: j * STAGGER,
        ease: "linear",
        onUpdate: (t) => apply(j, p.reverse ? 1 - t : t),
      }),
    );
    let live = true;
    Promise.all(runs).then(() => live && done());
    return () => {
      live = false;
      runs.forEach((r) => r.stop());
    };
  }, [single, turn.dir, turn.count, from, content]);

  const sheets = Array.from({ length: turn.count }, (_, j) => j);
  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 z-30" style={{ perspective: single ? 1500 : 2600 }}>
      {plan.underlay && <Underlay from={plan.underlay[0]} to={plan.underlay[1]} />}
      {sheets.map((j) => (
        <div key={`cast-${j}`} data-cast className="absolute inset-0 z-[1]" />
      ))}
      {sheets.map((j) => (
        <Sheet key={j} plan={plan} sheet={j} strips={strips} />
      ))}
    </div>
  );
}

/** The old page(s) on the side the sheets land on, held until they cover it. */
function Underlay({ from, to }: { from: number; to: number }) {
  const span = to - from;
  return (
    <div className="absolute inset-y-0 z-0 overflow-hidden" style={{ left: `${from * 100}%`, width: `${span * 100}%` }}>
      <div
        data-content="old"
        className="paper book-pages snapshot absolute inset-y-0"
        style={{ left: `${(-from / span) * 100}%`, width: `${100 / span}%` }}
      />
    </div>
  );
}

/**
 * A sheet built from vertical strips, each hinged on the one before it, so the sheet can
 * bend. Every strip face shows its own slice of a full-size page, lined up with the paper.
 */
function Sheet({ plan, sheet, strips }: { plan: Plan; sheet: number; strips: number }) {
  const { hinge, spine, width } = plan;
  const w = width / strips;
  const left = hinge === "left";
  const strip = (i: number): ReactNode =>
    i === strips ? null : (
      <div
        data-strip
        className="absolute top-0 h-full"
        style={{
          ...(i === 0
            ? { left: `${(left ? spine : spine - w) * 100}%`, width: `${w * 100}%` }
            : { left: left ? "100%" : "-100%", width: "100%" }),
          transformOrigin: left ? "left center" : "right center",
          transformStyle: "preserve-3d",
        }}
      >
        <SheetFace kind={plan.front(sheet)} start={left ? spine + i * w : spine - (i + 1) * w} w={w} outer={left ? "right" : "left"} />
        <SheetFace kind={plan.back(sheet)} start={left ? spine - (i + 1) * w : spine + i * w} w={w} outer={left ? "left" : "right"} back />
        {strip(i + 1)}
      </div>
    );
  return strip(0);
}

function SheetFace({ kind, start, w, outer, back }: { kind: Face; start: number; w: number; outer: "left" | "right"; back?: boolean }) {
  return (
    <div
      data-face
      className="absolute inset-0 [backface-visibility:hidden]"
      style={{
        transform: back ? "rotateY(180deg)" : undefined,
        // Overlap the next strip by a pixel so no seam shows between them.
        clipPath: outer === "right" ? "inset(0 -1px 0 0)" : "inset(0 0 0 -1px)",
      }}
    >
      {kind === "plain" ? (
        <div className="paper absolute inset-0" />
      ) : (
        <div
          data-content={kind === "blank" ? undefined : kind}
          className="paper book-pages snapshot absolute inset-y-0"
          style={{ left: `${(-start / w) * 100}%`, width: `${100 / w}%` }}
        />
      )}
      <div className="absolute inset-0" />
    </div>
  );
}
