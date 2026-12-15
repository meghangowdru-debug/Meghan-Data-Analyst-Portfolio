import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock, RotateCw } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { profile, projects, type Project } from "../data/portfolio";
import { EASE_OUT } from "../lib/motion";
import { GithubIcon } from "./Icons";
import ProjectView from "./ProjectView";
import ProjectVisual from "./ProjectVisual";
import { Magnetic, SectionHeader } from "./primitives";

const digits = (value: string) => value.replace(/[^\d.]/g, "");

/**
 * Two key results per card: the project's headline figure, plus the first
 * metric that says something different (all values come from the data file).
 */
function keyResults(project: Project) {
  const { highlight, metrics } = project;
  const second = metrics.find(
    (m) => m.label.toLowerCase() !== highlight.label.toLowerCase() && digits(m.value) !== digits(highlight.value),
  );
  return [highlight, ...(second ? [{ value: second.value, label: second.label }] : [])];
}

function ProjectCard({
  project,
  featured,
  order,
  onOpen,
}: {
  project: Project;
  featured: boolean;
  order: number;
  onOpen: (p: Project) => void;
}) {
  return (
    <motion.article
      className={`project${featured ? " project--featured" : ""}`}
      style={{ "--project-accent": project.accent } as CSSProperties}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.2, ease: EASE_OUT, delay: featured ? 0 : (order % 2) * 0.12 }}
     
    >
      <div className="browser">
        <div className="browser-bar" aria-hidden="true">
          <span className="window-lights">
            <i />
            <i />
            <i />
          </span>
          <span className="browser-nav">
            <ArrowLeft />
            <ArrowRight />
            <RotateCw />
          </span>
          <span className="browser-url mono">
            <Lock />
            {project.github.replace(/^https?:\/\//, "")}
          </span>
        </div>
        <div className="project-media">
          <ProjectVisual project={project} eager={featured} />
        </div>
      </div>

      <div className="project-body">
        <div className="project-meta mono">
          <span className="project-index">{project.index}</span>
          <span>{project.category}</span>
        </div>

        <h3 className="project-title">
          <button type="button" className="project-open" aria-haspopup="dialog" onClick={() => onOpen(project)}>
            {project.title}
          </button>
        </h3>
        <p className="project-tagline">{featured ? project.summary : project.tagline}</p>

        <dl className="project-results">
          {keyResults(project).map((result) => (
            <div key={result.label}>
              <dt>{result.label}</dt>
              <dd>{result.value}</dd>
            </div>
          ))}
        </dl>

        <ul className="tags" aria-label="Technology stack">
          {project.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="project-actions">
          <span className="project-more" aria-hidden="true">
            View case study <ArrowRight />
          </span>
          <a
            className="project-github"
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
           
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
  const [featured, ...rest] = projects;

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
          <ProjectCard project={featured} featured order={0} onOpen={(p) => setOpenId(p.id)} />
          <div className="project-grid">
            {rest.map((project, i) => (
              <ProjectCard key={project.id} project={project} featured={false} order={i} onOpen={(p) => setOpenId(p.id)} />
            ))}
          </div>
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
