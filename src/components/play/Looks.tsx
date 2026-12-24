'use client';
/* Six looks, one card. ERA has three brands and two modes, and no component in it knows which one it is wearing.
   So the stage is the system: brands run left to right, light turns dark on the way down, and the card and the room
   take their colour, corners, weight and typeface from wherever you put it. The six resting places use ERA's own values. */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

type V = [number, number, number];
const FONT = ['IBM Plex Sans', 'Geist', 'Source Sans 3'], FF = ['"IBM Plex Sans"', '"Geist"', '"Source Sans 3"'];
/* corners of the card, the button and the tag; weight of the title */
const SHAPE = [[16, 8, 4, 600], [4, 2, 2, 600], [4, 0, 4, 500]];
const TONE = { ground: [['#DDDDF7', '#D3EEF3', '#D2EDE0'], ['#171625', '#101B20', '#121C18']], brand: [['#5B5BD6', '#3DB9CF', '#29A383'], ['#5B5BD6', '#11809C', '#29A383']], soft: [['#E6E7FF', '#CAF1F6', '#D6F1E3'], ['#262A65', '#003848', '#0B3B2C']], onSoft: [['#272962', '#0D3C48', '#1D3B31'], ['#E0DFFE', '#B6ECF7', '#ADF0D4']] };
const SF = ['#FFFFFF', '#222222'], LN = ['#D9D9D9', '#3A3A3A'], F1 = ['#202020', '#EEEEEE'], F2 = ['#646464', '#B4B4B4'];

const un = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), re = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const lab = (h: string): V => { const [r, g, b] = [1, 3, 5].map((i) => un(parseInt(h.slice(i, i + 2), 16) / 255)), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
const rgb = ([L, a, b]: V): V => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((x) => Math.max(0, Math.min(1, x))) as V; };
const hex = (c: V) => '#' + rgb(c).map((x) => Math.round(re(x) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = (c: V) => { const [r, g, b] = rgb(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, con = (a: V, b: V) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a: V, b: V, t: number) => a.map((x, i) => x + (b[i] - x) * t) as V, ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const L = Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, v.map((r) => r.map(lab))])) as Record<keyof typeof TONE, V[][]>, P = [SF, LN, F1, F2].map((x) => x.map(lab)), INK = lab('#191919'), PAPER = lab('#FFFFFF');
const along = (r: V[], x: number) => (x <= 1 ? mix(r[0], r[1], x) : mix(r[1], r[2], x - 1)), field = (k: keyof typeof TONE, x: number, m: number) => mix(along(L[k][0], x), along(L[k][1], x), m);
const NAME = (i: number, j: number) => `Brand ${i + 1}, ${j ? 'dark' : 'light'}`;

/* the three typefaces sit in the same place and hand over to each other */
const T = ({ children }: { children: string }) => <span className="lk-t">{FF.map((f, i) => <span key={f} aria-hidden={i > 0} style={{ fontFamily: f, opacity: `var(--f${i})` }}>{children}</span>)}</span>;

export default function Looks({ live = false, say, act }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), dots = useRef<HTMLDivElement>(null), spec = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, c = card.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches, bits = [...spec.current!.querySelectorAll('b')], chip = spec.current!.querySelector('i')!;
    let w = 1, h = 1, cw = 1, ch = 1; const s = { x: 0, y: 0, gx: 0, gy: 0, vx: 0, vy: 0, held: false, px: 0, py: 0, t: 0, near: -1 }; s.gx = s.x; s.gy = s.y; // x runs 0 to 2 over the brands, y 0 to 1 over the modes
    const room = () => [Math.max(20, (w - cw) / 2 - w * 0.045), Math.max(14, (h - ch) / 2 - h * 0.05)];
    const put = (k: string, v: string) => c.style.setProperty(k, v);
    const paint = () => {
      const x = Math.max(0, Math.min(2, s.x)), y = Math.max(0, Math.min(1, s.y)), m = ss(0.38, 0.62, y), [rx, ry] = room(), i = Math.min(1, Math.floor(x)), f = x - i, sh = SHAPE[i].map((a, k) => a + (SHAPE[i + 1][k] - a) * f);
      const surf = mix(P[0][0], P[0][1], m), brand = field('brand', x, m), soft = field('soft', x, m), pick = (a: V, b: V, on: V) => (con(a, on) >= con(b, on) ? a : b), k = [f, 0]; k[1] = ss(0.4, 0.6, f);
      c.style.transform = `translate(calc(-50% + ${((s.x - 1) * rx).toFixed(2)}px),calc(-50% + ${((s.y - 0.5) * 2 * ry).toFixed(2)}px))`;
      put('--sf', hex(surf)); put('--ln', hex(mix(P[1][0], P[1][1], m))); put('--fg1', hex(pick(P[2][0], P[2][1], surf))); put('--fg2', hex(pick(P[3][0], P[3][1], surf))); put('--pb', hex(brand)); put('--po', hex(con(PAPER, brand) >= 4.2 ? PAPER : INK)); put('--ps', hex(soft)); put('--pf', hex(pick(along(L.onSoft[0], x), along(L.onSoft[1], x), soft)));
      put('--rc', sh[0].toFixed(2)); put('--rb', sh[1].toFixed(2)); put('--rt', sh[2].toFixed(2)); put('--wh', sh[3].toFixed(0)); [0, 1, 2].forEach((j) => put('--f' + j, String(j === i ? 1 - k[1] : j === i + 1 ? k[1] : 0)));
      const gr = field('ground', x, m), ink = hex(pick(P[2][0], P[2][1], gr)); el.style.background = hex(gr); el.style.setProperty('--ink', ink); [...dots.current!.children].forEach((d, j) => { (d as HTMLElement).style.transform = `translate(${(((j % 3) - 1) * rx).toFixed(1)}px,${((j < 3 ? -1 : 1) * ry).toFixed(1)}px)`; }); chip.style.background = hex(brand);
      const tx = [hex(brand), `Corner ${Math.round(sh[0])}`, FONT[f < 0.5 ? i : i + 1]]; bits.forEach((b, j) => { if (b.textContent !== tx[j]) b.textContent = tx[j]; });
      const n = Math.round(x) + 3 * Math.round(y); if (n !== s.near) { if (s.near >= 0 && live) { snd.play('tick', 0.3 + 0.1 * n); navigator.vibrate?.(5); } s.near = n; }
    };
    const loop = ticker((dt) => { if (!s.held) { for (const [p, v, t] of [['x', 'vx', 'gx'], ['y', 'vy', 'gy']] as const) { if (still) { s[p] = s[t]; s[v] = 0; } else for (let i = 0; i < 4; i++) { s[v] += ((s[t] - s[p]) * 210 - s[v] * 27) * (dt / 4); s[p] += s[v] * (dt / 4); } } } paint(); return s.held || Math.abs(s.gx - s.x) + Math.abs(s.gy - s.y) + Math.abs(s.vx) + Math.abs(s.vy) > 0.002; });
    const size = () => { w = el.clientWidth; h = el.clientHeight; cw = c.offsetWidth; ch = c.offsetHeight; paint(); }; size(); const ro = new ResizeObserver(size); ro.observe(el); document.fonts?.ready.then(size);
    const rest = (x: number, y: number) => { s.gx = Math.max(0, Math.min(2, Math.round(x))); s.gy = Math.max(0, Math.min(1, Math.round(y))); say?.(NAME(s.gx, s.gy)); loop.wake(); };
    if (!live) { if (still) return () => { ro.disconnect(); loop.stop(); }; const T = [[0, 0], [1, 1], [2, 0], [0, 0]].map(([x, y], i) => setTimeout(() => { s.gx = x; s.gy = y; loop.wake(); }, 300 + i * 850)); return () => { T.forEach(clearTimeout); ro.disconnect(); loop.stop(); }; }
    say?.('Drag the card. Brands across, light to dark down'); let n = 0; if (act) act.current = () => { n = Math.round(s.gx) + 3 * Math.round(s.gy) + 1; const o = [0, 1, 2, 5, 4, 3], i = o.indexOf(n - 1), k = o[(i + 1) % 6]; rest(k % 3, Math.floor(k / 3)); };
    const ac = new AbortController(), o = { signal: ac.signal };
    [...dots.current!.children].forEach((d, i) => d.addEventListener('click', () => { rest(i % 3, i < 3 ? 0 : 1); snd.play('thud', 0.2); }, o));
    c.addEventListener('pointerdown', (e) => { if (e.button) return; c.setPointerCapture(e.pointerId); s.held = true; el.dataset.held = ''; s.px = e.clientX; s.py = e.clientY; s.t = e.timeStamp; s.vx = s.vy = 0; snd.play('click', 0.3); loop.wake(); }, o);
    c.addEventListener('pointermove', (e) => { if (!s.held) return; const [rx, ry] = room(), dt = Math.max(1, e.timeStamp - s.t) / 1000, edge = (p: number, d: number, hi: number) => (p + d < 0 || p + d > hi ? p + d * 0.25 : p + d), dx = (e.clientX - s.px) / rx, dy = (e.clientY - s.py) / (2 * ry); s.x = edge(s.x, dx, 2); s.y = edge(s.y, dy, 1); s.vx += (dx / dt - s.vx) * 0.4; s.vy += (dy / dt - s.vy) * 0.4; s.px = e.clientX; s.py = e.clientY; s.t = e.timeStamp; }, o);
    const up = (e: PointerEvent) => { if (!s.held) return; s.held = false; delete el.dataset.held; if (e.timeStamp - s.t > 80) s.vx = s.vy = 0; rest(s.x + s.vx * 0.12, s.y + s.vy * 0.12); snd.play('thud', 0.2); }; c.addEventListener('pointerup', up, o); c.addEventListener('pointercancel', up, o);
    el.addEventListener('keydown', (e) => { const a = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]; if (!a) return; e.preventDefault(); rest(s.gx + a[0], s.gy + a[1]); }, o);
    return () => { ac.abort(); ro.disconnect(); loop.stop(); if (act) act.current = null; };
  }, [live, say, act]);
  return (
    <div ref={root} className="piece lk" {...(live ? { role: 'group', tabIndex: 0, 'aria-label': 'One card in three brands, light and dark. Use the arrow keys to move it' } : {})}>
      <div ref={dots} className="lk-dots" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</div>
      <div ref={card} className="lk-card">
        <div className="lk-top"><div><h4><T>Studio visit</T></h4><p><T>Friday 8 January, Chandigarh</T></p></div><em><T>2 places left</T></em></div>
        <div className="lk-slots">{['10:00', '11:30', '2:00', '4:30'].map((x, i) => <span key={x} data-on={i === 1} data-off={i === 2 || undefined}><T>{x}</T></span>)}</div>
        <div className="lk-row"><T>Remind me an hour before</T><i /></div>
        <div className="lk-btn"><T>Book 11:30</T></div>
        <div ref={spec} className="lk-spec" aria-hidden="true"><span><i /><b /></span><b /><b /></div>
      </div>
    </div>
  );
}
