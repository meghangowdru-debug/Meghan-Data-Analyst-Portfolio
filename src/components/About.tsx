import { ArrowUpRight, Award, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { aboutParagraphs, aboutStatement, aboutStats, asset, education, profile, recognition } from "../data/portfolio";
import { Counter, Reveal, SectionHeader } from "./primitives";
import Tilt from "./Tilt";

/** About as a bento grid of glass tiles that tilt toward the pointer. */
export default function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container">
        <SectionHeader
          index="01"
          label="About"
          title="Curious engineer, practical builder."
          titleId="about-title"
          emphasis={["practical"]}
        />

        <div className="bento">
          <Reveal className="bento-cell bento-cell--story">
            <Tilt className="tile tile--story" max={4}>
              <p className="tile-kicker mono depth-1">
                <Sparkles aria-hidden="true" /> In short
              </p>
              <p className="tile-statement depth-2">{aboutStatement}</p>
              {/* Roles and employers are covered in Experience; keep the story tile to the essentials. */}
              <p className="tile-paragraph depth-1">{aboutParagraphs[aboutParagraphs.length - 1]}</p>
            </Tilt>
          </Reveal>

          <Reveal className="bento-cell bento-cell--portrait" delay={0.08}>
            <Tilt className="tile tile--portrait" max={8}>
              <figure className="portrait">
                <img
                  src={asset(profile.portrait)}
                  alt={`Portrait of ${profile.name}`}
                  width={480}
                  height={640}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="portrait-caption depth-3">
                  <strong>{profile.name}</strong>
                  <span className="mono">
                    <MapPin aria-hidden="true" /> {profile.location}
                  </span>
                </figcaption>
              </figure>
            </Tilt>
          </Reveal>

          {aboutStats.map((stat, i) => (
            <Reveal className="bento-cell bento-cell--stat" key={stat.label} delay={0.1 + i * 0.06}>
              <Tilt className={`tile tile--stat tile--stat-${i}`} max={10}>
                <p className="tile-number depth-3">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="tile-label depth-1">{stat.label}</p>
              </Tilt>
            </Reveal>
          ))}

          <Reveal className="bento-cell bento-cell--edu" delay={0.1}>
            <Tilt className="tile tile--list" max={5}>
              <h3 className="tile-title depth-1">
                <GraduationCap aria-hidden="true" /> Education
              </h3>
              <ul className="tile-list depth-2">
                {education.map((item) => (
                  <li key={item.title}>
                    <span className="tile-list-main">
                      <strong>{item.title}</strong>
                      <span>{item.place}</span>
                    </span>
                    <span className="tile-list-side mono">
                      <span>{item.period}</span>
                      <span className="tile-badge">{item.note}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Tilt>
          </Reveal>

          <Reveal className="bento-cell bento-cell--rec" delay={0.16}>
            <Tilt className="tile tile--list" max={5}>
              <h3 className="tile-title depth-1">
                <Award aria-hidden="true" /> Recognition
              </h3>
              <ul className="tile-list depth-2">
                {recognition.map((item) => (
                  <li key={item.title}>
                    <span className="tile-list-main">
                      {item.href ? (
                        <a className="tile-link" href={item.href} target="_blank" rel="noopener noreferrer">
                          <strong>{item.title}</strong> <ArrowUpRight aria-hidden="true" />
                          <span className="sr-only">(opens IEEE Xplore in a new tab)</span>
                        </a>
                      ) : (
                        <strong>{item.title}</strong>
                      )}
                      <span>{item.detail}</span>
                    </span>
                    <span className="tile-list-side mono">
                      <span className="tile-badge">{item.kind}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Tilt>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
