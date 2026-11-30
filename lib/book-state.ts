import type { Stage } from "@/components/use-covers";
import type { Pos } from "@/lib/turner";

// Where this tab left the book, so a reload reopens it on the same page instead of closed.
// sessionStorage: it lasts through reloads in this tab, and a new visit starts closed.

const KEY = "notebook";

export type BookState = Pos & { stage: Stage };

export function readBookState(): BookState | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    return s && typeof s.spread === "number" && typeof s.chunk === "number" ? s : null;
  } catch {
    return null;
  }
}

export function saveBookState(state: BookState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

/**
 * Runs before the first paint (components/book.tsx sends it ahead of the book's HTML). On a load
 * that will reopen the book, it marks <html> data-reopen, which hides the book until book.tsx has
 * opened it, so the closed cover never flashes first.
 */
export const reopenScript = `try{var s=JSON.parse(sessionStorage.getItem("${KEY}")||"null");if(s&&s.stage&&s.stage!=="front")document.documentElement.setAttribute("data-reopen","")}catch(e){}`;
