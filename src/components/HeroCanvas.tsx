import { useEffect, useRef, useState, type RefObject } from "react";
import { prefersReducedMotion } from "../lib/motion";
import { getTheme } from "../lib/theme";

/**
 * A raymarched, noise-displaced sphere rendered with a single fragment
 * shader. No 3D library: the whole effect is ~3 KB of GLSL.
 *
 * Performance guards:
 *  - rendered below device resolution (capped DPR)
 *  - analytic bounding-sphere test skips pixels that cannot hit the blob
 *  - paused when the hero is off-screen or the tab is hidden
 *  - a single still frame when the user prefers reduced motion
 */

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uFade;
uniform vec2 uCenter;
uniform float uScale;
uniform float uLight;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float displacement(vec3 p) {
  float t = uTime * 0.35;
  float d = sin(p.x * 2.1 + t) * sin(p.y * 2.4 + t * 1.3) * sin(p.z * 2.0 + t * 0.8);
  d += 0.5 * sin(p.x * 4.3 - t * 1.1) * sin(p.y * 3.7 + t * 0.6) * sin(p.z * 4.1 + t);
  return d;
}

float map(vec3 p) {
  p.xz *= rot(uTime * 0.12 + uMouse.x * 0.9);
  p.yz *= rot(uMouse.y * 0.7);
  return length(p) - 1.0 + displacement(p) * 0.16;
}

vec3 normalAt(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float h = 0.0015;
  return normalize(
    k.xyy * map(p + k.xyy * h) + k.yyx * map(p + k.yyx * h) +
    k.yxy * map(p + k.yxy * h) + k.xxx * map(p + k.xxx * h));
}

vec3 palette(float t) {
  vec3 a = vec3(0.42, 0.34, 0.40);
  vec3 b = vec3(0.45, 0.35, 0.40);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.02, 0.18, 0.45);
  return a + b * cos(6.28318 * (c * t + d));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  uv = (uv - uCenter) / uScale;

  vec3 ro = vec3(0.0, 0.0, 3.4);
  vec3 rd = normalize(vec3(uv, -1.75));

  // Soft halo from the ray's closest approach to the origin.
  float closest = length(cross(ro, rd));
  vec3 halo = vec3(1.0, 0.42, 0.24) * exp(-3.2 * max(closest - 0.95, 0.0)) * 0.22;
  halo += vec3(0.48, 0.58, 1.0) * exp(-1.6 * max(closest - 1.0, 0.0)) * 0.08;

  // Bounding sphere (radius 1.3) — miss means background only.
  float glow = clamp(max(halo.r, max(halo.g, halo.b)), 0.0, 1.0);
  // On a light page an additive glow vanishes, so emit a tinted, alpha-blended haze.
  vec4 bg = uLight > 0.5
    ? vec4(normalize(halo + 1e-4) * 0.9 * glow * 1.6, glow * 1.6) * uFade
    : vec4(halo, glow) * uFade;

  float b = dot(ro, rd);
  float c = dot(ro, ro) - 1.69;
  float h = b * b - c;
  if (h < 0.0) {
    gl_FragColor = bg;
    return;
  }

  float t = -b - sqrt(h);
  float tMax = -b + sqrt(h);
  bool hit = false;
  for (int i = 0; i < 56; i++) {
    float d = map(ro + rd * t);
    if (d < 0.0015) { hit = true; break; }
    t += d * 0.8;
    if (t > tMax) break;
  }

  if (!hit) {
    gl_FragColor = bg;
    return;
  }

  vec3 p = ro + rd * t;
  vec3 n = normalAt(p);
  vec3 v = -rd;
  float fres = pow(1.0 - max(dot(n, v), 0.0), 2.6);

  vec3 warm = normalize(vec3(0.9, 0.6, 0.7));
  vec3 cool = normalize(vec3(-0.9, -0.3, 0.4));
  float diffWarm = max(dot(n, warm), 0.0);
  float diffCool = max(dot(n, cool), 0.0);
  float spec = pow(max(dot(reflect(-warm, n), v), 0.0), 48.0);

  vec3 iri = palette(fres * 0.9 + dot(n, vec3(0.3, 0.5, 0.2)) * 0.35 + uTime * 0.03);
  vec3 col;
  if (uLight > 0.5) {
    // Pearl finish: soft key light on a warm white body, iridescent rim.
    float key = max(dot(n, normalize(vec3(0.35, 0.75, 0.55))), 0.0);
    col = vec3(0.86, 0.83, 0.8) * (0.62 + 0.38 * key);
    col = mix(col, iri * 0.95, clamp(fres * 1.1, 0.0, 1.0));
    col += vec3(1.0, 0.45, 0.25) * diffWarm * 0.12;
    col -= vec3(0.16, 0.12, 0.02) * diffCool * 0.35;
    col += vec3(1.0) * spec * 0.55;
    col = clamp(col, 0.0, 1.0);
  } else {
    col = vec3(0.025, 0.026, 0.035);
    col += iri * fres * 1.15;
    col += vec3(1.0, 0.42, 0.22) * diffWarm * 0.32;
    col += vec3(0.42, 0.52, 1.0) * diffCool * 0.22;
    col += vec3(1.0, 0.88, 0.8) * spec * 0.9;
    col = col / (col + 0.85) * 1.25;
  }

  vec4 surface = vec4(col * uFade, uFade);
  // Feather the silhouette into the haze so the edge reads smooth on a light page.
  gl_FragColor = uLight > 0.5 ? mix(bg, surface, smoothstep(0.0, 0.22, max(dot(n, v), 0.0))) : surface;
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Screen-space radius of the blob at scale 1, including its widest bulge. */
const BLOB_EXTENT = 0.66;

export default function HeroCanvas({ anchorRef, ready }: { anchorRef: RefObject<HTMLElement | null>; ready: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redrawRef = useRef<() => void>(() => {});
  const [fallback, setFallback] = useState(false);

  // Once the layout slot exists, keep the object fitted to it as it resizes.
  useEffect(() => {
    const anchor = anchorRef.current;
    if (!ready || !anchor) return;
    const observer = new ResizeObserver(() => redrawRef.current());
    observer.observe(anchor);
    redrawRef.current();
    return () => observer.disconnect();
  }, [ready, anchorRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!gl) {
      setFallback(true);
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(program, "uRes"),
      time: gl.getUniformLocation(program, "uTime"),
      mouse: gl.getUniformLocation(program, "uMouse"),
      fade: gl.getUniformLocation(program, "uFade"),
      center: gl.getUniformLocation(program, "uCenter"),
      scale: gl.getUniformLocation(program, "uScale"),
      light: gl.getUniformLocation(program, "uLight"),
    };

    const reduce = prefersReducedMotion();
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let fade = reduce ? 1 : 0;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let running = false;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };

    const draw = (now: number) => {
      const aspect = width / height;
      const wide = aspect > 1.15;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      if (!reduce) fade = Math.min(1, fade + 0.012);
      gl.uniform2f(u.res, width, height);
      gl.uniform1f(u.time, reduce ? 12 : (now - start) / 1000);
      gl.uniform2f(u.mouse, mouse.x, mouse.y);
      gl.uniform1f(u.fade, fade);
      gl.uniform1f(u.light, getTheme() === "light" ? 1 : 0);
      // Fit the object inside the reserved layout slot so it never sits under text.
      let center: [number, number] = [wide ? Math.min(aspect * 0.5 - 0.42, 0.5) : 0, 0.1];
      let scale = 0.55;
      const anchor = anchorRef.current;
      if (anchor) {
        const c = canvas.getBoundingClientRect();
        const a = anchor.getBoundingClientRect();
        if (a.width > 0 && a.height > 0 && c.height > 0) {
          center = [
            (a.left + a.width / 2 - c.left) / c.height - c.width / c.height / 2,
            0.5 - (a.top + a.height / 2 - c.top) / c.height,
          ];
          scale = Math.min(a.width, a.height) / 2 / c.height / BLOB_EXTENT;
        }
      }
      gl.uniform2f(u.center, center[0], center[1]);
      gl.uniform1f(u.scale, scale);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const play = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const onPointer = (event: PointerEvent) => {
      mouse.tx = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onVisibility = () => (document.hidden ? pause() : play());

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else pause();
    });
    observer.observe(canvas);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!running) draw(performance.now());
    });
    resizeObserver.observe(canvas);

    // Re-render a paused or static frame when the theme changes.
    const themeObserver = new MutationObserver(() => {
      if (!running) draw(performance.now());
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    redrawRef.current = () => {
      if (!running) draw(performance.now());
    };
    resize();
    draw(performance.now());
    play();
    if (!reduce) window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      pause();
      observer.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  if (fallback) return <div className="hero-canvas hero-canvas--fallback" aria-hidden="true" />;
  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
