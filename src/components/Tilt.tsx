import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { FINE_POINTER_QUERY, prefersReducedMotion } from "../lib/motion";

/**
 * A card that tilts in 3D toward the pointer, with a moving glare.
 * Children can lift off the surface with `.depth-1` / `.depth-2` / `.depth-3`.
 * Only on a fine pointer and never under reduced motion.
 */
export default function Tilt({
  children,
  className = "",
  max = 7,
  style,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia(FINE_POINTER_QUERY).matches) return;
    let frame = 0;
    let target = { rx: 0, ry: 0, mx: 50, my: 50 };
    const current = { ...target };

    const tick = () => {
      const k = 0.14;
      current.rx += (target.rx - current.rx) * k;
      current.ry += (target.ry - current.ry) * k;
      current.mx += (target.mx - current.mx) * k;
      current.my += (target.my - current.my) * k;
      el.style.setProperty("--rx", `${current.rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${current.ry.toFixed(2)}deg`);
      el.style.setProperty("--mx", `${current.mx.toFixed(1)}%`);
      el.style.setProperty("--my", `${current.my.toFixed(1)}%`);
      const settled =
        Math.abs(target.rx - current.rx) < 0.01 && Math.abs(target.ry - current.ry) < 0.01 && Math.abs(target.mx - current.mx) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      target = { rx: (0.5 - py) * max * 2, ry: (px - 0.5) * max * 2, mx: px * 100, my: py * 100 };
      el.classList.add("is-tilting");
      kick();
    };
    const leave = () => {
      target = { rx: 0, ry: 0, mx: 50, my: 50 };
      el.classList.remove("is-tilting");
      kick();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [max]);

  return (
    <div ref={ref} className={`tilt ${className}`} style={style}>
      <div className="tilt-inner">
        {children}
        <span className="tilt-glare" aria-hidden="true" />
      </div>
    </div>
  );
}
