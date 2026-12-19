import { useEffect, type RefObject } from "react";
import { FINE_POINTER_QUERY } from "./motion";

/** Radius of the largest card highlight in styles.css, in px. */
const GLOW_REACH = 420;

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
    const lit = new WeakSet<HTMLElement>();
    const update = () => {
      frame = 0;
      if (!last) return;
      const { clientX: x, clientY: y } = last;
      // Measure every card first, then write, so the layout is worked out once.
      const cards = [...el.querySelectorAll<HTMLElement>(".glow-card")].map((card) => ({
        card,
        rect: card.getBoundingClientRect(),
      }));
      for (const { card, rect } of cards) {
        const near =
          x > rect.left - GLOW_REACH &&
          x < rect.right + GLOW_REACH &&
          y > rect.top - GLOW_REACH &&
          y < rect.bottom + GLOW_REACH;
        // Cards out of reach are left alone, after one last update as the light leaves.
        if (!near && !lit.has(card)) continue;
        if (near) lit.add(card);
        else lit.delete(card);
        card.style.setProperty("--mx", `${x - rect.left}px`);
        card.style.setProperty("--my", `${y - rect.top}px`);
      }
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
