import { motion } from "motion/react";
import { ArrowUpRight, Code2, Laptop, Mail, Sparkles } from "lucide-react";
import { asset, profile } from "../data/portfolio";
import { EASE_OUT, scrollToTarget } from "../lib/motion";
import { GithubIcon, LinkedinIcon } from "./Icons";

const nameLines = ["Meghan", "Gowda B Y"];

/** Icons for the roles, in the order profile.roles lists them: App, Software, AI. */
const ROLE_ICONS = [Laptop, Code2, Sparkles];

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE_OUT, delay },
});

export default function Hero({ ready }: { ready: boolean }) {
  const go = (target: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    scrollToTarget(target);
  };

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-panel">
        {ready && (
          <>
            <motion.div
              className="hero-visual"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.15 }}
            >
              <picture>
                <source media="(max-width: 1099px)" srcSet={asset(profile.heroArt.small)} width={1184} height={1158} />
                <img
                  className="hero-art"
                  src={asset(profile.heroArt.wide)}
                  alt={`Portrait of ${profile.name}`}
                  width={2788}
                  height={1498}
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
            </motion.div>

            <div className="hero-text">
              <motion.p className="hero-status" {...rise(0.1)}>
                <span className="status-dot" aria-hidden="true" />
                {profile.status}
                <span className="hero-status-sep" aria-hidden="true" />
                {profile.location}
              </motion.p>

              <motion.h1 className="hero-name" id="hero-title" {...rise(0.18)}>
                <span className="sr-only">{profile.name}</span>
                {nameLines.map((line) => (
                  <span className="hero-name-line" aria-hidden="true" key={line}>
                    {line}
                  </span>
                ))}
              </motion.h1>

              <motion.ul className="hero-roles" aria-label="Roles" {...rise(0.28)}>
                {profile.roles.map((role, i) => {
                  const Icon = ROLE_ICONS[i] ?? Code2;
                  return (
                    <li key={role} className="hero-role-chip">
                      <Icon aria-hidden="true" />
                      {role}
                    </li>
                  );
                })}
              </motion.ul>

              <motion.p className="hero-intro" {...rise(0.36)}>
                {profile.intro}
              </motion.p>

              <motion.div className="hero-actions" {...rise(0.44)}>
                <a className="btn btn-primary" href="#projects" onClick={go("#projects")}>
                  View My Work
                  <ArrowUpRight aria-hidden="true" />
                </a>
                <a className="btn btn-ghost" href="#contact" onClick={go("#contact")}>
                  Contact Me
                  <Mail aria-hidden="true" />
                </a>
              </motion.div>

              <motion.ul className="hero-links" aria-label="Profiles" {...rise(0.52)}>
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
          </>
        )}
      </div>
    </section>
  );
}
