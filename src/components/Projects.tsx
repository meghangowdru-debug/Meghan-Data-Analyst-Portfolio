import { AnimatePresence } from "motion/react";
import { ArrowRight, ArrowUpRight, Download, Lock } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { featuredProjects, profile, projects, type FeaturedProject } from "../data/portfolio";
import { useCardGlow } from "../lib/useCardGlow";
import FeaturedVisual from "./FeaturedVisual";
import { GithubIcon } from "./Icons";
import ProjectView from "./ProjectView";
import { Magnetic, Reveal, SectionHeader } from "./primitives";

function FeaturedCard({ project, index }: { project: FeaturedProject; index: number }) {
  const hasLinks = Boolean(project.github || project.download);
  return (
    <Reveal as="article" className="feature glow-card" delay={(index % 3) * 0.08}>
      <div className="feature-media">
        <FeaturedVisual kind={project.visual} />
      </div>

      <div className="feature-body">
        <p className="feature-meta mono">
          <span className="feature-index">{String(index + 1).padStart(2, "0")}</span>
          <span>{project.category}</span>
          {project.client && <span className="feature-client">{project.client}</span>}
        </p>

        <h3 className="feature-title">
          {project.github ? (
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="feature-link">
              {project.title}
              <span className="sr-only"> — source on GitHub (opens in a new tab)</span>
            </a>
          ) : (
            project.title
          )}
        </h3>
        <p className="feature-desc">{project.description}</p>

        {project.facts && (
          <dl className="feature-facts">
            {project.facts.map((fact) => (
              <div key={fact.label}>
                <dd>{fact.value}</dd>
                <dt>{fact.label}</dt>
              </div>
            ))}
          </dl>
        )}

        {project.stack.length > 0 && (
          <ul className="feature-stack" aria-label="Technology stack">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        <div className="feature-actions">
          {project.github && (
            <a className="feature-btn feature-btn--primary" href={project.github} target="_blank" rel="noopener noreferrer">
              <GithubIcon /> View project <ArrowUpRight aria-hidden="true" />
              <span className="sr-only">(opens GitHub in a new tab)</span>
            </a>
          )}
          {project.download && (
            <a className="feature-btn" href={project.download.href} target="_blank" rel="noopener noreferrer">
              <Download aria-hidden="true" /> {project.download.label}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          {!hasLinks && (
            <span className="feature-private mono">
              <Lock aria-hidden="true" /> No public repository
            </span>
          )}
        </div>
      </div>
    </Reveal>
  );
}

export default function Projects() {
  const [openId, setOpenId] = useState<string | null>(null);
  const openIndex = projects.findIndex((p) => p.id === openId);
  const gridRef = useRef<HTMLDivElement>(null);
  useCardGlow(gridRef);

  return (
    <section className="section projects" id="projects" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeader
          index="03"
          label="Featured projects"
          title="Selected work, built end to end."
          titleId="projects-title"
          emphasis={["work"]}
          intro="Applications, AI tools and data products: from the interface people use to the data underneath."
        />

        <div className="feature-grid" ref={gridRef}>
          {featuredProjects.map((project, i) => (
            <FeaturedCard key={project.id} project={project} index={i} />
          ))}
        </div>

        <div className="more-work">
          <Reveal className="more-work-head">
            <h3>More work</h3>
            <p>Data and analytics case studies.</p>
          </Reveal>
          <ul className="more-list">
            {projects.map((project, i) => (
              <Reveal as="li" key={project.id} className="more-row" delay={i * 0.04}>
                <span className="more-index mono">{project.index}</span>
                <span className="more-main" style={{ "--project-accent": project.accent } as CSSProperties}>
                  <button type="button" className="more-open" aria-haspopup="dialog" onClick={() => setOpenId(project.id)}>
                    {project.title}
                  </button>
                  <span className="more-category">{project.category}</span>
                </span>
                <span className="more-highlight">
                  <strong>{project.highlight.value}</strong>
                  <span>{project.highlight.label}</span>
                </span>
                <span className="more-actions">
                  <span className="more-case mono" aria-hidden="true">
                    Case study <ArrowRight />
                  </span>
                  <a
                    className="more-github"
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} source on GitHub (opens in a new tab)`}
                  >
                    <GithubIcon />
                  </a>
                </span>
              </Reveal>
            ))}
          </ul>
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
