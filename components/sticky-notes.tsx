"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { sections } from "@/lib/content";

/**
 * Sticky-note bookmarks, one per section. Each is stuck to the top of its own section's
 * right-hand page (its first page on phones), with its top part standing out of the book.
 *
 * The open pages draw their own notes (`::after` in globals.css), so those turn with them.
 * This draws notes underneath the paper, so what shows of them is the part standing out above
 * the book, and gives every note its click target. Place it in a box the size of the right-hand
 * page; with `mirrored`, a box the size of the left-hand page, for notes on pages already turned
 * (seen from behind).
 */
export function StickyNotes({
  items,
  current,
  onPick,
  mirrored = false,
  copy = false,
  noteClass,
}: {
  /** Sections whose notes to draw. */
  items: number[];
  /** The open section. */
  current: number;
  onPick: (e: MouseEvent, section: number) => void;
  mirrored?: boolean;
  /** A set riding on a cover: mouse only, hidden from screen readers. */
  copy?: boolean;
  noteClass?: (section: number) => string | false;
}) {
  return items.map((i) => (
    <Link
      key={sections[i].href}
      href={sections[i].href}
      scroll={false}
      tabIndex={copy ? -1 : undefined}
      aria-hidden={copy || undefined}
      onClick={(e) => {
        e.stopPropagation();
        onPick(e, i);
      }}
      aria-label={sections[i].name}
      aria-current={i === current ? "page" : undefined}
      className={cn("note pointer-events-auto", `note-${i}`, mirrored && "note-mirrored", noteClass?.(i))}
    >
      {sections[i].tab}
    </Link>
  ));
}
