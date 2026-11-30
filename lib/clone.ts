/**
 * A static, inert copy of a spread's content, for the covers' inner faces (and the unused
 * components/book-turn.tsx). Ids are dropped; the `snapshot` class (globals.css) freezes
 * animations and transitions on the copy.
 */
export function cloneContent(el: HTMLElement) {
  const copy = el.cloneNode(true) as HTMLElement;
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  copy.setAttribute("inert", "");
  return copy;
}

/** Puts a fresh copy of `content` into every slot. */
export function fillSlots(slots: Iterable<Element>, content: HTMLElement | null) {
  for (const slot of slots) slot.replaceChildren(...(content ? [content.cloneNode(true)] : []));
}
