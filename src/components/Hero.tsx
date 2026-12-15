import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { profile } from "../data/portfolio";
import { EASE_OUT, gsap, prefersReducedMotion, scrollToTarget } from "../lib/motion";
import HeroCanvas from "./HeroCanvas";
import { Magnetic, SplitText } from "./primitives";

export default function Hero({ ready }: { ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);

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
      gsap.to(".hero-content", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: scrollOut });
      gsap.to(".hero-name", { yPercent: 30, ease: "none", scrollTrigger: scrollOut });
      gsap.to(".hero-canvas-wrap", { scale: 1.15, opacity: 0.25, ease: "none", scrollTrigger: scrollOut });
    }, section);

    return () => {
      window.removeEventListener("pointermove", onPointer);
      ctx.revert();
    };
  }, [ready]);

  const base = 0.15;

  return (
    <section ref={sectionRef} className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-canvas-wrap">
        <HeroCanvas anchorRef={orbRef} ready={ready} />
      </div>
      <div className="hero-vignette" aria-hidden="true" />

      {ready && (
        <>
          <div className="hero-content container">
            <motion.div
              className="hero-meta mono"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE_OUT, delay: base }}
            >
              <span className="hero-status">
                <i aria-hidden="true" /> {profile.location}
              </span>
              <ul className="hero-roles" aria-label="Roles">
                {profile.roles.map((role, i) => (
                  <motion.li
                    key={role}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, ease: EASE_OUT, delay: base + 0.25 + i * 0.1 }}
                  >
                    {role}
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            <div className="hero-main">
            <div className="hero-copy" data-depth="0.35">
              <SplitText
                as="p"
                className="hero-headline"
                text="Building apps, AI features & the data beneath them."
                emphasis={["AI", "features"]}
                immediate
                delay={base + 0.35}
                stagger={0.06}
              />
              <motion.p
                className="hero-intro"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: EASE_OUT, delay: base + 0.95 }}
              >
                Electronics &amp; Communication engineer and developer — App Developer Intern at BNK Realtors,
                with shipped Android apps, Generative AI features and data products behind me.
              </motion.p>
              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: EASE_OUT, delay: base + 1.1 }}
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
            {/* Reserved space: the WebGL object is drawn exactly inside this box. */}
            <div className="hero-orb" ref={orbRef} aria-hidden="true" />
            </div>
          </div>

          <h1 className="hero-name" id="hero-title" data-depth="-0.15">
            <span className="sr-only">{profile.name}</span>
            <span className="hero-name-line" aria-hidden="true">
              {["Meghan", "Gowda"].map((word, w) => (
                <span className="hero-name-word" key={word}>
                  {word.split("").map((char, i) => (
                    <span className="split-mask" key={i}>
                      <motion.span
                        className="split-inner"
                        initial={{ y: "105%" }}
                        animate={{ y: "0%" }}
                        transition={{ duration: 1.2, ease: EASE_OUT, delay: base + 0.1 + (w * 6 + i) * 0.035 }}
                      >
                        {char}
                      </motion.span>
                    </span>
                  ))}
                  {w === 1 && (
                    <span className="split-mask hero-name-initials">
                      <motion.span
                        className="split-inner"
                        initial={{ y: "105%" }}
                        animate={{ y: "0%" }}
                        transition={{ duration: 1.2, ease: EASE_OUT, delay: base + 0.6 }}
                      >
                        B&thinsp;Y
                      </motion.span>
                    </span>
                  )}
                </span>
              ))}
            </span>
          </h1>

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
              <span className="scroll-cue-line" aria-hidden="true" />
              Scroll to explore
            </a>
            <span>Portfolio — 2026</span>
          </motion.div>
        </>
      )}
    </section>
  );
}
