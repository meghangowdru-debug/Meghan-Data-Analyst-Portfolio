import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { asset, profile } from "../data/portfolio";
import { EASE_OUT, FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from "../lib/motion";

/* The portrait scene in 3D. Every layer is a flat picture placed in the same
   1549 x 832 space; turning them together around one point, each at its own
   depth, makes the portrait, ribbon and badge stand out from the frame. */

const WIDTH = 1549;
const HEIGHT = 832;
const PIVOT = { x: 1152, y: 459 };
const VIEW_DISTANCE = 1250;

/** In stacking order. `depth: null` stays still. Editable source: design/hero-art.svg */
const LAYERS = [
  { name: "back", depth: null, box: [0, 0, 1549, 832] },
  { name: "frame", depth: 0, box: [797, 94, 710, 740] },
  { name: "person", depth: 58, box: [967, 154, 490, 560] },
  { name: "glass", depth: 0, box: [797, 94, 710, 740] },
  { name: "ribbon", depth: 46, box: [842, 429, 715, 400] },
  { name: "badge", depth: 110, box: [832, 174, 240, 200] },
] as const;

/** Slower than this on average (ms per frame) and the scene settles into a still picture. */
const SLOW_FRAME = 30;

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

export default function HeroScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const layers = LAYERS.map(({ depth }, i) => ({ depth, element: scene.children[i] as HTMLElement })).filter(
      (layer): layer is { depth: 0 | 46 | 58 | 110; element: HTMLElement } => layer.depth !== null,
    );
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const finePointer = window.matchMedia(FINE_POINTER_QUERY).matches;

    let frame = 0;
    let onScreen = false;
    let unit = scene.clientWidth / WIDTH;
    let last = 0;
    let time = 0;
    let scrolledAt = -Infinity;
    // Watches how well this device keeps up.
    let frames = 0;
    let average = 16;
    let tooSlow = false;
    const pointer = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const elapsed = now - last;
      last = now;
      // Hold still while the page scrolls, so scrolling gets the whole frame.
      if (now - scrolledAt < 140) return;
      frames += 1;
      if (frames > 10 && elapsed < 400) average += (elapsed - average) * 0.05;
      if (frames > 60 && average > SLOW_FRAME) {
        tooSlow = true;
        update();
        return;
      }
      // Cap the step so the scene resumes calmly after a pause.
      const step = Math.min(elapsed / 1000, 0.05);
      time += step;
      // The scene drifts on its own, more where there is no mouse to lead it.
      const drift = finePointer ? 1 : 1.9;
      const ease = 1 - Math.exp(-step * 5);
      tilt.x += (pointer.x * 11 + Math.sin(time * 0.8) * 3.4 * drift - tilt.x) * ease;
      tilt.y += (pointer.y * -7 + Math.cos(time * 0.62) * 1.8 * drift - tilt.y) * ease;
      const lift = Math.sin(time * 1.1) * 4 * unit;
      const distance = VIEW_DISTANCE * unit;
      for (const { depth, element } of layers) {
        const z = depth * unit;
        element.style.transform =
          `perspective(${distance}px) translateY(${lift.toFixed(2)}px) rotateX(${tilt.y.toFixed(3)}deg) rotateY(${tilt.x.toFixed(3)}deg)` +
          ` translateZ(${z}px) scale(${(distance - z) / distance})`;
      }
    };

    const update = () => {
      const run = onScreen && !document.hidden && !reduced.matches && !tooSlow;
      if (run && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      const still = reduced.matches || tooSlow;
      scene.classList.toggle("is-still", still);
      if (still) layers.forEach(({ element }) => (element.style.transform = ""));
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => (scrolledAt = performance.now());
    const onLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    visibility.observe(scene);
    const resize = new ResizeObserver(() => (unit = scene.clientWidth / WIDTH));
    resize.observe(scene);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  const settle = () => setLoaded((count) => count + 1);

  return (
    <motion.div
      className="hero-visual"
      role="img"
      aria-label={`Portrait of ${profile.name}`}
      initial={{ opacity: 0 }}
      // Appears in one go, once every layer has arrived.
      animate={{ opacity: loaded >= LAYERS.length ? 1 : 0 }}
      transition={{ duration: 0.9, ease: EASE_OUT }}
    >
      <div className="hero-scene" ref={sceneRef}>
        {LAYERS.map(({ name, depth, box: [x, y, width, height] }) => (
          <img
            key={name}
            className={depth === null ? undefined : "is-moving"}
            src={asset(`images/hero/${name}.webp`)}
            alt=""
            fetchPriority="high"
            decoding="async"
            draggable={false}
            onLoad={settle}
            onError={settle}
            style={{
              left: percent(x, WIDTH),
              top: percent(y, HEIGHT),
              width: percent(width, WIDTH),
              height: percent(height, HEIGHT),
              transformOrigin: `${percent(PIVOT.x - x, width)} ${percent(PIVOT.y - y, height)}`,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
