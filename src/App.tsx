import { MotionConfig } from "motion/react";
import { useEffect, useState } from "react";
import About from "./components/About";
import Assistant from "./components/Assistant";
import Contact from "./components/Contact";
import Education from "./components/Education";
import Experience from "./components/Experience";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Nav from "./components/Nav";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Spotlight from "./components/Spotlight";
import { navSections, type SectionId } from "./data/portfolio";
import { ScrollTrigger, scrollToTarget, startSmoothScroll, stopSmoothScroll } from "./lib/motion";

function useActiveSection() {
  const [active, setActive] = useState<SectionId>("home");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id as SectionId);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );
    navSections.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);
  return active;
}

export default function App() {
  const [ready, setReady] = useState(false);
  const active = useActiveSection();
  useEffect(() => {
    // No intro screen: show the page straight away. Waiting one frame lets the
    // hero mount hidden first, so its entrance animation still plays.
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    startSmoothScroll();
    return () => stopSmoothScroll();
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.add("is-ready");
    // Layout settles once fonts and the hero mount; re-measure triggers.
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    // Honour deep links such as /#projects once the page is ready.
    const hash = window.location.hash;
    const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) scrollToTarget(target, true);
    return () => window.clearTimeout(id);
  }, [ready]);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Spotlight />
      <div className="grain" aria-hidden="true" />
      <Nav active={active} ready={ready} />
      <main id="main" tabIndex={-1}>
        <Hero ready={ready} />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Contact />
      </main>
      <Footer />
      <Assistant ready={ready} />
    </MotionConfig>
  );
}
