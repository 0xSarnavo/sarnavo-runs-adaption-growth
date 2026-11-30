/**
 * A static, inert copy of the notebook's page content, for the turning sheet and the
 * covers' inner faces. Hidden routes and ids are dropped; the `snapshot` class (globals.css)
 * freezes content animations at their end state.
 */
export function cloneContent(el: HTMLElement) {
  const copy = el.cloneNode(true) as HTMLElement;
  copy.querySelectorAll<HTMLElement>("[style]").forEach((n) => {
    if (n.style.display === "none") n.remove();
  });
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  copy.setAttribute("inert", "");
  return copy;
}

/** Puts a fresh copy of `content` into every slot. */
export function fillSlots(slots: Iterable<Element>, content: HTMLElement | null) {
  for (const slot of slots) slot.replaceChildren(...(content ? [content.cloneNode(true)] : []));
}
