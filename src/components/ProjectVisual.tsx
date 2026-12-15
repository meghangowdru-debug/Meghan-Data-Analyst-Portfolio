import { motion } from "motion/react";
import { asset, type Project } from "../data/portfolio";
import { EASE_OUT } from "../lib/motion";

/**
 * Visual previews. Projects with real dashboard screenshots show them in a
 * window frame; the others get typographic data compositions drawn only
 * from their verified figures.
 */

const inView = { once: true, margin: "0px 0px -10% 0px" } as const;

function ScreenshotVisual({ project, eager }: { project: Project; eager?: boolean }) {
  const [primary, secondary] = project.images;
  return (
    <div className="viz viz-shot">
      <div className="viz-window">
        <div className="viz-window-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="mono">{project.title} — dashboard</span>
        </div>
        <img
          src={asset(primary.src)}
          alt={primary.alt}
          width={primary.width}
          height={primary.height}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      {secondary && (
        <div className="viz-window viz-window--float" aria-hidden="true">
          <img src={asset(secondary.src)} alt="" width={secondary.width} height={secondary.height} loading="lazy" decoding="async" />
        </div>
      )}
    </div>
  );
}

function ChurnVisual() {
  const bars = [
    { label: "Month-to-month", value: 42.71 },
    { label: "One year", value: 11.27 },
    { label: "Two year", value: 2.83 },
  ];
  return (
    <div className="viz viz-churn" role="img" aria-label="Churn rate by contract type: month-to-month 42.71%, one year 11.27%, two year 2.83%">
      <div className="viz-churn-head" aria-hidden="true">
        <span className="mono">Churn by contract</span>
        <span className="viz-big">42.71<small>%</small></span>
      </div>
      <div className="viz-churn-bars" aria-hidden="true">
        {bars.map((bar, i) => (
          <div className="viz-churn-col" key={bar.label}>
            <span className="mono viz-churn-value">{bar.value}%</span>
            <div className="viz-churn-track">
              <motion.span
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: bar.value / 50 }}
                viewport={inView}
                transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.2 + i * 0.12 }}
              />
            </div>
            <span className="mono viz-churn-label">{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function KycVisual() {
  const tiers = [
    { label: "High", value: 1661, color: "#FF6A3D" },
    { label: "Medium", value: 1677, color: "#E8C872" },
    { label: "Low", value: 1662, color: "#5ED3B0" },
  ];
  const total = 5000;
  const radius = 40;
  const gap = 0.012;
  let offset = 0;
  return (
    <div className="viz viz-kyc" role="img" aria-label="5,000 KYC records split into high risk 1,661, medium 1,677 and low 1,662">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} className="viz-kyc-track" />
        {tiers.map((tier, i) => {
          const share = tier.value / total - gap;
          const start = offset;
          offset += tier.value / total;
          return (
            <motion.circle
              key={tier.label}
              cx="50"
              cy="50"
              r={radius}
              stroke={tier.color}
              style={{ rotate: start * 360 - 90 }}
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: share, opacity: 1 }}
              viewport={inView}
              transition={{ duration: 1.3, ease: EASE_OUT, delay: 0.2 + i * 0.15 }}
            />
          );
        })}
      </svg>
      <div className="viz-kyc-center" aria-hidden="true">
        <span className="viz-big">5,000</span>
        <span className="mono">KYC records</span>
      </div>
      <ul className="viz-kyc-legend mono" aria-hidden="true">
        {tiers.map((tier) => (
          <li key={tier.label}>
            <i style={{ background: tier.color }} />
            {tier.label} <b>{tier.value.toLocaleString("en-US")}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FuelVisual() {
  return (
    <div className="viz viz-fuel" role="img" aria-label="EPA vehicle records from 2008 and 2018: midsize vehicles improved by 6.28 MPG across 4,015 records">
      <div className="viz-fuel-years mono" aria-hidden="true">
        <span>2008</span>
        <span>2018</span>
      </div>
      <div className="viz-fuel-ruler" aria-hidden="true">
        {Array.from({ length: 41 }, (_, i) => (
          <motion.i
            key={i}
            className={i % 4 === 0 ? "is-major" : undefined}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={inView}
            transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.15 + i * 0.012 }}
          />
        ))}
        <motion.span
          className="viz-fuel-sweep"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={inView}
          transition={{ duration: 1.6, ease: EASE_OUT, delay: 0.3 }}
        />
      </div>
      <div className="viz-fuel-figure" aria-hidden="true">
        <span className="viz-big">+6.28</span>
        <span className="mono">MPG · midsize vehicles</span>
      </div>
      <span className="viz-fuel-note mono" aria-hidden="true">4,015 EPA records</span>
    </div>
  );
}

export default function ProjectVisual({ project, eager }: { project: Project; eager?: boolean }) {
  switch (project.visual) {
    case "screenshot":
      return <ScreenshotVisual project={project} eager={eager} />;
    case "churn":
      return <ChurnVisual />;
    case "kyc":
      return <KycVisual />;
    case "fuel":
      return <FuelVisual />;
  }
}
