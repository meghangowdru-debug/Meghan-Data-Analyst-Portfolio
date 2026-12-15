import { useInView } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { aboutParagraphs, aboutStatement, aboutStats, asset, education, profile, recognition } from "../data/portfolio";
import { prefersReducedMotion } from "../lib/motion";
import AppWindow from "./AppWindow";
import { Counter, Reveal, SectionHeader } from "./primitives";

type Entry = { kind: "cmd"; text: string } | { kind: "out"; id: string; node: ReactNode };

const entries: Entry[] = [
  { kind: "cmd", text: "whoami" },
  {
    kind: "out",
    id: "who",
    node: (
      <p>
        <span className="t-strong">{profile.name}</span>
        <span className="t-dim"> — </span>
        {profile.roles.join(" · ")}
        <span className="t-dim"> · {profile.location}</span>
      </p>
    ),
  },
  { kind: "cmd", text: "cat about.md" },
  { kind: "out", id: "statement", node: <p className="t-head"># {aboutStatement}</p> },
  ...aboutParagraphs.map((paragraph, i): Entry => ({ kind: "out", id: `p${i}`, node: <p>{paragraph}</p> })),
  { kind: "cmd", text: "ls education/" },
  ...education.map(
    (item): Entry => ({
      kind: "out",
      id: item.title,
      node: (
        <p className="t-row">
          <span className="t-dir">{item.title}</span>
          <span className="t-dim">{item.place}</span>
          <span className="t-num">{item.period}</span>
          <span className="t-accent">{item.note}</span>
        </p>
      ),
    }),
  ),
  { kind: "cmd", text: "ls recognition/" },
  ...recognition.map(
    (item): Entry => ({
      kind: "out",
      id: item.title,
      node: (
        <p className="t-row">
          <span className={`t-tag t-tag--${item.kind.toLowerCase()}`}>[{item.kind}]</span>
          {item.href ? (
            <a className="t-link" href={item.href} target="_blank" rel="noopener noreferrer">
              {item.title} <ArrowUpRight aria-hidden="true" />
              <span className="sr-only">(opens IEEE Xplore in a new tab)</span>
            </a>
          ) : (
            <span className="t-file">{item.title}</span>
          )}
          <span className="t-dim">{item.detail}</span>
        </p>
      ),
    }),
  ),
];

function Prompt({ children, caret }: { children?: ReactNode; caret?: boolean }) {
  return (
    <p className="t-prompt">
      <span className="t-user">meghan@portfolio</span> <span className="t-path">~</span> <span className="t-sym">%</span>{" "}
      <span className="t-cmd">{children}</span>
      {caret && <span className="t-caret" aria-hidden="true" />}
    </p>
  );
}

/** A terminal that types its commands and prints their output once in view. */
function Terminal() {
  const bodyRef = useRef<HTMLDivElement>(null);
  const inView = useInView(bodyRef, { once: true, margin: "0px 0px -20% 0px" });
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? entries.length : 0));
  const [chars, setChars] = useState(0);
  const done = shown >= entries.length;

  useEffect(() => {
    if (!inView || done) return;
    const entry = entries[shown];
    let delay: number;
    let next: () => void;
    if (entry.kind === "cmd") {
      if (chars < entry.text.length) {
        delay = chars === 0 ? 420 : 45 + Math.random() * 40;
        next = () => setChars((c) => c + 1);
      } else {
        delay = 320;
        next = () => {
          setShown((s) => s + 1);
          setChars(0);
        };
      }
    } else {
      delay = 110;
      next = () => setShown((s) => s + 1);
    }
    const timer = window.setTimeout(next, delay);
    return () => window.clearTimeout(timer);
  }, [inView, shown, chars, done]);

  const finish = () => setShown(entries.length);
  const current = !done ? entries[shown] : null;

  return (
    <AppWindow
      kind="terminal"
      title="meghan — zsh — 80×24"
      className="terminal"
      extra={
        !done && (
          <button type="button" className="window-skip mono" onClick={finish}>
            Skip ▸
          </button>
        )
      }
    >
      <div ref={bodyRef} className="terminal-body" onClick={finish} onFocusCapture={finish}>
        {entries.slice(0, shown).map((entry, i) =>
          entry.kind === "cmd" ? <Prompt key={`c${i}`}>{entry.text}</Prompt> : <div key={entry.id} className="t-out">{entry.node}</div>,
        )}
        {current?.kind === "cmd" && <Prompt caret>{current.text.slice(0, chars)}</Prompt>}
        {done && <Prompt caret />}
      </div>
    </AppWindow>
  );
}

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

        <div className="about-desk">
          <Reveal className="about-terminal">
            <Terminal />
          </Reveal>

          <div className="about-side">
            <Reveal delay={0.1}>
              <AppWindow title="portrait.jpg — Preview" className="preview">
                <figure className="preview-figure">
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
                </figure>
              </AppWindow>
            </Reveal>

            <Reveal delay={0.18}>
              <AppWindow title="Activity — highlights" className="activity">
                <dl className="activity-list">
                  {aboutStats.map((stat) => (
                    <div className="activity-row" key={stat.label}>
                      <dt>{stat.label}</dt>
                      <dd>
                        <Counter value={stat.value} suffix={stat.suffix} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </AppWindow>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
