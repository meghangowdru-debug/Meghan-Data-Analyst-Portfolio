import { motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { navSections, profile } from "../data/portfolio";
import { EASE_OUT, scrollToTarget } from "../lib/motion";

function LocalTime() {
  const format = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: profile.timeZone }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return <time>{time} IST</time>;
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <nav aria-label="Footer">
            <ul className="footer-nav">
              {navSections.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToTarget(`#${id}`);
                    }}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer-meta mono">
            <span>{profile.location}</span>
            <LocalTime />
          </div>
          <button type="button" className="footer-top-btn" onClick={() => scrollToTarget("#home")} data-cursor="Top">
            <ArrowUp aria-hidden="true" />
            <span className="sr-only">Back to top</span>
          </button>
        </div>

        <div className="footer-mark" aria-hidden="true">
          {"Meghan Gowda".split("").map((char, i) => (
            <span className="split-mask" key={i}>
              <motion.span
                className="split-inner"
                initial={{ y: "100%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: EASE_OUT, delay: i * 0.03 }}
              >
                {char === " " ? " " : char}
              </motion.span>
            </span>
          ))}
        </div>

        <div className="footer-bottom mono">
          <span>© 2026 {profile.name}</span>
          <span>Designed &amp; built with React, Motion &amp; WebGL</span>
        </div>
      </div>
    </footer>
  );
}
