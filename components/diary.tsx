import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Scribble } from "./doodles";

// Layout model: a section is a Spread of two Pages. Each Page holds one or more Chunks.
// Landscape shows both pages with their chunks stacked. Portrait shows one chunk at a
// time, full page, so every chunk is one phone page. Number chunks 0..n-1 per section,
// and keep `pages` for that section in lib/content.ts in step.

export function Spread({ children }: { children: ReactNode }) {
  return <div className="grid h-full grid-cols-2 phone:grid-cols-1">{children}</div>;
}

export function Page({ side, children, className }: { side: "left" | "right"; children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        side === "left" ? "page-left" : "page-right",
        "relative flex flex-col gap-[14px] px-[32px] pb-[20px] pt-[24px] phone:contents",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function Chunk({ i, children, className }: { i: number; children?: ReactNode; className?: string }) {
  return (
    <div
      data-i={i}
      className={cn(
        "chunk relative flex flex-col text-ink phone:h-full phone:justify-center phone:px-[24px] phone:py-[26px]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Pink marker word over a yellow script word, like a scrapbook heading. */
export function Title({
  n,
  headline,
  marker,
  script,
  className,
}: {
  n: string;
  headline: string;
  marker: string;
  script: string;
  className?: string;
}) {
  return (
    <h1 className={cn("relative", className)}>
      <span className="block font-hand text-[20px] text-ink-soft phone:text-[19px]">
        {n} · {headline}
      </span>
      <span className="write mt-1 block font-marker text-[56px] leading-[1.05] text-pink phone:text-[46px]">
        {marker}
      </span>
      <span
        className="write -mt-1 ml-[110px] block w-fit -rotate-6 font-retro text-[46px] leading-tight text-mustard phone:ml-[64px] phone:text-[38px]"
        style={{ "--d": "0.5s" } as CSSProperties}
      >
        {script}
      </span>
    </h1>
  );
}

/** A handwritten note: bold title line, then the body. */
export function Note({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("text-ink", className)}>
      {title && <h2 className="font-hand text-[26px] font-bold leading-[1.1] phone:text-[27px]">{title}</h2>}
      <p className="mt-1 font-hand text-[20px] leading-[1.3] text-ink/80 phone:text-[21.5px]">{children}</p>
    </div>
  );
}

/** Red marker label with a scribbled underline, e.g. "WEEK 1". */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("relative inline-block w-fit font-marker text-[17px] uppercase tracking-wide text-marker", className)}>
      {children}
      <Scribble className="absolute -bottom-1.5 left-0 h-2 w-full text-marker" />
    </span>
  );
}

/** A taped-on yellow sticky note. */
export function StickyNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("pop relative bg-note px-5 pb-4 pt-5 text-ink shadow-[0_8px_16px_-6px_rgb(0_0_0/0.3)]", className)}
      style={{ "--d": "0.35s" } as CSSProperties}
    >
      <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-3 bg-white/55" />
      {children}
    </div>
  );
}
