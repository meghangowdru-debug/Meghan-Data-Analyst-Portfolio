import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { asset, navSections, profile, type SectionId } from "../data/portfolio";
import { EASE_IN_OUT, EASE_OUT, lockScroll, scrollToTarget } from "../lib/motion";
import { GithubIcon, LinkedinIcon } from "./Icons";
import ThemeToggle from "./ThemeToggle";

export default function Nav({ active, ready }: { active: SectionId; ready: boolean }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Hide while scrolling down, reveal on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 400);
        last = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const menu = menuRef.current;
    menu?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key !== "Tab" || !menu) return;
      const focusable = [toggleRef.current, ...Array.from(menu.querySelectorAll<HTMLElement>("a"))].filter(
        Boolean,
      ) as HTMLElement[];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  useEffect(() => {
    const onResize = () => window.innerWidth > 900 && setOpen(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const go = (id: string) => (event: MouseEvent) => {
    event.preventDefault();
    const wasOpen = open;
    setOpen(false);
    // Let the overlay start closing before the page glides away.
    window.setTimeout(() => scrollToTarget(`#${id}`), wasOpen ? 380 : 0);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <>
      <motion.header
        className={`nav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
        initial={{ y: -40, opacity: 0 }}
        animate={ready ? { y: hidden && !open ? -110 : 0, opacity: 1 } : { y: -40, opacity: 0 }}
        transition={{ duration: 0.8, ease: EASE_OUT, delay: ready && !scrolled ? 0.5 : 0 }}
      >
        <nav className="nav-inner" aria-label="Main">
          <a className="nav-brand" href="#home" onClick={go("home")} aria-label={`${profile.name} — back to top`}>
            <span className="nav-mark">{profile.initials}</span>
            <span className="nav-brand-text">
              <span>{profile.shortName}</span>
              <span className="mono">Developer</span>
            </span>
          </a>

          <ul className="nav-links">
            {navSections.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`nav-link${active === id ? " is-active" : ""}`}
                  aria-current={active === id ? "location" : undefined}
                  onClick={go(id)}
                >
                  {active === id && (
                    <motion.span
                      className="nav-pill"
                      layoutId="nav-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className="nav-link-text" data-text={label}>
                    {label}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            <ThemeToggle />
            <a className="nav-cta" href={asset(profile.resumeFile)} target="_blank" rel="noopener noreferrer">
              Résumé <ArrowUpRight aria-hidden="true" />
            </a>

            <button
              ref={toggleRef}
              className="nav-toggle"
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            className="menu-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 44px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 44px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 44px)" }}
            transition={{ duration: 0.75, ease: EASE_IN_OUT }}
          >
            <ul className="menu-links">
              {navSections.map(({ id, label }, i) => (
                <li key={id} className="split-mask">
                  <motion.a
                    href={`#${id}`}
                    className={active === id ? "is-active" : undefined}
                    onClick={go(id)}
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "110%" }}
                    transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.18 + i * 0.05 }}
                  >
                    <span className="mono">0{i + 1}</span>
                    {label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              className="menu-footer"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
            >
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <div className="menu-social">
                <a href={profile.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <GithubIcon />
                </a>
                <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <LinkedinIcon />
                </a>
                <a href={asset(profile.resumeFile)} target="_blank" rel="noopener noreferrer">
                  Résumé
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
