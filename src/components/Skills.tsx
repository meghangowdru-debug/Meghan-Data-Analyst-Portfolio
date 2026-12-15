import { AnimatePresence, motion } from "motion/react";
import { Hand, MousePointerClick } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { skillGroups, type Skill } from "../data/portfolio";
import { EASE_OUT, prefersReducedMotion } from "../lib/motion";
import { SkillIcon, skillColor } from "./Icons";
import { Reveal, SectionHeader } from "./primitives";

type Item = { skill: Skill; group: (typeof skillGroups)[number] };

/** Every skill once, keeping the first group it appears in. */
function useItems() {
  return useMemo(() => {
    const seen = new Set<string>();
    const items: Item[] = [];
    skillGroups.forEach((group) =>
      group.skills.forEach((skill) => {
        if (seen.has(skill.name)) return;
        seen.add(skill.name);
        items.push({ skill, group });
      }),
    );
    return items;
  }, []);
}

/** Evenly spread points on a unit sphere (Fibonacci lattice). */
function spherePoints(n: number) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
  });
}

/**
 * A sphere of skill tags rendered with CSS 3D. It spins on its own,
 * follows drags, slows on hover, and stops when off-screen.
 */
function SkillSphere({
  items,
  selected,
  filter,
  onSelect,
}: {
  items: Item[];
  selected: string;
  filter: string;
  onSelect: (name: string) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLButtonElement | null)[]>([]);
  const points = useMemo(() => spherePoints(items.length), [items.length]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    let radius = 200;
    let ax = -0.35;
    let ay = 0.4;
    let vx = 0;
    let vy = reduce ? 0 : 0.0035;
    let hovering = false;
    let dragging = false;
    let visible = true;
    let frame = 0;
    let last = { x: 0, y: 0 };

    const render = () => {
      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      const cy = Math.cos(ay);
      const sy = Math.sin(ay);
      points.forEach((p, i) => {
        const tag = tags.current[i];
        if (!tag) return;
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 back … 1 front
        tag.style.transform = `translate(-50%, -50%) translate3d(${(x1 * radius).toFixed(1)}px, ${(y2 * radius).toFixed(1)}px, ${(z2 * radius * 0.6).toFixed(1)}px) scale(${(0.62 + depth * 0.5).toFixed(3)})`;
        tag.style.setProperty("--depth", depth.toFixed(3));
        tag.style.zIndex = String(Math.round(depth * 100));
      });
    };

    const tick = () => {
      frame = 0;
      if (!visible) return;
      if (!dragging) {
        const idle = reduce ? 0 : hovering ? 0.0008 : 0.0035;
        vy += (idle - vy) * 0.04;
        vx *= 0.94;
      }
      ay += vy;
      ax = Math.max(-1.2, Math.min(1.2, ax + vx));
      render();
      if (!reduce || dragging || Math.abs(vx) + Math.abs(vy) > 0.0002) frame = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      radius = Math.min(el.clientWidth, el.clientHeight) * 0.4;
      render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(el);

    const down = (e: PointerEvent) => {
      dragging = true;
      el.dataset.moved = "0";
      last = { x: e.clientX, y: e.clientY };
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        el.dataset.moved = "1";
        el.classList.add("is-dragging");
        if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
      }
      last = { x: e.clientX, y: e.clientY };
      vy = dx * 0.004;
      vx = -dy * 0.004;
    };
    const up = () => {
      dragging = false;
      el.classList.remove("is-dragging");
      kick();
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = true;
    };
    const leave = () => {
      hovering = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    kick();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, [points]);

  return (
    <div ref={stage} className="sphere" role="group" aria-label="Skills sphere: drag to spin, select a skill to see where it was used">
      <div className="sphere-core" aria-hidden="true" />
      <div className="sphere-ring" aria-hidden="true" />
      {items.map(({ skill, group }, i) => {
        const dim = filter !== "all" && group.id !== filter;
        return (
          <button
            key={skill.name}
            ref={(node) => {
              tags.current[i] = node;
            }}
            type="button"
            className={`sphere-tag${selected === skill.name ? " is-selected" : ""}${dim ? " is-dim" : ""}`}
            style={{ "--tag-color": skillColor(skill.icon) } as CSSProperties}
            aria-pressed={selected === skill.name}
            onClick={() => {
              if (stage.current?.dataset.moved === "1") return;
              onSelect(skill.name);
            }}
          >
            <SkillIcon icon={skill.icon} />
            <span>{skill.name}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function Skills() {
  const items = useItems();
  const [selected, setSelected] = useState(items[0]?.skill.name ?? "");
  const [filter, setFilter] = useState("all");
  const current = items.find((item) => item.skill.name === selected) ?? items[0];

  return (
    <section className="section skills" id="skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeader
          index="02"
          label="Skills"
          title="A toolkit that spans the stack."
          titleId="skills-title"
          emphasis={["spans"]}
          intro="Spin the sphere and pick any technology to see exactly where I’ve used it."
        />

        <div className="skills-layout">
          <Reveal className="skills-stage">
            <div className="skills-filters" role="group" aria-label="Highlight skills by category">
              {[{ id: "all", title: "All" }, ...skillGroups].map((group) => (
                <button
                  key={group.id}
                  type="button"
                  className={`chip${filter === group.id ? " is-active" : ""}`}
                  aria-pressed={filter === group.id}
                  onClick={() => setFilter(group.id)}
                >
                  {group.title}
                </button>
              ))}
            </div>
            <SkillSphere items={items} selected={selected} filter={filter} onSelect={setSelected} />
            <p className="sphere-hint mono" aria-hidden="true">
              <Hand /> Drag to spin <span>·</span> <MousePointerClick /> Click a skill
            </p>
          </Reveal>

          <Reveal className="skills-side" delay={0.12}>
            <div className="glass skills-detail" aria-live="polite">
              <AnimatePresence mode="wait">
                {current && (
                  <motion.div
                    key={current.skill.name}
                    className="skills-detail-inner"
                    initial={{ opacity: 0, y: 12, rotateX: -14 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: EASE_OUT }}
                    style={{ "--tag-color": skillColor(current.skill.icon) } as CSSProperties}
                  >
                    <span className="skills-detail-icon" aria-hidden="true">
                      <SkillIcon icon={current.skill.icon} />
                    </span>
                    <p className="mono skills-detail-group">{current.group.title}</p>
                    <h3 className="skills-detail-name">{current.skill.name}</h3>
                    <p className="skills-detail-label mono">Used in</p>
                    <ul className="skills-detail-uses">
                      {current.skill.usedIn.map((use) => (
                        <li key={use}>{use}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="skills-groups">
              {skillGroups.map((group) => (
                <button
                  type="button"
                  className={`glass skills-group${filter === group.id ? " is-active" : ""}`}
                  key={group.id}
                  aria-pressed={filter === group.id}
                  onClick={() => setFilter(filter === group.id ? "all" : group.id)}
                >
                  <span className="skills-group-title">{group.title}</span>
                  <span className="skills-group-blurb">{group.blurb}</span>
                  <span className="skills-group-count mono">{group.skills.length} skills</span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <span className="marquee-group" key={copy}>
              {items.map(({ skill }) => (
                <span key={`${copy}-${skill.name}`}>
                  {skill.name}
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
