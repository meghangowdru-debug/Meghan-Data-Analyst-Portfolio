import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, FileCode2, GitBranch, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { skillGroups, type Skill } from "../data/portfolio";
import { EASE_OUT } from "../lib/motion";
import AppWindow from "./AppWindow";
import { SkillIcon } from "./Icons";
import { Reveal, SectionHeader } from "./primitives";

const fileName = (id: string) => `${id}.ts`;
const constName = (id: string) => `${id}Skills`;

export default function Skills() {
  const [groupIndex, setGroupIndex] = useState(0);
  const [hovered, setHovered] = useState<{ skill: Skill; line: number } | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = skillGroups[groupIndex];

  const select = (index: number) => {
    setGroupIndex(index);
    setHovered(null);
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    let next: number | null = null;
    if (event.key in keys) next = (groupIndex + keys[event.key] + skillGroups.length) % skillGroups.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = skillGroups.length - 1;
    if (next === null) return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  const allSkills = Array.from(new Set(skillGroups.flatMap((g) => g.skills.map((s) => s.name))));
  const lineCount = group.skills.length + 3;

  return (
    <section className="section skills" id="skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeader
          index="02"
          label="Skills"
          title="A toolkit that spans the stack."
          titleId="skills-title"
          emphasis={["spans"]}
          intro="Each file lists the technologies I use and exactly where I’ve used them."
        />

        <Reveal>
          <AppWindow kind="editor" title={`${fileName(group.id)} — portfolio`}>
            <div className="editor">
              <aside className="editor-explorer" aria-hidden="true">
                <p className="editor-explorer-head mono">Explorer</p>
                <p className="editor-folder">
                  <ChevronDown /> skills
                </p>
                <ul>
                  {skillGroups.map((g, i) => (
                    <li key={g.id}>
                      <button type="button" tabIndex={-1} className={i === groupIndex ? "is-active" : undefined} onClick={() => select(i)}>
                        <FileCode2 /> {fileName(g.id)}
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>

              <div className="editor-main">
                <div className="editor-tabs" role="tablist" aria-label="Skill categories">
                  {skillGroups.map((g, i) => (
                    <button
                      key={g.id}
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      id={`skill-tab-${g.id}`}
                      className={`editor-tab${i === groupIndex ? " is-active" : ""}`}
                      role="tab"
                      type="button"
                      aria-selected={i === groupIndex}
                      aria-controls="skill-panel"
                      tabIndex={i === groupIndex ? 0 : -1}
                      onClick={() => select(i)}
                      onKeyDown={onTabKey}
                    >
                      <FileCode2 aria-hidden="true" />
                      <span>{fileName(g.id)}</span>
                      <span className="sr-only"> — {g.title}</span>
                      <X className="editor-tab-close" aria-hidden="true" />
                      {i === groupIndex && <motion.span className="editor-tab-line" layoutId="editor-tab-line" transition={{ duration: 0.45, ease: EASE_OUT }} />}
                    </button>
                  ))}
                </div>

                <div className="editor-code" id="skill-panel" role="tabpanel" aria-labelledby={`skill-tab-${group.id}`}>
                  <AnimatePresence mode="wait">
                    <motion.ol
                      key={group.id}
                      className="code"
                      initial="hidden"
                      animate="visible"
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
                      onPointerLeave={() => setHovered(null)}
                    >
                      {[
                        <span key="c" className="c-comment">
                          {"// "}
                          {group.title} — {group.blurb}
                        </span>,
                        <span key="o">
                          <span className="c-kw">export const</span> <span className="c-var">{constName(group.id)}</span>{" "}
                          <span className="c-op">=</span> <span className="c-punc">{"{"}</span>
                        </span>,
                      ].map((content, i) => (
                        <motion.li key={i} className="code-line" variants={lineVariants}>
                          {content}
                        </motion.li>
                      ))}

                      {group.skills.map((skill, i) => (
                        <motion.li
                          key={skill.name}
                          className={`code-line code-line--skill${hovered?.skill.name === skill.name ? " is-hover" : ""}`}
                          variants={lineVariants}
                          onPointerEnter={() => setHovered({ skill, line: i + 3 })}
                        >
                          <span className="code-indent" aria-hidden="true">
                            {"  "}
                          </span>
                          <span className="code-icon" aria-hidden="true">
                            <SkillIcon icon={skill.icon} />
                          </span>
                          <span className="c-str">"{skill.name}"</span>
                          <span className="c-punc">: [</span>
                          {skill.usedIn.map((use, j) => (
                            <span key={use}>
                              <span className="c-str2">"{use}"</span>
                              {j < skill.usedIn.length - 1 && <span className="c-punc">, </span>}
                            </span>
                          ))}
                          <span className="c-punc">],</span>
                        </motion.li>
                      ))}

                      <motion.li className="code-line" variants={lineVariants}>
                        <span className="c-punc">{"}"}</span> <span className="c-kw">as const</span>
                        <span className="c-punc">;</span>
                        <span className="code-caret" aria-hidden="true" />
                      </motion.li>
                    </motion.ol>
                  </AnimatePresence>
                </div>

                <div className="editor-status mono" aria-hidden="true">
                  <span>
                    <GitBranch /> main
                  </span>
                  <span>{hovered ? `${hovered.skill.name} · used in ${hovered.skill.usedIn.length}` : `${group.skills.length} skills`}</span>
                  <span className="editor-status-right">
                    Ln {hovered?.line ?? lineCount}, Col 1 · TypeScript
                  </span>
                </div>
              </div>
            </div>
          </AppWindow>
        </Reveal>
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

const lineVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: EASE_OUT } },
};
