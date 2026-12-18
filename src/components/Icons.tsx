import {
  Bot,
  Braces,
  BrainCircuit,
  Cloud,
  Code2,
  Database,
  Layers,
  MessageSquareText,
  Mic,
  Network,
  Plug,
  Sparkle,
  Sparkles,
  Webhook,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import {
  siAndroid,
  siAndroidstudio,
  siCapacitor,
  siCss,
  siDjango,
  siDocker,
  siGit,
  siGithub,
  siGooglegemini,
  siHtml5,
  siJavascript,
  siKotlin,
  siLinux,
  siLeetcode,
  siMariadb,
  siModelcontextprotocol,
  siMysql,
  siN8n,
  siNodedotjs,
  siNpm,
  siPostman,
  siPython,
  siReact,
  siSupabase,
  type SimpleIcon,
} from "simple-icons";
import type { BrandIconName, GlyphIconName, SkillIcon as SkillIconType } from "../data/portfolio";

const brands: Record<BrandIconName, SimpleIcon> = {
  python: siPython,
  javascript: siJavascript,
  html: siHtml5,
  css: siCss,
  react: siReact,
  kotlin: siKotlin,
  android: siAndroid,
  capacitor: siCapacitor,
  nodejs: siNodedotjs,
  django: siDjango,
  mariadb: siMariadb,
  mysql: siMysql,
  supabase: siSupabase,
  n8n: siN8n,
  git: siGit,
  github: siGithub,
  docker: siDocker,
  postman: siPostman,
  androidstudio: siAndroidstudio,
  linux: siLinux,
  npm: siNpm,
  gemini: siGooglegemini,
  mcp: siModelcontextprotocol,
};

const glyphs: Record<GlyphIconName, LucideIcon> = {
  database: Database,
  sparkles: Sparkles,
  plug: Plug,
  mic: Mic,
  code: Code2,
  braces: Braces,
  webhook: Webhook,
  network: Network,
  workflow: Workflow,
  cloud: Cloud,
  brain: BrainCircuit,
  prompt: MessageSquareText,
  bot: Bot,
  layers: Layers,
  sparkle: Sparkle,
};

export function BrandIcon({ icon, className }: { icon: SimpleIcon; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" role="img" aria-hidden="true" fill="currentColor">
      <path d={icon.path} />
    </svg>
  );
}

export function SkillIcon({ icon, className }: { icon: SkillIconType; className?: string }) {
  if (icon.type === "brand") return <BrandIcon icon={brands[icon.name]} className={className} />;
  const Glyph = glyphs[icon.name];
  return <Glyph className={className} aria-hidden="true" strokeWidth={1.5} />;
}

/** Brand colour for a skill, used to tint its icon and hover glow. Near-black
 *  brand colours vanish on the dark theme, so those use the text colour. */
export function skillColor(icon: SkillIconType) {
  if (icon.type !== "brand") return "#5EE7F5";
  const hex = brands[icon.name].hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.16 ? "var(--ink)" : `#${hex}`;
}

export const GithubIcon = ({ className }: { className?: string }) => <BrandIcon icon={siGithub} className={className} />;
export const LeetcodeIcon = ({ className }: { className?: string }) => <BrandIcon icon={siLeetcode} className={className} />;

/** LinkedIn's mark is not distributed by simple-icons, so it is drawn here. */
export function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}
