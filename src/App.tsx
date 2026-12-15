import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import About from "./components/About";
import Contact from "./components/Contact";
import Experience from "./components/Experience";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Loader from "./components/Loader";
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
  const finishLoading = useCallback(() => setReady(true), []);

  useEffect(() => {
    startSmoothScroll();
    return () => stopSmoothScroll();
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.add("is-ready");
    // Layout settles once fonts and the hero mount; re-measure triggers.
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    // Honour deep links such as /#projects after the intro finishes.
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
      {!ready && <Loader onDone={finishLoading} />}
      <Spotlight />
      <div className="grain" aria-hidden="true" />
      <Nav active={active} ready={ready} />
      <main id="main" tabIndex={-1}>
        <Hero ready={ready} />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
