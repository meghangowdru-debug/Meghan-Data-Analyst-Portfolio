import { motion, type Variants } from "motion/react";
import { Fragment, useEffect, useRef, type ElementType, type ReactNode } from "react";
import { EASE_OUT, gsap, prefersReducedMotion } from "../lib/motion";

/* ------------------------------------------------------------------ */
/* SplitText — masked, staggered word or character reveal              */
/* ------------------------------------------------------------------ */

type SplitTextProps = {
  text: string;
  as?: ElementType;
  className?: string;
  by?: "word" | "char";
  delay?: number;
  stagger?: number;
  /** Animate on mount (hero) instead of on scroll into view. */
  immediate?: boolean;
  /** Words to render in the accent serif italic. */
  emphasis?: string[];
  id?: string;
};

const lineVariants: Variants = {
  hidden: { y: "110%" },
  visible: (i: number) => ({ y: "0%", transition: { duration: 1.05, ease: EASE_OUT, delay: i } }),
};

export function SplitText({
  text,
  as: Tag = "span",
  className,
  by = "word",
  delay = 0,
  stagger = 0.045,
  immediate = false,
  emphasis = [],
  id,
}: SplitTextProps) {
  const words = text.split(" ");
  let count = 0;
  const viewProps = immediate
    ? { initial: "hidden", animate: "visible" }
    : { initial: "hidden", whileInView: "visible", viewport: { once: true, margin: "0px 0px -12% 0px" } };

  return (
    <Tag className={className} id={id}>
      <span className="sr-only">{text}</span>
      <motion.span className="split" aria-hidden="true" {...viewProps}>
        {words.map((word, w) => {
          const clean = word.replace(/[.,!?—]/g, "");
          const em = emphasis.includes(clean);
          const pieces = by === "char" ? Array.from(word) : [word];
          return (
            <Fragment key={`${word}-${w}`}>
            <span className={`split-word${em ? " is-em" : ""}`}>
              {pieces.map((piece, p) => {
                const i = count++;
                return (
                  <span className="split-mask" key={p}>
                    <motion.span className="split-inner" variants={lineVariants} custom={delay + i * stagger}>
                      {piece}
                    </motion.span>
                  </span>
                );
              })}
            </span>
            {w < words.length - 1 && " "}
            </Fragment>
          );
        })}
      </motion.span>
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Reveal — fade/rise on scroll                                        */
/* ------------------------------------------------------------------ */

export function Reveal({
  children,
  className,
  delay = 0,
  y = 36,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "li" | "article" | "p" | "span";
}) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.95, ease: EASE_OUT, delay }}
    >
      {children}
    </Component>
  );
}

/* ------------------------------------------------------------------ */
/* Magnetic — pulls an element toward the pointer                      */
/* ------------------------------------------------------------------ */

export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const target = element.firstElementChild as HTMLElement | null;
    if (!target) return;
    const xTo = gsap.quickTo(target, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(target, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });

    const move = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      xTo((event.clientX - (rect.left + rect.width / 2)) * strength);
      yTo((event.clientY - (rect.top + rect.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);
    return () => {
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      gsap.set(target, { clearProps: "transform" });
    };
  }, [strength]);

  return (
    <span ref={ref} className="magnetic">
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* SectionHeader                                                       */
/* ------------------------------------------------------------------ */

export function SectionHeader({
  index,
  label,
  title,
  titleId,
  emphasis,
  intro,
}: {
  index: string;
  label: string;
  title: string;
  titleId: string;
  emphasis?: string[];
  intro?: string;
}) {
  return (
    <header className="section-header">
      <div className="section-meta">
        <span className="mono">{index}</span>
        <motion.span
          className="section-rule"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: EASE_OUT }}
        />
        <span className="mono">{label}</span>
      </div>
      <SplitText as="h2" className="section-title" text={title} id={titleId} emphasis={emphasis} />
      {intro && (
        <Reveal className="section-intro" delay={0.2}>
          <p>{intro}</p>
        </Reveal>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Counter — animates a verified number when it enters the viewport    */
/* ------------------------------------------------------------------ */

export function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const render = (n: number) => (element.textContent = `${Math.round(n).toLocaleString("en-US")}${suffix}`);
    if (prefersReducedMotion()) {
      render(value);
      return;
    }
    render(0);
    const state = { n: 0 };
    const tween = gsap.to(state, {
      n: value,
      duration: 1.8,
      ease: "power3.out",
      paused: true,
      onUpdate: () => render(state.n),
    });
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          tween.play();
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      tween.kill();
    };
  }, [value, suffix]);

  return (
    <span ref={ref} className="counter">
      {value.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}
