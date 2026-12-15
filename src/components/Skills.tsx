import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { skillGroups, type Skill } from "../data/portfolio";
import { EASE_OUT } from "../lib/motion";
import { SkillIcon, skillColor } from "./Icons";
import { SectionHeader } from "./primitives";

function nodePosition(index: number, total: number) {
  const angle = -Math.PI / 2 + (index / total) * Math.PI * 2;
  const radius = 39;
  return { x: 50 + Math.cos(angle) * radius, y: 50 + Math.sin(angle) * radius };
}

export default function Skills() {
  const [groupIndex, setGroupIndex] = useState(0);
  const [focused, setFocused] = useState<Skill | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = skillGroups[groupIndex];

  const selectGroup = (index: number) => {
    setGroupIndex(index);
    setFocused(null);
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next: number | null = null;
    if (event.key in keys) next = (groupIndex + keys[event.key] + skillGroups.length) % skillGroups.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = skillGroups.length - 1;
    if (next === null) return;
    event.preventDefault();
    selectGroup(next);
    tabRefs.current[next]?.focus();
  };

  const allSkills = Array.from(new Set(skillGroups.flatMap((g) => g.skills.map((s) => s.name))));

  return (
    <section className="section skills" id="skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeader
          index="02"
          label="Skills"
          title="A toolkit that spans the stack."
          titleId="skills-title"
          emphasis={["spans"]}
          intro="Hover or focus any technology to see where I’ve actually used it."
        />

        <div className="skills-layout">
          <div className="skills-tabs" role="tablist" aria-label="Skill categories" aria-orientation="vertical">
            {skillGroups.map((g, i) => (
              <button
                key={g.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`skill-tab-${g.id}`}
                className={`skills-tab${i === groupIndex ? " is-active" : ""}`}
                role="tab"
                type="button"
                aria-selected={i === groupIndex}
                aria-controls="skill-panel"
                tabIndex={i === groupIndex ? 0 : -1}
                onClick={() => selectGroup(i)}
                onKeyDown={onTabKey}
              >
                <span className="mono">0{i + 1}</span>
                <span className="skills-tab-title">{g.title}</span>
                <span className="skills-tab-count mono">{g.skills.length}</span>
                {i === groupIndex && (
                  <motion.span className="skills-tab-bar" layoutId="skills-tab-bar" transition={{ type: "spring", stiffness: 380, damping: 34 }} />
                )}
              </button>
            ))}
          </div>

          <div
            className="skills-stage"
            id="skill-panel"
            role="tabpanel"
            aria-labelledby={`skill-tab-${group.id}`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={group.id}
                className="skills-orbit"
                initial={{ opacity: 0, scale: 0.94, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 1.04, rotate: 4 }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
              >
                <svg className="skills-lines" viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="39" className="skills-ring" />
                  <circle cx="50" cy="50" r="22" className="skills-ring skills-ring--inner" />
                  {group.skills.map((skill, i) => {
                    const { x, y } = nodePosition(i, group.skills.length);
                    return (
                      <motion.line
                        key={skill.name}
                        x1="50"
                        y1="50"
                        x2={x}
                        y2={y}
                        className={focused?.name === skill.name ? "is-lit" : undefined}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.1 + i * 0.05 }}
                      />
                    );
                  })}
                </svg>

                <div className="skills-core" aria-hidden="true">
                  <span className="mono">{String(group.skills.length).padStart(2, "0")}</span>
                  <span>{group.title}</span>
                </div>

                <ul className="skills-nodes">
                  {group.skills.map((skill, i) => {
                    const { x, y } = nodePosition(i, group.skills.length);
                    return (
                      <motion.li
                        key={skill.name}
                        style={{ "--x": `${x}%`, "--y": `${y}%`, "--glow": skillColor(skill.icon) } as CSSProperties}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.2 + i * 0.05 }}
                      >
                        <button
                          type="button"
                          className={`skill-node${focused?.name === skill.name ? " is-focused" : ""}`}
                          aria-describedby="skill-detail"
                          onPointerEnter={() => setFocused(skill)}
                          onFocus={() => setFocused(skill)}
                          onClick={() => setFocused(skill)}
                        >
                          <span className="skill-node-icon">
                            <SkillIcon icon={skill.icon} />
                          </span>
                          <span className="skill-node-name">{skill.name}</span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="skill-detail" id="skill-detail" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div
                  key={focused?.name ?? group.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                >
                  {focused ? (
                    <>
                      <span className="mono">Used in</span>
                      <strong>{focused.name}</strong>
                      <ul>
                        {focused.usedIn.map((use) => (
                          <li key={use}>{use}</li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <>
                      <span className="mono">{group.title}</span>
                      <p>{group.blurb}</p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <span className="marquee-group" key={copy}>
              {allSkills.map((name) => (
                <span key={`${copy}-${name}`}>
                  {name}
                  <i />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
