"use client";

import { motion, useTransform, type MotionStyle, type MotionValue } from "motion/react";
import type { KeyboardEvent, ReactNode, Ref } from "react";
import { cn } from "@/lib/cn";
import { castShadow, facing, LIGHT_RGB, SHADOW_RGB, shadeLevels } from "@/lib/light";

/** Board thickness in px. The outside face sits this far above the inside face. */
const THICK = 7;

type CoverProps = {
  /** rotateY in degrees: 0 lying on the right-hand side, -180 turned over onto the left. */
  angle: MotionValue<number>;
  visible: boolean;
  interactive: boolean;
  label: string;
  onActivate: () => void;
  /** Slot for a snapshot of the page this cover's inner face stands in for (landscape). */
  replica: Ref<HTMLDivElement>;
  onHover?: (hovering: boolean) => void;
  /** Phones: fade the cover once it passes the binding, where it would leave the page. */
  fades?: boolean;
  /** Things stuck to the pages this cover carries (landscape). */
  children?: ReactNode;
  /** A note stuck on the outside of the back cover, seen once the book is closed on it. */
  note?: ReactNode;
};

/** Shadow and light opacities for a face, from its angle to the light (lib/light.ts). */
type Wash = readonly [shadow: MotionValue<number>, light: MotionValue<number>];

/** The washes for a cover's face pointing up at 0° and the one pointing down. */
function useFaceShades(angle: MotionValue<number>) {
  const level = (face: 0 | 1, tone: 0 | 1) => (a: number) => shadeLevels(facing(-a, "left")[face])[tone];
  const up: Wash = [useTransform(angle, level(0, 0)), useTransform(angle, level(0, 1))];
  const down: Wash = [useTransform(angle, level(1, 0)), useTransform(angle, level(1, 1))];
  return [up, down] as const;
}

/**
 * Relights a face as the cover turns: a shadow wash and a light wash over it, fixed colours whose
 * opacity follows the angle. In landscape each has its own layer (plain colour, no text), so
 * changing it doesn't repaint the page copy on the face underneath. Phones' faces are cheap to
 * repaint and fade out past the binding, so their washes stay in the face.
 */
function Shade({ wash: [shadow, light] }: { wash: Wash }) {
  const wash = "absolute inset-0 landscape:will-change-[opacity]";
  return (
    <>
      <motion.div className={wash} style={{ backgroundColor: SHADOW_RGB, opacity: shadow }} />
      <motion.div className={wash} style={{ backgroundColor: LIGHT_RGB, opacity: light }} />
    </>
  );
}

function activateOnKey(e: KeyboardEvent, run: () => void) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    run();
  }
}

/**
 * Front cover, hinged at the spine. Closed, it lies over the right-hand page; open, its
 * inner face becomes the left-hand page (landscape) or swings off past the binding (phone).
 */
export function FrontCover({
  angle,
  visible,
  interactive,
  label,
  onActivate,
  replica,
  onHover,
  fades = false,
  children,
}: CoverProps) {
  const [outside, inside] = useFaceShades(angle);
  // Set straight on the faces, and only on phones, so nothing restyles under it every frame.
  const fade = useTransform(angle, (a) => Math.max(0, Math.min(1, 1 - (-a - 105) / 45)));
  const opacity = fades ? fade : 1;
  // Past halfway the notes it carries are seen from behind; --flip turns them back so they read.
  const flip = useTransform(angle, (a) => (a < -90 ? -1 : 1));
  return (
    <>
      <motion.div
        role="button"
        tabIndex={interactive ? 0 : -1}
        aria-label={label}
        aria-hidden={!interactive}
        onClick={interactive ? onActivate : undefined}
        onKeyDown={(e) => interactive && activateOnKey(e, onActivate)}
        onPointerEnter={() => onHover?.(true)}
        onPointerLeave={() => onHover?.(false)}
        className={cn(
          "group absolute inset-y-0 left-1/2 w-1/2 origin-left outline-none phone:left-0 phone:w-full",
          interactive ? "cursor-pointer" : "pointer-events-none",
          !visible && "invisible",
        )}
        style={{ rotateY: angle, transformStyle: "preserve-3d" }}
      >
        <motion.div
          className="leather board absolute inset-0 overflow-hidden rounded-l-[5px] rounded-r-[16px] outline-offset-4 [backface-visibility:hidden] group-focus-visible:outline-2 group-focus-visible:outline-white/70"
          style={{ transform: `translateZ(${THICK}px)`, opacity }}
        >
          <Spine hinge="left" />
          <Shade wash={outside} />
        </motion.div>
        <motion.div
          className="absolute inset-0 overflow-hidden rounded-l-[16px] [backface-visibility:hidden] [transform:rotateY(180deg)]"
          style={{ opacity }}
        >
          <div className="leather board absolute inset-y-0 left-0 w-[200%] rounded-[16px] p-[14px] phone:hidden">
            <div ref={replica} className="paper book-pages snapshot relative h-full rounded-[3px]" />
          </div>
          <Endpaper hinge="right" className="hidden phone:block" />
          <Shade wash={inside} />
        </motion.div>
        <Edge raised opacity={opacity} />
        {/* Just under the inner face, with the pages it carries. */}
        <motion.div
          className="absolute inset-0 phone:hidden"
          style={{ transform: "translateZ(-1px)", "--flip": flip } as MotionStyle}
        >
          {children}
        </motion.div>
      </motion.div>
      {/* Notes stuck on the outside of the cover (the start card in components/tour.tsx) are portaled
          into this slot. It turns with the cover but sits outside the cover's button, so a card's own
          fields and buttons stay reachable; between them the cover still takes the click. */}
      <motion.div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-1/2 w-1/2 origin-left phone:left-0 phone:w-full",
          !visible && "invisible",
        )}
        style={{ rotateY: angle, transformStyle: "preserve-3d" }}
      >
        <motion.div
          data-cover-slot
          className="absolute inset-0 flex items-center justify-center pl-[30px] [backface-visibility:hidden]"
          style={{ transform: `translateZ(${THICK}px)`, opacity }}
        />
      </motion.div>
    </>
  );
}

/**
 * Back cover (landscape). It lies under the right-hand page while the book is open, and
 * closes over to the left, carrying that page, when you turn past the last spread.
 */
export function BackCover({ angle, visible, interactive, label, onActivate, replica, children, note }: CoverProps) {
  const [inside, outside] = useFaceShades(angle);
  // Past halfway the notes it carries are seen from behind; --flip turns them back so they read.
  const flip = useTransform(angle, (a) => (a < -90 ? -1 : 1));
  return (
    <>
      <motion.div
        role="button"
        tabIndex={interactive ? 0 : -1}
        aria-label={label}
        aria-hidden={!interactive}
        onClick={interactive ? onActivate : undefined}
        onKeyDown={(e) => interactive && activateOnKey(e, onActivate)}
        className={cn(
          "group absolute inset-y-0 left-1/2 w-1/2 origin-left outline-none phone:hidden",
          interactive ? "cursor-pointer" : "pointer-events-none",
          !visible && "invisible",
        )}
        style={{ rotateY: angle, transformStyle: "preserve-3d" }}
      >
        <div className="absolute inset-0 overflow-hidden rounded-r-[16px] [backface-visibility:hidden]">
          <div className="leather board absolute inset-y-0 -left-full w-[200%] rounded-[16px] p-[14px]">
            <div ref={replica} className="paper book-pages snapshot relative h-full rounded-[3px]" />
          </div>
          <Shade wash={inside} />
        </div>
        <div
          className="leather board absolute inset-0 overflow-hidden rounded-l-[16px] rounded-r-[5px] outline-offset-4 [backface-visibility:hidden] group-focus-visible:outline-2 group-focus-visible:outline-white/70"
          style={{ transform: `translateZ(-${THICK}px) rotateY(180deg)` }}
        >
          <Spine hinge="right" />
          <Shade wash={outside} />
        </div>
        <Edge />
        {/* Just above the page surface, so it turns over with the page. */}
        <motion.div className="absolute inset-0" style={{ transform: "translateZ(1px)", "--flip": flip } as MotionStyle}>
          {children}
        </motion.div>
      </motion.div>
      {/* The outside note turns with the cover but sits outside the cover's button (like the front
          cover's slot), so its links stay reachable; around it the cover still takes the click. */}
      <motion.div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-1/2 w-1/2 origin-left phone:hidden",
          !visible && "invisible",
        )}
        style={{ rotateY: angle, transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center pr-[30px] [backface-visibility:hidden]"
          style={{ transform: `translateZ(-${THICK}px) rotateY(180deg)` }}
        >
          {note}
        </div>
      </motion.div>
    </>
  );
}

/** Shadow a cover casts on the pages as it lifts or comes down. Positions are px in the book box. */
export function CoverShadow({
  angle,
  spine,
  width,
  className,
}: {
  angle: MotionValue<number>;
  spine: number;
  width: number;
  className?: string;
}) {
  const background = useTransform(angle, (a) => {
    const r = (-a * Math.PI) / 180;
    return castShadow([
      [spine, 0],
      [spine + width * Math.cos(r), width * Math.sin(r)],
    ]);
  });
  // Its own layer (a gradient, no text), so redrawing it each frame leaves the pages alone.
  return (
    <motion.div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 z-[25] will-change-transform", className)}
      style={{ background }}
    />
  );
}

/** Rounded spine shadow and the hinge groove pressed into the board beside it. */
function Spine({ hinge }: { hinge: "left" | "right" }) {
  const left = hinge === "left";
  return (
    <>
      <div className={cn("absolute inset-y-0 w-[34px] from-black/45 via-black/12 to-transparent", left ? "left-0 bg-linear-to-r" : "right-0 bg-linear-to-l")} />
      <div className={cn("absolute inset-y-0 w-[6px] from-black/45 via-black/10 to-white/15", left ? "left-[26px] bg-linear-to-r" : "right-[26px] bg-linear-to-l")} />
    </>
  );
}

/** The board's fore-edge. It stands between the two faces, so it shows only while the cover is on its side. */
function Edge({ raised, opacity = 1 }: { raised?: boolean; opacity?: MotionValue<number> | number }) {
  return (
    <motion.div
      className="absolute left-full top-0 h-full origin-left rounded-[2px] bg-linear-to-r from-[#3a2010] via-[#6e4020] to-[#3a2010]"
      style={{ width: THICK, transform: `rotateY(${raised ? -90 : 90}deg)`, opacity }}
    />
  );
}

/** Leather turn-ins around an endpaper that runs into the hinge (the phone cover's inside). */
function Endpaper({ hinge, className }: { hinge: "left" | "right"; className?: string }) {
  const right = hinge === "right";
  return (
    <div className={cn("leather absolute inset-0", className)}>
      <div className={cn("endpaper absolute inset-y-[12px]", right ? "left-[12px] right-0 rounded-l-[4px]" : "left-0 right-[12px] rounded-r-[4px]")}>
        <div className={cn("absolute inset-y-0 w-[44px] from-black/30 to-transparent", right ? "right-0 bg-linear-to-l" : "left-0 bg-linear-to-r")} />
      </div>
    </div>
  );
}
