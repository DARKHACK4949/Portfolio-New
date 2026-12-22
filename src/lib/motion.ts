/* One motion clock: GSAP's ticker drives Lenis and ScrollTrigger reads it, so smooth scrolling and
   every scroll-linked effect move on the same frame. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let ready = false;
export function motion() {
  if (!ready && typeof window !== 'undefined') { gsap.registerPlugin(ScrollTrigger); ready = true; }
  return { gsap, ScrollTrigger };
}

export type W = Window & { __lenis?: Lenis };

export function startLenis() {
  const w = window as W;
  if (w.__lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return w.__lenis;
  const { gsap, ScrollTrigger } = motion();
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  w.__lenis = lenis;
  return lenis;
}
