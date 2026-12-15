import { useEffect, useRef, useState } from "react";
import { gsap, useFinePointer, useReducedMotion } from "../lib/motion";

/**
 * Desktop-only cursor: a precise dot plus a trailing ring. The ring grows
 * over interactive elements and shows a label for elements that declare
 * `data-cursor="Label"`. Never rendered on touch or coarse pointers.
 */
export default function Cursor() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [state, setState] = useState<"idle" | "hover" | "label" | "text">("idle");
  const [hidden, setHidden] = useState(true);
  const enabled = fine && !reduce;

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;
    document.documentElement.classList.add("has-cursor");

    const dotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.65, ease: "power3" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.65, ease: "power3" });

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      setHidden(false);
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    };

    const over = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        setLabel(labelled.dataset.cursor ?? "");
        setState("label");
        return;
      }
      if (target?.closest("input, textarea")) {
        setState("text");
        return;
      }
      setState(target?.closest("a, button, [role='button'], label, summary") ? "hover" : "idle");
    };

    const leave = () => setHidden(true);
    const down = () => ring.classList.add("is-down");
    const up = () => ring.classList.remove("is-down");

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className={`cursor cursor--${state}${hidden ? " is-hidden" : ""}`} aria-hidden="true">
      <div ref={ringRef} className="cursor-ring">
        <span className="cursor-label">{state === "label" ? label : ""}</span>
      </div>
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}
