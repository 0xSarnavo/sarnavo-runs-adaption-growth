import Image, { type StaticImageData } from "next/image";
import { Fragment, type ReactNode } from "react";
import bean from "@/assets/stickers/bean.png";
import challenge from "@/assets/stickers/challenge-wide.png";
import chefsKiss from "@/assets/stickers/chefs-kiss.png";
import drake from "@/assets/stickers/drake-wide.png";
import fixes from "@/assets/stickers/fixes.png";
import hackerman from "@/assets/stickers/hackerman.png";
import hardcore from "@/assets/stickers/hardcore.png";
import magnifier from "@/assets/stickers/magnifier.png";
import palpatine from "@/assets/stickers/palpatine.png";
import planes from "@/assets/stickers/planes.png";
import thisIsFine from "@/assets/stickers/this-is-fine.png";
import ultron from "@/assets/stickers/ultron.png";
import vision from "@/assets/stickers/vision.png";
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
  delusionalOptimism,
  experiments,
  great,
  googleKeywords,
  rivalAds,
  sections,
  teamQuestions,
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
        <Chunk i={0} phoneZoom={1.45}>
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
                    className="-top-[62px] right-[8px] w-[84px] rotate-[-6deg] phone:-top-[30px] phone:left-[150px] phone:right-auto phone:w-[46px]"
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
        <Chunk i={3} phoneZoom={1.15}>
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
        <Chunk i={0} phoneZoom={1.4}>
          <h1 className="sr-only">{sections[1].name}</h1>
          <header className="relative">
            <h2 className={pageTitle}>
              Current status
            </h2>
            {/* "This is fine": 48 ads in a year, only 4 in the last 30 days. */}
            <Sticker
              src={thisIsFine}
              className="-top-[24px] left-[374px] w-[104px] rotate-[-3deg] phone:-top-[62px] phone:left-auto phone:right-0 phone:w-[78px]"
            />
          </header>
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
              className="-top-[14px] left-[386px] w-[90px] rotate-[4deg] phone:-top-[24px] phone:left-[274px] phone:w-[64px]"
            />
          </header>
          <Rivals list={[0, 1]} className="mt-[16px]" />
        </Chunk>
        {/* Its own phone page; on a laptop it runs on under the others (the page gap matches the list's). */}
        <Chunk i={2} phoneZoom={1.45}>
          <Rivals list={[2]} />
        </Chunk>
      </Page>
      <Page side="right">
        <Chunk i={3} phoneZoom={1.3}>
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
        <Chunk i={5} phoneZoom={1.25}>
          <h2 className={pageTitle}>Creator marketing</h2>
          <ol className="mt-[14px] flex flex-col gap-[10px]">
            {creatorMarketing.map((c, i) => (
              <Line key={c.label} n={i + 1} label={c.label}>
                <SourceText text={c.line} />
              </Line>
            ))}
          </ol>
          {/* Drake: no to paying no one, yes to paying creators to build. In the blank corner under the lines. */}
          <Sticker
            src={drake}
            className="right-[4px] top-full -mt-[14px] w-[134px] rotate-[-2deg] phone:top-auto phone:bottom-[34px] phone:mt-0"
          />
        </Chunk>
        <TurnPage />
      </Page>
    </Spread>
  );
}

/** A numbered line in the user's own voice, set in the handwriting font. */
function Said({ n, children, below }: { n: number; children: ReactNode; below?: ReactNode }) {
  return (
    <li className="relative flex gap-[6px]">
      <span aria-hidden className="w-[14px] shrink-0 pt-[3px] font-marker text-[20px] leading-none text-marker">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-pretty font-hand text-[23px] leading-[1.15] phone:text-[22px]">{children}</p>
        {below}
      </div>
    </li>
  );
}

/** A small die-cut face sticker standing in for a word, optionally crossed out in red marker. */
function Face({ src, name, crossed }: { src: StaticImageData; name: string; crossed?: boolean }) {
  return (
    // The negative margin lets the sticker overhang the line spacing instead of stretching the line.
    <span className="relative -my-[7px] mx-[2px] inline-block align-[-0.45em]">
      <Image
        src={src}
        alt={name}
        title={name}
        sizes="60px"
        className="block h-[40px] w-auto drop-shadow-[0_2px_3px_rgb(0_0_0/0.3)]"
      />
      {crossed && (
        <svg aria-hidden viewBox="0 0 40 40" className="absolute left-[-6%] top-[-4%] h-[108%] w-[112%] text-marker">
          <path d="M7 7 L33 34 M34 6 L6 33" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      )}
    </span>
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
        <Chunk i={1} phoneZoom={1.2}>
          <h2 className={pageTitle}>Experiments I want to run</h2>
          {/* "Challenge accepted" for the monthly fun challenge, in the blank strip under it. */}
          <Sticker
            src={challenge}
            className="-bottom-[22px] right-[48px] w-[118px] rotate-[3deg] phone:bottom-[28px] phone:right-[8px]"
          />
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
      <Page side="right">
        <Chunk i={2} phoneZoom={1.3}>
          <h2 className={pageTitle}>Why me</h2>
          <ol className="mt-[14px] flex flex-col gap-[10px]">
            <Said n={1}>
              Apart from high agency, I&rsquo;m <Hint why={delusionalOptimism}>delusionally optimistic</Hint>
              {/* Minecraft's "Difficulty: Hardcore" button, as a word sticker at the end of the line. */}
              <Image
                src={hardcore}
                alt="Minecraft: Difficulty: Hardcore"
                sizes="220px"
                className="ml-[8px] inline-block h-[28px] w-auto rotate-[-2deg] phone:h-[24px] align-[-0.25em] drop-shadow-[0_3px_4px_rgb(0_0_0/0.28)]"
              />
            </Said>
            <Said n={2}>
              I want to work towards the <Face src={vision} name="Vision" />, not{" "}
              <Face src={ultron} name="Ultron" crossed />, you get it, right?
            </Said>
            <Said n={3}>
              Instead of telling, I run it small first, then write it up (ironic, I mostly wrote here){" "}
              <Face src={palpatine} name="Ironic." />
            </Said>
          </ol>
        </Chunk>
        {/* Its own phone page; on a laptop it runs on under points 1–3. */}
        <Chunk i={3} phoneZoom={1.45}>
          <ol start={4} className="flex flex-col gap-[10px]">
            <Said n={4}>
              As an engineer, I build systems around what works, I know how engineers&rsquo; minds work, so I show them
              what they want <Face src={hackerman} name="Hackerman" />
            </Said>
            <Said n={5}>
              I have taste in an era of AI slop, without it you&rsquo;re no different from everyone else{" "}
              <Face src={chefsKiss} name="Chef's kiss" />
            </Said>
          </ol>
        </Chunk>
        <Chunk i={4} phoneZoom={1.2}>
          <h2 className={pageTitle}>Questions I have</h2>
          <div className="mt-[12px] grid grid-cols-2 gap-x-[22px] phone:grid-cols-1 phone:gap-y-[16px]">
            {teamQuestions.map((t) => (
              <section key={t.team}>
                <h3 className="font-hand text-[21px] font-bold leading-none">{t.team}</h3>
                <ol className="mt-[6px] flex flex-col gap-[6px]">
                  {t.questions.map((q, i) => (
                    <li key={q} className={cn("flex gap-[6px]", tightLine)}>
                      <span aria-hidden className="w-[12px] shrink-0 font-marker text-[16px] text-marker">
                        {i + 1}
                      </span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </Chunk>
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
