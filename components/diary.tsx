import type { CSSProperties, ReactNode } from "react";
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

/**
 * One phone page. `phoneZoom` scales a sparse page's content up on phones (text, spacing and
 * stickers together), so it fills the page instead of floating small in the middle. Laptops
 * are unaffected.
 */
export function Chunk({
  i,
  children,
  className,
  phoneZoom,
}: {
  i: number;
  children?: ReactNode;
  className?: string;
  phoneZoom?: number;
}) {
  return (
    <div
      data-i={i}
      className={cn(
        "chunk relative flex flex-col text-ink phone:h-full phone:justify-center phone:px-[24px] phone:py-[26px]",
        className,
      )}
    >
      {phoneZoom ? (
        <div
          className="flex flex-col phone:[zoom:var(--phone-zoom)]"
          style={{ "--phone-zoom": phoneZoom } as CSSProperties}
        >
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
