/* Smooth scrolling for the wheel and trackpad. Phones keep their own. */
import Lenis from 'lenis';

export type W = Window & { __lenis?: Lenis };

export function startLenis() {
  const w = window as W;
  if (w.__lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return w.__lenis;
  w.__lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, autoRaf: true });
  return w.__lenis;
}
