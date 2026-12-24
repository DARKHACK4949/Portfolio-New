'use client';
/* The end of the About page: a Himachali tower, stone then wood then stone, with no mortar. Take hold and shake the
   ground. Every course is its own piece resting on the one below, so they slide, lean and lag up the wall, dust comes
   out of the joints, and then it all settles back where it was. */
import { useEffect, useRef, useState } from 'react';

type Cut = [number, number, number, number, number, number]; // where it is on the sheet (x, y, w, h) and where it goes on the house (x, y)
const ROOF: Cut = [0, 0, 1024, 428, 0, 56], BALCONY: Cut = [0, 430, 1024, 365, 0, 319], DOOR: Cut = [0, 1671, 175, 229, 425, 1147], WINDOW: Cut = [190, 1671, 101, 116, 463, 706], LAMP: Cut = [310, 1671, 440, 115, 300, 355];
const JOINTS = [1373, 1327, 1284, 1227, 1178, 1122, 1075, 1018, 972, 917, 875, 820, 778, 722, 682, 643, 606]; // from the base up: stone, wood, stone, wood
const WALL_AT = 797 - 606, FOOT = 1475, TOP = 56, N = JOINTS.length - 1 + 2; // sixteen courses, the balcony, the roof
const MASS = Array.from({ length: N }, (_, i) => (i === N - 1 ? 3.2 : i === N - 2 ? 2.4 : 1));
const EDGE = [...JOINTS.slice(0, -1).map(() => [192, 832]), [140, 885], [60, 965]]; // the ends of each piece, where the dust comes out
type Dust = { x: number; y: number; vx: number; vy: number; r: number; a: number; g: number };

export default function House() {
  const cv = useRef<HTMLCanvasElement>(null), [held, setHeld] = useState(false), [stood, setStood] = useState(false);
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, img = new Image(), cloud = document.createElement('canvas');
    { cloud.width = cloud.height = 64; const q = cloud.getContext('2d')!, f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(168,150,124,.9)'); f.addColorStop(.5, 'rgba(168,150,124,.35)'); f.addColorStop(1, 'rgba(168,150,124,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }
    const x = new Float64Array(N), v = new Float64Array(N), dust: Dust[] = [], ac = new AbortController(), o = { signal: ac.signal };
    let W = 0, H = 0, s = 1, raf = 0, last = 0, ready = false, dead = false, seen = false, played = false;
    let gx = 0, gv = 0, goal = 0, hold = false, px = 0, jolt = 0, joltT = 0, moved = 0, hit = 0;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = Math.round(W * d); c.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); s = Math.min((H - 40) / (FOOT - TOP), (W - 24) / 1270); draw(); };
    const put = ([sx, sy, w, h, X, Y]: Cut) => g.drawImage(img, sx, sy, w, h, X - 512, Y - FOOT, w, h);
    const lean = (i: number) => Math.max(-0.02, Math.min(0.02, (x[i] - (i ? x[i - 1] : gx)) * 0.0011));
    const draw = () => {
      if (!ready || !W) return; const dark = root.dataset.theme === 'dark', by = H - 28;
      g.clearRect(0, 0, W, H); g.save(); g.translate(W / 2, by); g.scale(s, s);
      const sh = g.createRadialGradient(0, 0, 40, 0, 0, 430); sh.addColorStop(0, `rgba(0,0,0,${dark ? 0.7 : 0.42})`); sh.addColorStop(0.6, `rgba(0,0,0,${dark ? 0.4 : 0.16})`); sh.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.translate(gx, 0); g.scale(1, 0.055); g.fillStyle = sh; g.fillRect(-440, -440, 880, 880); g.restore();
      const piece = (i: number, y: number, f: () => void) => { g.save(); g.translate(x[i], y - FOOT); g.rotate(lean(i)); g.translate(0, FOOT - y); f(); g.restore(); };
      g.save(); g.translate(gx, 0); put([0, JOINTS[0] + WALL_AT, 1024, 1478 - JOINTS[0], 0, JOINTS[0]]); g.restore();
      for (let i = 0; i < N - 2; i++) { const b = JOINTS[i], t = JOINTS[i + 1]; piece(i, b, () => put([0, t + WALL_AT, 1024, b - t + 2, 0, t])); } // two rows of overlap, so a lean never opens a crack
      /* the door and the window are one piece of carpentry each, so they lean across the courses they stand in */
      const frame = (cut: Cut, a: number, b: number) => { const lo = a < 0 ? gx : x[a], hi = x[b], h = cut[3]; g.save(); g.transform(1, 0, -(hi - lo) / h, 1, lo - ((FOOT - (cut[5] + h)) * (hi - lo)) / h, 0); put(cut); g.restore(); };
      frame(DOOR, 0, 4); frame(WINDOW, 11, 13);
      piece(N - 3, 643, () => put([0, 717, 1024, 78, 0, 606])); // likewise the brackets under the balcony, with the course they sit on
      /* the eaves reach down past the balcony's sides; a copy that moves with the balcony keeps daylight out when the roof slides */
      piece(N - 2, 606, () => { put([0, 263, 1024, 165, 0, 319]); put(BALCONY); }); piece(N - 1, 330, () => put(ROOF));
      if (dark) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(9,12,28,.46)'; g.fillRect(-700, -1600, 1400, 1700); g.globalCompositeOperation = 'source-over'; piece(N - 2, 606, () => put(LAMP)); }
      for (const p of dust) { g.globalAlpha = Math.max(0, p.a * (dark && !p.g ? 0.5 : 1)); g.fillStyle = dark ? '#8C8070' : p.g ? '#6F6A62' : '#B4A48C'; if (p.g) { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fill(); } else g.drawImage(cloud, p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4); }
      g.globalAlpha = 1; g.restore();
    };
    const puff = (i: number, hard: number) => {
      const y = (i < N - 2 ? JOINTS[i] : i === N - 2 ? 600 : 480) - FOOT, n = Math.min(3, 1 + Math.floor(hard / 260)); if (dust.length > 240) return;
      for (let k = 0; k < n; k++) { const side = Math.random() < 0.5 ? 0 : 1, grit = Math.random() < 0.3; dust.push({ x: EDGE[i][side] - 512 + x[i] + (side ? -1 : 1) * Math.random() * 60, y, vx: (side ? 1 : -1) * (10 + Math.random() * 50) + v[i] * 0.12, vy: -20 - Math.random() * 30, r: grit ? 1.6 + Math.random() * 2.2 : 8 + Math.random() * 16, a: grit ? 0.9 : 0.34, g: grit ? 1 : 0 }); }
    };
    const step = (dt: number) => {
      /* the ground follows the hand, or its own small tremor, and is pulled home when let go */
      const t = hold ? goal : joltT > 0 ? Math.sin(joltT * 34) * jolt * Math.min(1, joltT * 3) : 0; if (joltT > 0) joltT -= dt;
      const gk = hold || joltT > 0 ? 1500 : 320, gd = hold || joltT > 0 ? 62 : 34; gv += (gk * (t - gx) - gd * gv) * dt; gx += gv * dt;
      for (let i = 0; i < N; i++) {
        const pull = (d: number, w: number) => 24000 * d * (1 + Math.min(4, (d / 4.5) * (d / 4.5))) + 46 * w, a = x[i] - (i ? x[i - 1] : gx), av = v[i] - (i ? v[i - 1] : gv);
        let f = -pull(a, av); if (i < N - 1) f += pull(x[i + 1] - x[i], v[i + 1] - v[i]);
        v[i] += (f / MASS[i] - 3 * (v[i] - gv)) * dt;
      }
      for (let i = 0; i < N; i++) x[i] += v[i] * dt;
    };
    const loop = (now: number) => {
      const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016), n = Math.ceil(dt * 900); last = now; for (let k = 0; k < n; k++) step(dt / n);
      let busy = hold || joltT > 0 || Math.abs(gx) > 0.05 || Math.abs(gv) > 0.5, fast = 0;
      for (let i = 0; i < N; i++) { const slip = Math.abs(v[i] - (i ? v[i - 1] : gv)); fast = Math.max(fast, Math.abs(v[i])); if (Math.abs(x[i]) > 0.06 || Math.abs(v[i]) > 0.6) busy = true; if (slip > 45 && Math.random() < slip / 900) puff(i, slip); }
      if (hold) hit = Math.max(hit, fast);
      for (let k = dust.length - 1; k >= 0; k--) { const p = dust[k]; p.vy += (p.g ? 900 : 60) * dt; p.vx *= 1 - 1.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) { if (p.y > -3) { p.y = -3; p.vy *= -0.25; p.vx *= 0.5; p.a -= dt * 1.4; } } else { p.r += 26 * dt; p.a -= 0.26 * dt; } if (p.a <= 0) dust.splice(k, 1); }
      draw();
      if (!hold && hit > 260 && fast < 40) { hit = 0; setStood(true); }
      if (busy || dust.length) raf = requestAnimationFrame(loop); else { raf = 0; x.fill(0); v.fill(0); gx = gv = 0; draw(); }
    };
    const wake = () => { if (!raf && ready) { last = 0; raf = requestAnimationFrame(loop); } };
    const shake = (much: number, secs: number) => { jolt = much; joltT = secs; wake(); };
    c.addEventListener('pointerdown', (e) => { if (e.button) return; c.setPointerCapture(e.pointerId); hold = true; px = e.clientX; goal = 0; moved = 0; hit = 0; joltT = 0; played = true; setHeld(true); wake(); }, o);
    c.addEventListener('pointermove', (e) => { if (!hold) return; const d = (e.clientX - px) / s, m = 120; moved += Math.abs(d - goal); goal = d / (1 + Math.abs(d) / (m * 2.2)); wake(); }, o); // it gives less the further you pull
    const up = () => { if (!hold) return; hold = false; setHeld(false); if (moved < 14) { hit = 300; shake(still ? 14 : 30, 0.7); } }; // a tap is a small earthquake
    c.addEventListener('pointerup', up, o); c.addEventListener('pointercancel', up, o);
    c.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit = 300; played = true; shake(still ? 14 : e.key.startsWith('Arrow') ? 24 : 44, e.key.startsWith('Arrow') ? 0.45 : 1); } }, o);
    const ro = new ResizeObserver(size); ro.observe(c);
    const mo = new MutationObserver(draw); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    /* the picture is only fetched as you get near; the first time it is in full view a faint tremor shows it is loose */
    const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); img.onload = () => { if (dead) return; ready = true; c.dataset.ready = ''; size(); if (seen) first(); }; img.src = '/media/house.webp'; }, { rootMargin: '900px' }); near.observe(c);
    const first = () => { if (played || still || !ready) return; played = true; setTimeout(() => { if (!dead && !hold) shake(13, 0.6); }, 500); };
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) first(); }, { threshold: 0.75 }); view.observe(c);
    return () => { dead = true; cancelAnimationFrame(raf); ac.abort(); ro.disconnect(); mo.disconnect(); near.disconnect(); view.disconnect(); };
  }, []);
  return (
    <section className="house" aria-labelledby="house-t">
      <h2 className="h" id="house-t" aria-live="polite"><span key={stood ? 'b' : 'a'}>{stood ? 'Still standing.' : 'Shake it. It holds.'}</span></h2>
      <p>Stone, then wood, then stone, with no mortar. The layers slide a little and settle back, which is how houses like this ride out earthquakes in Himachal.</p>
      <canvas ref={cv} tabIndex={0} role="img" aria-label="A tall stone and wood tower house with a carved balcony and a slate roof. Drag sideways to shake it, or press the arrow keys" data-held={held || undefined} />
    </section>
  );
}
