// One light for the whole notebook: above and a little to the left (25° off vertical).
// A surface lying flat gets no overlay; tilted toward the light it brightens, away from it
// it darkens. Shadows fall slightly to the right and soften as the casting edge rises.

const TILT = (25 * Math.PI) / 180;
const AMBIENT = 0.42;
const FLAT = AMBIENT + (1 - AMBIENT) * Math.cos(TILT);
const SLANT = Math.tan(TILT);

/** Which edge a sheet or board turns on. A right-hand page hinges on its left edge. */
export type Hinge = "left" | "right";

/** Cosines between the light and both faces of a sheet turned `deg` degrees (0 flat, 180 turned over). */
export function facing(deg: number, hinge: Hinge): [front: number, back: number] {
  const a = (deg * Math.PI) / 180;
  const c = hinge === "left" ? Math.cos(a - TILT) : Math.cos(a + TILT);
  return [c, -c];
}

/**
 * Overlay colour that relights a face whose normal makes cosine `c` with the light. Shadow
 * is a warm umber rather than black, so paper and leather dim without going grey.
 */
export function shade(c: number) {
  const r = (AMBIENT + (1 - AMBIENT) * Math.max(0, c)) / FLAT;
  return r < 1
    ? `rgb(38 22 10 / ${Math.min(0.34, (1 - r) * 0.6).toFixed(3)})`
    : `rgb(255 248 235 / ${Math.min(0.18, (r - 1) * 1.5).toFixed(3)})`;
}

/**
 * Soft shadow on the surface below a lifted sheet, as a horizontal gradient. `points` are
 * [x, height] in px along the sheet's profile; `strength` scales it (for fading sheets).
 */
export function castShadow(points: [x: number, z: number][], strength = 1) {
  let lo = Infinity;
  let hi = -Infinity;
  let top = 0;
  for (const [x, z] of points) {
    lo = Math.min(lo, x - 0.2 * z);
    hi = Math.max(hi, x + SLANT * z);
    top = Math.max(top, z);
  }
  const alpha = strength * 0.36 * Math.min(1, top / 45) * (1 - 0.6 * Math.min(1, top / 600));
  if (alpha < 0.004) return "none";
  const blur = 6 + 0.3 * top;
  const c = `rgb(30 17 8 / ${alpha.toFixed(3)})`;
  const px = (n: number) => `${n.toFixed(1)}px`;
  return `linear-gradient(to right, transparent ${px(lo - blur)}, ${c} ${px(lo + blur * 0.4)}, ${c} ${px(hi - blur * 0.4)}, transparent ${px(hi + blur)})`;
}
