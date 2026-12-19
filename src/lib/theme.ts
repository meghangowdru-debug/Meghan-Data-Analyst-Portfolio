import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./motion";

export type Theme = "dark" | "light";

const STORAGE_KEY = "portfolio-theme-orange";
const THEME_COLORS: Record<Theme, string> = { dark: "#070B13", light: "#FAF6F1" };

export const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this visit.
  }
}

/**
 * Switch theme with a circular reveal from the toggle (View Transitions API).
 * Falls back to an instant switch where unsupported or when the visitor
 * prefers reduced motion.
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

  if (!doc.startViewTransition || prefersReducedMotion()) {
    applyTheme(next);
    return;
  }

  const x = origin?.x ?? window.innerWidth - 40;
  const y = origin?.y ?? 40;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  document.documentElement.classList.add("theme-transition");
  const transition = doc.startViewTransition(() => applyTheme(next));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(0.76, 0, 0.24, 1)", pseudoElement: "::view-transition-new(root)" },
      ).finished.finally(() => document.documentElement.classList.remove("theme-transition"));
    })
    .catch(() => document.documentElement.classList.remove("theme-transition"));
}

const subscribe = (callback: () => void) => {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};

export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => "dark" as Theme);
