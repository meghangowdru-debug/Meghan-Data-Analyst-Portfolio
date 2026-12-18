import { ArrowUpRight, Award, BookOpen, GraduationCap } from "lucide-react";
import { education, recognition, type Recognition } from "../data/portfolio";
import { Reveal, SectionHeader } from "./primitives";

const kindIcon: Record<Recognition["kind"], typeof Award> = {
  Publication: BookOpen,
  Certification: Award,
};

export default function Education() {
  const [degree] = education;
  return (
    <section className="section education" id="education" aria-labelledby="education-title">
      <div className="container">
        <SectionHeader index="05" label="Education" title="Foundations in engineering." titleId="education-title" emphasis={["engineering"]} />

        <div className="edu-grid">
          <Reveal className="edu-degree">
            <GraduationCap className="edu-icon" aria-hidden="true" />
            <p className="mono edu-period">{degree.period}</p>
            <h3>{degree.title}</h3>
            <p className="edu-place">{degree.place}</p>
          </Reveal>

          <div className="edu-side">
            <Reveal className="edu-recognition" delay={0.16}>
              <h3 className="mono">Publication &amp; certifications</h3>
              <ul>
                {recognition.map((item) => {
                  const Icon = kindIcon[item.kind];
                  return (
                    <li key={item.title}>
                      <Icon aria-hidden="true" />
                      <span>
                        {item.href ? (
                          <a href={item.href} target="_blank" rel="noopener noreferrer">
                            {item.title} <ArrowUpRight aria-hidden="true" />
                            <span className="sr-only">(opens IEEE Xplore in a new tab)</span>
                          </a>
                        ) : (
                          <strong>{item.title}</strong>
                        )}
                        <small>{item.detail}</small>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
