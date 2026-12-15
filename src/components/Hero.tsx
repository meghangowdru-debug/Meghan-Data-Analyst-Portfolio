import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import { Component, lazy, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { profile } from "../data/portfolio";
import { EASE_OUT, gsap, prefersReducedMotion, scrollToTarget } from "../lib/motion";
import HeroScene from "./HeroScene";
import { Magnetic, SplitText } from "./primitives";

const HeroScene3D = lazy(() => import("./HeroScene3D"));

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** If the 3D scene fails for any reason, show the illustrated scene instead. */
class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const floatingChips = [
  { label: "Kotlin · Android", className: "chip-a", depth: 0.5 },
  { label: "React · TypeScript", className: "chip-b", depth: 0.8 },
  { label: "Generative AI", className: "chip-c", depth: 0.65 },
];

export default function Hero({ ready }: { ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const webgl = useMemo(() => hasWebGL(), []);

  // Mouse parallax on layered content + scroll-out choreography.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !ready || prefersReducedMotion()) return;

    const layers = Array.from(section.querySelectorAll<HTMLElement>("[data-depth]")).map((el) => ({
      depth: Number(el.dataset.depth),
      x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }),
      y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
    }));
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      layers.forEach((layer) => {
        layer.x(nx * layer.depth * 40);
        layer.y(ny * layer.depth * 28);
      });
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const ctx = gsap.context(() => {
      const scrollOut = { trigger: section, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".hero-copy", { yPercent: -14, opacity: 0, ease: "none", scrollTrigger: scrollOut });
      gsap.to(".hero-stage", { yPercent: -6, scale: 0.92, opacity: 0.2, ease: "none", scrollTrigger: scrollOut });
    }, section);

    return () => {
      window.removeEventListener("pointermove", onPointer);
      ctx.revert();
    };
  }, [ready]);

  const base = 0.15;
  const illustrated = (
    <div className="hero-fallback">
      <HeroScene />
    </div>
  );

  return (
    <section ref={sectionRef} className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-grid-floor" aria-hidden="true" />

      {ready && (
        <div className="hero-inner container">
          <div className="hero-copy">
            <motion.p
              className="hero-pill mono"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE_OUT, delay: base }}
            >
              <span className="hero-pill-dot" aria-hidden="true" />
              Open to developer roles
              <span className="hero-pill-sep" aria-hidden="true" />
              <MapPin aria-hidden="true" /> {profile.location}
            </motion.p>

            <h1 className="hero-name" id="hero-title">
              <span className="sr-only">{profile.name}</span>
              <span className="hero-name-line" aria-hidden="true">
                {["Meghan", "Gowda B Y"].map((line, l) => (
                  <span className={`hero-name-row${l === 1 ? " is-gradient" : ""}`} key={line}>
                    <span className="split-mask">
                      <motion.span
                        className="split-inner"
                        initial={{ y: "110%", rotateX: -40 }}
                        animate={{ y: "0%", rotateX: 0 }}
                        transition={{ duration: 1.2, ease: EASE_OUT, delay: base + 0.1 + l * 0.12 }}
                      >
                        {line}
                      </motion.span>
                    </span>
                  </span>
                ))}
              </span>
            </h1>

            <ul className="hero-roles" aria-label="Roles">
              {profile.roles.map((role, i) => (
                <motion.li
                  key={role}
                  initial={{ opacity: 0, y: 10, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.7, ease: EASE_OUT, delay: base + 0.4 + i * 0.08 }}
                >
                  {role}
                </motion.li>
              ))}
            </ul>

            <SplitText
              as="p"
              className="hero-headline"
              text="Building apps, AI features & the data beneath them."
              emphasis={["AI", "features"]}
              immediate
              delay={base + 0.5}
              stagger={0.05}
            />
            <motion.p
              className="hero-intro"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: EASE_OUT, delay: base + 0.9 }}
            >
              Electronics &amp; Communication engineer and developer — App Developer Intern at BNK Realtors, with shipped
              Android apps, Generative AI features and data products behind me.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: EASE_OUT, delay: base + 1.05 }}
            >
              <Magnetic>
                <a
                  className="btn btn-primary"
                  href="#projects"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToTarget("#projects");
                  }}
                >
                  <span className="btn-label" data-text="View selected work">View selected work</span>
                  <ArrowDownRight aria-hidden="true" />
                </a>
              </Magnetic>
              <Magnetic>
                <a
                  className="btn btn-ghost"
                  href="#contact"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollToTarget("#contact");
                  }}
                >
                  <span className="btn-label" data-text="Get in touch">Get in touch</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Magnetic>
            </motion.div>
          </div>

          <motion.div
            className="hero-stage"
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.4, ease: EASE_OUT, delay: base + 0.3 }}
          >
            <div className="hero-halo" aria-hidden="true" />
            {webgl ? (
              <SceneBoundary fallback={illustrated}>
                <Suspense fallback={<div className="hero-3d hero-3d--loading" aria-hidden="true" />}>
                  <HeroScene3D />
                </Suspense>
              </SceneBoundary>
            ) : (
              illustrated
            )}
            {floatingChips.map((chip) => (
              <span key={chip.label} className={`hero-chip ${chip.className} mono`} data-depth={chip.depth} aria-hidden="true">
                {chip.label}
              </span>
            ))}
          </motion.div>
        </div>
      )}

      {ready && (
        <motion.div
          className="hero-foot container mono"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: base + 1.4 }}
        >
          <a
            className="scroll-cue"
            href="#about"
            onClick={(event) => {
              event.preventDefault();
              scrollToTarget("#about");
            }}
          >
            <span className="scroll-cue-mouse" aria-hidden="true">
              <i />
            </span>
            Scroll to explore
          </a>
          <span>Portfolio — 2026</span>
        </motion.div>
      )}
    </section>
  );
}
