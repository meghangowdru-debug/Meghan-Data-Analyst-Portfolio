import { useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Shared easing so every animation feels like part of one system. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const;

const subscribeMedia = (query: string) => (callback: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    subscribeMedia(query),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY);
export const useFinePointer = () => useMediaQuery(FINE_POINTER_QUERY);

/* ------------------------------------------------------------------ */
/* Smooth scrolling                                                    */
/* ------------------------------------------------------------------ */

let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;

export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return;
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: false });
  lenis.on("scroll", ScrollTrigger.update);
  tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}

export function stopSmoothScroll() {
  if (tick) gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = null;
  tick = null;
}

/** Pause page scrolling (used by the menu overlay and project view). */
export function lockScroll(locked: boolean) {
  const root = document.documentElement;
  if (locked) {
    lenis?.stop();
    root.classList.add("scroll-locked");
  } else {
    lenis?.start();
    root.classList.remove("scroll-locked");
  }
}

export function scrollToTarget(target: string | HTMLElement, immediate = false) {
  const element = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!element) return;
  const reduce = prefersReducedMotion();
  if (lenis && !reduce) {
    lenis.scrollTo(element, { offset: 0, duration: immediate ? 0 : 1.35, immediate });
  } else {
    element.scrollIntoView({ behavior: reduce || immediate ? "auto" : "smooth", block: "start" });
  }
}

export { gsap, ScrollTrigger };
