import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Code2, Smartphone, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
import { asset, profile } from "../data/portfolio";
import { EASE_OUT, gsap, prefersReducedMotion, scrollToTarget } from "../lib/motion";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { Magnetic } from "./primitives";

const nameLines = ["Meghan", "Gowda B Y"];

/** Icons for the roles, in the order profile.roles lists them: App, Software, AI. */
const ROLE_ICONS = [Smartphone, Code2, Sparkles];

export default function Hero({ ready }: { ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll-out choreography. Explicit start values matter: the intro animation
  // may still be running when these tweens are created.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const scrollOut = { trigger: section, start: "top top", end: "bottom top", scrub: true };
      gsap.fromTo(".hero-text-scroll", { yPercent: 0, opacity: 1 }, { yPercent: -12, opacity: 0, ease: "none", scrollTrigger: scrollOut });
      gsap.fromTo(".hero-visual-scroll", { yPercent: 0, opacity: 1 }, { yPercent: 10, opacity: 0.2, ease: "none", scrollTrigger: scrollOut });
    }, section);
    return () => ctx.revert();
  }, [ready]);

  const base = 0.15;
  const go = (target: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    scrollToTarget(target);
  };

  return (
    <section ref={sectionRef} className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-glow hero-glow--a" />
        <span className="hero-glow hero-glow--b" />
        <span className="hero-grid" />
      </div>

      {ready && (
        <div className="hero-inner container">
          <div className="hero-text">
            <div className="hero-text-scroll">
              <motion.p
                className="hero-status mono"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE_OUT, delay: base }}
              >
                <span className="status-dot" aria-hidden="true" />
                {profile.status}
                <span className="hero-status-sep" aria-hidden="true" />
                {profile.location}
              </motion.p>

              <h1 className="hero-name" id="hero-title">
                <span className="sr-only">{profile.name}</span>
                {nameLines.map((line, i) => (
                  <span className="hero-name-line" aria-hidden="true" key={line}>
                    <span className="split-mask">
                      <motion.span
                        className="split-inner"
                        initial={{ y: "110%" }}
                        animate={{ y: "0%" }}
                        transition={{ duration: 1.15, ease: EASE_OUT, delay: base + 0.1 + i * 0.1 }}
                      >
                        {line}
                      </motion.span>
                    </span>
                  </span>
                ))}
              </h1>

              <ul className="hero-roles" aria-label="Roles">
                {profile.roles.map((role, i) => {
                  const Icon = ROLE_ICONS[i] ?? Code2;
                  const isLast = i === profile.roles.length - 1;
                  return (
                    <motion.li
                      key={role}
                      className={`hero-role-chip${isLast ? " hero-role-chip--accent" : ""}`}
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.8, ease: EASE_OUT, delay: base + 0.45 + i * 0.09 }}
                    >
                      <span className="hero-role-icon" aria-hidden="true">
                        <Icon />
                      </span>
                      {role}
                    </motion.li>
                  );
                })}
              </ul>

              <motion.p
                className="hero-intro"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: EASE_OUT, delay: base + 0.6 }}
              >
                {profile.intro}
              </motion.p>

              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: EASE_OUT, delay: base + 0.75 }}
              >
                <Magnetic>
                  <a className="btn btn-primary" href="#projects" onClick={go("#projects")}>
                    <span className="btn-label" data-text="View my work">View my work</span>
                    <ArrowDownRight aria-hidden="true" />
                  </a>
                </Magnetic>
                <Magnetic>
                  <a className="btn btn-ghost" href="#contact" onClick={go("#contact")}>
                    <span className="btn-label" data-text="Contact me">Contact me</span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </Magnetic>
              </motion.div>

              <motion.ul
                className="hero-links"
                aria-label="Profiles"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: base + 0.95 }}
              >
                <li>
                  <a href={profile.links.github} target="_blank" rel="noopener noreferrer">
                    <GithubIcon /> GitHub <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
                <li>
                  <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
                    <LinkedinIcon /> LinkedIn <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              </motion.ul>
            </div>
          </div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3, ease: EASE_OUT, delay: base + 0.3 }}
          >
            <div className="hero-visual-scroll">
              <figure className="portrait-frame">
                <span className="portrait-ring" aria-hidden="true" />
                <div className="portrait-media">
                  <img
                    src={asset(profile.portrait)}
                    alt={`Portrait of ${profile.name}`}
                    width={480}
                    height={640}
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
                <span className="portrait-corner portrait-corner--tl" aria-hidden="true" />
                <span className="portrait-corner portrait-corner--br" aria-hidden="true" />
                <figcaption className="portrait-card">
                  <span className="mono">Focus</span>
                  <strong>{profile.focus}</strong>
                  <span>{profile.location}</span>
                </figcaption>
              </figure>
            </div>
          </motion.div>
        </div>
      )}

      {ready && (
        <motion.div
          className="hero-foot container mono"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: base + 1.2 }}
        >
          <a className="scroll-cue" href="#about" onClick={go("#about")}>
            <span className="scroll-cue-line" aria-hidden="true" />
            Scroll
          </a>
        </motion.div>
      )}
    </section>
  );
}
