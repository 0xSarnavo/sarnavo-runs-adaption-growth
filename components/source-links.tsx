"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { track, trackOnce } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { WithLogos } from "./program-logos";
import { sources, type Source } from "@/lib/content";

// Links to where the numbers come from. A line in lib/content.ts writes `[words](key)`: one link
// opens that page, a list opens a small box under the words. Linked words carry a small tilted
// arrow at their top corner instead of an underline (the user's call), every link opens in a new
// tab, and none has a hover or focus effect. The book ignores presses on links and buttons
// (components/book.tsx), so using them never turns the page.

/** The small paper card a hover box shows. */
const card =
  "w-max rounded-[6px] border border-ink/15 bg-[#fbf7ee] px-[10px] py-[8px] text-left font-pen text-[14px] leading-[1.2] text-ink shadow-[0_6px_14px_-4px_rgb(0_0_0/0.3)]";

/** Keeps a hover box open while it's tapped open, and closes it on a tap anywhere else. */
function useTapOpen() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  return { open, setOpen, box };
}

/**
 * The small arrow at a link's top corner (`.link-arrow` in globals.css). It wraps a word joiner,
 * so it always stays on the line of the word before it.
 */
function Arrow() {
  return (
    <span aria-hidden className="link-arrow">
      {"\u2060"}
    </span>
  );
}

/** A link's words for analytics; a logo-only link (Google, LinkedIn) falls back to the logo's name. */
function linkLabel(a: HTMLAnchorElement) {
  const words = a.textContent?.replace(/\u2060/g, "").trim();
  return words || a.querySelector("[aria-label]")?.getAttribute("aria-label") || undefined;
}

function Out({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => track("link_clicked", { href, label: linkLabel(e.currentTarget) })}
      className={`outline-none ${className ?? ""}`}
    >
      {children}
      <Arrow />
    </a>
  );
}

/**
 * Words with several sources. Hovering with a mouse opens the box under them and leaving it closes
 * it (the box sits inside the hover area, so the pointer can move into it). On touch, a tap opens
 * it and a tap anywhere else closes it.
 */
function LinkBox({ links, children }: { links: Exclude<Source, string>; children: ReactNode }) {
  const { open, setOpen, box } = useTapOpen();
  // Near the bottom of the paper the box would be cut off, so it opens upward instead.
  const [up, setUp] = useState(false);
  const place = () => {
    const words = box.current;
    if (!words) return;
    const label = words.querySelector("button")?.textContent?.trim();
    trackOnce(`links:${label}`, "popup_opened", { kind: "sources", label });
    const paper = words.closest(".book-pages") ?? document.documentElement;
    const room = paper.getBoundingClientRect().bottom - words.getBoundingClientRect().bottom;
    setUp(room < links.length * 24 + 28);
  };

  return (
    <span ref={box} className="group relative inline-block" onMouseEnter={place} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onClick={() => {
          place();
          setOpen((o) => !o);
        }}
        className="outline-none"
      >
        {children}
        <Arrow />
      </button>
      <span
        className={cn(
          open ? "block" : "hidden",
          up ? "bottom-full pb-[4px]" : "top-full pt-[4px]",
          "absolute left-0 z-30 group-hover:block",
        )}
      >
        <span className={cn(card, "flex max-w-[310px] flex-col gap-[5px]")}>
          {links.map((link) => (
            <Out key={link.href} href={link.href}>
              {link.label}
            </Out>
          ))}
        </span>
      </span>
    </span>
  );
}

/**
 * Words that explain themselves: hovering with a mouse shows `why` in a small card under them, and on
 * touch a tap shows it. A button, so the book never turns the page on a tap.
 */
export function Hint({ why, children }: { why: string; children: ReactNode }) {
  const { open, setOpen, box } = useTapOpen();
  return (
    <span
      ref={box}
      className="group relative inline-block"
      onMouseEnter={() => trackOnce(`hint:${why}`, "popup_opened", { kind: "hint", label: box.current?.querySelector("button")?.textContent?.trim() })}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => {
          trackOnce(`hint:${why}`, "popup_opened", { kind: "hint", label: box.current?.querySelector("button")?.textContent?.trim() });
          setOpen((o) => !o);
        }}
        className="cursor-help outline-none"
      >
        {children}
      </button>
      <span className={cn(open ? "block" : "hidden", "absolute left-0 top-full z-30 pt-[4px] group-hover:block")}>
        <span className={cn(card, "block max-w-[240px] text-[13px]")}>{why}</span>
      </span>
    </span>
  );
}

/** A label that is one link, such as a platform logo. */
export function LabelLink({ href, children }: { href: string; children: ReactNode }) {
  return <Out href={href}>{children}</Out>;
}

/** A line of text with its `[words](key)` sources linked and its `{name}` logos drawn. */
export function SourceText({ text }: { text: string }) {
  return text.split(/\[([^\]]+)\]\((\w+)\)/).map((part, i, parts) => {
    if (i % 3 === 2) return null;
    if (i % 3 === 0) return <WithLogos key={i} text={part} />;
    const source = sources[parts[i + 1]];
    const words = <WithLogos text={part} />;
    if (!source) return <span key={i}>{words}</span>;
    return typeof source === "string" ? (
      <Out key={i} href={source}>
        {words}
      </Out>
    ) : (
      <LinkBox key={i} links={source}>
        {words}
      </LinkBox>
    );
  });
}
