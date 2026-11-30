import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

// Hand-drawn marks. All decorative, so hidden from screen readers.

const delayStyle = (d: number) => ({ "--d": `${d}s` }) as CSSProperties;

const arrows = {
  // Starts top-right, curves down to the left.
  curve: { line: "M92 8 C 70 2, 30 6, 12 44", head: "M9 28 L12 44 L27 39" },
  // A little loop, ending bottom-right.
  loop: {
    line: "M6 8 C 34 2, 58 22, 40 34 C 26 42, 24 20, 46 20 C 68 20, 82 38, 90 52",
    head: "M75 49 L90 52 L88 37",
  },
  // Starts bottom-left, sweeps up to the right.
  swoop: { line: "M6 50 C 26 56, 70 52, 92 14", head: "M78 17 L92 14 L95 29" },
};

export function Arrow({
  variant = "curve",
  className,
  delay = 0.4,
}: {
  variant?: keyof typeof arrows;
  className?: string;
  delay?: number;
}) {
  const { line, head } = arrows[variant];
  return (
    <svg
      viewBox="0 0 100 60"
      fill="none"
      aria-hidden
      className={cn("draw pointer-events-none text-ink", className)}
      style={delayStyle(delay)}
    >
      <path d={line} pathLength={1} stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" />
      <path
        d={head}
        pathLength={1}
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sparkle({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={cn("twinkle pointer-events-none", className)}
      style={delayStyle(delay)}
    >
      <path
        d="M12 0 C12.8 7 17 11.2 24 12 C17 12.8 12.8 17 12 24 C11.2 17 7 12.8 0 12 C7 11.2 11.2 7 12 0 Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Wraps inline content in a hand-drawn loop. */
export function Circled({
  children,
  className,
  ringClassName,
  delay = 0.6,
}: {
  children: ReactNode;
  className?: string;
  ringClassName?: string;
  delay?: number;
}) {
  return (
    <span className={cn("relative inline-block", className)}>
      {children}
      <svg
        viewBox="0 0 200 80"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden
        className={cn("draw pointer-events-none absolute -inset-x-4 -inset-y-3 h-[calc(100%+1.5rem)] w-[calc(100%+2rem)]", ringClassName ?? "text-ink")}
        style={delayStyle(delay)}
      >
        <path
          d="M150 8 C 90 -2, 12 10, 8 40 C 4 70, 120 80, 180 62 C 206 52, 198 18, 140 10 C 120 8, 100 9, 86 12"
          pathLength={1}
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** Thought-bubble cloud with text inside. */
export function Cloud({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative px-12 py-9 text-center", className)}>
      <svg
        viewBox="0 0 300 150"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden
        className="draw pointer-events-none absolute inset-0 h-full w-full text-ink"
        style={delayStyle(0.5)}
      >
        <path
          d="M40 104 C 8 104, 6 62, 36 60 C 28 28, 72 12, 98 34 C 110 6, 162 2, 174 32 C 194 8, 250 16, 246 54 C 288 54, 294 102, 258 110 C 254 136, 206 142, 190 122 C 172 144, 120 146, 106 122 C 88 142, 44 136, 40 104 Z"
          pathLength={1}
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </svg>
      <p className="relative font-hand text-[23px] font-bold leading-tight text-ink">{children}</p>
    </div>
  );
}

/** Underline flourish for the big script title. */
export function Swash({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 40"
      fill="none"
      aria-hidden
      className={cn("draw pointer-events-none", className)}
      style={delayStyle(0.9)}
    >
      <path
        d="M8 24 C 80 12, 200 8, 300 14 C 340 16, 370 20, 392 12"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <path
        d="M70 34 C 150 26, 250 26, 330 30"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Quick scribbled underline under a word. */
export function Scribble({ className, delay = 0.5 }: { className?: string; delay?: number }) {
  return (
    <svg
      viewBox="0 0 120 12"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden
      className={cn("draw pointer-events-none", className)}
      style={delayStyle(delay)}
    >
      <path
        d="M3 7 C 30 3, 70 3, 117 6 M10 10 C 40 7, 80 8, 110 9"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
