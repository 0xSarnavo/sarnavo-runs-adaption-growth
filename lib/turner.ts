// Runs the notebook's page turns: lays out the pages for a turn, draws the fold every
// frame, animates it, and handles dragging, swiping, tapping and lifting a corner.
// It writes styles straight onto the page elements (no React renders per frame) and
// tells the book when the open page changes.

import { playTurn } from "@/lib/sound";
import { clampCorner, cornerAt, cornerOnArc, fold, polygon, type Pt, type Sheet } from "./page-turn";

/** Which section is open, and which phone page of it (phones show one page at a time). */
export type Pos = { spread: number; chunk: number };

/** The page block, and the layers a turn draws with. */
export type TurnerParts = {
  pages: HTMLElement;
  layers: HTMLElement;
  paperBack: HTMLElement;
  bare: HTMLElement;
  bareStrip: HTMLElement;
  cast: HTMLElement;
  castClip: HTMLElement;
  shade: HTMLElement;
  shadeStrip: HTMLElement;
};

type PointerInfo = { pointerId: number; clientX: number; clientY: number; timeStamp: number; pointerType: string };

type Turn = {
  sheet: Sheet;
  /** The turning sheet's front, its back, and the pages lying flat underneath. */
  front: HTMLElement;
  back: HTMLElement;
  under: HTMLElement[];
  /** Pages coming into view: their content animations start as the turn begins. */
  incoming: HTMLElement[];
  dir: 1 | -1;
  to: Pos;
  /** Where the carried corner is now. */
  P: Pt;
  committed: boolean;
  /** auto: running by itself. drag: a finger or mouse holds it. peek: the corner is lifted, waiting. */
  kind: "auto" | "drag" | "peek";
  stop?: () => void;
  /** Flipping through to a bookmark: the next page to turn once this one lands. */
  next?: () => void;
};

/** What the turner tells the book. */
export type TurnerHooks = {
  /** The open page changed. `passing`: a page flipped past on the way to a bookmark. */
  commit: (to: Pos, passing: boolean) => void;
  /** A press (key, pager button or tap) that waited for a turn to land: send it through again. */
  replay: (dir: 1 | -1) => void;
};

type Drag = {
  id: number;
  x: number;
  y: number;
  /** When the pointer went down. */
  t0: number;
  start: Pt;
  turn: Turn | null;
  P0: Pt;
  gain: number;
  vx: number;
  lastX: number;
  lastT: number;
  swipe: 1 | -1 | 0;
};

export const PORTRAIT = "(orientation: portrait)";
export const isSinglePage = () => window.matchMedia(PORTRAIT).matches;

// A click or key turn: the corner arc already eases at both ends, so this only softens the start.
const easeTurn = (x: number) => 1 - (1 - x) ** 1.35 * (1 - 0.15 * x);
const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;
/** Room above a turning sheet for its sticky-note bookmark (globals.css draws the notes). */
const NOTE_ROOM = 64;
/** A corner held down this long without moving is set down on release instead of turned. */
const HOLD_MS = 350;
/** Presses that can wait for the page turning now; more are dropped, so mashing doesn't run on. */
const MAX_QUEUED = 2;
/** A page turned for a press that waited: as quick as the slowest flip through to a bookmark. */
const CHAIN_MS = 620;

export class Turner {
  pos: Pos;
  private parts: TurnerParts | null = null;
  private turn: Turn | null = null;
  private drag: Drag | null = null;
  private peekTarget: Pt | null = null;
  /** A pointer is down on a lifted corner: it stays folded up until moved or let go. */
  private pressed = false;
  private hinted = false;
  /** When someone last touched the book or a page last turned (performance.now()). */
  private lastActive = 0;
  /** Presses made while a page turned by itself, played once it lands (oldest first). */
  private queue: (1 | -1)[] = [];
  /** True while a waiting press is replayed, so its turn runs at CHAIN_MS. */
  private chaining = false;

  /**
   * @param pageCounts phone pages per section, in order
   * @param hooks holds what to call back into the book
   */
  constructor(
    pos: Pos,
    private pageCounts: number[],
    private hooks: { current: TurnerHooks },
  ) {
    this.pos = pos;
  }

  attach(parts: TurnerParts) {
    this.parts = parts;
    this.syncLive();
  }

  detach() {
    this.finish();
    this.parts = null;
  }

  /** True while a page is lifted or held, so the book shouldn't tilt under it. */
  get holding() {
    return this.turn?.kind === "drag" || this.turn?.kind === "peek";
  }

  // ---------- Moving between pages ----------

  /** Turn one page. False when there's no page that way (the book should close). */
  step(dir: 1 | -1, animate: boolean): boolean {
    this.active();
    const t = this.turn;
    if (t?.kind === "drag") return true;
    // A page already turning by itself plays out; the press waits and is replayed when it lands.
    // A flip through to a bookmark stops at the page turning now.
    if (t?.kind === "auto" && animate) {
      t.next = undefined;
      if (this.queue.length < MAX_QUEUED) this.queue.push(dir);
      return true;
    }
    // A corner already lifted the same way just carries on over.
    if (t?.kind === "peek" && t.dir === dir) {
      this.release(t, true);
      return true;
    }
    this.flatten();
    const to = this.neighbour(this.pos, dir);
    if (!to) return false;
    this.turnTo(to, dir, animate);
    return true;
  }

  /**
   * Go to a page however far (a bookmark): the pages flip over one after another, each
   * carrying its own note, quicker the more there are to flip.
   */
  jump(to: Pos, animate: boolean) {
    this.active();
    this.finish();
    // The spread shows whole in landscape: a phone page left over from portrait doesn't count.
    const at = isSinglePage() ? this.pos : { spread: this.pos.spread, chunk: 0 };
    if (at.spread === to.spread && at.chunk === to.chunk) return;
    const dir = to.spread > at.spread || (to.spread === at.spread && to.chunk > at.chunk) ? 1 : -1;
    const path: Pos[] = [];
    for (let p: Pos | null = at; p && (p.spread !== to.spread || p.chunk !== to.chunk) && path.length < 99; ) {
      p = this.neighbour(p, dir);
      if (p) path.push(p);
    }
    if (!animate || path.length < 2) return this.turnTo(to, dir, animate);
    const ms = Math.max(240, Math.min(620, 2000 / path.length));
    const flip = (i: number) =>
      this.turnTo(path[i], dir, true, ms, i + 1 < path.length ? () => flip(i + 1) : undefined);
    flip(0);
  }

  /** Change page with no turn (the book is closed). */
  set(to: Pos) {
    this.active();
    this.finish();
    this.commit(to);
  }

  /** Someone used the book: hold off the reminder lift. */
  active() {
    this.lastActive = performance.now();
  }

  /** Jump any turn in progress to its end, and drop presses waiting for it. */
  finish() {
    this.queue.length = 0;
    this.flatten();
  }

  /**
   * Jump any turn in progress to its end. Presses waiting for it go with it (end()), but with
   * nothing turning the queue stays, so a replayed press keeps the ones behind it.
   */
  private flatten() {
    if (this.turn) this.end(this.turn);
  }

  /**
   * A pointer moved over the book with no button held. If it still had a drag going, the
   * release happened off the book and never arrived: drop the drag and set its page down.
   */
  dropStale(pointerId: number) {
    const d = this.drag;
    if (!d || d.id !== pointerId) return;
    this.drag = null;
    this.pressed = false;
    if (d.turn) this.release(d.turn, false);
    else this.wake();
  }

  /** Mark the pages showing, so their content animations run. Phones show one page at a time. */
  syncLive() {
    const box = this.parts?.pages;
    if (!box) return;
    for (const el of box.querySelectorAll<HTMLElement>("[data-live]")) delete el.dataset.live;
    const p = this.pos;
    const faces = isSinglePage() ? [this.face(p, "chunk")] : [this.face(p, "left"), this.face(p, "right")];
    for (const face of faces) if (face) face.dataset.live = "";
    for (const face of this.turn?.incoming ?? []) face.dataset.live = "";
  }

  /** Lift the next page's corner once and set it down, to show that pages turn. */
  hint() {
    if (this.hinted || this.turn || this.drag) return;
    this.hinted = true;
    this.lift();
  }

  /** Lift the next page's corner again if nobody has touched the book for `idle` ms. */
  remind(idle: number) {
    if (document.hidden || performance.now() - this.lastActive < idle) return;
    this.active();
    this.lift();
  }

  /** A lifted corner's goal moved: start it easing again if it was resting. */
  private wake() {
    const t = this.turn;
    if (t?.kind === "peek" && !t.stop) this.follow(t, () => this.peekGoal(t));
  }

  private lift() {
    if (this.turn || this.drag) return;
    const to = this.neighbour(this.pos, 1);
    if (!to) return;
    const t = this.begin(this.pos, to, 1, "peek", false);
    if (!t) return;
    const rest = cornerAt(t.sheet, 0);
    const lift = { x: -0.17 * t.sheet.w, y: -0.11 * t.sheet.w };
    this.tween(
      t,
      1300,
      (x) => x,
      (v) => {
        const k = Math.sin(Math.PI * v) ** 2;
        t.P = { x: rest.x + lift.x * k, y: rest.y + lift.y * k };
      },
      () => this.end(t),
    );
  }

  // ---------- Pointer ----------

  /** The mouse moved over the book with no button held: lift a corner under it. */
  hover(e: PointerInfo) {
    const q = this.toBook(e);
    if (!q) return;
    this.active();
    const zone = this.cornerZone(q);
    const t = this.turn;
    if (t && t.kind !== "peek") return;
    if (!zone || (t && (t.dir !== zone.dir || (t.sheet.cy === 0) !== zone.top))) {
      this.peekTarget = null;
      this.wake();
      return;
    }
    this.peekTarget = q;
    if (t) return this.wake();
    const to = this.neighbour(this.pos, zone.dir);
    if (!to) return;
    const nt = this.begin(this.pos, to, zone.dir, "peek", zone.top);
    if (!nt) return;
    this.follow(nt, () => this.peekGoal(nt));
  }

  /** The pointer left the book: set down a lifted corner. */
  leave() {
    if (this.drag) return;
    this.peekTarget = null;
    this.wake();
  }

  /**
   * A pointer went down on the book. Pressed on a page corner (when `canTurn`), the corner
   * folds up straight away to show the page will turn; returns true then, so the caller can
   * capture the pointer.
   */
  down(e: PointerInfo, canTurn: boolean): boolean {
    const q = this.toBook(e);
    if (!q) return false;
    // One pointer at a time: a second finger is ignored while the first holds a page. The same
    // pointer going down again lost its release (let go off the book), so that drag is dropped.
    if (this.drag) {
      if (this.drag.id !== e.pointerId && (this.drag.turn || this.pressed)) return false;
      this.dropStale(this.drag.id);
    }
    this.active();
    // A page turning by itself keeps going: a tap queues behind it (up()), a drag takes over (move()).
    this.drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t0: e.timeStamp,
      start: q,
      turn: null,
      P0: q,
      gain: 1,
      vx: 0,
      lastX: q.x,
      lastT: e.timeStamp,
      swipe: 0,
    };
    const zone = canTurn ? this.cornerZone(q) : null;
    return zone ? this.press(zone) : false;
  }

  /**
   * The pointer moved with a button held. `canTurn` is false while the book is closed or
   * motion is reduced: then a swipe only turns once released. Returns true when a drag
   * has just picked up a page, so the caller can capture the pointer.
   */
  move(e: PointerInfo, canTurn: boolean): boolean {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return false;
    const q = this.toBook(e);
    if (!q) return false;
    this.active();
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    let picked = false;

    if (!d.turn) {
      const peek = this.turn?.kind === "peek" ? this.turn : null;
      if (peek && canTurn && Math.hypot(dx, dy) > 3) {
        // Picking up the lifted corner: it now follows the pointer exactly.
        peek.stop?.();
        peek.stop = undefined;
        peek.kind = "drag";
        this.promote(peek);
        d.turn = peek;
        d.P0 = { ...peek.P };
        d.start = q;
        d.gain = 1;
      } else if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        const dir = dx < 0 ? 1 : -1;
        const to = canTurn ? this.neighbour(this.pos, dir) : null;
        if (!to) {
          d.swipe = dir;
          return false;
        }
        this.finish();
        const h = this.parts?.pages.offsetHeight ?? 0;
        const t = this.begin(this.pos, to, dir, "drag", d.start.y < h / 2);
        if (!t) return false;
        this.promote(t);
        d.turn = t;
        d.P0 = { ...t.P };
        // A swipe from anywhere carries the corner further than the finger moves.
        d.gain = 1.6;
      } else return false;
      picked = true;
    }

    const t = d.turn;
    if (!t) return false;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.vx = d.vx * 0.6 + ((q.x - d.lastX) / dt) * 0.4;
    d.lastX = q.x;
    d.lastT = e.timeStamp;
    t.P = { x: d.P0.x + (q.x - d.start.x) * d.gain, y: d.P0.y + (q.y - d.start.y) * Math.min(d.gain, 1.1) };
    this.draw(t);
    return picked;
  }

  /**
   * The pointer was released (or cancelled). Returns a direction when the caller should
   * turn the page itself: a swipe on the closed book, or a tap near a page edge.
   */
  up(e: PointerInfo, open: boolean, cancelled: boolean): 1 | -1 | 0 {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return 0;
    this.drag = null;
    const held = this.pressed && e.timeStamp - d.t0 > HOLD_MS;
    this.pressed = false;
    this.wake();

    const t = d.turn;
    if (t) {
      // Finish if it's gone a quarter of the way or was flicked that way; a flick back
      // cancels. A finger that stopped before lifting hasn't flicked.
      const p = fold(t.sheet, t.P)?.progress ?? 0;
      const gone = t.dir === 1 ? p : 1 - p;
      const flick = e.timeStamp - d.lastT > 120 ? 0 : d.vx * -t.dir;
      this.release(t, !cancelled && (gone > 0.25 || flick > 0.45) && flick > -0.45);
      return 0;
    }
    if (d.swipe) return cancelled ? 0 : d.swipe;
    if (cancelled || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return 0;

    // A click or tap: on a lifted corner it completes the turn (a corner held folded for a
    // while is only set down); near a page edge it turns.
    const peek = this.turn?.kind === "peek" ? this.turn : null;
    if (peek) {
      if (this.cornerZone(d.start)?.dir === peek.dir) {
        if (!held) this.release(peek, true);
        return 0;
      }
      this.end(peek);
    }
    const box = this.parts?.pages;
    if (!open || !box) return 0;
    const edge = box.offsetWidth * (isSinglePage() ? 0.3 : 0.15);
    if (d.start.x > box.offsetWidth - edge) return 1;
    if (d.start.x < edge) return -1;
    return 0;
  }

  // ---------- Inside ----------

  /** `passing`: a page flipped on the way to a bookmark, not where the reader stops. */
  private commit(to: Pos, passing = false) {
    this.pos = to;
    this.hooks.current.commit(to, passing);
  }

  private neighbour(p: Pos, step: 1 | -1): Pos | null {
    if (isSinglePage()) {
      const chunk = p.chunk + step;
      if (chunk >= 0 && chunk < this.pageCounts[p.spread]) return { spread: p.spread, chunk };
    }
    const spread = p.spread + step;
    if (spread < 0 || spread >= this.pageCounts.length) return null;
    return { spread, chunk: isSinglePage() && step === -1 ? this.pageCounts[spread] - 1 : 0 };
  }

  private face(p: Pos, side: "left" | "right" | "chunk") {
    const slot = this.parts?.pages.querySelector<HTMLElement>(`[data-spread="${p.spread}"]`);
    if (!slot) return null;
    if (side === "chunk") return slot.querySelector<HTMLElement>(`.chunk[data-i="${p.chunk}"]`);
    return slot.querySelector<HTMLElement>(side === "left" ? ".page-left" : ".page-right");
  }

  private toBook(e: { clientX: number; clientY: number }): Pt | null {
    const box = this.parts?.pages;
    if (!box) return null;
    const r = box.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * box.offsetWidth) / r.width,
      y: ((e.clientY - r.top) * box.offsetHeight) / r.height,
    };
  }

  /** Which way a page turns from `q`, if it's near enough to an outer page corner. */
  private cornerZone(q: Pt): { dir: 1 | -1; top: boolean } | null {
    const box = this.parts?.pages;
    if (!box) return null;
    const w = box.offsetWidth;
    const h = box.offsetHeight;
    const r = Math.min(120, w * 0.22);
    const top = q.y < r;
    if (!top && q.y < h - r) return null;
    if (q.x > w - r && q.x <= w + 8) return { dir: 1, top };
    // A single page has nothing lying to its left to lift.
    if (!isSinglePage() && q.x < r && q.x >= -8) return { dir: -1, top };
    return null;
  }

  /**
   * Turn to `to` on its own, the corner sweeping over the spine on an arc. With `next`,
   * this page is flipped on the way somewhere else and `next` turns the following one.
   */
  private turnTo(to: Pos, dir: 1 | -1, animate: boolean, ms?: number, next?: () => void) {
    this.flatten();
    const t = animate ? this.begin(this.pos, to, dir, "auto", false) : null;
    const passing = !!(t && next);
    this.commit(to, passing);
    if (!t) return;
    playTurn(next || this.chaining ? "quick" : "page");
    t.committed = true;
    t.next = next;
    this.promote(t);
    this.tween(
      t,
      ms ?? (this.chaining ? CHAIN_MS : t.sheet.spread ? 950 : 800),
      easeTurn,
      (v) => (t.P = cornerOnArc(t.sheet, dir === 1 ? v : 1 - v)),
      () => {
        const then = t.next;
        t.next = undefined;
        this.end(t, true);
        if (then) return then();
        // A flip through to a bookmark that a press cut short: the reader stays on this page.
        if (passing) this.commit(this.pos);
        this.drain();
      },
    );
  }

  /** A turn landed: replay the oldest press that waited for it. */
  private drain() {
    const dir = this.queue.shift();
    if (!dir) return;
    this.chaining = true;
    this.hooks.current.replay(dir);
    this.chaining = false;
    // It closed the book, or found no page to turn: the rest of the presses go with it.
    if (this.turn?.kind !== "auto") this.queue.length = 0;
  }

  /**
   * While a page really moves (turning by itself or held), its sheet and the turn's shadows get
   * their own layers, so each frame redraws those and not the whole book. Never at rest: a layer
   * is drawn at the canvas's size and stretched, which softens text. end() takes them away.
   */
  private promote(t: Turn) {
    const parts = this.parts;
    if (!parts) return;
    for (const el of [t.front, t.back, parts.bare, parts.cast, parts.shade]) el.style.willChange = "transform";
  }

  /** Fold up the corner under a pointer that just went down on it. */
  private press(zone: { dir: 1 | -1; top: boolean }): boolean {
    let t = this.turn;
    if (t && (t.kind !== "peek" || t.dir !== zone.dir || (t.sheet.cy === 0) !== zone.top)) {
      if (t.kind !== "peek") return false;
      this.end(t);
      t = null;
    }
    if (!t) {
      const to = this.neighbour(this.pos, zone.dir);
      t = to && this.begin(this.pos, to, zone.dir, "peek", zone.top);
      if (!t) return false;
    }
    this.pressed = true;
    const peek = t;
    this.follow(peek, () => this.peekGoal(peek));
    return true;
  }

  /**
   * Where a lifted corner should be: folded well up while pressed, else near the mouse
   * hovering over it, kept small since it only shows the page can turn. Null sets it down.
   */
  private peekGoal(t: Turn): Pt | null {
    const rest = cornerAt(t.sheet, t.dir === 1 ? 0 : 1);
    const w = t.sheet.w;
    if (this.pressed) return { x: rest.x - t.dir * 0.22 * w, y: rest.y + (t.sheet.cy === 0 ? 1 : -1) * 0.15 * w };
    const goal = this.peekTarget;
    if (!goal) return null;
    const d = Math.hypot(goal.x - rest.x, goal.y - rest.y);
    const max = 0.32 * w;
    return d <= max ? goal : { x: rest.x + ((goal.x - rest.x) * max) / d, y: rest.y + ((goal.y - rest.y) * max) / d };
  }

  /** Let go of a held or lifted corner: finish the turn, or lay the sheet back down. */
  private release(t: Turn, complete: boolean) {
    t.kind = "auto";
    this.promote(t);
    if (complete && !t.committed) {
      this.commit(t.to);
      t.committed = true;
      playTurn("page");
    }
    const lands = complete === (t.dir === 1) ? 1 : 0;
    const from = { ...t.P };
    const goal = cornerAt(t.sheet, lands);
    const span = Math.min(1, Math.hypot(goal.x - from.x, goal.y - from.y) / (2 * t.sheet.w));
    const up = t.sheet.cy === 0 ? 1 : -1;
    this.tween(
      t,
      220 + 520 * span,
      easeOutCubic,
      (v) => {
        t.P = {
          x: from.x + (goal.x - from.x) * v,
          y: from.y + (goal.y - from.y) * v + up * 0.12 * t.sheet.w * span * Math.sin(Math.PI * v),
        };
      },
      () => {
        this.end(t, true);
        this.drain();
      },
    );
  }

  /** Lay out the pages for a turn from `from` to `to`, with the corner not yet lifted. */
  private begin(from: Pos, to: Pos, dir: 1 | -1, kind: Turn["kind"], top: boolean): Turn | null {
    const parts = this.parts;
    if (!parts) return null;
    const [early, late] = dir === 1 ? [from, to] : [to, from];
    const w = parts.pages.offsetWidth;
    const h = parts.pages.offsetHeight;
    let t: Omit<Turn, "P">;

    if (isSinglePage()) {
      const front = this.face(early, "chunk");
      const under = this.face(late, "chunk");
      if (!front || !under) return null;
      t = {
        sheet: { spine: 0, w, h, cy: top ? 0 : h, spread: false, above: NOTE_ROOM },
        front,
        back: parts.paperBack,
        under: [under],
        incoming: [dir === 1 ? under : front],
        dir,
        to,
        committed: false,
        kind,
      };
    } else {
      const el = this.face(early, "left");
      const er = this.face(early, "right");
      const ll = this.face(late, "left");
      const lr = this.face(late, "right");
      if (!el || !er || !ll || !lr) return null;
      t = {
        sheet: { spine: w / 2, w: w / 2, h, cy: top ? 0 : h, spread: true, above: NOTE_ROOM },
        front: er,
        back: ll,
        under: [el, lr],
        incoming: dir === 1 ? [ll, lr] : [el, er],
        dir,
        to,
        committed: false,
        kind,
      };
    }

    const turn: Turn = { ...t, P: cornerAt(t.sheet, dir === 1 ? 0 : 1) };
    for (const face of [...turn.under, turn.front, turn.back]) face.style.visibility = "visible";
    for (const face of turn.under) face.style.zIndex = "1";
    turn.front.style.zIndex = "3";
    turn.back.style.zIndex = "5";
    turn.back.style.transformOrigin = "0 0";
    for (const face of turn.incoming) face.dataset.live = "";
    // The dog-ears on the lifting sheet and on the page it uncovers make way for the real fold.
    const bare = turn.sheet.spread && dir === 1 ? turn.under[1] : turn.under[0];
    for (const face of [turn.front, turn.back, bare]) face.dataset.turning = "";
    // The sheet carries its section's bookmark if it has one: a spread's right-hand page, a
    // section's first phone page. Its back (plain paper on phones) shows the note from behind.
    const note = turn.sheet.spread || early.chunk === 0 ? String(early.spread) : null;
    if (note) parts.pages.dataset.turnNote = note;
    if (note && !turn.sheet.spread) parts.paperBack.dataset.backNote = note;
    parts.paperBack.style.display = turn.sheet.spread ? "none" : "block";
    parts.layers.style.display = "block";
    this.turn = turn;
    this.draw(turn);
    return turn;
  }

  private draw(t: Turn) {
    const parts = this.parts;
    if (!parts) return;
    t.P = clampCorner(t.sheet, t.P);
    const f = fold(t.sheet, t.P);
    if (!f) {
      t.front.style.clipPath = "";
      t.back.style.clipPath = polygon([]);
      parts.layers.style.opacity = "0";
      return;
    }
    parts.layers.style.opacity = "";
    t.front.style.clipPath = polygon(f.front);
    t.back.style.clipPath = polygon(f.flapLocal);
    t.back.style.transform = f.matrix;

    // How high the sheet is lifted: nothing lying flat, most halfway over.
    const lift = Math.sin(Math.PI * f.progress);
    // A single page swings off the left edge; it fades as it lands out of view.
    const away = t.sheet.spread ? 1 : Math.min(1, Math.max(0, (1 - f.progress) / 0.2));
    t.back.style.opacity = String(away);
    const at = `translate(${f.mid.x}px, ${f.mid.y}px)`;

    // Shadow the curling sheet throws on the page it uncovers.
    parts.bare.style.clipPath = polygon(f.bare);
    parts.bareStrip.style.width = `${18 + 120 * lift}px`;
    parts.bareStrip.style.opacity = String(0.35 + 0.65 * lift);
    parts.bareStrip.style.transform = `${at} rotate(${f.angle}rad) translateY(-50%)`;

    // Soft shadow under the folded-over flap, on whatever it lies across.
    const off = 4 + 10 * lift;
    parts.cast.style.transform = `translate(${-Math.cos(f.angle) * off}px, ${-Math.sin(f.angle) * off + 3}px)`;
    parts.cast.style.opacity = String((0.25 + 0.55 * lift) * away);
    parts.castClip.style.clipPath = polygon(f.flap);

    // Light and shade across the flap where the paper bends at the fold.
    parts.shade.style.clipPath = polygon(f.flap);
    parts.shade.style.opacity = String(away);
    parts.shadeStrip.style.width = `${Math.max(1, f.reach)}px`;
    parts.shadeStrip.style.transform = `${at} rotate(${f.angle + Math.PI}rad) translateY(-50%)`;
  }

  /**
   * Put the pages back flat. Which section shows is up to `pos` (through the book's render).
   * Unless the turn `landed` by itself, presses waiting for it are dropped.
   */
  private end(t: Turn, landed = false) {
    if (!landed) this.queue.length = 0;
    t.stop?.();
    t.stop = undefined;
    for (const face of [...t.under, t.front, t.back]) {
      face.style.willChange = "";
      face.style.visibility = "";
      face.style.zIndex = "";
      face.style.clipPath = "";
      face.style.transform = "";
      face.style.transformOrigin = "";
      face.style.opacity = "";
      delete face.dataset.turning;
    }
    if (this.parts) {
      for (const el of [this.parts.bare, this.parts.cast, this.parts.shade]) el.style.willChange = "";
      this.parts.paperBack.style.display = "";
      this.parts.layers.style.display = "";
      delete this.parts.pages.dataset.turnNote;
      delete this.parts.paperBack.dataset.backNote;
    }
    if (this.turn === t) this.turn = null;
    if (this.drag?.turn === t) this.drag.turn = null;
    this.active();
    this.syncLive();
    // Stopped partway through flipping to a bookmark: the reader stays on this page.
    if (t.next) {
      t.next = undefined;
      this.commit(this.pos);
    }
  }

  private tween(t: Turn, ms: number, ease: (x: number) => number, update: (v: number) => void, done: () => void) {
    t.stop?.();
    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const x = Math.min(1, (now - t0) / ms);
      update(ease(x));
      this.draw(t);
      if (x < 1) raf = requestAnimationFrame(frame);
      else {
        t.stop = undefined;
        done();
      }
    };
    raf = requestAnimationFrame(frame);
    t.stop = () => cancelAnimationFrame(raf);
  }

  /**
   * Ease a lifted corner toward `target`; when it returns null, set the corner down. Once the
   * corner gets there it rests (no frames run) until wake() starts it again.
   */
  private follow(t: Turn, target: () => Pt | null) {
    t.stop?.();
    let raf = 0;
    const frame = () => {
      const goal = target();
      const rest = cornerAt(t.sheet, t.dir === 1 ? 0 : 1);
      const to = goal ?? rest;
      const from = t.P;
      t.P = { x: t.P.x + (to.x - t.P.x) * 0.2, y: t.P.y + (to.y - t.P.y) * 0.2 };
      this.draw(t);
      if (!goal && Math.hypot(t.P.x - rest.x, t.P.y - rest.y) < 0.75) {
        t.stop = undefined;
        this.end(t);
        return;
      }
      // Within 0.5px of the goal (each frame closes a fifth of the gap), or held back as far as
      // the paper reaches (draw() clamps it): rest there.
      if (goal && Math.hypot(t.P.x - from.x, t.P.y - from.y) < 0.1) {
        t.stop = undefined;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    t.stop = () => cancelAnimationFrame(raf);
  }
}
