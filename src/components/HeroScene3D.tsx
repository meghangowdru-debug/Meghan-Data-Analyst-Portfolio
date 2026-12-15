import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "../lib/motion";
import { useTheme } from "../lib/theme";

/**
 * Real-time 3D hero: a stylised developer typing at a desk with a glowing
 * monitor of live code, floating neon shapes and soft studio lighting.
 * Everything is built from primitives (no model downloads) and the
 * environment light is generated locally, so nothing is fetched at runtime.
 */

type Palette = {
  platform: string;
  desk: string;
  deskLeg: string;
  hoodie: string;
  skin: string;
  hair: string;
  pants: string;
  chair: string;
  shoe: string;
  frame: string;
  plant: string;
  pot: string;
  mug: string;
  violet: string;
  cyan: string;
  pink: string;
};

const PALETTES: Record<"dark" | "light", Palette> = {
  dark: {
    platform: "#1a1630",
    desk: "#2a2540",
    deskLeg: "#3a3456",
    hoodie: "#7c5cff",
    skin: "#d79c78",
    hair: "#1b1420",
    pants: "#232a4a",
    chair: "#16131f",
    shoe: "#f1effa",
    frame: "#0f0d18",
    plant: "#34d399",
    pot: "#f472b6",
    mug: "#22d3ee",
    violet: "#a78bfa",
    cyan: "#22d3ee",
    pink: "#f472b6",
  },
  light: {
    platform: "#e9e5f7",
    desk: "#ffffff",
    deskLeg: "#cfc8e6",
    hoodie: "#7c5cff",
    skin: "#d79c78",
    hair: "#1b1420",
    pants: "#2b3360",
    chair: "#2a2540",
    shoe: "#ffffff",
    frame: "#16131f",
    plant: "#10b981",
    pot: "#f472b6",
    mug: "#06b6d4",
    violet: "#8b5cf6",
    cyan: "#06b6d4",
    pink: "#ec4899",
  },
};

/* ---------- Live code on the monitor (canvas texture) ---------- */
const CODE_LINES: [number, string][][] = [
  [[60, "#c084fc"], [90, "#67e8f9"], [40, "#f5f3ff"]],
  [[30, "#f5f3ff"], [120, "#f9a8d4"]],
  [[30, "#f5f3ff"], [70, "#67e8f9"], [110, "#a5b4fc"]],
  [[60, "#f5f3ff"], [90, "#fcd34d"], [50, "#f9a8d4"]],
  [[60, "#f5f3ff"], [140, "#86efac"]],
  [[30, "#f5f3ff"], [60, "#c084fc"], [80, "#67e8f9"]],
  [[0, ""], [40, "#f5f3ff"]],
  [[60, "#c084fc"], [100, "#67e8f9"], [60, "#fcd34d"]],
  [[30, "#f5f3ff"], [150, "#86efac"]],
  [[0, ""], [40, "#f5f3ff"]],
];

function useCodeTexture(animate: boolean) {
  const state = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 384;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { canvas, texture, ctx: canvas.getContext("2d")!, progress: animate ? 0 : 999, acc: 0 };
  }, [animate]);

  const draw = () => {
    const { ctx, canvas, texture } = state;
    ctx.fillStyle = "#0c0a18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // window bar
    ctx.fillStyle = "#17142a";
    ctx.fillRect(0, 0, canvas.width, 34);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(22 + i * 20, 17, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    // sidebar
    ctx.fillStyle = "#110f20";
    ctx.fillRect(0, 34, 120, canvas.height - 34);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i === 1 ? "#7c5cff" : "#2a2545";
      ctx.fillRect(18, 58 + i * 30, 80 - (i % 3) * 14, 10);
    }
    // code
    let budget = state.progress;
    CODE_LINES.forEach((line, row) => {
      let x = 150;
      const y = 56 + row * 30;
      ctx.fillStyle = "#3b3560";
      ctx.fillRect(132, y, 8, 10);
      line.forEach(([w, color], idx) => {
        if (idx === 0 && !color) {
          x += 30;
          return;
        }
        const shown = Math.max(0, Math.min(w, budget));
        budget -= w;
        if (shown > 0) {
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.92;
          ctx.beginPath();
          ctx.roundRect(x, y, shown, 10, 5);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        x += w + 12;
      });
    });
    texture.needsUpdate = true;
  };

  useFrame((_, delta) => {
    if (!animate) return;
    state.acc += delta;
    if (state.acc < 0.05) return;
    state.acc = 0;
    state.progress += 9;
    if (state.progress > 1500) state.progress = 0;
    draw();
  });

  useEffect(() => {
    draw();
    return () => state.texture.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return state.texture;
}

/* ---------- Helpers ---------- */
const up = new THREE.Vector3(0, 1, 0);
function Limb({ from, to, radius, color }: { from: [number, number, number]; to: [number, number, number]; radius: number; color: string }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const len = dir.length();
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(up, dir.normalize()),
      length: len,
    };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion} castShadow>
      <capsuleGeometry args={[radius, length, 6, 14]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  );
}

function Clay({ color, roughness = 0.5, metalness = 0, emissive, emissiveIntensity = 0 }: { color: string; roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number }) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} emissive={emissive ?? "#000000"} emissiveIntensity={emissiveIntensity} />;
}

/* ---------- The developer ---------- */
function Developer({ p, animate }: { p: Palette; animate: boolean }) {
  const head = useRef<THREE.Group>(null);
  const handL = useRef<THREE.Group>(null);
  const handR = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    if (head.current) {
      head.current.rotation.x = -0.08 + Math.sin(t * 0.9) * 0.04;
      head.current.rotation.y = Math.sin(t * 0.45) * 0.12;
    }
    if (handL.current) handL.current.position.y = Math.max(0, Math.sin(t * 16)) * 0.012;
    if (handR.current) handR.current.position.y = Math.max(0, Math.sin(t * 16 + 2)) * 0.012;
    if (torso.current) torso.current.scale.y = 1 + Math.sin(t * 1.6) * 0.008;
  });

  return (
    <group position={[0, 0, 0.48]}>
      {/* legs */}
      <Limb from={[-0.11, 0.53, 0]} to={[-0.12, 0.53, -0.36]} radius={0.075} color={p.pants} />
      <Limb from={[0.11, 0.53, 0]} to={[0.12, 0.53, -0.36]} radius={0.075} color={p.pants} />
      <Limb from={[-0.12, 0.5, -0.38]} to={[-0.12, 0.1, -0.42]} radius={0.065} color={p.pants} />
      <Limb from={[0.12, 0.5, -0.38]} to={[0.12, 0.1, -0.42]} radius={0.065} color={p.pants} />
      <RoundedBox args={[0.13, 0.08, 0.24]} radius={0.035} position={[-0.12, 0.05, -0.48]} castShadow>
        <Clay color={p.shoe} />
      </RoundedBox>
      <RoundedBox args={[0.13, 0.08, 0.24]} radius={0.035} position={[0.12, 0.05, -0.48]} castShadow>
        <Clay color={p.shoe} />
      </RoundedBox>

      {/* torso (hoodie) */}
      <group ref={torso} position={[0, 0.56, 0]}>
        <mesh position={[0, 0.27, -0.02]} rotation={[-0.12, 0, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.3, 8, 20]} />
          <Clay color={p.hoodie} roughness={0.7} />
        </mesh>
        {/* hood bunched at the neck */}
        <mesh position={[0, 0.5, 0.06]} castShadow>
          <torusGeometry args={[0.11, 0.045, 10, 24]} />
          <Clay color={p.hoodie} roughness={0.75} />
        </mesh>
      </group>

      {/* arms reaching the keyboard */}
      <group ref={handL}>
        <Limb from={[-0.22, 1.0, -0.02]} to={[-0.26, 0.8, -0.2]} radius={0.06} color={p.hoodie} />
        <Limb from={[-0.26, 0.8, -0.2]} to={[-0.13, 0.83, -0.52]} radius={0.055} color={p.hoodie} />
        <mesh position={[-0.12, 0.83, -0.58]} castShadow>
          <sphereGeometry args={[0.05, 16, 12]} />
          <Clay color={p.skin} />
        </mesh>
      </group>
      <group ref={handR}>
        <Limb from={[0.22, 1.0, -0.02]} to={[0.26, 0.8, -0.2]} radius={0.06} color={p.hoodie} />
        <Limb from={[0.26, 0.8, -0.2]} to={[0.13, 0.83, -0.52]} radius={0.055} color={p.hoodie} />
        <mesh position={[0.12, 0.83, -0.58]} castShadow>
          <sphereGeometry args={[0.05, 16, 12]} />
          <Clay color={p.skin} />
        </mesh>
      </group>

      {/* head */}
      <group ref={head} position={[0, 1.2, -0.03]}>
        <mesh position={[0, -0.12, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 0.1, 14]} />
          <Clay color={p.skin} />
        </mesh>
        <mesh castShadow>
          <sphereGeometry args={[0.15, 32, 24]} />
          <Clay color={p.skin} roughness={0.45} />
        </mesh>
        {/* hair: cap over the back and top */}
        <mesh position={[0, 0.03, 0.015]} rotation={[0.35, 0, 0]} castShadow>
          <sphereGeometry args={[0.158, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <Clay color={p.hair} roughness={0.8} />
        </mesh>
        <mesh position={[-0.148, -0.01, 0]} castShadow>
          <sphereGeometry args={[0.035, 12, 10]} />
          <Clay color={p.skin} />
        </mesh>
        <mesh position={[0.148, -0.01, 0]} castShadow>
          <sphereGeometry args={[0.035, 12, 10]} />
          <Clay color={p.skin} />
        </mesh>
        {/* headphones */}
        <mesh position={[0, 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.17, 0.014, 8, 32, Math.PI]} />
          <Clay color={p.frame} roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[-0.165, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.055, 0.04, 20]} />
          <Clay color={p.violet} emissive={p.violet} emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0.165, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.055, 0.04, 20]} />
          <Clay color={p.violet} emissive={p.violet} emissiveIntensity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Furniture ---------- */
function Desk({ p, animate }: { p: Palette; animate: boolean }) {
  const code = useCodeTexture(animate);
  const glow = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (animate && glow.current) glow.current.intensity = 1.6 + Math.sin(clock.elapsedTime * 3) * 0.12;
  });
  return (
    <group position={[0, 0, -0.32]}>
      {/* top + legs */}
      <RoundedBox args={[1.8, 0.06, 0.8]} radius={0.025} position={[0, 0.76, 0]} castShadow receiveShadow>
        <Clay color={p.desk} roughness={0.4} />
      </RoundedBox>
      {[
        [-0.82, -0.34],
        [0.82, -0.34],
        [-0.82, 0.34],
        [0.82, 0.34],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.37, z]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.74, 12]} />
          <Clay color={p.deskLeg} metalness={0.3} roughness={0.4} />
        </mesh>
      ))}

      {/* monitor */}
      <group position={[0, 0.79, -0.22]}>
        <RoundedBox args={[0.34, 0.025, 0.2]} radius={0.01} position={[0, 0.012, 0]} castShadow>
          <Clay color={p.frame} metalness={0.5} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.17, -0.03]} castShadow>
          <boxGeometry args={[0.05, 0.32, 0.03]} />
          <Clay color={p.frame} metalness={0.5} roughness={0.35} />
        </mesh>
        <RoundedBox args={[1.12, 0.66, 0.04]} radius={0.02} position={[0, 0.5, 0]} castShadow>
          <Clay color={p.frame} metalness={0.3} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.5, 0.0215]}>
          <planeGeometry args={[1.06, 0.6]} />
          <meshBasicMaterial map={code} toneMapped={false} />
        </mesh>
        <pointLight ref={glow} position={[0, 0.5, 0.35]} color={p.violet} intensity={1.6} distance={2.2} />
      </group>

      {/* keyboard + mouse */}
      <RoundedBox args={[0.52, 0.025, 0.16]} radius={0.01} position={[0, 0.8, 0.12]} castShadow>
        <Clay color={p.frame} roughness={0.45} />
      </RoundedBox>
      <mesh position={[0, 0.814, 0.12]}>
        <planeGeometry args={[0.48, 0.12]} />
        <meshStandardMaterial color={p.violet} emissive={p.violet} emissiveIntensity={0.5} transparent opacity={0.35} />
      </mesh>
      <RoundedBox args={[0.07, 0.03, 0.11]} radius={0.015} position={[0.42, 0.8, 0.14]} castShadow>
        <Clay color={p.frame} roughness={0.45} />
      </RoundedBox>

      {/* mug */}
      <group position={[-0.62, 0.79, 0.08]}>
        <mesh position={[0, 0.07, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.045, 0.14, 24]} />
          <Clay color={p.mug} roughness={0.35} />
        </mesh>
        <mesh position={[0.06, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.03, 0.01, 8, 16]} />
          <Clay color={p.mug} roughness={0.35} />
        </mesh>
      </group>

      {/* desk lamp */}
      <group position={[0.7, 0.79, -0.2]}>
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, 0.03, 20]} />
          <Clay color={p.frame} metalness={0.4} roughness={0.35} />
        </mesh>
        <Limb from={[0, 0.03, 0]} to={[-0.05, 0.38, 0.02]} radius={0.012} color={p.frame} />
        <Limb from={[-0.05, 0.38, 0.02]} to={[-0.2, 0.44, 0.1]} radius={0.012} color={p.frame} />
        <mesh position={[-0.22, 0.42, 0.11]} rotation={[0.4, 0, 0.5]}>
          <coneGeometry args={[0.07, 0.1, 20, 1, true]} />
          <meshStandardMaterial color={p.frame} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.235, 0.385, 0.125]}>
          <sphereGeometry args={[0.03, 12, 10]} />
          <meshBasicMaterial color="#fff5d6" toneMapped={false} />
        </mesh>
        <pointLight position={[-0.24, 0.3, 0.14]} color="#ffd9a3" intensity={0.8} distance={1.4} />
      </group>
    </group>
  );
}

function Chair({ p }: { p: Palette }) {
  return (
    <group position={[0, 0, 0.5]}>
      <RoundedBox args={[0.5, 0.07, 0.48]} radius={0.03} position={[0, 0.46, 0]} castShadow>
        <Clay color={p.chair} roughness={0.6} />
      </RoundedBox>
      <RoundedBox args={[0.48, 0.62, 0.06]} radius={0.04} position={[0, 0.86, 0.24]} rotation={[0.12, 0, 0]} castShadow>
        <Clay color={p.chair} roughness={0.6} />
      </RoundedBox>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.4, 12]} />
        <Clay color={p.deskLeg} metalness={0.6} roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0.15, 0.05, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.018, 0.018, 0.3, 8]} />
              <Clay color={p.deskLeg} metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0.29, 0.03, 0]}>
              <sphereGeometry args={[0.03, 10, 8]} />
              <Clay color={p.frame} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Leaves({ p }: { p: Palette }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.08;
  });
  return (
    <group ref={ref} position={[1.18, 0.34, -0.35]}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0.1, 0.22, 0]} rotation={[0, 0, -0.5 - (i % 2) * 0.25]} scale={[0.05, 0.24, 0.02]} castShadow>
              <sphereGeometry args={[1, 14, 10]} />
              <Clay color={p.plant} roughness={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ---------- Floating neon shapes ---------- */
function Shapes({ p, animate }: { p: Palette; animate: boolean }) {
  const items: { pos: [number, number, number]; color: string; node: ReactNode; speed: number }[] = [
    { pos: [-1.55, 1.85, -0.7], color: p.violet, node: <icosahedronGeometry args={[0.2, 0]} />, speed: 1.4 },
    { pos: [1.55, 2.05, -0.4], color: p.cyan, node: <torusGeometry args={[0.16, 0.06, 16, 40]} />, speed: 1.1 },
    { pos: [-1.6, 0.85, 0.9], color: p.pink, node: <octahedronGeometry args={[0.15, 0]} />, speed: 1.7 },
    { pos: [1.4, 1.1, 1.0], color: p.violet, node: <torusKnotGeometry args={[0.09, 0.03, 80, 12]} />, speed: 1.3 },
    { pos: [0.05, 2.3, -0.9], color: p.cyan, node: <sphereGeometry args={[0.09, 24, 18]} />, speed: 2 },
  ];
  return (
    <>
      {items.map((item, i) => (
        <Float key={i} speed={animate ? item.speed : 0} rotationIntensity={animate ? 1.2 : 0} floatIntensity={animate ? 0.8 : 0}>
          <mesh position={item.pos} castShadow>
            {item.node}
            <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={0.55} roughness={0.2} metalness={0.3} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

/* ---------- Scene ---------- */
function Rig({ children, animate }: { children: ReactNode; animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.85, 0);
  }, [camera]);
  useFrame(({ pointer }, delta) => {
    if (!group.current || !animate) return;
    const k = 1 - Math.pow(0.002, delta);
    group.current.rotation.y += (pointer.x * 0.35 - 0.35 - group.current.rotation.y) * k;
    group.current.rotation.x += (-pointer.y * 0.06 - group.current.rotation.x) * k;
  });
  return (
    <group ref={group} rotation={[0, -0.35, 0]}>
      {children}
    </group>
  );
}

function Scene({ animate }: { animate: boolean }) {
  const theme = useTheme();
  const p = PALETTES[theme];
  return (
    <>
      <ambientLight intensity={theme === "light" ? 0.7 : 0.35} />
      <directionalLight
        position={[3, 5, 3]}
        intensity={theme === "light" ? 1.6 : 1.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-3, 2.5, 1]} color={p.cyan} intensity={theme === "light" ? 6 : 12} distance={8} />
      <pointLight position={[3, 1.5, -2]} color={p.pink} intensity={theme === "light" ? 4 : 9} distance={8} />

      <Rig animate={animate}>
        <RoundedBox args={[3.4, 0.16, 2.7]} radius={0.08} position={[0, -0.08, 0]} receiveShadow>
          <Clay color={p.platform} roughness={0.85} />
        </RoundedBox>
        <mesh position={[0, 0.002, 0.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.9, 48]} />
          <meshStandardMaterial color={p.violet} transparent opacity={theme === "light" ? 0.14 : 0.18} />
        </mesh>
        <Desk p={p} animate={animate} />
        <Chair p={p} />
        <Developer p={p} animate={animate} />
        <group>
          <mesh position={[1.18, 0.16, -0.35]} castShadow>
            <cylinderGeometry args={[0.15, 0.11, 0.32, 24]} />
            <Clay color={p.pot} roughness={0.45} />
          </mesh>
          <Leaves p={p} />
        </group>
        <Shapes p={p} animate={animate} />
        <ContactShadows position={[0, -0.159, 0]} opacity={theme === "light" ? 0.35 : 0.6} scale={6} blur={2.6} far={2} frames={1} />
      </Rig>

      <Environment resolution={128}>
        <Lightformer intensity={theme === "light" ? 2.4 : 1.2} position={[0, 4, 3]} scale={[8, 3, 1]} />
        <Lightformer intensity={1.5} color={p.violet} position={[-5, 1, -1]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} />
        <Lightformer intensity={1.2} color={p.cyan} position={[5, 1, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 4, 1]} />
      </Environment>
    </>
  );
}

export default function HeroScene3D() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const reduce = useMemo(() => prefersReducedMotion(), []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const animate = !reduce;
  return (
    <div ref={wrap} className="hero-3d" aria-hidden="true">
      <Canvas
        shadows
        dpr={[1, 1.6]}
        frameloop={!visible ? "never" : reduce ? "demand" : "always"}
        camera={{ position: [4.2, 3.2, 5.4], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Scene animate={animate} />
      </Canvas>
    </div>
  );
}

