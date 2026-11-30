"use client";

import { animate, useMotionValue, useTransform } from "motion/react";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { cloneContent } from "@/lib/clone";
import { playTurn } from "@/lib/sound";

export type Stage = "front" | "open" | "back";
type Cover = "front" | "back";

/** How far the closed book slides so its single cover sits in the middle (landscape). */
const SLIDE = 275;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Cover choreography. When the stage changes, the right cover swings on its hinge and lands
 * with a small bounce.
 * The closed cover lifts a little now and then (more under the mouse). Input that arrives
 * mid-swing waits (`defer`) and is replayed through `onLanded`.
 *
 * Phones have no back cover: closing at the end brings the front cover back over the page.
 */
export function useCovers({
  stage,
  single,
  reduceMotion,
  hover,
  page,
  onLanded,
}: {
  stage: Stage;
  single: boolean;
  reduceMotion: boolean;
  /** Mouse over the closed front cover. */
  hover: boolean;
  /** The page content showing now, copied onto a cover's inner face so it lands without a seam. */
  page: () => HTMLElement | null;
  onLanded: (step: 1 | -1) => void;
}) {
  const [moving, setMoving] = useState<Cover | null>(null);
  const [shownStage, setShownStage] = useState(stage);
  if (stage !== shownStage) {
    setShownStage(stage);
    if (!reduceMotion) setMoving(single || stage === "front" || shownStage === "front" ? "front" : "back");
  }

  const busy = useRef(false);
  const pending = useRef<1 | -1 | null>(null);
  useLayoutEffect(() => {
    busy.current = moving !== null;
  }, [moving]);

  const frontAngle = useMotionValue(0);
  const backAngle = useMotionValue(0);
  const peek = useMotionValue(0);
  const front = useTransform([frontAngle, peek], ([a, p]: number[]) => a + p);
  // Follows the covers, so the closed book glides to the middle exactly as it closes.
  const slide = useTransform(
    [frontAngle, backAngle],
    ([f, b]: number[]) => -SLIDE * (1 - clamp01(-f / 170)) + SLIDE * clamp01(-b / 170),
  );
  const frontReplica = useRef<HTMLDivElement>(null);
  const backReplica = useRef<HTMLDivElement>(null);

  const frontTarget = single ? (stage === "open" ? -180 : 0) : stage === "front" ? 0 : -180;
  const backTarget = !single && stage === "back" ? -180 : 0;

  // At rest (and with reduced motion) the covers simply sit where the stage says.
  useLayoutEffect(() => {
    if (moving) return;
    frontAngle.set(frontTarget);
    backAngle.set(backTarget);
  }, [moving, frontTarget, backTarget, frontAngle, backAngle]);

  // Copy the page showing onto the swinging cover's inner face. Phones hide that copy (their
  // cover's inside is an endpaper), so they skip it.
  const fillReplica = useEffectEvent((slot: HTMLDivElement | null) => {
    if (single || !slot) return;
    const content = page();
    if (content) slot.replaceChildren(cloneContent(content));
  });
  const landed = useEffectEvent(() => {
    busy.current = false;
    setMoving(null);
    const step = pending.current;
    pending.current = null;
    if (step) onLanded(step);
  });

  useLayoutEffect(() => {
    if (!moving) return;
    const isFront = moving === "front";
    const angle = isFront ? frontAngle : backAngle;
    const target = isFront ? frontTarget : backTarget;
    fillReplica(isFront ? frontReplica.current : backReplica.current);

    let live = true;
    const from = angle.get();
    playTurn("cover");
    // Slow lift, quicker fall, a small bounce where the board meets the table.
    const run = animate(angle, [from, target, target + (target < from ? 5 : -5), target], {
      duration: 1.3,
      times: [0, 0.74, 0.86, 1],
      ease: [[0.42, 0.05, 0.62, 0.9], "easeOut", "easeIn"],
    });
    run.then(() => {
      if (live) landed();
    });
    return () => {
      live = false;
      run.stop();
    };
  }, [moving, frontTarget, backTarget, frontAngle, backAngle]);

  // The closed cover lifts a little now and then, and more under the mouse.
  const idle = stage === "front" && !moving && !reduceMotion;
  useEffect(() => {
    if (!idle) {
      const run = animate(peek, 0, { duration: 0.25 });
      return () => run.stop();
    }
    if (hover) {
      const run = animate(peek, -16, { type: "spring", stiffness: 170, damping: 15 });
      return () => run.stop();
    }
    let live = true;
    let loop: { stop(): void } | undefined;
    const settle = animate(peek, 0, { type: "spring", stiffness: 170, damping: 18 });
    settle.then(() => {
      if (!live) return;
      loop = animate(peek, [0, -11, -3, 0], {
        duration: 1.5,
        times: [0, 0.4, 0.7, 1],
        ease: "easeInOut",
        repeat: Infinity,
        repeatDelay: 4,
        delay: 1.8,
      });
    });
    return () => {
      live = false;
      settle.stop();
      loop?.stop();
    };
  }, [idle, hover, peek]);

  return {
    /** Front cover rotation (includes the idle lift) and back cover rotation. */
    front,
    back: backAngle,
    /** translateX for the whole book (landscape). */
    slide,
    moving,
    /** Which half of the open book is real paper right now. While a cover swings, the side it swings over is bare table. */
    clip: moving ?? stage,
    showFront: moving === "front" || (single ? stage !== "open" : stage === "front"),
    showBack: moving === "back" || (!single && stage === "back"),
    frontReplica,
    backReplica,
    /** Put the covers straight where `next` has them, no swing. Call with the matching stage change. */
    settle(next: Stage) {
      setShownStage(next);
    },
    /** Call first in input handlers: true means a cover is swinging and the step will replay when it lands. */
    defer(step: 1 | -1) {
      if (!busy.current) return false;
      pending.current = step;
      return true;
    },
  };
}
