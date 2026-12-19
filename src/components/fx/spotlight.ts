import type { PointerEvent } from "react";

/**
 * Presentation-only helper: writes the pointer position into CSS variables
 * (--mx / --my) so the `spotlight` utility can draw a cursor-following glow.
 * No React state is touched, so it never causes a re-render.
 */
export function spotlightMove(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  el.style.setProperty("--my", `${e.clientY - rect.top}px`);
}
