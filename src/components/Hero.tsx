'use client';
/* The hero from the old site: "Built in layers", drawn out of fine horizontal strata.
   The lines build up from the bottom when the page opens, bend away from the cursor, ripple out from a
   click, and pull apart into their courses as you scroll into the work. Theme colours are read every frame,
   so the pixel theme switch repaints it too. */
import { useEffect, useRef } from 'react';

export default function Hero() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, cx = cv.getContext('2d')!, hero = cv.parentElement!, root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let mid = false, settle = 0, W = 0, H = 0, dpr = 1, pitch = 7, t0 = 0, raf = 0, nowT = 0, alive = true;
    let rows: { y: number; segs: [number, number][] }[] = [];
    const ptr = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, amp: 0, tamp: 0 };
    const rip: { x: number; y: number; t: number }[] = [];
    const RT = 1400, RV = 0.6, RW = 26;
    const css = (n: string) => getComputedStyle(root).getPropertyValue(n).trim();

    function build() {
      dpr = Math.min(2, devicePixelRatio || 1); W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      pitch = W < 700 ? 5 : W < 1100 ? 6 : 7;
      const o = document.createElement('canvas'); o.width = W; o.height = H;
      const g = o.getContext('2d', { willReadFrequently: true })!;
      const two = W < 760, lines = two ? ['Built in', 'layers'] : ['Built in layers'];
      g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillStyle = '#000';
      const font = (s: number) => `400 ${s}px "Faculty Glyphic", Georgia, serif`; // the site's heading face
      g.font = font(100);
      const w = Math.max(...lines.map((l) => g.measureText(l).width));
      const col = hero.querySelector<HTMLElement>('.hero-cap')!.getBoundingClientRect().width; // the caption's column, so the words and the caption share both edges
      let fs = (100 * col) / w; fs = Math.min(fs, H * (two ? 0.26 : 0.34)); g.font = font(fs);
      const lh = fs * 0.92, total = lh * lines.length, base = H * 0.47 - total / 2 + fs * 0.74;
      lines.forEach((l, i) => g.fillText(l, W / 2, base + i * lh));
      const d = g.getImageData(0, 0, W, H).data; rows = [];
      for (let y = Math.round(pitch / 2); y < H; y += pitch) {
        const segs: [number, number][] = []; let s = -1;
        for (let x = 0; x < W; x++) {
          const on = d[(y * W + x) * 4 + 3] > 110;
          if (on && s < 0) s = x;
          if (!on && s >= 0) { if (x - s > 1) segs.push([s, x]); s = -1; }
        }
        if (s >= 0) segs.push([s, W]);
        rows.push({ y, segs });
      }
    }
    function disp(x: number, y: number) {
      let o = 0;
      if (ptr.amp > 0.002) { const dx = x - ptr.x, dy = y - ptr.y, q = (dx * dx + dy * dy) / 12100; if (q < 4) o += Math.sign(dy || 1) * Math.exp(-q) * pitch * 2.2 * ptr.amp; }
      for (const r of rip) {
        const t = nowT - r.t; if (t < 0 || t > RT) continue;
        const dx = x - r.x, dy = y - r.y, u = Math.sqrt(dx * dx + dy * dy) - t * RV;
        if (u > -3 * RW && u < 3 * RW) { const e = 1 - t / RT; o += Math.sign(dy || 1) * Math.exp((-u * u) / (2 * RW * RW)) * pitch * 2.4 * e * e; }
      }
      return o;
    }
    function path(x0: number, x1: number, y: number) {
      cx.moveTo(x0, y + disp(x0, y));
      const near = (Math.abs(y - ptr.y) < 240 && ptr.amp > 0.002) || rip.length > 0;
      if (near) for (let x = x0 + 8; x < x1; x += 8) cx.lineTo(x, y + disp(x, y));
      cx.lineTo(x1, y + disp(x1, y));
    }
    function render(now: number) {
      nowT = now;
      const el = reduce ? 1e9 : now - t0, n = rows.length, dark = root.dataset.theme === 'dark', ink = dark ? '#E8EAEC' : '#15181B', faint = dark ? 'rgba(232,234,236,.07)' : 'rgba(21,24,27,.075)'; // the old site's exact colours
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); cx.lineWidth = 1;
      let building = false;
      for (let i = 0; i < n; i++) {
        const r = rows[i], delay = mid ? (Math.abs(r.y - H * 0.47) / (H * 0.53)) * 1000 : (n - 1 - i) * (1100 / n), a = Math.min(1, Math.max(0, (el - delay) / 420));
        if (a < 1) building = true;
        if (a <= 0) continue;
        /* scrolling away pulls the lines apart into courses of five and lifts them off */
        const bc = (Math.floor(i / 5) * 5 + 2.5) * pitch, yy = r.y + (bc - H * 0.47) * settle * 0.9 - settle * H * 0.08 + 0.5;
        cx.globalAlpha = a * Math.max(0, 1 - settle * 1.4);
        cx.strokeStyle = faint; cx.beginPath(); path(0, W, yy); cx.stroke();
        if (r.segs.length) { cx.strokeStyle = ink; cx.lineWidth = pitch > 6 ? 1.6 : 1.3; cx.beginPath(); r.segs.forEach((s) => path(s[0], s[1], yy)); cx.stroke(); cx.lineWidth = 1; }
      }
      cx.globalAlpha = 1;
      return building;
    }
    function loop(now: number) {
      if (!alive) return;
      ptr.x += (ptr.tx - ptr.x) * 0.16; ptr.y += (ptr.ty - ptr.y) * 0.16; ptr.amp += (ptr.tamp - ptr.amp) * 0.08;
      const building = render(now);
      while (rip.length && now - rip[0].t > RT) rip.shift();
      const moving = rip.length > 0 || Math.abs(ptr.tx - ptr.x) > 0.3 || Math.abs(ptr.ty - ptr.y) > 0.3 || Math.abs(ptr.tamp - ptr.amp) > 0.002;
      raf = building || moving ? requestAnimationFrame(loop) : 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    const move = (e: PointerEvent) => {
      const b = hero.getBoundingClientRect(); ptr.tx = e.clientX - b.left; ptr.ty = e.clientY - b.top;
      if (ptr.amp < 0.01) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
      ptr.tamp = 1; kick();
    };
    const leave = () => { ptr.tamp = 0; kick(); };
    const click = (e: MouseEvent) => {
      if (settle > 0.05 || (e.target as HTMLElement).closest('a,button')) return;
      const b = hero.getBoundingClientRect();
      rip.push({ x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }); if (rip.length > 3) rip.shift();
      kick();
    };
    const scroll = () => {
      if (reduce || !H) return;
      const ns = Math.min(1, Math.max(0, scrollY / H));
      if (Math.abs(ns - settle) > 0.002 && (ns < 1 || settle < 1)) { settle = ns; if (!raf) render(1e12); }
    };
    let rz: ReturnType<typeof setTimeout>;
    const resize = () => { clearTimeout(rz); rz = setTimeout(() => { build(); t0 = -1e9; kick(); }, 120); };
    /* the theme switch swaps colours under a view transition: repaint once the new colours are in */
    const mo = new MutationObserver(() => { if (!raf) render(1e12); });
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    if (fine && !reduce) { hero.addEventListener('pointermove', move); hero.addEventListener('pointerleave', leave); }
    if (!reduce) hero.addEventListener('click', click);
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', resize);
    const start = () => { if (!alive) return; build(); t0 = performance.now(); scroll(); kick(); hero.classList.add('ready'); const w = window as Window & { __siteReady?: boolean }; w.__siteReady = true; dispatchEvent(new Event('site:ready')); };
    /* the opening plays first, when there is one */
    const go = () => { if (root.classList.contains('intro-on')) addEventListener('intro:done', () => { mid = true; start(); }, { once: true }); else start(); };
    (document.fonts ? document.fonts.load('400 100px "Faculty Glyphic"').then(() => document.fonts.ready) : Promise.resolve()).then(go, go);

    return () => {
      alive = false; cancelAnimationFrame(raf); mo.disconnect();
      hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); hero.removeEventListener('click', click);
      removeEventListener('scroll', scroll); removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section className="hero" aria-labelledby="hero-h">
      <h1 className="sr" id="hero-h">Built in layers. Sanyam Sharma, product designer at Psquare. Product design on the surface, design systems underneath.</h1>
      <canvas ref={ref} aria-hidden="true" />
      <div className="hero-cap col">
        <p><b>Sanyam Sharma</b><br />Product designer at Psquare</p>
        <p className="r">Product design on the surface.<br />Design systems underneath.</p>
      </div>
    </section>
  );
}
