'use client';
/* The opening, once a visit. It begins as the hero's flat lines. The view tips, and the lines turn out to be the layers of an S,
   standing, turning, twisting. Then the layers untwist, settle onto each other and become the logo.
   Any click, key or scroll skips to the end. */
import { useEffect, useRef } from 'react';
import { BOX, SEAM, STEP, TILT, TURN, UNDER, place } from '@/lib/mark';

const END = 5000, N = 40, D = Math.PI / 180;
const mix = (a: number, b: number, k: number) => a + (b - a) * k, cl = (x: number) => Math.min(1, Math.max(0, x));
const out = (x: number) => 1 - (1 - x) ** 4, io = (x: number) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), soft = (x: number) => x * x * (3 - 2 * x);
const at = (t: number, a: number, b: number, e = io) => e(cl((t - a) / (b - a)));

export default function Intro() {
  const cvr = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const root = document.documentElement, cv = cvr.current!, cx = cv.getContext('2d')!; if (!root.classList.contains('intro-on')) return;
    let raf = 0, over = false, W = 0, H = 0, big = 0, lg = { x: 0, y: 0, k: 0 }; const t0 = performance.now();
    const logo = document.querySelector<HTMLElement>('.logo svg')!, ac = new AbortController(), o = { signal: ac.signal, passive: true };
    const done = () => {
      if (over) return; over = true; cancelAnimationFrame(raf); ac.abort();
      try { sessionStorage.setItem('intro', '1'); } catch { /* storage off */ }
      root.classList.remove('intro-on'); dispatchEvent(new Event('intro:done'));
    };
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, done, o));
    const measure = () => {
      const d = Math.min(2, devicePixelRatio || 1), b = logo.getBoundingClientRect(); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      big = Math.min(3.1, (W - 48) / 112, H / 230); const k = b.height / BOX.h; lg = { k, x: b.left - BOX.x * k, y: b.top - BOX.y * k };
    };
    const frame = (now: number) => {
      const t = now - t0, dark = root.dataset.theme === 'dark', B = dark ? 10 : 255, I = dark ? 255 : 0, g = (k: number) => { const v = Math.round(mix(B, I, k)); return `rgb(${v},${v},${v})`; };
      const tip = at(t, 900, 2100), calm = at(t, 2700, 3650), set = at(t, 3250, 3950), ink = at(t, 3450, 3950, soft), up = at(t, 4200, END);
      /* seen from the side a layer is only a line; tipping the view opens it up */
      const tilt = mix(mix(90, 56, tip) * D, TILT, calm), turn = mix(mix(-70, 16, at(t, 700, 3300, soft)) * D, TURN, calm), twist = mix(at(t, 1100, 2700, soft) * 150 * D, 0, calm);
      const k = mix(mix(big, big * .92, set), lg.k, up), x = mix(W / 2, lg.x, up), rise = mix(mix(150, 118, tip), 0, set), y = mix(H / 2 - set * (STEP * UNDER * k) / 2, lg.y, up);
      cx.clearRect(0, 0, W, H); cx.lineJoin = 'round';
      for (let i = 0; i < N; i++) { // from the bottom layer up
        const u = i / (N - 1), a = at(t, u * 620, u * 620 + 620, out); if (a <= 0) continue;
        const keep = Math.round((1 - u) * UNDER) * STEP; // which of the logo's layers this one settles into
        const pts = place(tilt, turn + twist * (u - .5)), dy = mix((.5 - u) * rise, keep, set) * k;
        cx.beginPath(); for (const [px, py] of pts) cx.lineTo(x + px * k * a, y + py * k + dy); cx.closePath();
        cx.globalAlpha = Math.min(1, a * 1.5);
        if (ink > 0) { cx.lineWidth = SEAM * 2 * k * ink; cx.strokeStyle = g(0); cx.stroke(); } // the gap that will separate the logo's layers
        cx.fillStyle = g(ink); cx.fill(); if (ink < 1) { cx.lineWidth = 1.1 * (1 - ink * .9); cx.strokeStyle = g(1); cx.stroke(); }
      }
      cx.globalAlpha = 1;
      if (t >= END) done(); else raf = requestAnimationFrame(frame);
    };
    measure(); addEventListener('resize', measure, o); raf = requestAnimationFrame(frame);
    return () => { ac.abort(); cancelAnimationFrame(raf); };
  }, []);
  return <div className="opn" aria-hidden="true"><canvas ref={cvr} /></div>;
}
