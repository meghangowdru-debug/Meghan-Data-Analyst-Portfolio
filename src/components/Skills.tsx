import { useRef, type CSSProperties } from "react";
import { skillCategories } from "../data/portfolio";
import { useCardGlow } from "../lib/useCardGlow";
import { SkillIcon, skillColor } from "./Icons";
import { Reveal, SectionHeader } from "./primitives";

export default function Skills() {
  const gridRef = useRef<HTMLDivElement>(null);
  useCardGlow(gridRef);

  return (
    <section className="section skills" id="skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeader
          index="02"
          label="Skills"
          title="The tools behind the work."
          titleId="skills-title"
          emphasis={["work"]}
          intro="Languages, frameworks and platforms I use across apps, backends, data and AI."
        />

        <div className="skill-grid" ref={gridRef}>
          {skillCategories.map((category, i) => (
            <Reveal key={category.id} className={`skill-card glow-card skill-card--${category.id}`} delay={(i % 4) * 0.06}>
              <div className="skill-card-head">
                <span className="mono skill-card-index">{String(i + 1).padStart(2, "0")}</span>
                <h3>{category.title}</h3>
              </div>
              <ul className="skill-list">
                {category.skills.map((skill) => (
                  <li key={skill.name} style={{ "--skill-color": skillColor(skill.icon) } as CSSProperties}>
                    <SkillIcon icon={skill.icon} />
                    {skill.name}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
