import Image, { type StaticImageData } from "next/image";
import { Fragment, type ReactNode } from "react";
import bean from "@/assets/stickers/bean.png";
import fixes from "@/assets/stickers/fixes.png";
import magnifier from "@/assets/stickers/magnifier.png";
import planes from "@/assets/stickers/planes.png";
import { AdaptionSticker } from "./adaption-sticker";
import { WithLogos } from "./program-logos";
import { ContentMap } from "./content-map";
import { Funnel } from "./funnel";
import { Hint, LabelLink, SourceText } from "./source-links";
import { TurnPage } from "./book";
import { Chunk, Page, Spread } from "./diary";
import { cn } from "@/lib/cn";
import {
  adsToday,
  areas,
  creatorMarketing,
  experiments,
  great,
  googleKeywords,
  rivalAds,
  sections,
} from "@/lib/content";

// The notebook's content: one two-page spread per section, in the same order as `sections`.
// All of them stay mounted, so a turning page can show the real next page under it.
// The routes (app/page.tsx, app/plan, app/content) only set the URL and the tab title.

const pageTitle = "font-marker text-[28px] leading-[1.05] phone:text-[26px]";
const line = "text-pretty font-pen text-[16px] leading-[1.25] phone:text-[15px]";
// The Day 1 fixes page holds all four areas, so it is set one size smaller.
const tightTitle = "font-marker text-[26px] leading-[1.05]";
const tightLine = "text-pretty font-pen text-[15px] leading-[1.2]";


/** A numbered entry: red marker number, handwritten label, then what's under it. */
function Item({ n, label, tight, children }: { n: number; label: string; tight?: boolean; children: ReactNode }) {
  return (
    <li className="relative flex gap-[6px]">
      <span aria-hidden className="w-[14px] shrink-0 pt-[2px] font-marker text-[20px] leading-none text-marker">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className={cn("font-hand font-bold leading-none", tight ? "text-[20px]" : "text-[22px] phone:text-[21px]")}>{label}</h3>
        {children}
      </div>
    </li>
  );
}

/** A numbered one-liner: the label, then the text running on after it, then anything `below` it. */
function Line({
  n,
  label,
  tight,
  children,
  below,
}: {
  n: number;
  label: ReactNode;
  tight?: boolean;
  children: ReactNode;
  below?: ReactNode;
}) {
  return (
    <li className="flex gap-[6px]">
      <span aria-hidden className="w-[14px] shrink-0 pt-[3px] font-marker text-[20px] leading-none text-marker">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className={tight ? tightLine : line}>
          <strong
            className={cn("mr-[7px] font-hand font-bold leading-none", tight ? "text-[20px]" : "text-[21px] phone:text-[20px]")}
          >
            {label}
          </strong>
          {children}
        </p>
        {below}
      </div>
    </li>
  );
}

/** Short points, each after a red dash. */
function Points({ items, tight, className }: { items: string[]; tight?: boolean; className?: string }) {
  return (
    <ul className={cn("mt-[6px] flex flex-col gap-[4px]", className)}>
      {items.map((item) => (
        <li key={item} className={cn("flex gap-[7px]", tight ? tightLine : line)}>
          <span aria-hidden className="text-marker">
            &ndash;
          </span>
          <span>
            <SourceText text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The fixes for the areas at these indexes, numbered as on the issues list. */
function Fixes({ list, className }: { list: number[]; className?: string }) {
  return (
    <ol className={cn("flex flex-col gap-[10px] phone:gap-[14px]", className)}>
      {list.map((i) => (
        <Item key={areas[i].label} n={i + 1} label={areas[i].label} tight>
          <Points items={areas[i].fixes} tight />
        </Item>
      ))}
    </ol>
  );
}

/** A die-cut photo sticker stuck over the page, out of the text flow. */
function Sticker({ src, className }: { src: StaticImageData; className: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute", className)}>
      <Image src={src} alt="" sizes="160px" loading="eager" className="h-auto w-full drop-shadow-[0_4px_6px_rgb(0_0_0/0.28)]" />
    </div>
  );
}

function FindingsSpread() {
  return (
    <Spread>
      <Page side="left">
        <Chunk i={0}>
          <h1 className="sr-only">{sections[0].name}</h1>
          <header className="relative">
            <h2 className={pageTitle}>
              What&rsquo;s great
            </h2>
            <div className="absolute -right-[6px] -top-[2px] w-[150px] rotate-[6deg] phone:-right-[4px] phone:-top-[2px] phone:w-[100px]">
              <AdaptionSticker className="block w-full" />
            </div>
          </header>
          <ol className="mt-[16px] flex flex-col gap-[12px]">
            {great.map((point, i) => (
              <Line key={point.label} n={i + 1} label={point.label}>
                {point.line}
              </Line>
            ))}
          </ol>
        </Chunk>
        <Chunk i={1}>
          <header className="flex">
            <h2 className={pageTitle}>
              Issues I found
            </h2>
            <div className="relative ml-[14px] w-[76px] phone:w-[62px]">
              <Sticker src={magnifier} className="-top-[16px] left-0 w-full rotate-[-14deg]" />
            </div>
          </header>
          <ol className="mt-[14px] grid grid-cols-2 gap-x-[22px] gap-y-[14px] phone:grid-cols-1">
            {areas.map((area, i) => (
              <Item key={area.label} n={i + 1} label={area.label}>
                <Points items={area.issues} />
                {i === 2 && (
                  <Sticker
                    src={planes}
                    className="-top-[62px] right-[8px] w-[84px] rotate-[-6deg] phone:-top-[16px] phone:left-[100px] phone:right-auto phone:w-[54px]"
                  />
                )}
                {i === 3 && (
                  <div className="relative">
                    <Sticker
                      src={fixes}
                      className="left-[10px] top-[16px] w-[160px] rotate-[-3deg] phone:top-[6px] phone:w-[110px]"
                    />
                  </div>
                )}
              </Item>
            ))}
          </ol>
        </Chunk>
      </Page>
      <Page side="right">
        <Chunk i={2}>
          <h2 className={cn(tightTitle, "text-balance")}>
            Day 1 fixes I&rsquo;ll do; all fixes should lead to sales
          </h2>
          <Fixes list={[0, 1]} className="mt-[10px]" />
        </Chunk>
        <Chunk i={3}>
          <Fixes list={[2, 3]} />
        </Chunk>
        <TurnPage />
      </Page>
    </Spread>
  );
}

/** The rival entries at these indexes, numbered in order. */
function Rivals({ list, className }: { list: number[]; className?: string }) {
  return (
    <ol className={cn("flex flex-col gap-[14px]", className)}>
      {list.map((i) => (
        <Line
          key={rivalAds[i].label}
          n={i + 1}
          label={<WithLogos text={rivalAds[i].label} />}
          below={<Points items={rivalAds[i].points} />}
        >
          <SourceText text={rivalAds[i].lead} />
        </Line>
      ))}
    </ol>
  );
}

function PlanSpread() {
  return (
    <Spread>
      <Page side="left">
        <Chunk i={0}>
          <h1 className="sr-only">{sections[1].name}</h1>
          <h2 className={pageTitle}>
            Current status
          </h2>
          <ol className="mt-[16px] flex flex-col gap-[12px]">
            {adsToday.map((ad, i) => (
              <Line
                key={ad.label}
                n={i + 1}
                label={
                  <LabelLink href={ad.href}>
                    <WithLogos text={ad.label} />
                  </LabelLink>
                }
              >
                {ad.line}
              </Line>
            ))}
          </ol>
        </Chunk>
        <Chunk i={1}>
          <header className="relative">
            <h2 className={pageTitle}>
              Rivals currently
            </h2>
            {/* The real Mr Bean exam-copying frame, the right way round, beside the heading and clear of the text. */}
            <Sticker
              src={bean}
              className="-top-[14px] left-[386px] w-[90px] rotate-[4deg] phone:left-[258px] phone:w-[80px]"
            />
          </header>
          <Rivals list={[0, 1]} className="mt-[16px]" />
        </Chunk>
        {/* Its own phone page; on a laptop it runs on under the others (the page gap matches the list's). */}
        <Chunk i={2}>
          <Rivals list={[2]} />
        </Chunk>
      </Page>
      <Page side="right">
        <Chunk i={3}>
          <h2 className={pageTitle}>Google keywords</h2>
          <ol className="mt-[14px] flex flex-col gap-[10px]">
            {googleKeywords.map((k, i) => (
              <Line key={k.label} n={i + 1} label={k.label}>
                {k.terms.map((t, j) => (
                  <Fragment key={t.term}>
                    {j > 0 && ", "}
                    <Hint why={t.why}>&ldquo;{t.term}&rdquo;</Hint>
                  </Fragment>
                ))}
              </Line>
            ))}
          </ol>
        </Chunk>
        <Chunk i={4}>
          <h2 className={pageTitle}>Content that gets views</h2>
          <ContentMap className="mt-[14px]" />
        </Chunk>
        <Chunk i={5}>
          <h2 className={pageTitle}>Creator marketing</h2>
          <ol className="mt-[14px] flex flex-col gap-[10px]">
            {creatorMarketing.map((c, i) => (
              <Line key={c.label} n={i + 1} label={c.label}>
                <SourceText text={c.line} />
              </Line>
            ))}
          </ol>
        </Chunk>
        <TurnPage />
      </Page>
    </Spread>
  );
}

function ContentSpread() {
  return (
    <Spread>
      <Page side="left">
        <Chunk i={0}>
          <h1 className="sr-only">{sections[2].name}</h1>
          <h2 className={pageTitle}>How it all comes together</h2>
          <Funnel className="mt-[14px]" />
        </Chunk>
        {/* Its own phone page; on a laptop it sits under the funnel. */}
        <Chunk i={1}>
          <h2 className={pageTitle}>Experiments I want to run</h2>
          {/* Set one size smaller, like the Day 1 fixes, so it fits under the funnel. */}
          <ol className="mt-[6px] flex flex-col gap-[5px]">
            {experiments.map((e, i) => (
              <Line
                key={e.label}
                n={i + 1}
                label={e.label}
                tight
                below={
                  <p className={tightLine}>
                    <strong className="mr-[5px] font-hand text-[19px] font-bold leading-none text-marker">Win:</strong>
                    {e.win}
                  </p>
                }
              >
                {e.line}
              </Line>
            ))}
          </ol>
        </Chunk>
      </Page>
      {/* Empty: the experiments sit under the funnel. */}
      <Page side="right">
        <TurnPage />
      </Page>
    </Spread>
  );
}

export const spreads = [
  <FindingsSpread key="/" />,
  <PlanSpread key="/plan" />,
  <ContentSpread key="/content" />,
];
