import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { profile, projects, type Project } from "../data/portfolio";
import { EASE_OUT, gsap, prefersReducedMotion } from "../lib/motion";
import { GithubIcon } from "./Icons";
import ProjectView from "./ProjectView";
import ProjectVisual from "./ProjectVisual";
import { Magnetic, SectionHeader } from "./primitives";

type Layout = "feature" | "split" | "split-reverse" | "half";
const layouts: Layout[] = ["feature", "split", "split-reverse", "half", "half"];

function ProjectCard({ project, layout, onOpen }: { project: Project; layout: Layout; onOpen: (p: Project) => void }) {
  const cardRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  // Scroll parallax inside the visual, plus a pointer-driven tilt.
  useEffect(() => {
    const card = cardRef.current;
    const media = mediaRef.current;
    if (!card || !media || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        media,
        { yPercent: -4 },
        { yPercent: 4, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } },
      );
    }, card);

    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const rx = gsap.quickTo(media, "rotateX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(media, "rotateY", { duration: 0.8, ease: "power3" });
    const move = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      ry(((event.clientX - rect.left) / rect.width - 0.5) * 6);
      rx(-((event.clientY - rect.top) / rect.height - 0.5) * 6);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    if (fine) {
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
    }
    return () => {
      ctx.revert();
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <motion.article
      ref={cardRef}
      className={`project project--${layout}`}
      style={{ "--project-accent": project.accent } as CSSProperties}
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.1, ease: EASE_OUT }}
      data-cursor="View"
    >
      <div className="project-visual">
        <motion.div
          className="project-visual-reveal"
          initial={{ clipPath: "inset(12% 8% 12% 8% round 24px)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)" }}
          viewport={{ once: true, margin: "0px 0px -8% 0px" }}
          transition={{ duration: 1.4, ease: EASE_OUT }}
        >
          <div className="project-visual-media" ref={mediaRef}>
            <ProjectVisual project={project} eager={layout === "feature"} />
          </div>
        </motion.div>
        {project.visual === "screenshot" && (
          <span className="project-highlight" aria-hidden="true">
            <strong>{project.highlight.value}</strong>
            <span>{project.highlight.label}</span>
          </span>
        )}
      </div>

      <div className="project-info">
        <div className="project-kicker mono">
          <span>{project.index}</span>
          <span>{project.category}</span>
        </div>
        <h3 className="project-title">
          <button type="button" className="project-open" aria-haspopup="dialog" onClick={() => onOpen(project)}>
            {project.title}
          </button>
        </h3>
        <p className="project-tagline">{project.tagline}</p>
        <ul className="tags" aria-label="Technology stack">
          {project.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="project-actions">
          <span className="project-more mono" aria-hidden="true">
            <Plus /> Case study
          </span>
          <a
            className="project-github"
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="GitHub"
            aria-label={`${project.title} source on GitHub (opens in a new tab)`}
          >
            <GithubIcon /> Source <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const [openId, setOpenId] = useState<string | null>(null);
  const openIndex = projects.findIndex((p) => p.id === openId);

  return (
    <section className="section projects" id="projects" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeader
          index="04"
          label="Selected work"
          title="Projects with a point of view."
          titleId="projects-title"
          emphasis={["point", "view"]}
          intro="Products and analyses built end to end — from the data layer to the interface people actually use. Open any project for the full case study."
        />

        <div className="project-list">
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} layout={layouts[i] ?? "half"} onOpen={(p) => setOpenId(p.id)} />
          ))}
        </div>

        <div className="projects-more">
          <p>More experiments, notebooks and dashboards live on GitHub.</p>
          <Magnetic>
            <a className="btn btn-ghost" href={profile.links.github} target="_blank" rel="noopener noreferrer">
              <GithubIcon />
              <span className="btn-label" data-text="All repositories">All repositories</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Magnetic>
        </div>
      </div>

      <AnimatePresence>
        {openIndex >= 0 && (
          <ProjectView
            key="project-view"
            project={projects[openIndex]}
            next={projects[(openIndex + 1) % projects.length]}
            onNext={() => setOpenId(projects[(openIndex + 1) % projects.length].id)}
            onClose={() => setOpenId(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
