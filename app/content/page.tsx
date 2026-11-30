import type { Metadata } from "next";
import { sections } from "@/lib/content";

export const metadata: Metadata = { title: sections[2].name };

// Content lives in components/spreads.tsx; this route sets the URL and tab title.
export default function ContentPage() {
  return null;
}
