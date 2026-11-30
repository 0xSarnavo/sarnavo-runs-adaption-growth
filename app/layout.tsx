import type { Metadata } from "next";
import { Caveat, Patrick_Hand, Permanent_Marker, Sacramento, Yellowtail } from "next/font/google";
import type { CSSProperties } from "react";
import { Book } from "@/components/book";
import { Tour } from "@/components/tour";
import { spreads } from "@/components/spreads";
import { sections, site } from "@/lib/content";
import "./globals.css";

const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });
// A neat hand that stays readable at small sizes, for the body text on the pages.
const pen = Patrick_Hand({ variable: "--font-patrick-hand", subsets: ["latin"], weight: "400" });
const marker = Permanent_Marker({ variable: "--font-permanent-marker", subsets: ["latin"], weight: "400" });
const sacramento = Sacramento({ variable: "--font-sacramento", subsets: ["latin"], weight: "400" });
const yellowtail = Yellowtail({ variable: "--font-yellowtail", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: site.title, template: `%s · ${site.title}` },
  description: `How ${site.name} will run ${site.company} growth: findings, plan, and why.`,
};

// The sticky-note labels, as CSS strings: the pages draw their notes with ::after (globals.css).
const noteLabels = Object.fromEntries(
  sections.flatMap((s, i) => (s.tab ? [[`--note-label-${i}`, JSON.stringify(s.tab)]] : [])),
) as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${caveat.variable} ${pen.variable} ${marker.variable} ${sacramento.variable} ${yellowtail.variable} antialiased`}
      style={noteLabels}
      // The book's reopen script (lib/book-state.ts) may mark <html> before React hydrates.
      suppressHydrationWarning
    >
      <body className="h-dvh overflow-hidden font-hand">
        <div className="stage">
          <Tour>
            <div className="canvas">
              <Book spreads={spreads}>{children}</Book>
            </div>
          </Tour>
        </div>
      </body>
    </html>
  );
}
