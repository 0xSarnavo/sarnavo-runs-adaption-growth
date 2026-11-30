import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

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
