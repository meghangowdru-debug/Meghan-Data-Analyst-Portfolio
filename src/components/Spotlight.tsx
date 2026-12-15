import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "../lib/motion";

/**
 * A soft glow of light that follows the mouse behind the page content.
 * The normal system cursor is kept. Desktop pointers only; skipped for
 * touch and for visitors who prefer reduced motion.
 */
export default function Spotlight() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const enabled = fine && !reduce;

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 3 };
    const pos = { ...target };
    let frame = 0;
    let running = false;

    const render = () => {
      // Ease toward the pointer so the light glides rather than snaps.
      pos.x += (target.x - pos.x) * 0.12;
      pos.y += (target.y - pos.y) * 0.12;
      el.style.setProperty("--spot-x", `${pos.x.toFixed(1)}px`);
      el.style.setProperty("--spot-y", `${pos.y.toFixed(1)}px`);
      if (Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3) {
        frame = requestAnimationFrame(render);
      } else {
        running = false;
      }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      el.classList.add("is-on");
      if (!running) {
        running = true;
        frame = requestAnimationFrame(render);
      }
    };
    const leave = () => el.classList.remove("is-on");

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={ref} className="spotlight" aria-hidden="true" />;
}
