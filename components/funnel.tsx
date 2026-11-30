import { cn } from "@/lib/cn";
import { funnel, funnelFeed, funnelGoal, funnelScale } from "@/lib/content";
import { WithLogos } from "./program-logos";

// How the paid plan comes together: content made by others feeds the ads, which move people from
// seeing Adaption (TOFU) to trying it (MOFU) to staying (BOFU), and the one number that counts is
// people still using it after 7 days. Each band narrows like a funnel (clip-path trapezoids).

const band = ["bg-marker/15", "bg-mustard/25", "bg-[#3d7a57]/15"];
const inset = (i: number) => i * 7; // % cut from each side at the top of band i

function Down() {
  return (
    <svg aria-hidden viewBox="0 0 16 18" className="mx-auto my-[4px] block h-[16px] w-[14px] text-ink/60">
      <path d="M8 1v14M3 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Funnel({ className }: { className?: string }) {
  return (
    <figure className={cn("font-pen", className)}>
      <div className="rounded-[6px] border-[1.5px] border-dashed border-ink/40 px-[10px] py-[7px]">
        <p className="font-hand text-[17px] font-bold leading-none">Content others make, we run as ads</p>
        <p className="mt-[6px] flex flex-wrap gap-[5px]">
          {funnelFeed.map((f) => (
            <span key={f} className="rounded-full border border-ink/15 bg-[#fbf7ee] px-[7px] py-[2px] text-[12.5px] leading-none">
              {f}
            </span>
          ))}
        </p>
      </div>
      <Down />
      <ol className="flex flex-col gap-[3px]">
        {funnel.map((f, i) => {
          const a = inset(i);
          const b = inset(i + 1);
          return (
            <li
              key={f.stage}
              className={cn("py-[7px] text-center phone:py-[6px]", band[i])}
              style={{
                clipPath: `polygon(${a}% 0, ${100 - a}% 0, ${100 - b}% 100%, ${b}% 100%)`,
                paddingInline: `${b + 3}%`,
              }}
            >
              <p className="leading-none">
                <span className="font-marker text-[15px]">{f.stage}</span>{" "}
                <span className="font-hand text-[17px] font-bold">{f.job}</span>
              </p>
              <p className="mt-[4px] text-[13px] leading-[1.2]">{f.items.join(", ")}</p>
              <p className="mt-[4px] text-[13px] font-bold leading-[1.2]">
                <WithLogos text={f.target} />
              </p>
            </li>
          );
        })}
      </ol>
      <Down />
      <p className="mx-auto w-fit rounded-full bg-ink px-[12px] py-[5px] font-hand text-[17px] font-bold leading-none text-[#f2ebdd]">
        Count only: active after 7 days
      </p>
      <p className="mt-[10px] text-center font-hand text-[19px] font-bold leading-none">{funnelGoal}</p>
      <p className="mt-[5px] text-center font-pen text-[14px] leading-none text-ink-soft">{funnelScale}</p>
    </figure>
  );
}
