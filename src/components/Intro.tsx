'use client';
/* The opening, once a visit. The river below home draws an S; the S is both of Sanyam's initials; then it rises to become the
   logo and the hero's lines build under it. Any click, key or scroll skips to the end. */
import { useEffect, useRef, useState } from 'react';
import { MARKS, RIVER, boxOf, run, slices, strand, type P } from '@/lib/mark';
import { pickV } from './Mark';

const IMG = { src: '/media/hills.webp', w: 1600, h: 2400 }, CROP = { x: .2, y: .345, w: .66, h: .4 }; // the part of the photo that is shown
const T = { photo: [0, 600], draw: [450, 1450], leave: [1500, 2150], turn: [1500, 2200], split: [2250, 2850], join: [3600, 4300] } as const, END = 4300;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const out = (x: number) => 1 - (1 - x) ** 4, both = (x: number) => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);
const at = (t: number, [a, b]: readonly [number, number], e = out) => e(Math.min(1, Math.max(0, (t - a) / (b - a))));

export default function Intro() {
  const [v, setV] = useState(-1); useEffect(() => setV(pickV()), []);
  const box = useRef<HTMLDivElement>(null), cvr = useRef<HTMLCanvasElement>(null), pic = useRef<HTMLDivElement>(null), name = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (v < 0) return; const M = MARKS[v], BOX = boxOf(M);
    const root = document.documentElement, el = box.current!, cv = cvr.current!, cx = cv.getContext('2d')!; if (!root.classList.contains('intro-on')) return;
    let raf = 0, t0 = 0, over = false, W = 0, H = 0;
    const logo = document.querySelector<HTMLElement>('.logo svg')!;
    const done = () => {
      if (over) return; over = true; cancelAnimationFrame(raf); ac.abort();
      try { sessionStorage.setItem('intro', '1'); } catch { /* storage off */ }
      root.classList.remove('intro-on'); el.hidden = true; dispatchEvent(new Event('intro:done'));
    };
    const ac = new AbortController(), o = { signal: ac.signal, passive: true };
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, done, o));

    type R = { x: number; y: number; w: number; h: number };
    const rect = (e: Element): R => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
    /* the S's ten points, placed so the finished mark fills a box */
    const put = (r: R) => { const k = r.h / BOX.h; return { k, pts: M.pts.map(([x, y]) => [r.x + (x - BOX.x) * k, r.y + (y - BOX.y) * k] as P) }; };
    const paint = (pts: P[], w: (u: number) => number, to: number) => { const r = run(pts); (M.kind === 'letter' ? M.strands : [[-.5, .5] as P]).forEach((s) => { const p = strand(r, s, w, to); if (!p.length) return; cx.beginPath(); p.forEach((q) => cx.lineTo(q[0], q[1])); cx.fill(); }); };
    /* the circle, with the river left out of it. Drawn aside first, so the river is a real hole */
    const side = document.createElement('canvas'), sx = side.getContext('2d')!;
    const disc = (r: R, pts: P[], w: (u: number) => number, alpha: number, cut: number, ink: string) => {
      if (M.kind !== 'disc' || alpha <= 0) return; const d = cv.width / W, k = r.h / 100, z = Math.ceil(r.h * d) + 4; if (side.width !== z) side.width = side.height = z;
      sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, z, z); sx.setTransform(d, 0, 0, d, -r.x * d + 2, -r.y * d + 2);
      sx.fillStyle = ink; sx.beginPath(); sx.arc(r.x + r.h / 2, r.y + r.h / 2, r.h / 2, 0, 7); sx.fill(); sx.globalCompositeOperation = 'destination-out';
      const o2 = strand(run(pts), [-.5, .5], w); sx.beginPath(); o2.forEach((q) => sx.lineTo(q[0], q[1])); sx.fill();
      if (M.lines && cut > 0) { const sl = slices(M.lines), gap = sl[1][0] - sl[0][1]; sl.forEach(([y, h], i) => { if (i < sl.length - 1) sx.fillRect(r.x - 2, r.y + (y + h + (gap * (1 - cut)) / 2) * k, r.h + 4, gap * cut * k); }); }
      cx.globalAlpha = alpha; cx.drawImage(side, r.x - 2 / d, r.y - 2 / d, z / d, z / d); cx.globalAlpha = 1;
    };
    let ph: R, big: R, a: R, b: R, lg: R;
    const measure = () => {
      const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      ph = rect(pic.current!); const h = Math.min(200, H * .28); big = { h, w: (h * BOX.w) / BOX.h, x: (W - (h * BOX.w) / BOX.h) / 2, y: (H - h) / 2 };
      const [i, j] = [...name.current!.querySelectorAll('i')].map(rect); a = i; b = j ?? i; lg = rect(logo);
    };
    const frame = (now: number) => {
      const t = now - t0, dark = root.dataset.theme === 'dark'; cx.clearRect(0, 0, W, H);
      const pin = at(t, T.photo), go = at(t, T.leave, both); pic.current!.style.setProperty('--k', `${(pin * (1 - go) * 7).toFixed(2)}px`); pic.current!.style.scale = String(mix(1.05, 1, pin));
      const m = at(t, T.turn, both), sp = at(t, T.split, both), j = at(t, T.join, both), name1 = at(t, [2620, 3150]) * (1 - at(t, [3500, 3750]));
      const c = dark ? 255 : Math.round(mix(255, 0, Math.min(1, Math.max(0, (go - .25) * 2)))); cx.fillStyle = `rgb(${c},${c},${c})`;
      const river = RIVER.map(([x, y]) => [ph.x + ((x - CROP.x) / CROP.w) * ph.w, ph.y + ((y - CROP.y) / CROP.h) * ph.h] as P);
      const to = Math.min(1, at(t, T.draw, (x) => x * x * (3 - 2 * x)) * 1.02), rk = ph.h / 420;
      if (M.kind === 'disc') {
        /* the photo closes to a circle, the hillsides turn to ink and only the river is left open */
        const D = Math.min(ph.w, ph.h) * .98, c0: R = { x: ph.x + (ph.w - D) / 2, y: ph.y + (ph.h - D) / 2, w: D, h: D }, cl = at(t, [250, 1250], both), full = Math.hypot(ph.w, ph.h) / 2;
        pic.current!.style.clipPath = `circle(${mix(full, D / 2, cl)}px)`;
        let q: R = { x: mix(c0.x, big.x, m), y: mix(c0.y, big.y, m), w: 0, h: mix(D, big.h, m) };
        if (sp > 0) q = { x: mix(big.x, a.x, sp), y: mix(big.y, a.y, sp), w: 0, h: mix(big.h, a.h, sp) }; if (j > 0) q = { x: mix(a.x, lg.x, j), y: mix(a.y, lg.y, j), w: 0, h: mix(a.h, lg.h, j) };
        const Q = put(q), pts = m < 1 ? river.map((p, i) => [mix(p[0], Q.pts[i][0], m), mix(p[1], Q.pts[i][1], m)] as P) : Q.pts, w = (u: number) => mix((3 + 15 * u) * rk, M.w(u) * Q.k, m), ink = at(t, [1500, 1950], (x) => x);
        if (ink < 1) { cx.fillStyle = '#fff'; cx.globalAlpha = 1 - ink; paint(pts, w, to); cx.globalAlpha = 1; }
        disc(q, pts, w, ink, at(t, [1900, 2400], both), dark ? '#fff' : '#000');
      } else if (sp <= 0) { const B = put(big); paint(river.map((p, i) => [mix(p[0], B.pts[i][0], m), mix(p[1], B.pts[i][1], m)] as P), (u) => mix((3 + 15 * u) * rk, M.w(u) * B.k, m), to); }
      else [a, b].forEach((r) => { const f = j > 0 ? { x: mix(r.x, lg.x, j), y: mix(r.y, lg.y, j), w: 0, h: mix(r.h, lg.h, j) } : { x: mix(big.x, r.x, sp), y: mix(big.y, r.y, sp), w: 0, h: mix(big.h, r.h, sp) }; const Q = put(f); paint(Q.pts, (u) => M.w(u) * Q.k, 1); });
      name.current!.style.setProperty('--a', name1.toFixed(3));
      if (t >= END) done(); else raf = requestAnimationFrame(frame);
    };
    const im = new Image(); im.src = IMG.src; let live = true;
    Promise.race([Promise.all([im.decode().catch(() => {}), document.fonts.load('400 40px "Faculty Glyphic"')]), new Promise((r) => setTimeout(r, 2500))]).then(() => { // a slow connection never waits more than this
      if (over || !live) return; if (!im.complete || !im.naturalWidth) return done();
      measure(); addEventListener('resize', measure, o); t0 = performance.now(); raf = requestAnimationFrame(frame);
    });
    return () => { live = false; ac.abort(); cancelAnimationFrame(raf); };
  }, [v]);
  const bx = boxOf(MARKS[v < 0 ? 0 : v]), ar = bx.w / bx.h;
  return (
    <div className="opn" ref={box} aria-hidden="true">
      <div className="opn-pic" ref={pic} style={{ backgroundImage: `url(${IMG.src})`, backgroundSize: `${100 / CROP.w}% ${100 / CROP.h}%`, backgroundPosition: `${(CROP.x / (1 - CROP.w)) * 100}% ${(CROP.y / (1 - CROP.h)) * 100}%`, aspectRatio: `${IMG.w * CROP.w} / ${IMG.h * CROP.h}` }} />
      {v >= 0 && MARKS[v].kind === 'disc'
        ? <p className="opn-name disc" ref={name}><i style={{ aspectRatio: 1 }} /><span>Sanyam Sharma</span></p>
        : <p className="opn-name" ref={name}><i style={{ aspectRatio: ar }} /><span>anyam</span><i className="b" style={{ aspectRatio: ar }} /><span>harma</span></p>}
      <canvas ref={cvr} />
    </div>
  );
}
