import { useEffect, type RefObject } from "react";
import { FINE_POINTER_QUERY } from "./motion";

/**
 * Lets `.glow-card` elements inside `root` light up where the mouse is:
 * sets --mx / --my (in px, relative to each card) for a CSS radial highlight.
 */
export function useCardGlow(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia(FINE_POINTER_QUERY).matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const update = () => {
      frame = 0;
      if (!last) return;
      el.querySelectorAll<HTMLElement>(".glow-card").forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${last!.clientX - rect.left}px`);
        card.style.setProperty("--my", `${last!.clientY - rect.top}px`);
      });
    };
    const move = (event: PointerEvent) => {
      last = event;
      if (!frame) frame = requestAnimationFrame(update);
    };
    el.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
    };
  }, [root]);
}
