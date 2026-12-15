import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Animated illustration of a developer at a desk: code typing on the
 * monitor, hands on the keyboard, steam from a mug and floating UI chips.
 * Pure SVG + CSS keyframes, themed with CSS variables. Animations pause
 * while the hero is off-screen and are disabled for reduced motion.
 */

type Tone = "a" | "b" | "c" | "d";
const CODE: { indent: number; parts: [number, Tone][] }[] = [
  { indent: 0, parts: [[18, "b"], [30, "d"], [10, "a"]] },
  { indent: 8, parts: [[22, "a"], [40, "d"]] },
  { indent: 8, parts: [[14, "c"], [26, "b"], [18, "d"]] },
  { indent: 16, parts: [[34, "d"], [20, "a"]] },
  { indent: 16, parts: [[24, "b"], [30, "c"]] },
  { indent: 8, parts: [[12, "d"]] },
  { indent: 0, parts: [[8, "d"]] },
];

const SCREEN_X = 229;
const SCREEN_Y = 128;

export default function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => el.classList.toggle("is-paused", !entry.isIntersecting));
    observer.observe(el);
    const onVisibility = () => el.classList.toggle("is-hidden-tab", document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="hero-scene" ref={ref} data-depth="0.12" aria-hidden="true">
      <svg viewBox="0 0 400 400" role="presentation" focusable="false">
        <defs>
          <radialGradient id="scene-glow" cx="62%" cy="40%" r="60%">
            <stop offset="0%" className="scene-stop-warm" />
            <stop offset="55%" className="scene-stop-cool" />
            <stop offset="100%" className="scene-stop-none" />
          </radialGradient>
          <linearGradient id="scene-beam" x1="1" y1="0" x2="0" y2="0.4">
            <stop offset="0%" className="scene-stop-beam" />
            <stop offset="100%" className="scene-stop-none" />
          </linearGradient>
          <clipPath id="scene-screen-clip">
            <rect x="221" y="105" width="132" height="94" rx="4" />
          </clipPath>
        </defs>

        {/* Backdrop */}
        <circle className="scene-disc" cx="200" cy="198" r="172" />
        <circle cx="200" cy="198" r="172" fill="url(#scene-glow)" />
        <circle className="scene-orbit" cx="200" cy="198" r="188" />
        <ellipse className="scene-shadow" cx="205" cy="350" rx="165" ry="9" />

        {/* Plant */}
        <g className="scene-plant">
          <g className="scene-leaves">
            <ellipse cx="46" cy="290" rx="7" ry="20" transform="rotate(-24 46 290)" />
            <ellipse cx="62" cy="284" rx="7" ry="24" transform="rotate(10 62 284)" />
            <ellipse cx="74" cy="296" rx="6" ry="17" transform="rotate(38 74 296)" />
          </g>
          <path className="scene-pot" d="M38 308 H84 L78 348 H44 Z" />
        </g>

        {/* Desk */}
        <rect className="scene-desk-leg" x="170" y="240" width="8" height="108" rx="2" />
        <rect className="scene-desk-leg" x="350" y="240" width="8" height="108" rx="2" />
        <rect className="scene-desk" x="150" y="232" width="226" height="10" rx="3" />

        {/* Monitor */}
        <rect className="scene-frame" x="282" y="204" width="10" height="30" />
        <rect className="scene-frame" x="262" y="228" width="50" height="6" rx="3" />
        <path className="scene-beam" d="M221 112 L221 196 L168 176 L160 138 Z" fill="url(#scene-beam)" />
        <rect className="scene-frame" x="214" y="98" width="146" height="108" rx="8" />
        <rect className="scene-screen" x="221" y="105" width="132" height="94" rx="4" />
        <g clipPath="url(#scene-screen-clip)">
          <circle className="scene-dot" cx="229" cy="113" r="2" />
          <circle className="scene-dot" cx="236" cy="113" r="2" />
          <circle className="scene-dot" cx="243" cy="113" r="2" />
          {CODE.map((line, i) => {
            let x = SCREEN_X + line.indent;
            return (
              <g className="scene-line" key={i} style={{ "--i": i } as CSSProperties}>
                {line.parts.map(([w, tone], j) => {
                  const rect = <rect key={j} className={`scene-code scene-code--${tone}`} x={x} y={SCREEN_Y + i * 10} width={w} height="4" rx="2" />;
                  x += w + 5;
                  return rect;
                })}
              </g>
            );
          })}
          <rect className="scene-caret" x={SCREEN_X + 14} y={SCREEN_Y + 70} width="5" height="6" rx="1" />
        </g>

        {/* Keyboard + mug */}
        <rect className="scene-keyboard" x="186" y="226" width="58" height="6" rx="2" />
        <g className="scene-steam">
          <path d="M332 202 q-5 -7 0 -14 q5 -7 0 -14" />
          <path d="M340 204 q-5 -7 0 -14 q5 -7 0 -14" />
        </g>
        <rect className="scene-mug" x="328" y="210" width="16" height="22" rx="3" />
        <path className="scene-mug-handle" d="M344 215 h4 a4 4 0 0 1 0 10 h-4" />

        {/* Chair */}
        <rect className="scene-chair" x="86" y="176" width="14" height="94" rx="7" transform="rotate(-6 93 223)" />
        <rect className="scene-chair-dark" x="128" y="270" width="8" height="60" />
        <rect className="scene-chair-dark" x="98" y="328" width="68" height="6" rx="3" />
        <circle className="scene-chair-dark" cx="104" cy="341" r="6" />
        <circle className="scene-chair-dark" cx="160" cy="341" r="6" />

        {/* Person — far arm (behind torso) */}
        <g className="scene-hand scene-hand--far">
          <path className="scene-arm scene-arm--far" d="M148 196 L172 222 L204 218" />
          <circle className="scene-skin" cx="208" cy="218" r="5.5" />
        </g>

        {/* Legs */}
        <path className="scene-pants" d="M110 244 L204 248 Q216 249 216 260 Q216 270 204 270 L110 268 Z" />
        <rect className="scene-pants" x="199" y="258" width="17" height="78" rx="6" />
        <rect className="scene-shoe" x="197" y="332" width="34" height="12" rx="6" />

        {/* Seat over the legs' back */}
        <rect className="scene-chair" x="92" y="262" width="80" height="10" rx="5" />

        {/* Torso + head */}
        <g className="scene-body">
          <path className="scene-hoodie" d="M104 262 C100 228 104 202 120 186 C134 173 160 176 164 196 C168 216 166 240 162 262 Z" />
          <rect className="scene-skin" x="144" y="166" width="13" height="18" rx="5" />
          <g className="scene-head">
            <circle className="scene-skin" cx="157" cy="152" r="21" />
            <path className="scene-skin" d="M176 150 l5 5 l-5 2 Z" />
            <path className="scene-hair" d="M135 154 C132 133 146 124 161 126 C173 127 181 134 180 144 C172 140 163 141 157 145 C153 152 151 160 147 170 C139 168 135 161 135 154 Z" />
            <circle className="scene-ear" cx="152" cy="156" r="4" />
            <circle className="scene-eye" cx="169" cy="150" r="1.8" />
            <path className="scene-glasses" d="M162 150 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M162 149 L152 147" />
          </g>
        </g>

        {/* Person — near arm */}
        <g className="scene-hand scene-hand--near">
          <path className="scene-arm" d="M138 194 L160 226 L194 224" />
          <circle className="scene-skin" cx="198" cy="224" r="5.5" />
        </g>

        {/* Floating chips */}
        <g data-depth="0.5">
          <g className="scene-float" style={{ "--f": 0 } as CSSProperties}>
            <rect className="scene-chip" x="34" y="72" width="70" height="32" rx="16" />
            <text className="scene-chip-text scene-chip-text--accent" x="69" y="93" textAnchor="middle">
              {"</>"}
            </text>
          </g>
        </g>
        <g data-depth="0.8">
          <g className="scene-float" style={{ "--f": 1 } as CSSProperties}>
            <rect className="scene-chip" x="290" y="30" width="82" height="52" rx="12" />
            {[0, 1, 2, 3].map((b) => (
              <rect
                key={b}
                className={`scene-bar${b === 3 ? " scene-bar--hi" : ""}`}
                style={{ "--b": b } as CSSProperties}
                x={304 + b * 15}
                y={46}
                width="9"
                height="26"
                rx="2"
              />
            ))}
          </g>
        </g>
        <g data-depth="0.65">
          <g className="scene-float" style={{ "--f": 2 } as CSSProperties}>
            <rect className="scene-chip" x="18" y="196" width="60" height="30" rx="15" />
            <path className="scene-spark" d="M34 203 l2.2 5.8 l5.8 2.2 l-5.8 2.2 l-2.2 5.8 l-2.2 -5.8 l-5.8 -2.2 l5.8 -2.2 Z" />
            <text className="scene-chip-text" x="57" y="216" textAnchor="middle">
              AI
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
