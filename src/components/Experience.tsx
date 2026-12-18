import { experience } from "../data/portfolio";
import { Reveal, SectionHeader } from "./primitives";

export default function Experience() {
  const [current, ...earlier] = experience;
  return (
    <section className="section experience" id="experience" aria-labelledby="experience-title">
      <div className="container">
        <SectionHeader index="04" label="Experience" title="Where I’ve been building." titleId="experience-title" emphasis={["building"]} />

        <Reveal as="article" className="job-current">
          <div className="job-current-side">
            <p className="job-badge mono">
              <span className="status-dot" aria-hidden="true" /> Current
            </p>
            <p className="job-company">{current.company}</p>
            {current.period && <p className="mono job-period">{current.period}</p>}
          </div>
          <div className="job-current-main">
            <h3 className="job-role">{current.role}</h3>
            <p className="job-summary">{current.summary}</p>
            <ul className="job-points">
              {current.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <ul className="job-tags" aria-label="Focus areas">
              {current.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        </Reveal>

        <ol className="job-list">
          {earlier.map((job, i) => (
            <Reveal as="li" className="job-row" key={`${job.company}-${job.role}`} delay={0.08 * i}>
              <div className="job-row-side">
                <p className="job-company">{job.company}</p>
                {job.period && <p className="mono job-period">{job.period}</p>}
              </div>
              <div className="job-row-main">
                <h3 className="job-role">{job.role}</h3>
                <p className="job-summary">{job.summary}</p>
                <ul className="job-points">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <ul className="job-tags" aria-label="Technologies">
                  {job.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
