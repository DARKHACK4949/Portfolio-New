'use client';
/* The opening, once a visit. A real product screen tips back and shows what it stands on: its components, then the tokens under
   those. Seen from the side the three layers are three lines, and the lines join into the S, which rises to become the logo.
   Any click, key or scroll skips to the end. */
import { useEffect, useRef } from 'react';
import { BAR, BARS, BOX, GAP, L, R, PATH, RT, TOP } from '@/lib/mark';

const SRC = '/media/case/sline_sales_web_01.webp', END = 4700;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number) => Math.min(1, Math.max(0, x)), out = (x: number) => 1 - (1 - x) ** 4, io = (x: number) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const at = (t: number, a: number, b: number, e = io) => e(cl((t - a) / (b - a)));

/* the boxes of that same dashboard, traced, in its own 1500 x 937 space: x, y, w, h, radius */
const BOXES = [[37,151,524,369,24],[573,151,523,369,24],[1108,151,351,369,24],[37,532,524,368,24],[573,532,523,368,24],[1108,532,351,368,24],[381,13,427,34,17],[1137,10,211,40,20],[52,212,160,44,22],[219,212,159,44,22],[386,212,160,44,22],[588,248,86,44,22],[682,248,96,44,22],[788,248,106,44,22],[902,248,107,44,22],[1120,163,327,121,18],[1120,297,327,90,18],[1120,394,327,90,18],[588,593,493,86,18],[588,690,493,86,18],[588,786,493,86,18],[52,589,98,44,22],[158,589,102,44,22],[268,589,91,44,22],[367,589,102,44,22],[52,645,494,171,18],[1122,592,322,135,18],[1122,741,322,135,18]];
const SWATCH = ['#22345C', '#4472B4', '#1F7FA3', '#15738A', '#F04E12', '#1EA853', '#C9D6EA', '#EDF3FB'];

export default function Intro() {
  const box = useRef<HTMLDivElement>(null), cvr = useRef<HTMLCanvasElement>(null), rig = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement, el = box.current!, cv = cvr.current!, cx = cv.getContext('2d')!; if (!root.classList.contains('intro-on')) return;
    const S = new Path2D(PATH); let raf = 0, t0 = 0, over = false, live = true, W = 0, H = 0, w = 0, k = 0, lg = { x: 0, y: 0, k: 0 };
    const sheets = [...rig.current!.children] as HTMLElement[], logo = document.querySelector<HTMLElement>('.logo svg')!, ac = new AbortController(), o = { signal: ac.signal, passive: true };
    const done = () => {
      if (over) return; over = true; cancelAnimationFrame(raf); ac.abort();
      try { sessionStorage.setItem('intro', '1'); } catch { /* storage off */ }
      root.classList.remove('intro-on'); dispatchEvent(new Event('intro:done'));
    };
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, done, o));
    const measure = () => {
      const d = Math.min(2, devicePixelRatio || 1), b = logo.getBoundingClientRect(); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      w = rig.current!.offsetWidth; k = Math.min(1.9, H * .0024); const q = b.height / BOX.h; lg = { k: q, x: b.left - BOX.x * q, y: b.top - BOX.y * q };
    };
    const frame = (now: number) => {
      const t = now - t0, tip = at(t, 650, 1650), side = at(t, 2350, 3050, (x) => x * x * (3 - 2 * x)), turn = mix(tip * 58, 90, side) * Math.PI / 180;
      const gap = mix(tip * Math.min(168, w * .25), GAP * k, side), sway = mix(tip * -26, 0, side) + (side ? 0 : at(t, 1650, 2350, (x) => x) * 3), drop = 1 - at(t, 2850, 3060, (x) => x);
      /* flat, without perspective: a stack drawn like this turns into true lines when it is seen from the side */
      sheets.forEach((s, i) => {
        s.style.transform = `rotateX(${turn}rad) rotateZ(${sway}deg) translateZ(${((1 - i) * gap).toFixed(2)}px) scale(${mix(.94, 1, at(t, 0, 700, out)) * mix(1, .8, tip)})`;
        s.style.opacity = String((i ? cl(tip * 4) : at(t, 0, 420, out)) * drop);
      });
      el.style.setProperty('--lab', String(at(t, 1250, 1650, out) * (1 - at(t, 2250, 2450, out))));
      cx.clearRect(0, 0, W, H);
      const ink = at(t, 2700, 2980, (x) => x); if (ink > 0) {
        const f = at(t, 3050, 3600), bend = at(t, 3450, 3900), up = at(t, 4050, END), q = mix(k, lg.k, up), X = mix(W / 2 - 50 * k, lg.x, up), Y = mix(H / 2 - 50 * k, lg.y, up), half = (w * .8) / 2;
        cx.globalAlpha = ink; cx.strokeStyle = root.dataset.theme === 'dark' ? '#fff' : '#000'; cx.lineWidth = mix(mix(1, 3, ink), BAR * q, f);
        if (bend >= 1) { cx.save(); cx.translate(X, Y); cx.scale(q, q); cx.lineWidth = BAR; cx.stroke(S); cx.restore(); }
        else { BARS.forEach(([a, b], i) => { const y = Y + (TOP + i * GAP) * q; cx.beginPath(); cx.moveTo(mix(W / 2 - half, X + a * q, f), y); cx.lineTo(mix(W / 2 + half, X + b * q, f), y); cx.stroke(); });
        if (bend > 0) { const e = Math.PI * bend; cx.beginPath(); cx.arc(X + L * q, Y + (TOP + R) * q, R * q, -Math.PI / 2 + .02, -Math.PI / 2 - e, true); cx.stroke(); cx.beginPath(); cx.arc(X + RT * q, Y + (50 + R) * q, R * q, -Math.PI / 2 - .02, -Math.PI / 2 + e); cx.stroke(); } }
        cx.globalAlpha = 1;
      }
      if (t >= END) done(); else raf = requestAnimationFrame(frame);
    };
    const im = new Image(); im.src = SRC;
    Promise.race([im.decode().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]).then(() => { // a slow connection never waits more than this
      if (over || !live) return; if (!im.complete || !im.naturalWidth) return done();
      measure(); addEventListener('resize', measure, o); t0 = performance.now(); raf = requestAnimationFrame(frame);
    });
    return () => { live = false; ac.abort(); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="opn" ref={box} aria-hidden="true">
      <div className="opn-rig" ref={rig}>
        <div className="opn-s"><img src={SRC} alt="" /></div>
        <div className="opn-s"><svg viewBox="0 0 1500 937">
          {BOXES.map(([x, y, bw, h, r], i) => <rect key={i} x={x} y={y} width={bw} height={h} rx={r} className={i < 6 ? 'big' : undefined} />)}
          {[668, 750, 832, 914, 996].map((x, i) => <rect key={x} x={x} y={330 + [0, 0, 6, 6, 0][i]} width="22" height={146 - [0, 0, 6, 6, 0][i]} rx="6" className="dot" />)}
          <path d="M108 427C150 432 170 440 196 440C240 440 250 361 284 361C320 361 335 476 371 476C405 476 420 393 458 393C495 393 515 470 546 487" />
        </svg></div>
        <div className="opn-s"><svg viewBox="0 0 1500 937">
          <g className="grid">{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${62.500 * (i + 1)} 0V937`} />)}{Array.from({ length: 14 }, (_, i) => <path key={'h' + i} d={`M0 ${62.500 * (i + 1)}H1500`} />)}</g>
          {SWATCH.map((c, i) => <rect key={c} x={125 + i * 162.5} y="687.5" width="112.500" height="112.500" rx="20" style={{ fill: c, stroke: 'none' }} />)}
          {[0, 14, 28, 56].map((r, i) => <rect key={r} x={125 + i * 162.5} y="437.500" width="112.500" height="112.500" rx={r} className="dot" />)}
          {[62.5, 125, 250, 437.5].map((l, i) => <rect key={l} x="812.500" y={437.5 + i * 31.25} width={l} height="18.750" rx="6" className="dot" />)}
        </svg></div>
      </div>
      <p className="opn-l"><span>Product</span><span>Components</span><span>Tokens</span></p>
      <canvas ref={cvr} />
    </div>
  );
}
