'use client';
/* Another opening to compare. Sanyam's two names stand in the middle; a window opens between them and pushes them apart, and changes
   shape with every photo from home. The last one opens to the whole screen while the names join as the title at the top of the page.
   Then the photo closes into the hero's lines, and the headline is standing where it was. Any click, key or scroll skips it. */
import { useEffect, useRef } from 'react';

const SHOTS: [string, number, string][] = [['orchard', 4 / 3, '50% 60%'], ['flags', 3 / 4, '40% 50%'], ['village', 4 / 5, '50% 90%'], ['me', 4 / 5, '50% 25%'], ['clouds', 3 / 2, '50% 90%'], ['valley', 2 / 3, '50% 60%'], ['ridge', 4 / 3, '50% 75%']];
const FIRST = 620, EACH = 230, LAST = FIRST + EACH * (SHOTS.length - 1), GROW = LAST + 380, FULL = GROW + 900, SHUT = FULL + 320, END = SHUT + 1000;
const mix = (a: number, b: number, k: number) => a + (b - a) * k, cl = (x: number) => Math.min(1, Math.max(0, x));
const out = (x: number) => 1 - (1 - x) ** 4, io = (x: number) => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), soft = (x: number) => x * x * (3 - 2 * x);
const at = (t: number, a: number, b: number, e = io) => e(cl((t - a) / (b - a)));

export default function Opening() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement, el = box.current!; if (!root.classList.contains('intro-on')) return;
    const win = el.querySelector<HTMLElement>('.op-win')!, pics = [...win.children] as HTMLElement[], [w1, w2] = [...el.querySelectorAll<HTMLElement>('.op-w')], back = el.querySelector<HTMLElement>('.op-bg')!;
    const logo = document.querySelector<HTMLElement>('.logo')!, ac = new AbortController(), o = { signal: ac.signal, passive: true };
    let raf = 0, t0 = 0, prev = 0, over = false, live = true, told = false, W = 0, H = 0, F = 0, a = 0, b = 0, sp = 0, unit = 0, pitch = 7;
    let head = { x1: 0, x2: 0, y: 0, k: 1 }; const s = { w: 0, h: 0, vw: 0, vh: 0 };
    const tell = () => { if (!told) { told = true; dispatchEvent(new Event('intro:done')); } }; // the hero draws itself under the photo
    const done = () => { if (over) return; over = true; cancelAnimationFrame(raf); ac.abort(); tell(); el.style.display = 'none'; try { sessionStorage.setItem('intro', '1'); } catch { /* storage off */ } root.classList.remove('intro-on'); };
    ['pointerdown', 'keydown', 'wheel', 'touchmove', 'resize'].forEach((e) => addEventListener(e, done, o));
    const measure = () => {
      W = root.clientWidth; H = innerHeight; F = Math.min(48, W * .07); pitch = W < 700 ? 5 : W < 1100 ? 6 : 7; el.style.setProperty('--f', `${F}px`); unit = Math.min(188, W * .29, H * .3);
      a = w1.offsetWidth; b = w2.offsetWidth; sp = F * .24; const r = document.createRange(); r.selectNodeContents(logo); const h = r.getBoundingClientRect(), k = parseFloat(getComputedStyle(logo).fontSize) / F;
      head = { x1: h.left, x2: h.right - b * k, y: h.top + h.height / 2, k };
    };
    const frame = (now: number) => {
      const t = now - t0, dark = root.dataset.theme === 'dark', i = Math.max(0, Math.min(SHOTS.length - 1, Math.floor((t - FIRST) / EACH))), ar = SHOTS[i][1];
      const area = unit * unit * 1.12, tw = t < FIRST - 60 ? 0 : Math.min(Math.sqrt(area * ar), W - 48 - a - b - 2 * (sp + F * .5)), th = tw / ar;
      for (let d = Math.min(64, now - prev); d > 0; d -= 4) { const q = Math.min(4, d) / 1000; s.vw += ((tw - s.w) * 420 - s.vw * 33) * q; s.w += s.vw * q; s.vh += ((th - s.h) * 420 - s.vh * 33) * q; s.h += s.vh * q; } prev = now; // a spring, so the window never jumps between shapes
      const full = at(t, GROW, FULL), shut = at(t, SHUT, SHUT + 700, soft), gone = at(t, SHUT + 560, END, soft), show = cl(s.w / 40), pad = mix(sp, sp + F * .5, show);
      const total = a + b + (s.w > .5 ? s.w + pad * 2 : sp), x0 = (W - total) / 2, cy = H / 2, px = x0 + a + pad;
      const wx = mix(px, 0, full), wy = mix(cy - s.h / 2, 0, full), ww = mix(s.w, W, full), wh = mix(s.h, H, full);
      win.style.transform = `translate(${wx}px,${wy}px)`; win.style.width = `${Math.max(0, ww)}px`; win.style.height = `${Math.max(0, wh)}px`; win.style.borderRadius = `${mix(Math.min(10, s.h / 2), 0, full)}px`;
      pics.forEach((p, j) => { p.style.visibility = j === i ? 'visible' : 'hidden'; if (j === i) p.style.scale = String(mix(1.14, 1, at(t, FIRST + EACH * j, FIRST + EACH * j + 520, out)) * mix(1, 1.04, at(t, GROW, END, (x) => x))); });
      /* the photo closes into strips that sit exactly on the hero's lines */
      if (shut > 0) { const k = mix(pitch, 1.4, shut), y = Math.round(pitch / 2) + .5 - k / 2, m = `repeating-linear-gradient(#000 0 ${k}px,transparent ${k}px ${pitch}px)`; win.style.maskImage = m; win.style.setProperty('-webkit-mask-image', m); win.style.setProperty('mask-position', `0 ${y - pitch}px`); win.style.setProperty('-webkit-mask-position', `0 ${y - pitch}px`); win.style.setProperty('mask-size', `100% ${H + pitch * 2}px`); win.style.setProperty('-webkit-mask-size', `100% ${H + pitch * 2}px`); win.style.opacity = String(1 - gone); }
      if (t >= FULL + 60) { back.style.opacity = '0'; tell(); }
      const go = at(t, GROW, FULL - 40), k = mix(1, head.k, go), lite = at(t, GROW + 380, GROW + 620, soft) * (1 - at(t, SHUT + 180, SHUT + 560, soft)), c = Math.round(255 * (dark ? 1 : lite));
      [w1, w2].forEach((w, j) => { const e = at(t, 60 + j * 90, 720 + j * 90, out), x = mix(j ? x0 + total - b : x0, j ? head.x2 : head.x1, go), y = mix(cy, head.y, go);
        w.style.transform = `translate(${x}px,${y}px) translateY(-50%) scale(${k})`; w.style.opacity = String(e); w.style.filter = e < 1 ? `blur(${(1 - e) * 10}px)` : ''; w.style.color = `rgb(${c},${c},${c})`; });
      if (t >= END) done(); else raf = requestAnimationFrame(frame);
    };
    const load = pics.map((p) => (p as HTMLImageElement).decode().catch(() => {}));
    Promise.race([Promise.all([...load, document.fonts.load('400 40px "Faculty Glyphic"')]), new Promise((r) => setTimeout(r, 3500))]).then(() => {
      if (over || !live) return; if ((pics as HTMLImageElement[]).some((p) => !p.naturalWidth)) return done(); // a photo is missing: no opening is better than a broken one
      measure(); t0 = prev = performance.now(); raf = requestAnimationFrame(frame);
    });
    return () => { live = false; ac.abort(); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="op" ref={box} aria-hidden="true">
      <div className="op-bg" />
      <div className="op-win">{SHOTS.map(([n, , pos]) => <img key={n} src={`/media/open/${n}.webp`} alt="" style={{ objectPosition: pos }} />)}</div>
      <span className="op-w">Sanyam</span><span className="op-w">Sharma</span>
    </div>
  );
}
