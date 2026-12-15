import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { experience } from "../data/portfolio";
import { EASE_OUT, gsap, prefersReducedMotion, ScrollTrigger } from "../lib/motion";
import { SectionHeader } from "./primitives";

export default function Experience() {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ctx = gsap.context(() => {
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          ".timeline-progress",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 60%", scrub: 0.4 },
          },
        );
      }
      gsap.utils.toArray<HTMLElement>(".job").forEach((job) => {
        ScrollTrigger.create({
          trigger: job,
          start: "top 65%",
          end: "bottom 45%",
          toggleClass: { targets: job, className: "is-current" },
        });
      });
    }, list);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section experience" id="experience" aria-labelledby="experience-title">
      <div className="container">
        <SectionHeader
          index="03"
          label="Experience"
          title="Where I’ve been building."
          titleId="experience-title"
          emphasis={["building"]}
        />

        <div className="timeline" ref={listRef}>
          <span className="timeline-rail" aria-hidden="true">
            <span className="timeline-progress" />
          </span>
          <ol className="timeline-list">
          {experience.map((job, i) => (
            <li className="job" key={`${job.company}-${job.role}`}>
              <span className="job-dot" aria-hidden="true" />
              <motion.div
                className="job-side"
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "0px 0px -15% 0px" }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
              >
                <span className="job-index mono">{String(i + 1).padStart(2, "0")}</span>
                <span className="job-company">{job.company}</span>
                <span className="job-period mono">
                  {[job.period, job.location].filter(Boolean).join(" · ") || "Internship"}
                </span>
              </motion.div>

              <motion.article
                className="job-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -15% 0px" }}
                transition={{ duration: 1, ease: EASE_OUT, delay: 0.1 }}
              >
                <h3 className="job-role">{job.role}</h3>
                <p className="job-summary">{job.summary}</p>
                <ul className="job-points">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <ul className="tags" aria-label="Technologies and focus areas">
                  {job.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </motion.article>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
