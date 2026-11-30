import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { contentMap, type ContentFormat } from "@/lib/content";

// The content-format map on the Paid Ads right page, recreated from the user's reference
// (a screenshot of formats placed by reach and cost). Each format has a point, a short connector
// to its icon, and a two-line label. Positions are fractions of the plot: x from the left, y from
// the top. Icons are Lucide line icons (lucide-static 0.460.0, ISC licence).

const icons: Record<ContentFormat["icon"], ReactNode> = {
  mic: (
    <>
      <path d="m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12"/> <path d="M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5"/> <circle cx="16" cy="7" r="5"/>
    </>
  ),
  drama: (
    <>
      <path d="M10 11h.01"/> <path d="M14 6h.01"/> <path d="M18 6h.01"/> <path d="M6.5 13.1h.01"/> <path d="M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3"/> <path d="M17.4 9.9c-.8.8-2 .8-2.8 0"/> <path d="M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7"/> <path d="M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4"/>
    </>
  ),
  speech: (
    <>
      <path d="M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.77 5.77 0 0 1 .029 2.758L2 20"/> <path d="M19.8 17.8a7.5 7.5 0 0 0 .003-10.603"/> <path d="M17 15a3.5 3.5 0 0 0-.025-4.975"/>
    </>
  ),
  handshake: (
    <>
      <path d="m11 17 2 2a1 1 0 1 0 3-3"/> <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/> <path d="m21 3 1 11h-2"/> <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/> <path d="M3 4h8"/>
    </>
  ),
  laugh: (
    <>
      <circle cx="12" cy="12" r="10"/> <path d="M18 13a6 6 0 0 1-6 5 6 6 0 0 1-6-5h12Z"/> <line x1="9" x2="9.01" y1="9" y2="9"/> <line x1="15" x2="15.01" y1="9" y2="9"/>
    </>
  ),
  phone: (
    <>
      <rect width="14" height="20" x="5" y="2" rx="2" ry="2"/> <path d="M12 18h.01"/>
    </>
  ),
  map: (
    <>
      <path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/> <path d="M15 5.764v15"/> <path d="M9 3.236v15"/>
    </>
  ),
  podcast: (
    <>
      <path d="M16.85 18.58a9 9 0 1 0-9.7 0"/> <path d="M8 14a5 5 0 1 1 8 0"/> <circle cx="12" cy="11" r="1"/> <path d="M13 17a1 1 0 1 0-2 0l.5 4.5a.5.5 0 1 0 1 0Z"/>
    </>
  ),
};

/** Tints by cost: the dearer the format, the warmer its icon chip. */
const chip: Record<ContentFormat["cost"], string> = {
  "$$$": "bg-marker/15 text-marker",
  "$$": "bg-mustard/20 text-[#9a6c00]",
  $: "bg-[#3d7a57]/15 text-[#2f6146]",
};

const pct = (n: number) => `${n * 100}%`;

export function ContentMap({ className }: { className?: string }) {
  return (
    <figure className={cn("w-[430px] phone:[zoom:0.78]", className)}>
      <div className="relative ml-[4px] h-[166px] border-b-[1.5px] border-l-[1.5px] border-ink/60 phone:h-[340px]">
        {/* Axis arrowheads and names: reach goes up, cost falls from left to right. */}
        <span aria-hidden className="absolute -left-[5.5px] -top-[8px] text-[9px] leading-none text-ink/60">&#9650;</span>
        <span aria-hidden className="absolute -bottom-[5.5px] -right-[7px] text-[9px] leading-none text-ink/60">&#9654;</span>
        <span className="absolute -top-[6px] left-[8px] font-pen text-[12px] leading-none text-ink-soft">reach</span>
        {/* The reference's two dotted column lines. */}
        <span aria-hidden className="absolute bottom-0 left-[32.7%] top-0 border-l-[1.5px] border-dotted border-ink/20" />
        <span aria-hidden className="absolute bottom-0 left-[68%] top-0 border-l-[1.5px] border-dotted border-ink/20" />

        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
          {contentMap.map((f) => (
            <line
              key={f.label}
              x1={f.dot[0] * 100}
              y1={f.dot[1] * 100}
              x2={f.icon_at[0] * 100}
              y2={f.icon_at[1] * 100}
              stroke="#3d6b55"
              strokeWidth="1.25"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {contentMap.map((f) => (
          <div key={f.label}>
            <span
              aria-hidden
              className="absolute size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3d6b55]"
              style={{ left: pct(f.dot[0]), top: pct(f.dot[1]) }}
            />
            <span
              aria-hidden
              className={cn(
                "absolute flex size-[21px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ink/15",
                chip[f.cost],
              )}
              style={{ left: pct(f.icon_at[0]), top: pct(f.icon_at[1]) }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[12px]">
                {icons[f.icon]}
              </svg>
            </span>
            <p
              className={cn("absolute w-max -translate-y-1/2", f.side === "left" && "text-right")}
              style={
                f.side === "left"
                  ? { right: `calc(${pct(1 - f.icon_at[0])} + 14px)`, top: pct(f.icon_at[1]) }
                  : { left: `calc(${pct(f.icon_at[0])} + 14px)`, top: pct(f.icon_at[1]) }
              }
            >
              <span className="block font-pen text-[14px] leading-none text-ink">{f.label}</span>
              <span className="mt-[2px] block font-pen text-[11.5px] leading-none text-[#3d7a57]">
                {f.cost}, {f.note}
              </span>
            </p>
          </div>
        ))}
      </div>
      {/* The cost axis: dearest on the left, cheapest on the right. */}
      <figcaption className="ml-[4px] mt-[5px] flex justify-between font-pen text-[12px] leading-none text-ink-soft">
        <span>$$$</span>
        <span>cost</span>
        <span>$</span>
      </figcaption>
    </figure>
  );
}
