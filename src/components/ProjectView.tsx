import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { asset, type Project } from "../data/portfolio";
import { EASE_IN_OUT, EASE_OUT, lockScroll } from "../lib/motion";
import { GithubIcon } from "./Icons";
import ProjectVisual from "./ProjectVisual";
import { SplitText } from "./primitives";

/**
 * Full-screen case study. Slides up over the page, traps focus, closes on
 * Escape or the close button, and returns focus to whatever opened it.
 */
export default function ProjectView({
  project,
  next,
  onNext,
  onClose,
}: {
  project: Project;
  next: Project;
  onNext: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const image = project.images[imageIndex];

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    lockScroll(true);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      lockScroll(false);
      opener?.focus({ preventScroll: true });
    };
  }, []);

  // Reset gallery + scroll position when moving to the next project.
  useEffect(() => {
    setImageIndex(0);
    scrollRef.current?.scrollTo({ top: 0 });
    closeRef.current?.focus({ preventScroll: true });
  }, [project.id]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Rendered on <body> so the window sits above the menu bar, not behind it.
  return createPortal(
    <motion.div
      className="pv"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pv-title"
      style={{ "--project-accent": project.accent } as CSSProperties}
      initial={{ opacity: 1 }}
      exit={{ opacity: 1 }}
    >
      <motion.div
        className="pv-backdrop"
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        ref={panelRef}
        className="pv-panel"
        initial={{ y: "100%" }}
        animate={{ y: "0%" }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.9, ease: EASE_IN_OUT }}
      >
        <div className="pv-bar">
          <span className="mono">
            {project.index} / {project.category}
          </span>
          <button ref={closeRef} className="pv-close" type="button" onClick={onClose} aria-label="Close case study">
            <span className="mono">Close</span>
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="pv-scroll" ref={scrollRef} data-lenis-prevent>
          <AnimatePresence mode="wait">
            <motion.div
              key={project.id}
              className="pv-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <header className="pv-head">
                <SplitText as="h2" id="pv-title" className="pv-title" text={project.title} immediate delay={0.35} stagger={0.06} />
                <motion.p
                  className="pv-tagline"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.55 }}
                >
                  {project.tagline}
                </motion.p>
              </header>

              <motion.div
                className="pv-gallery"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: EASE_OUT, delay: 0.5 }}
              >
                {image ? (
                  <>
                    <div className="pv-stage" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.img
                          key={image.src}
                          src={asset(image.src)}
                          alt={image.alt}
                          width={image.width}
                          height={image.height}
                          decoding="async"
                          initial={{ opacity: 0, scale: 1.04, filter: "blur(8px)" }}
                          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                          exit={{ opacity: 0, scale: 0.98, filter: "blur(8px)" }}
                          transition={{ duration: 0.6, ease: EASE_OUT }}
                        />
                      </AnimatePresence>
                    </div>
                    {project.images.length > 1 && (
                      <div className="pv-thumbs" role="group" aria-label="Project images">
                        {project.images.map((img, i) => (
                          <button
                            key={img.src}
                            type="button"
                            className={i === imageIndex ? "is-active" : undefined}
                            aria-pressed={i === imageIndex}
                            aria-label={`Show image ${i + 1}: ${img.alt}`}
                            onClick={() => setImageIndex(i)}
                          >
                            <img src={asset(img.src)} alt="" loading="lazy" decoding="async" />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="pv-stage pv-stage--viz">
                    <ProjectVisual project={project} />
                  </div>
                )}
              </motion.div>

              <div className="pv-grid">
                <motion.div
                  className="pv-main"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.65 }}
                >
                  <h3 className="mono">Overview</h3>
                  <p className="pv-summary">{project.summary}</p>
                  <h3 className="mono">Key features &amp; findings</h3>
                  <ol className="pv-features">
                    {project.features.map((feature, i) => (
                      <li key={feature}>
                        <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                        {feature}
                      </li>
                    ))}
                  </ol>
                </motion.div>

                <motion.aside
                  className="pv-side"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.75 }}
                >
                  <h3 className="mono">Stack</h3>
                  <ul className="tags">
                    {project.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <h3 className="mono">By the numbers</h3>
                  <dl className="pv-metrics">
                    {project.metrics.map((metric, i) => (
                      <div key={metric.label}>
                        <dt>{metric.label}</dt>
                        <dd>{metric.value}</dd>
                        {metric.scale !== undefined && (
                          <span className="pv-meter" aria-hidden="true">
                            <motion.span
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: Math.max(metric.scale, 0.008) }}
                              transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.9 + i * 0.1 }}
                            />
                          </span>
                        )}
                      </div>
                    ))}
                  </dl>

                  <a className="btn btn-primary pv-github" href={project.github} target="_blank" rel="noopener noreferrer">
                    <GithubIcon />
                    <span className="btn-label" data-text="View source on GitHub">View source on GitHub</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </motion.aside>
              </div>

              <button type="button" className="pv-next" onClick={onNext}>
                <span className="mono">Next project</span>
                <span className="pv-next-title">
                  {next.title} <ArrowRight aria-hidden="true" />
                </span>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
