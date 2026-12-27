'use client';
/* The opening of the home page (see lib/intro for when it plays). Sanyam's two names stand in the middle; a window opens between them and pushes them apart, and changes shape
   with every photo from home. It closes, the names meet, and together they glide up to be the title at the top of the page while the
   hero draws itself below. Any click, key or scroll skips it. */
import { useEffect, useRef } from 'react';
import { SHOOT } from '@/lib/intro';

const SHOTS: [string, number, string][] = [['orchard', 4 / 3, '50% 60%'], ['flags', 3 / 4, '40% 50%'], ['village', 4 / 5, '50% 90%'], ['me', 4 / 5, '50% 25%'], ['clouds', 3 / 2, '50% 90%'], ['valley', 2 / 3, '50% 60%'], ['ridge', 4 / 3, '50% 75%']];
const FIRST = 620, EACH = 230, CLOSE = FIRST + EACH * SHOTS.length + 150, MEET = CLOSE + 520, FLY = MEET + 90, END = FLY + 780;
const mix = (a: number, b: number, k: number) => a + (b - a) * k, cl = (x: number) => Math.min(1, Math.max(0, x));
const out = (x: number) => 1 - (1 - x) ** 4, io = (x: number) => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);
const at = (t: number, a: number, b: number, e = io) => e(cl((t - a) / (b - a)));

export default function Opening() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement, el = box.current!; if (!root.classList.contains('intro-on')) return;
    const win = el.querySelector<HTMLElement>('.op-win')!, pics = [...win.children] as HTMLElement[], [w1, w2] = [...el.querySelectorAll<HTMLElement>('.op-w')], back = el.querySelector<HTMLElement>('.op-bg')!;
    const logo = document.querySelector<HTMLElement>('.logo')!, ac = new AbortController(), o = { signal: ac.signal, passive: true };
    let raf = 0, t0 = 0, prev = 0, over = false, live = true, told = false, W = 0, H = 0, F = 0, a = 0, b = 0, sp = 0, unit = 0;
    let head = { x1: 0, x2: 0, y: 0, k: 1 }; const s = { w: 0, h: 0, vw: 0, vh: 0 };
    const tell = () => { if (!told) { told = true; dispatchEvent(new Event('intro:done')); } }; // the hero draws itself under the photo
    const done = () => { if (over) return; over = true; cancelAnimationFrame(raf); ac.abort(); tell(); el.style.display = 'none'; root.classList.remove('intro-on'); };
    ['pointerdown', 'keydown', 'wheel', 'touchmove', 'resize'].forEach((e) => addEventListener(e, done, o));
    const measure = () => {
      W = root.clientWidth; H = innerHeight; F = Math.min(48, W * .07); el.style.setProperty('--f', `${F}px`); unit = Math.min(188, W * .29, H * .3);
      a = w1.offsetWidth; b = w2.offsetWidth; sp = F * .24; const r = document.createRange(); r.selectNodeContents(logo); const h = r.getBoundingClientRect(), k = parseFloat(getComputedStyle(logo).fontSize) / F;
      head = { x1: h.left, x2: h.right - b * k, y: h.top + h.height / 2, k };
    };
    const frame = (now: number) => {
      const t = now - t0, i = Math.max(0, Math.min(SHOTS.length - 1, Math.floor((t - FIRST) / EACH))), ar = SHOTS[i][1];
      const area = unit * unit * 1.12, tw = t < FIRST - 60 ? 0 : Math.min(Math.sqrt(area * ar), W - 48 - a - b - 2 * (sp + F * .5)), th = tw / ar;
      for (let d = Math.min(64, now - prev); d > 0; d -= 4) { const q = Math.min(4, d) / 1000; s.vw += ((tw - s.w) * 420 - s.vw * 33) * q; s.w += s.vw * q; s.vh += ((th - s.h) * 420 - s.vh * 33) * q; s.h += s.vh * q; } prev = now; // a spring, so the window never jumps between shapes
      const shut = at(t, CLOSE, MEET), w = Math.max(0, s.w) * (1 - shut), h = Math.max(0, s.h) * mix(1, .72, shut), show = Math.min(cl(s.w / 40), cl(w / 64));
      const gap = mix(sp, w + 2 * (sp + F * .5), show), total = a + b + gap, x0 = (W - total) / 2, cy = H / 2;
      win.style.transform = `translate(${x0 + a + (gap - w) / 2}px,${cy - h / 2}px)`; win.style.width = `${w}px`; win.style.height = `${h}px`; win.style.borderRadius = `${Math.min(10, h / 2, w / 2)}px`;
      pics.forEach((p, j) => { p.style.visibility = j === i ? 'visible' : 'hidden'; if (j === i) p.style.scale = String(mix(1.14, 1, at(t, FIRST + EACH * j, FIRST + EACH * j + 520, out))); });
      if (t >= FLY + 60) { back.style.opacity = '0'; tell(); }
      const go = at(t, FLY, END - 40), k = mix(1, head.k, go);
      [w1, w2].forEach((el2, j) => { const e = at(t, 60 + j * 90, 720 + j * 90, out), x = mix(j ? x0 + total - b : x0, j ? head.x2 : head.x1, go), y = mix(cy, head.y, go);
        el2.style.transform = `translate(${x}px,${y}px) translateY(-50%) scale(${k})`; el2.style.opacity = String(e); el2.style.filter = e < 1 ? `blur(${(1 - e) * 10}px)` : ''; });
      if (t >= END) done(); else raf = requestAnimationFrame(frame);
    };
    const load = (pics as HTMLImageElement[]).map((p) => { if (!p.src) p.src = p.dataset.src!; return p; }).map((p) => p.decode().catch(() => {}));
    Promise.race([Promise.all([...load, document.fonts.load('400 40px "Faculty Glyphic"')]), new Promise((r) => setTimeout(r, 2200))]).then(() => {
      if (over || !live) return; if ((pics as HTMLImageElement[]).some((p) => !p.naturalWidth)) return done(); // a photo is missing: no opening is better than a broken one
      measure(); t0 = prev = performance.now(); raf = requestAnimationFrame(frame);
    });
    return () => { live = false; ac.abort(); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="op" ref={box} aria-hidden="true">
      <div className="op-bg" />
      <div className="op-win">{SHOTS.map(([n, , pos]) => <img key={n} data-src={`/media/open/${n}.webp`} alt="" fetchPriority="high" suppressHydrationWarning style={{ objectPosition: pos }} />)}</div>
      <span className="op-w">Sanyam</span><span className="op-w">Sharma</span>
      <script dangerouslySetInnerHTML={{ __html: SHOOT }} />
    </div>
  );
}
