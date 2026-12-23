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
    let settle = 0, W = 0, H = 0, dpr = 1, pitch = 7, t0 = 0, raf = 0, nowT = 0, alive = true;
    let rows: { y: number; segs: [number, number][] }[] = [];
    const ptr = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, amp: 0, tamp: 0 };
    const rip: { x: number; y: number; t: number }[] = [];
    const RT = 1400, RV = 0.6, RW = 26;
    const css = (n: string) => getComputedStyle(root).getPropertyValue(n).trim();
    let ink = css('--fg'), faint = css('--line'); // read once, and again only when the theme changes

    function build() {
      if (!hero.clientWidth || !hero.clientHeight) return; // not laid out yet
      /* 1px lines stay crisp at 1.5x, and a third fewer pixels go to the screen each frame */
      dpr = Math.min(1.5, devicePixelRatio || 1); W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      pitch = W < 700 ? 4 : W < 1100 ? 5 : 6; // finer courses so the thin strokes of the face survive
      const o = document.createElement('canvas'); o.width = W; o.height = H;
      const g = o.getContext('2d', { willReadFrequently: true })!;
      const two = W < 760, lines = two ? ['Built in', 'layers'] : ['Built in layers'];
      g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillStyle = '#000';
      const font = (s: number) => `400 ${s}px "Faculty Glyphic", Georgia, serif`; // the site's heading face
      g.font = font(100);
      const w = Math.max(...lines.map((l) => g.measureText(l).width));
      /* the headline starts on the same left edge as everything under it, and fills the column */
      const colEl = hero.querySelector<HTMLElement>('.hero-cap')!;
      const cr = colEl.getBoundingClientRect(), hr = hero.getBoundingClientRect();
      const left = cr.left - hr.left, col = cr.width;
      let fs = (100 * col) / w; fs = Math.min(fs, H * (two ? 0.26 : 0.34)); g.font = font(fs);
      g.textAlign = 'left';
      const lh = fs * 0.92, total = lh * lines.length, base = H * 0.44 - total / 2 + fs * 0.74;
      /* glyphs carry a little side bearing; nudge so the ink, not the box, sits on the edge */
      const bear = g.measureText(lines[0]).actualBoundingBoxLeft || 0;
      lines.forEach((l, i) => g.fillText(l, left + bear, base + i * lh));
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
    /* how far a line is pushed at (x, y). The cursor works like a lens: zero right at its height, easing
       up above it and down below it, so the letters flex instead of tearing apart along a seam. A click
       sends one soft ring outward the same way. */
    function disp(x: number, y: number) {
      let o = 0;
      if (ptr.amp > 0.002) {
        const dx = x - ptr.x, dy = y - ptr.y, q = (dx * dx + dy * dy) / 12100;
        if (q < 4) o += (dy / 90) * Math.exp(-q) * pitch * 1.35 * ptr.amp;
      }
      for (const r of rip) {
        const t = nowT - r.t; if (t < 0 || t > RT) continue;
        const dx = x - r.x, dy = y - r.y, dist = Math.sqrt(dx * dx + dy * dy) || 1, u = dist - t * RV;
        if (u > -3 * RW && u < 3 * RW) { const e = 1 - t / RT; o += (dy / dist) * Math.exp((-u * u) / (2 * RW * RW)) * pitch * 1.6 * e * e; }
      }
      return o;
    }
    /* traces a line from x0 to x1, following the bend in fine 4px steps where there is one */
    function path(x0: number, x1: number, y: number) {
      cx.moveTo(x0, y + disp(x0, y));
      let a = x0, b = x1;
      if (!rip.length) {
        if (!(Math.abs(y - ptr.y) < 240 && ptr.amp > 0.002)) { cx.lineTo(x1, y); return; }
        a = Math.max(x0, ptr.x - 230); b = Math.min(x1, ptr.x + 230); // the bend only reaches ~220px
        if (a >= b) { cx.lineTo(x1, y + disp(x1, y)); return; }
        cx.lineTo(a, y + disp(a, y));
      }
      for (let x = a + 4; x < b; x += 4) cx.lineTo(x, y + disp(x, y));
      cx.lineTo(b, y + disp(b, y));
      if (b < x1) cx.lineTo(x1, y + disp(x1, y));
    }
    /* last drawn state, so a frame where only the cursor moved can repaint just the patch around it */
    let drawnFull = false, lastBox: [number, number, number, number] | null = null, lastSettle = -1;
    const boxAt = (): [number, number, number, number] => [ptr.x - 250, ptr.y - 270, ptr.x + 250, ptr.y + 270];
    function render(now: number) {
      nowT = now;
      const el = reduce ? 1e9 : now - t0, n = rows.length;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (settle >= 0.72 && !rip.length) { cx.clearRect(0, 0, W, H); drawnFull = false; lastBox = null; return false; } // fully faded: nothing to draw
      const building = el < 1100 + 420;
      /* if nothing but the cursor's bend changed since the last full frame, repaint only the patch it touched */
      let clip: [number, number, number, number] | null = null;
      if (drawnFull && !building && !rip.length && settle === lastSettle) {
        const b = boxAt(), a = lastBox || b;
        clip = [Math.max(0, Math.min(a[0], b[0])), Math.max(0, Math.min(a[1], b[1])), Math.min(W, Math.max(a[2], b[2])), Math.min(H, Math.max(a[3], b[3]))];
        lastBox = ptr.amp > 0.002 ? b : null;
      } else lastBox = ptr.amp > 0.002 ? boxAt() : null;
      cx.save();
      if (clip) { cx.beginPath(); cx.rect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1]); cx.clip(); cx.clearRect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1]); }
      else cx.clearRect(0, 0, W, H);
      cx.lineWidth = 1;
      let stillBuilding = false;
      for (let i = 0; i < n; i++) {
        const r = rows[i], delay = (n - 1 - i) * (1100 / n), a = Math.min(1, Math.max(0, (el - delay) / 420));
        if (a < 1) stillBuilding = true;
        if (a <= 0) continue;
        /* scrolling away pulls the lines apart into courses of five and lifts them off */
        const bc = (Math.floor(i / 5) * 5 + 2.5) * pitch, yy = r.y + (bc - H * 0.47) * settle * 0.9 - settle * H * 0.08 + 0.5;
        if (clip && (yy < clip[1] - pitch * 3 || yy > clip[3] + pitch * 3)) continue;
        const x0 = clip ? clip[0] : 0, x1 = clip ? clip[2] : W;
        cx.globalAlpha = a * Math.max(0, 1 - settle * 1.4);
        cx.strokeStyle = faint; cx.beginPath(); path(x0, x1, yy); cx.stroke();
        if (r.segs.length) {
          cx.strokeStyle = ink; cx.lineWidth = pitch > 6 ? 1.6 : 1.3; cx.beginPath();
          r.segs.forEach((s) => { const a0 = Math.max(s[0], x0), a1 = Math.min(s[1], x1); if (a0 < a1) path(a0, a1, yy); });
          cx.stroke(); cx.lineWidth = 1;
        }
      }
      cx.restore(); cx.globalAlpha = 1;
      if (!clip) { drawnFull = true; lastSettle = settle; }
      return stillBuilding;
    }
    function loop(now: number) {
      if (!alive) return;
      ptr.x += (ptr.tx - ptr.x) * 0.16; ptr.y += (ptr.ty - ptr.y) * 0.16; ptr.amp += (ptr.tamp - ptr.amp) * 0.08;
      const building = render(now);
      while (rip.length && now - rip[0].t > RT) rip.shift();
      const moving = rip.length > 0 || Math.abs(ptr.tx - ptr.x) > 0.3 || Math.abs(ptr.ty - ptr.y) > 0.3 || Math.abs(ptr.tamp - ptr.amp) > 0.002;
      if (!building && !moving && lastBox === null && drawnFull === true && settle === lastSettle) { drawnFull = false; render(now); } // once it all comes to rest, one clean full frame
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
      if (Math.abs(ns - settle) > 0.002 && (ns < 1 || settle < 1)) { settle = ns; if (!raf) raf = requestAnimationFrame((t) => { raf = 0; render(t + 1e12); }); }
    };
    let rz: ReturnType<typeof setTimeout>;
    const resize = () => { clearTimeout(rz); rz = setTimeout(() => { build(); t0 = -1e9; drawnFull = false; kick(); }, 120); };
    /* the theme switch swaps colours under a view transition: repaint once the new colours are in */
    const mo = new MutationObserver(() => { ink = css('--fg'); faint = css('--line'); drawnFull = false; if (!raf) render(1e12); });
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    if (fine && !reduce) { hero.addEventListener('pointermove', move); hero.addEventListener('pointerleave', leave); }
    if (!reduce) hero.addEventListener('click', click);
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', resize);
    const start = () => { if (!alive) return; build(); t0 = performance.now(); scroll(); kick(); hero.classList.add('ready'); };
    (document.fonts ? document.fonts.load('400 100px "Faculty Glyphic"').then(() => document.fonts.ready) : Promise.resolve()).then(start, start);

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
