// Geometry for a paper page turn, done as a 2D fold (the way turn.js-style flipbooks work).
//
// Picture the sheet lying flat with its spine on the left edge. You lift its outer corner
// C0 and carry it to a point P. The sheet folds along the line halfway between C0 and P:
// the part on the spine side stays flat (the front, still showing), and the part past the
// fold flips over onto the other side, showing the sheet's back. Everything here is in
// book pixels, with (0, 0) at the top left of the page block.

export type Pt = { x: number; y: number };

export type Sheet = {
  /** x of the spine edge of the turning sheet. */
  spine: number;
  /** Page width and height. */
  w: number;
  h: number;
  /** y of the corner being carried: 0 for the top corner, h for the bottom one. */
  cy: number;
  /**
   * Two-page spread: the back of the sheet is a real page (the next spread's left page),
   * laid out to the left of the spine. Single page: the back is plain paper laid on the sheet.
   */
  spread: boolean;
  /** Room above the top edge for what sticks out of the sheet (bookmarks); it turns with the sheet. */
  above?: number;
};

export type Fold = {
  /** Part of the sheet's front still lying flat, in the front page's own coordinates. */
  front: Pt[];
  /** The folded-over part, in the back face's own coordinates (before `matrix`). */
  flapLocal: Pt[];
  /** The folded-over part of the page where it lands, in book coordinates (for its shading). */
  flap: Pt[];
  /** Where the sheet has lifted away, uncovering the page beneath, in book coordinates. */
  bare: Pt[];
  /** CSS matrix taking the back face from where it lies to where the flap is. */
  matrix: string;
  /** Middle of the fold line, and the angle pointing from the fold toward the bare side. */
  mid: Pt;
  angle: number;
  /** Distance from the fold line to the carried corner. */
  reach: number;
  /** How far the turn has gone: 0 lying flat, 1 fully over the spine. */
  progress: number;
};

/** Where the corner starts (p = 0) and where it lands fully turned (p = 1). */
export function cornerAt(s: Sheet, p: 0 | 1): Pt {
  return { x: p === 0 ? s.spine + s.w : s.spine - s.w, y: s.cy };
}

/**
 * The corner's path for a turn you don't drag: a half ellipse over the spine, so the
 * corner rises as it crosses and the fold sweeps through on a slant, like a real page.
 */
export function cornerOnArc(s: Sheet, t: number, lift = 0.13): Pt {
  const a = Math.PI * t;
  const up = s.cy === 0 ? 1 : -1;
  return { x: s.spine + s.w * Math.cos(a), y: s.cy + up * lift * s.w * Math.sin(a) };
}

/** Keep the corner where paper can reach: a sheet can't stretch away from its spine. */
export function clampCorner(s: Sheet, p: Pt): Pt {
  const near = { x: s.spine, y: s.cy };
  const far = { x: s.spine, y: s.h - s.cy };
  const diag = Math.hypot(s.w, s.h);
  let q = pullWithin(p, near, s.w);
  q = pullWithin(q, far, diag);
  return q;
}

export function fold(s: Sheet, rawP: Pt): Fold | null {
  const P = clampCorner(s, rawP);
  const C0 = cornerAt(s, 0);
  const dx = C0.x - P.x;
  const dy = C0.y - P.y;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return null;

  const n = { x: dx / len, y: dy / len }; // fold normal, pointing at the bare side
  const mid = { x: (C0.x + P.x) / 2, y: (C0.y + P.y) / 2 };
  const side = (q: Pt) => (q.x - mid.x) * n.x + (q.y - mid.y) * n.y;
  const reflect = (q: Pt) => {
    const d = 2 * side(q);
    return { x: q.x - d * n.x, y: q.y - d * n.y };
  };

  const rect = (top: number): Pt[] => [
    { x: s.spine, y: top },
    { x: s.spine + s.w, y: top },
    { x: s.spine + s.w, y: s.h },
    { x: s.spine, y: s.h },
  ];
  // The faces are clipped with room above for bookmarks; shading and shadows stay on the page itself.
  const sheet = rect(-(s.above ?? 0));
  const flat = clip(sheet, (q) => -side(q));
  const lifted = clip(sheet, side);
  const bare = clip(rect(0), side);

  // Spread: the back face lies mirrored across the spine, so the flap's transform is
  // "mirror onto the sheet, then reflect across the fold". Single page: just the reflection.
  const mirror = (q: Pt) => (s.spread ? { x: 2 * s.spine - q.x, y: q.y } : q);
  const M = (q: Pt) => reflect(mirror(q));
  const o = M({ x: 0, y: 0 });
  const ex = M({ x: 1, y: 0 });
  const ey = M({ x: 0, y: 1 });
  const matrix = `matrix(${f(ex.x - o.x, 5)},${f(ex.y - o.y, 5)},${f(ey.x - o.x, 5)},${f(ey.y - o.y, 5)},${f(o.x)},${f(o.y)})`;

  return {
    front: flat.map((q) => ({ x: q.x - s.spine, y: q.y })),
    flapLocal: lifted.map(mirror),
    flap: bare.map(reflect),
    bare,
    matrix,
    mid,
    angle: Math.atan2(n.y, n.x),
    reach: len / 2,
    progress: Math.min(1, Math.max(0, (C0.x - P.x) / (2 * s.w))),
  };
}

/** A CSS clip-path for a polygon in px. An empty one hides everything. */
export function polygon(pts: Pt[]): string {
  if (pts.length < 3) return "polygon(0 0, 0 0, 0 0)";
  return `polygon(${pts.map((q) => `${f(q.x)}px ${f(q.y)}px`).join(",")})`;
}

/** Keep the part of a convex polygon where `keep` is >= 0. */
function clip(poly: Pt[], keep: (q: Pt) => number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const ka = keep(a);
    const kb = keep(b);
    if (ka >= 0) out.push(a);
    if (ka >= 0 !== kb >= 0) {
      const t = ka / (ka - kb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}

function pullWithin(p: Pt, c: Pt, r: number): Pt {
  const d = Math.hypot(p.x - c.x, p.y - c.y);
  if (d <= r) return p;
  return { x: c.x + ((p.x - c.x) * r) / d, y: c.y + ((p.y - c.y) * r) / d };
}

function f(v: number, digits = 2) {
  return Number(v.toFixed(digits));
}
