import type { FeaturedProject } from "../data/portfolio";

/**
 * Abstract, label-free placeholder art for projects that do not have
 * screenshots yet. It suggests the kind of product without depicting
 * features that have not been documented.
 */
export default function FeaturedVisual({ kind }: { kind: FeaturedProject["visual"] }) {
  return (
    <div className={`fv fv--${kind}`} aria-hidden="true">
      {kind === "web" && (
        <div className="fv-window">
          <div className="fv-bar">
            <i />
            <i />
            <i />
          </div>
          <div className="fv-web">
            <div className="fv-side">
              {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={i === 1 ? "is-on" : undefined} />
              ))}
            </div>
            <div className="fv-main">
              <div className="fv-cards">
                <span />
                <span />
                <span />
              </div>
              <div className="fv-rows">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {kind === "voice" && (
        <div className="fv-voice">
          <div className="fv-wave">
            {Array.from({ length: 28 }, (_, i) => (
              <span key={i} style={{ animationDelay: `${(i % 7) * -0.18}s`, height: `${30 + ((i * 37) % 60)}%` }} />
            ))}
          </div>
          <div className="fv-call">
            <span className="fv-call-dot" />
            <span className="fv-call-line" />
            <span className="fv-call-line fv-call-line--short" />
          </div>
        </div>
      )}

      {kind === "studio" && (
        <div className="fv-studio">
          <div className="fv-tiles">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <div className="fv-prompt">
            <span />
            <i />
          </div>
        </div>
      )}

      {kind === "mobile" && (
        <div className="fv-phone">
          <div className="fv-screen">
            <svg viewBox="0 0 120 200" preserveAspectRatio="none">
              <path className="fv-route" d="M18 180 C 30 140, 90 150, 80 110 S 30 70, 60 40 S 100 20, 100 12" />
              {[
                [18, 180],
                [80, 110],
                [60, 40],
                [100, 12],
              ].map(([x, y]) => (
                <circle key={`${x}-${y}`} className="fv-stop" cx={x} cy={y} r="5" />
              ))}
              <circle className="fv-bus" r="6">
                <animateMotion dur="7s" repeatCount="indefinite" path="M18 180 C 30 140, 90 150, 80 110 S 30 70, 60 40 S 100 20, 100 12" />
              </circle>
            </svg>
            <div className="fv-sheet">
              <span />
              <span />
            </div>
          </div>
        </div>
      )}

      {kind === "data" && (
        <div className="fv-data">
          <div className="fv-bars">
            {[46, 72, 58, 88, 64, 96, 78].map((h, i) => (
              <span key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
          <svg className="fv-donut" viewBox="0 0 42 42">
            <circle cx="21" cy="21" r="15.9" />
            <circle className="fv-donut-a" cx="21" cy="21" r="15.9" strokeDasharray="62 38" strokeDashoffset="25" />
            <circle className="fv-donut-b" cx="21" cy="21" r="15.9" strokeDasharray="22 78" strokeDashoffset="63" />
          </svg>
        </div>
      )}
    </div>
  );
}
