import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE_IN_OUT, EASE_OUT, prefersReducedMotion } from "../lib/motion";

/**
 * Short intro: a counter that tracks real readiness (fonts + a minimum
 * beat so it never flashes), then a curtain wipe. Skipped entirely when
 * the user prefers reduced motion.
 */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (prefersReducedMotion()) {
      doneRef.current();
      return;
    }
    let ready = false;
    let value = 0;
    let frame = 0;
    const started = performance.now();
    const fontTimeout = new Promise((resolve) => setTimeout(resolve, 2500));
    Promise.race([document.fonts?.ready ?? Promise.resolve(), fontTimeout]).then(() => (ready = true));

    const step = (now: number) => {
      const elapsed = now - started;
      const ceiling = ready && elapsed > 900 ? 100 : 86;
      value += (ceiling - value) * (ready ? 0.12 : 0.04);
      if (ceiling === 100 && value > 99.4) value = 100;
      setProgress(Math.floor(value));
      if (value >= 100) {
        setLeaving(true);
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  if (prefersReducedMotion()) return null;

  return (
    <motion.div
      className="loader"
      role="status"
      aria-live="polite"
      aria-label={leaving ? "Portfolio loaded" : "Loading portfolio"}
      initial={{ clipPath: "inset(0 0 0% 0)" }}
      animate={leaving ? { clipPath: "inset(0 0 100% 0)" } : undefined}
      transition={{ duration: 1, ease: EASE_IN_OUT, delay: 0.15 }}
      onAnimationComplete={() => leaving && doneRef.current()}
    >
      <div className="loader-inner">
        <div className="loader-name" aria-hidden="true">
          {"Meghan Gowda".split("").map((char, i) => (
            <span className="split-mask" key={i}>
              <motion.span
                className="split-inner"
                initial={{ y: "110%" }}
                animate={{ y: leaving ? "-110%" : "0%" }}
                transition={{ duration: leaving ? 0.6 : 0.9, ease: EASE_OUT, delay: leaving ? i * 0.012 : 0.1 + i * 0.035 }}
              >
                {char === " " ? " " : char}
              </motion.span>
            </span>
          ))}
        </div>
        <div className="loader-bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <div className="loader-meta mono" aria-hidden="true">
          <span>Portfolio — 2026</span>
          <span>{String(progress).padStart(3, "0")}</span>
        </div>
      </div>
    </motion.div>
  );
}
