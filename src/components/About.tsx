import { motion } from "motion/react";
import { ArrowUpRight, Award, BookOpen, GraduationCap, Trophy } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  aboutParagraphs,
  aboutStatement,
  aboutStats,
  asset,
  education,
  profile,
  recognition,
} from "../data/portfolio";
import { EASE_OUT, gsap, prefersReducedMotion } from "../lib/motion";
import { Counter, Reveal, SectionHeader } from "./primitives";

/** Statement whose words brighten one by one as it scrolls through view. */
function ScrubStatement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        element.querySelectorAll(".scrub-word"),
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: element, start: "top 82%", end: "bottom 45%", scrub: 0.6 },
        },
      );
    }, element);
    return () => ctx.revert();
  }, []);

  return (
    <p ref={ref} className="about-statement">
      {text.split(" ").map((word, i) => (
        <span className="scrub-word" key={i}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}

function Portrait() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "img",
        { yPercent: -8, scale: 1.18 },
        {
          yPercent: 8,
          scale: 1.08,
          ease: "none",
          scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    }, element);
    return () => ctx.revert();
  }, []);

  return (
    <motion.figure
      ref={ref}
      className="portrait"
      initial={{ clipPath: "inset(100% 0 0 0)" }}
      whileInView={{ clipPath: "inset(0% 0 0 0)" }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: 1.4, ease: EASE_OUT }}
    >
      <img
        src={asset(profile.portrait)}
        alt={`Portrait of ${profile.name}`}
        width={480}
        height={640}
        loading="lazy"
        decoding="async"
      />
      <figcaption className="mono">
        <span>{profile.name}</span>
        <span>{profile.location}</span>
      </figcaption>
    </motion.figure>
  );
}

const recognitionIcon = { Certification: Award, Publication: BookOpen, Hackathon: Trophy } as const;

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

        <ScrubStatement text={aboutStatement} />

        <div className="about-grid">
          <Portrait />
          <div className="about-body">
            {aboutParagraphs.map((paragraph, i) => (
              <Reveal as="p" key={i} delay={i * 0.08}>
                {paragraph}
              </Reveal>
            ))}

            <dl className="stats">
              {aboutStats.map((stat, i) => (
                <Reveal className="stat" key={stat.label} delay={0.1 + i * 0.08}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <strong>
                      <Counter value={stat.value} suffix={stat.suffix} />
                    </strong>
                    <span aria-hidden="true">{stat.label}</span>
                  </dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>

        <div className="about-lists">
          <div>
            <h3 className="list-title mono">
              <GraduationCap aria-hidden="true" /> Education
            </h3>
            <ul className="index-list">
              {education.map((item, i) => (
                <Reveal as="li" key={item.title} delay={i * 0.08}>
                  <div className="index-row">
                    <span className="index-row-main">
                      <strong>{item.title}</strong>
                      <span>{item.place}</span>
                    </span>
                    <span className="index-row-side mono">
                      <span>{item.period}</span>
                      <span className="accent">{item.note}</span>
                    </span>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="list-title mono">
              <Award aria-hidden="true" /> Recognition
            </h3>
            <ul className="index-list">
              {recognition.map((item, i) => {
                const Icon = recognitionIcon[item.kind];
                const inner = (
                  <>
                    <span className="index-row-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="index-row-main">
                      <strong>{item.title}</strong>
                      <span>{item.detail}</span>
                    </span>
                    <span className="index-row-side mono">
                      {item.kind}
                      {item.href && <ArrowUpRight aria-hidden="true" />}
                    </span>
                  </>
                );
                return (
                  <Reveal as="li" key={item.title} delay={i * 0.06}>
                    {item.href ? (
                      <a
                        className="index-row is-link"
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="Read"
                      >
                        {inner}
                        <span className="sr-only">(opens IEEE Xplore in a new tab)</span>
                      </a>
                    ) : (
                      <div className="index-row">{inner}</div>
                    )}
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
