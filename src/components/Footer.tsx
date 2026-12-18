import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { navSections, profile } from "../data/portfolio";
import { scrollToTarget } from "../lib/motion";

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
          <button type="button" className="footer-top-btn" onClick={() => scrollToTarget("#home")}>
            <ArrowUp aria-hidden="true" />
            <span className="sr-only">Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
