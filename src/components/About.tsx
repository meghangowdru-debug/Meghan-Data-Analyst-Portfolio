import { aboutParagraphs, aboutStatement, capabilities } from "../data/portfolio";
import { Reveal, SectionHeader } from "./primitives";

export default function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container">
        <SectionHeader index="01" label="About" title="Engineer by training, builder by habit." titleId="about-title" emphasis={["builder"]} />

        <div className="about-grid">
          <Reveal className="about-lead">
            <p>{aboutStatement}</p>
          </Reveal>
          <div className="about-body">
            {aboutParagraphs.map((paragraph, i) => (
              <Reveal key={paragraph} delay={0.08 * (i + 1)}>
                <p>{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="about-caps-wrap" delay={0.1}>
          <h3 className="mono about-caps-label">What I build</h3>
          <ul className="about-caps">
            {capabilities.map((item, i) => (
              <li key={item.title}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
