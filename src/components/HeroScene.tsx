import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Detailed illustration of a developer working at a desk, in a room with a
 * window (night in dark mode, daylight in light mode). Shading, screen glow
 * and soft contact shadows give it depth; CSS keyframes animate the typing,
 * code, blinking, steam and floating chips. Animations pause while the hero
 * is off-screen and are disabled for reduced motion.
 */

type Tone = "a" | "b" | "c" | "d";
const CODE: { indent: number; parts: [number, Tone][] }[] = [
  { indent: 0, parts: [[16, "b"], [28, "d"], [10, "a"]] },
  { indent: 8, parts: [[20, "a"], [38, "d"]] },
  { indent: 8, parts: [[12, "c"], [24, "b"], [16, "d"]] },
  { indent: 16, parts: [[30, "d"], [18, "a"]] },
  { indent: 16, parts: [[22, "b"], [28, "c"]] },
  { indent: 8, parts: [[12, "d"]] },
  { indent: 0, parts: [[8, "d"]] },
];
const SCREEN_X = 249;
const SCREEN_Y = 117;
const LINE = 9;

const stop = (offset: string, color: string, opacity?: number) => (
  <stop offset={offset} style={{ stopColor: color, stopOpacity: opacity ?? 1 }} />
);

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
          <linearGradient id="sc-wall" x1="0" y1="0" x2="0" y2="1">
            {stop("0", "var(--sc-wall-top)")}
            {stop("1", "var(--sc-wall-bottom)")}
          </linearGradient>
          <linearGradient id="sc-floor" x1="0" y1="0" x2="0" y2="1">
            {stop("0", "var(--sc-floor-top)")}
            {stop("1", "var(--sc-floor-bottom)")}
          </linearGradient>
          <linearGradient id="sc-glass" x1="0" y1="0" x2="0.4" y2="1">
            {stop("0", "var(--sc-glass-top)")}
            {stop("1", "var(--sc-glass-bottom)")}
          </linearGradient>
          <linearGradient id="sc-window-light" x1="0" y1="0" x2="1" y2="1">
            {stop("0", "var(--sc-window-light)", 0.55)}
            {stop("1", "var(--sc-window-light)", 0)}
          </linearGradient>
          <linearGradient id="sc-skin" x1="0" y1="0" x2="1" y2="0">
            {stop("0", "var(--sc-skin-shade)")}
            {stop("0.55", "var(--sc-skin)")}
            {stop("1", "var(--sc-skin-light)")}
          </linearGradient>
          <linearGradient id="sc-hair" x1="0" y1="0" x2="1" y2="1">
            {stop("0", "var(--sc-hair-light)")}
            {stop("0.6", "var(--sc-hair)")}
          </linearGradient>
          <linearGradient id="sc-hoodie" x1="0" y1="0" x2="1" y2="0">
            {stop("0", "var(--sc-hoodie-dark)")}
            {stop("0.6", "var(--sc-hoodie)")}
            {stop("1", "var(--sc-hoodie-light)")}
          </linearGradient>
          <linearGradient id="sc-sleeve" x1="0" y1="0" x2="1" y2="1">
            {stop("0", "var(--sc-hoodie)")}
            {stop("1", "var(--sc-hoodie-light)")}
          </linearGradient>
          <linearGradient id="sc-pants" x1="0" y1="0" x2="0" y2="1">
            {stop("0", "var(--sc-pants-light)")}
            {stop("1", "var(--sc-pants)")}
          </linearGradient>
          <linearGradient id="sc-wood" x1="0" y1="0" x2="0" y2="1">
            {stop("0", "var(--sc-wood-light)")}
            {stop("1", "var(--sc-wood)")}
          </linearGradient>
          <linearGradient id="sc-bezel" x1="0" y1="0" x2="0" y2="1">
            {stop("0", "#2c2c33")}
            {stop("1", "#141418")}
          </linearGradient>
          <linearGradient id="sc-screen" x1="0" y1="0" x2="0" y2="1">
            {stop("0", "#141a2c")}
            {stop("1", "#0b0e17")}
          </linearGradient>
          <linearGradient id="sc-chair" x1="0" y1="0" x2="1" y2="0">
            {stop("0", "#1f1f25")}
            {stop("1", "#3a3a43")}
          </linearGradient>
          <linearGradient id="sc-mug" x1="0" y1="0" x2="1" y2="0">
            {stop("0", "var(--sc-mug-dark)")}
            {stop("0.5", "var(--sc-mug)")}
            {stop("1", "var(--sc-mug-dark)")}
          </linearGradient>
          <linearGradient id="sc-pot" x1="0" y1="0" x2="1" y2="0">
            {stop("0", "#a9583d")}
            {stop("0.5", "#c8714f")}
            {stop("1", "#8e4630")}
          </linearGradient>
          <linearGradient id="sc-leaf" x1="0" y1="0" x2="1" y2="1">
            {stop("0", "#5fbf8f")}
            {stop("1", "#2f7a5a")}
          </linearGradient>
          <linearGradient id="sc-screen-gloss" x1="0" y1="0" x2="1" y2="1">
            {stop("0", "#ffffff", 0.07)}
            {stop("0.5", "#ffffff", 0)}
          </linearGradient>
          <radialGradient id="sc-screenlight" cx="0.5" cy="0.5" r="0.5">
            {stop("0", "var(--sc-screenlight)", 0.55)}
            {stop("1", "var(--sc-screenlight)", 0)}
          </radialGradient>
          <radialGradient id="sc-halo" cx="62%" cy="38%" r="60%">
            {stop("0", "var(--sc-halo)")}
            {stop("1", "var(--sc-halo)", 0)}
          </radialGradient>
          <filter id="sc-blur" x="-20%" y="-200%" width="140%" height="500%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
          <filter id="sc-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <clipPath id="sc-room">
            <circle cx="200" cy="198" r="172" />
          </clipPath>
          <clipPath id="sc-screen-clip">
            <rect x="241" y="101" width="126" height="82" rx="2" />
          </clipPath>
        </defs>

        {/* ---------- Room ---------- */}
        <circle className="scene-orbit" cx="200" cy="198" r="188" />
        <g clipPath="url(#sc-room)">
          <rect x="20" y="20" width="360" height="360" fill="url(#sc-wall)" />
          <circle cx="200" cy="198" r="172" fill="url(#sc-halo)" />
          {/* Window */}
          <rect className="scene-window-frame" x="44" y="62" width="104" height="138" rx="4" />
          <rect x="50" y="68" width="92" height="126" rx="2" fill="url(#sc-glass)" />
          <g className="scene-window-sky">
            <circle cx="118" cy="92" r="9" className="scene-moon" />
            <circle cx="66" cy="84" r="1" />
            <circle cx="88" cy="104" r="0.8" />
            <circle cx="132" cy="122" r="0.9" />
            <circle cx="74" cy="128" r="0.7" />
          </g>
          <path className="scene-window-bars" d="M95 68 V194 M50 130 H142" />
          <rect className="scene-sill" x="38" y="198" width="116" height="6" rx="2" />
          <path className="scene-window-beam" d="M50 200 L142 200 L230 348 L40 348 Z" fill="url(#sc-window-light)" />
          {/* Floor */}
          <rect x="20" y="318" width="360" height="62" fill="url(#sc-floor)" />
          <path className="scene-skirting" d="M20 318 H380" />
        </g>

        {/* Contact shadows */}
        <g className="scene-shadows" filter="url(#sc-blur)">
          <ellipse cx="138" cy="344" rx="52" ry="5" />
          <ellipse cx="282" cy="347" rx="104" ry="4" />
          <ellipse cx="70" cy="348" rx="24" ry="3.5" />
        </g>

        {/* ---------- Plant ---------- */}
        <g className="scene-plant">
          <g className="scene-leaves">
            <path d="M68 306 C52 290 40 268 44 244 C58 258 68 280 70 304 Z" fill="url(#sc-leaf)" />
            <path d="M70 306 C66 280 70 252 86 232 C92 256 84 284 72 306 Z" fill="url(#sc-leaf)" />
            <path d="M72 306 C82 288 98 276 114 276 C106 292 90 302 74 308 Z" fill="url(#sc-leaf)" />
            <path d="M68 306 C58 296 46 292 32 294 C42 304 56 310 68 308 Z" fill="url(#sc-leaf)" />
            <path className="scene-leaf-vein" d="M68 304 C60 288 52 268 46 250 M71 304 C72 282 76 256 84 238 M74 306 C86 294 98 284 110 279" />
          </g>
          <path d="M52 306 H92 L86 346 H58 Z" fill="url(#sc-pot)" />
          <rect x="50" y="303" width="44" height="6" rx="2" fill="#b9644a" />
        </g>

        {/* ---------- Desk ---------- */}
        <rect className="scene-desk-leg" x="190" y="248" width="6" height="98" rx="2" />
        <rect className="scene-desk-leg" x="362" y="248" width="6" height="98" rx="2" />
        <rect className="scene-desk-leg" x="190" y="300" width="178" height="4" rx="2" opacity="0.6" />
        <path className="scene-cable" d="M306 236 C310 262 300 282 312 300" />

        {/* Monitor */}
        <path className="scene-stand" d="M299 190 H309 L312 234 H302 Z" />
        <ellipse className="scene-stand" cx="306" cy="236.5" rx="24" ry="3" />
        <rect x="236" y="96" width="136" height="96" rx="6" fill="url(#sc-bezel)" />
        <rect x="241" y="101" width="126" height="82" rx="2" fill="url(#sc-screen)" />
        <g clipPath="url(#sc-screen-clip)">
          <rect x="241" y="101" width="126" height="10" fill="#1a2135" />
          <circle cx="248" cy="106" r="1.6" fill="#ff5f57" />
          <circle cx="254" cy="106" r="1.6" fill="#febc2e" />
          <circle cx="260" cy="106" r="1.6" fill="#28c840" />
          <rect x="241" y="111" width="18" height="72" fill="#111626" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="245" y={116 + i * 8} width="10" height="3" rx="1.5" fill="#2a3350" />
          ))}
          {CODE.map((line, i) => {
            let x = SCREEN_X + 14 + line.indent;
            return (
              <g className="scene-line" key={i} style={{ "--i": i } as CSSProperties}>
                <rect x={SCREEN_X + 13 - 9} y={SCREEN_Y + i * LINE} width="5" height="3" rx="1" fill="#2d3550" />
                {line.parts.map(([w, tone], j) => {
                  const rect = <rect key={j} className={`scene-code scene-code--${tone}`} x={x} y={SCREEN_Y + i * LINE} width={w} height="3.4" rx="1.7" />;
                  x += w + 4;
                  return rect;
                })}
              </g>
            );
          })}
          <rect className="scene-caret" x={SCREEN_X + 26} y={SCREEN_Y + 7 * LINE - 1} width="4" height="6" rx="1" />
          <rect x="241" y="101" width="126" height="82" fill="url(#sc-screen-gloss)" className="scene-gloss" />
        </g>
        <circle cx="304" cy="187.5" r="1.4" fill="#3a3a44" />

        {/* Desk top (drawn after legs, before items) */}
        <path d="M176 236 H380 L380 240 H176 Z" fill="var(--sc-wood-top)" />
        <rect x="176" y="240" width="204" height="9" rx="1.5" fill="url(#sc-wood)" />

        {/* Keyboard + mug */}
        <path className="scene-keyboard" d="M212 236 L270 236 L268 232.5 L214 232.5 Z" />
        <path className="scene-keys" d="M217 234.2 H266" />
        <g className="scene-steam">
          <path d="M349 214 q-4 -6 0 -12 q4 -6 0 -12" />
          <path d="M356 216 q-4 -6 0 -12 q4 -6 0 -12" />
        </g>
        <path d="M344 218 H362 L360 236 H346 Z" fill="url(#sc-mug)" />
        <path className="scene-mug-handle" d="M361 222 h3 a4.5 4.5 0 0 1 0 9 h-3.6" />
        <ellipse cx="353" cy="218" rx="9" ry="1.6" fill="#3b2418" />

        {/* ---------- Chair (back) ---------- */}
        <rect x="88" y="182" width="18" height="96" rx="9" fill="url(#sc-chair)" transform="rotate(-8 97 230)" />
        <path className="scene-chair-dark" d="M108 270 L122 284" strokeWidth="6" />

        {/* ---------- Person ---------- */}
        {/* far leg */}
        <path className="scene-pants-far" d="M206 272 L220 272 L228 332 L214 334 Z" />
        <path className="scene-shoe-far" d="M212 330 L234 328 C242 328 248 333 248 339 L248 342 L212 342 Z" />

        {/* far arm */}
        <g className="scene-hand scene-hand--far">
          <path className="scene-sleeve-far" d="M150 192 C146 212 152 234 162 243 C166 246 172 246 176 245 L224 237 L223 227 L180 229 C176 216 170 202 166 192 Z" />
          <path className="scene-hand-far" d="M223 226 C230 223 240 224 246 228 C248 230 247 233 244 233 L242 237 C240 238 238 237 238 235 L236 237 C234 238 232 237 232 235 L224 237 Z" />
        </g>

        {/* torso */}
        <g className="scene-body">
          <path d="M152 180 C134 186 120 198 114 220 C109 238 108 256 110 274 L178 274 C180 256 182 236 182 214 C182 196 178 184 170 178 Z" fill="url(#sc-hoodie)" className="scene-hoodie" />
          <path className="scene-fold" d="M122 236 C134 240 150 240 164 236 M118 258 C134 262 156 262 172 258" />
          <path className="scene-hood" d="M154 176 C140 170 128 176 124 190 C134 188 146 186 156 184 Z" />
          <path className="scene-drawstring" d="M174 186 L176 206 M170 188 L171 204" />

          {/* neck + head */}
          <path d="M152 166 L168 166 L170 184 L152 186 Z" fill="url(#sc-skin)" />
          <g className="scene-head">
            <path
              d="M150 170 C146 160 142 150 142 140 C142 124 154 114 168 116 C178 117 184 124 185 134 C185 137 186 139 188 142 L192 150 C192 152 190 153 187 153 C188 155 188 156 186 157 C188 159 187 160 185 160 C186 163 184 166 179 167 C174 168 170 168 168 170 Z"
              fill="url(#sc-skin)"
            />
            <path className="scene-jaw" d="M168 170 C172 167 176 166 179 167 C176 170 172 172 168 172 Z" />
            <path className="scene-lips" d="M186 156.5 L183 157" />
            <path d="M140 146 C136 128 146 110 166 110 C180 110 190 118 189 130 C184 124 176 122 170 124 C166 128 164 134 162 140 C158 138 154 140 152 146 C150 152 150 158 151 164 C146 162 141 156 140 146 Z" fill="url(#sc-hair)" />
            <path className="scene-hair-strand" d="M150 118 C160 114 172 114 182 120 M146 128 C150 122 158 118 166 118" />
            <ellipse className="scene-ear" cx="158" cy="146" rx="4.2" ry="6.6" />
            <path className="scene-ear-inner" d="M158 142 C160 144 160 148 158 150" />
            <path className="scene-brow" d="M174 132.5 C177 131 181 131 184 132.5" />
            <g className="scene-eye">
              <path d="M177 138.5 C179 137 182 137 184 138.6 C182 140 179 140 177 138.5 Z" fill="#fbf8f4" />
              <circle cx="181.4" cy="138.7" r="1.3" fill="#2a1d16" />
            </g>
          </g>
        </g>

        {/* chair seat + legs + base */}
        <rect x="96" y="280" width="88" height="12" rx="6" fill="url(#sc-chair)" />
        <rect className="scene-chair-metal" x="134" y="292" width="8" height="32" rx="2" />
        <path className="scene-chair-metal" d="M104 330 L174 330 L172 326 L106 326 Z" />
        <circle className="scene-caster" cx="108" cy="337" r="5.5" />
        <circle className="scene-caster" cx="170" cy="337" r="5.5" />
        <circle className="scene-caster" cx="139" cy="338" r="5" />

        {/* near leg */}
        <path d="M110 268 C110 282 116 290 128 290 L206 288 C216 288 222 282 222 274 C222 266 216 262 206 262 L130 260 Z" fill="url(#sc-pants)" />
        <path d="M204 276 L220 276 L224 334 L208 336 Z" fill="url(#sc-pants)" />
        <path className="scene-pants-seam" d="M130 266 C160 268 190 268 210 266" />
        <path className="scene-shoe" d="M202 332 L228 330 C238 330 244 335 244 341 L244 345 L202 345 Z" />
        <path className="scene-sole" d="M202 342 H244" />

        {/* armrest */}
        <rect className="scene-chair-metal" x="146" y="262" width="5" height="20" rx="2" />
        <rect x="132" y="256" width="44" height="7" rx="3.5" fill="url(#sc-chair)" />

        {/* near arm */}
        <g className="scene-hand scene-hand--near">
          <path d="M138 190 C134 210 140 234 152 246 C156 249 162 249 166 248 L214 240 L213 229 L170 232 C166 220 162 204 160 192 Z" fill="url(#sc-sleeve)" />
          <path className="scene-fold" d="M146 222 C150 226 154 230 156 236 M180 233 L182 242" />
          <path className="scene-cuff" d="M206 228.5 L214 228 L215 240 L207 241 Z" />
          <path d="M213 229 C220 226 230 227 236 231 C238 233 237 236 234 236 L232 240 C230 241 228 240 228 238 L226 240 C224 241 222 240 222 238 L214 240 Z" fill="url(#sc-skin)" />
          <path className="scene-knuckle" d="M222 231 C226 230 230 231 233 233" />
        </g>

        {/* Screen light falling on the face, hands and desk */}
        <circle className="scene-screenlight" cx="238" cy="170" r="96" fill="url(#sc-screenlight)" />

        {/* ---------- Floating chips ---------- */}
        <g data-depth="0.5">
          <g className="scene-float" style={{ "--f": 0 } as CSSProperties}>
            <rect className="scene-chip" x="196" y="28" width="70" height="32" rx="16" />
            <text className="scene-chip-text scene-chip-text--accent" x="231" y="49" textAnchor="middle">
              {"</>"}
            </text>
          </g>
        </g>
        <g data-depth="0.8">
          <g className="scene-float" style={{ "--f": 1 } as CSSProperties}>
            <rect className="scene-chip" x="300" y="30" width="80" height="50" rx="12" />
            {[0, 1, 2, 3].map((b) => (
              <rect
                key={b}
                className={`scene-bar${b === 3 ? " scene-bar--hi" : ""}`}
                style={{ "--b": b } as CSSProperties}
                x={313 + b * 15}
                y={45}
                width="9"
                height="24"
                rx="2"
              />
            ))}
          </g>
        </g>
        <g data-depth="0.65">
          <g className="scene-float" style={{ "--f": 2 } as CSSProperties}>
            <rect className="scene-chip" x="4" y="214" width="60" height="30" rx="15" />
            <path className="scene-spark" d="M20 221 l2.2 5.8 l5.8 2.2 l-5.8 2.2 l-2.2 5.8 l-2.2 -5.8 l-5.8 -2.2 l5.8 -2.2 Z" />
            <text className="scene-chip-text" x="43" y="234" textAnchor="middle">
              AI
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
