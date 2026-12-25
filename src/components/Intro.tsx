'use client';
/* The opening, once a visit. One line is drawn: the surface. Sanyam's name rises out of it, solid above, in fine lines below.
   The letters go back, the two S's meet and become one, and that one lifts off to be the logo, while the line it stood on
   multiplies into the hero. Any click, key or scroll skips to the end. */
import { useEffect, useRef } from 'react';
import { BOLD, BOX, CUT, MID, NAME, SPECK } from '@/lib/mark';

const LIFT = 3150, END = 4000, WORD = 'Sanyam Sharma', SS = 7;
const mix = (a: number, b: number, k: number) => a + (b - a) * k, cl = (x: number) => Math.min(1, Math.max(0, x));
const out = (x: number) => 1 - (1 - x) ** 5, into = (x: number) => x ** 3, io = (x: number) => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), soft = (x: number) => x * x * (3 - 2 * x);
const at = (t: number, a: number, b: number, e = io) => e(cl((t - a) / (b - a)));

export default function Intro() {
  const box = useRef<HTMLDivElement>(null), cvr = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const root = document.documentElement, cv = cvr.current!, cx = cv.getContext('2d')!; if (!root.classList.contains('intro-on')) return;
    const low = document.createElement('canvas'), lx = low.getContext('2d')!;
    let raf = 0, t0 = 0, over = false, lifted = false, live = true, W = 0, H = 0, d = 1, F = 0, cy = 0, xs: number[] = [], sw = 0, lg = { x: 0, y: 0, f: 0 };
    const logo = document.querySelector<HTMLElement>('.logo svg')!, hero = document.querySelector<HTMLElement>('.hero')!, ac = new AbortController(), o = { signal: ac.signal, passive: true };
    const lift = () => { if (lifted) return; lifted = true; root.classList.add('intro-lift'); dispatchEvent(new Event('intro:done')); }; // the page shows through and the hero starts from the line
    const done = () => {
      if (over) return; over = true; lift(); cancelAnimationFrame(raf); ac.abort();
      try { sessionStorage.setItem('intro', '1'); } catch { /* storage off */ }
      root.classList.remove('intro-on', 'intro-lift');
    };
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, done, o));
    const font = (f: number) => `400 ${f}px "Faculty Glyphic", Georgia, serif`;
    const measure = () => {
      d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = low.width = W * d; cv.height = low.height = H * d;
      cx.font = font(100); const w = cx.measureText(WORD).width; F = Math.min(118, (100 * (W - 56)) / w); cx.font = font(F);
      const full = cx.measureText(WORD).width; xs = [...WORD].map((c, i) => W / 2 - full / 2 + cx.measureText(WORD.slice(0, i + 1)).width - cx.measureText(c).width); sw = cx.measureText('S').width;
      const h = hero.getBoundingClientRect(), b = logo.getBoundingClientRect(), f = (b.height / BOX.h) * 1000; cy = Math.round(h.top + h.height * .47) + .5;
      lg = { f, x: b.left - (BOX.x * f) / 1000, y: b.bottom + (BOX.y * f) / 1000 };
    };
    const frame = (now: number) => {
      const t = now - t0, ink = root.dataset.theme === 'dark' ? '#fff' : '#000', wide = at(t, 0, 850), meet = at(t, 2280, 2960), grow = at(t, 2500, 3050), up = at(t, LIFT, END, (x) => 1 - (1 - x) ** 3.4);
      const big = Math.max(F * 1.12, 92), f = mix(mix(F, big, grow), lg.f, up), cut = { gap: mix(NAME.gap, CUT.gap, grow), pitch: mix(NAME.pitch, CUT.pitch, grow), thick: mix(NAME.thick, CUT.thick, grow) };
      const line = mix(cy, lg.y - (MID * lg.f) / 1000, up), base = line + (MID * f) / 1000, em = f / 1000, half = (cut.gap * em) / 2;
      cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, W, H); lx.setTransform(d, 0, 0, d, 0, 0); lx.clearRect(0, 0, W, H);
      for (const c of [cx, lx]) { c.font = font(f); c.fillStyle = c.strokeStyle = ink; c.lineJoin = 'round'; c.lineWidth = BOLD * em * grow; }
      const put = (c: CanvasRenderingContext2D, ch: string, x: number, y: number) => { c.fillText(ch, x, y); if (grow > .01) c.strokeText(ch, x, y); };
      cx.save(); cx.beginPath(); cx.rect(0, 0, W, line - half); cx.clip();
      let stir = 0;
      [...WORD].forEach((ch, i) => {
        if (ch === ' ') return; const isS = i === 0 || i === SS, far = Math.abs(i - 6);
        const a = at(t, 480 + far * 45, 480 + far * 45 + 950, out), n = i > SS ? i - SS : i; // each word goes back starting from its last letter
        const b = isS ? 0 : at(t, 1960 + (6 - n) * 38, 1960 + (6 - n) * 38 + 430, into), e = a * (1 - b); if (e <= .001) return;
        if (i === SS && meet >= 1) return; // the two are one now
        const mid = W / 2 - (sw * f) / F / 2, x = isS ? mix(mix(xs[i], mid, meet), lg.x, up) : xs[i]; stir = Math.max(stir, 1 - a, b && 1 - b);
        put(cx, ch, x, base + (1 - e) * f * .47); put(lx, ch, x, base - (1 - e) * f * .66);
      });
      cx.restore();
      /* below the line the letters show only where the fine lines are, and the lines sway a little while anything moves */
      const sway = (at(t, 480, 900, soft) * (1 - at(t, 1000, 1900, soft)) + at(t, 2200, 2500, soft) * (1 - at(t, 2600, 3050, soft))) * f * .05;
      for (let y = line + half, i = 0; y < base + f * .26; y += cut.pitch * em, i++) {
        const h = cut.pitch * em * cut.thick, dx = Math.sin(i * .62 - t * .0072) * sway * Math.min(1, (i + 1) / 5);
        const l = i === 1 && meet >= 1 ? mix(mix(xs[0], W / 2 - (sw * f) / F / 2, meet), lg.x, up) + SPECK * em * grow : 0; // only once the two S's are one
        cx.drawImage(low, l * d, y * d, (W - l) * d, h * d, l + dx, y, W - l, h);
      }
      const gone = at(t, LIFT + 240, LIFT + 640, soft), hw = (W / 2) * wide; if (hw > 0 && gone < 1) { cx.globalAlpha = 1 - gone * .92; cx.lineWidth = 1; cx.strokeStyle = ink; cx.beginPath(); cx.moveTo(W / 2 - hw, cy); cx.lineTo(W / 2 + hw, cy); cx.stroke(); cx.globalAlpha = 1; }
      if (t >= LIFT + 240) lift();
      if (t >= END) done(); else raf = requestAnimationFrame(frame);
    };
    Promise.race([document.fonts.load(font(100), WORD).catch(() => {}), new Promise((r) => setTimeout(r, 2000))]).then(() => { if (over || !live) return; measure(); addEventListener('resize', measure, o); t0 = performance.now(); raf = requestAnimationFrame(frame); });
    return () => { live = false; ac.abort(); cancelAnimationFrame(raf); };
  }, []);
  return <div className="opn" ref={box} aria-hidden="true"><canvas ref={cvr} /></div>;
}
