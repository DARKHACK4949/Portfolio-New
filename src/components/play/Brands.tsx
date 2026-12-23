'use client';
/* One card, many brands. ERA has three brands and two modes, and no component in it knows which one it is wearing.
   So this is one card, six times, with only its tokens changed. Pull the edge across and the next brand is already
   there underneath. All values are ERA's own.
   Every brand is a full layer. Layer k shows to the right of its own edge, at (k - place) widths, so going forward
   and going back are the same motion and it never runs out. */
import { useEffect, useRef, type CSSProperties } from 'react';
import type { PieceProps } from './pieces';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

type Look = { name: string; ground: string; css: Record<string, string> };
const F = { plex: '"IBM Plex Sans"', geist: '"Geist"', source: '"Source Sans 3"' };
const look = (name: string, ground: string, font: string, r: string[], c: string[]): Look => ({
  name, ground, css: { '--ff': font, '--rc': r[0], '--rb': r[1], '--rt': r[2], '--wd': r[3], '--wh': r[4], '--sf': c[0], '--ln': c[1], '--fg1': c[2], '--fg2': c[3], '--pb': c[4], '--po': c[5], '--ps': c[6], '--pf': c[7], '--tr': c[8] },
});
const R1 = ['16', '8', '4', '500', '600'], R2 = ['4', '2', '2', '600', '600'], R3 = ['4', '0', '4', '500', '500'];
const LT = ['#FFFFFF', '#D9D9D9', '#202020', '#646464'], DK = ['#222222', '#3A3A3A', '#EEEEEE', '#B4B4B4'];
const LOOKS: Look[] = [
  look('Brand 1, light. IBM Plex Sans, soft corners.', '#5B5BD6', F.plex, R1, [...LT, '#5B5BD6', '#FFFFFF', '#E6E7FF', '#272962', '#E6E7FF']),
  look('Brand 2, dark. Geist, tight corners.', '#101B20', F.geist, R2, [...DK, '#11809C', '#FFFFFF', '#003848', '#B6ECF7', '#3A3A3A']),
  look('Brand 3, light. Source Sans 3, square buttons.', '#29A383', F.source, R3, [...LT, '#29A383', '#202020', '#D6F1E3', '#1D3B31', '#D6F1E3']),
  look('Brand 1, dark. IBM Plex Sans, soft corners.', '#171625', F.plex, R1, [...DK, '#5B5BD6', '#FFFFFF', '#262A65', '#E0DFFE', '#3A3A3A']),
  look('Brand 2, light. Geist, tight corners.', '#3DB9CF', F.geist, R2, [...LT, '#3DB9CF', '#202020', '#CAF1F6', '#0D3C48', '#CAF1F6']),
  look('Brand 3, dark. Source Sans 3, square buttons.', '#121C18', F.source, R3, [...DK, '#29A383', '#191919', '#0B3B2C', '#ADF0D4', '#3A3A3A']),
];
const M = LOOKS.length, mod = (k: number) => ((k % M) + M) % M;

const Card = () => (
  <div className="br-card">
    <div className="br-top"><span><b>Release payment</b><small>Stage 2 of 4</small></span><em>Approved</em></div>
    <strong>$24,500</strong>
    <div className="br-bar"><i data-on="true" /><i data-on="true" /><i /><i /></div>
    <div className="br-row"><span>Email the receipt</span><i className="br-sw" /></div>
    <div className="br-btns"><u>Not yet</u><u className="p">Release</u></div>
  </div>
);

export default function Brands({ live, say, act }: PieceProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, layers = [...el.querySelectorAll<HTMLElement>('.br-l')], edge = el.querySelector<SVGPathElement>('.br-edge path')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* at: which place we are at. goal: where the edge wants to be. bow: how far the edge bends toward the finger */
    const s = { at: 0, v: 0, goal: 0, held: false, base: 0, dir: 0, fx: 0, fy: 0.5, by: 0.5, bow: 0, bv: 0, told: -99, hover: 0, hv: 0 };
    let W = 1, H = 1;
    const size = () => { W = el.clientWidth; H = el.clientHeight; };
    const tell = () => { const n = Math.round(s.at); if (n !== s.told) { s.told = n; say?.(LOOKS[mod(n)].name); } };
    const curve = (x: number, bow: number, y: number) => {
      const yy = y * H, h = H * 0.42, b = x + bow;
      return `${x.toFixed(1)} ${(yy - h * 1.5).toFixed(1)}C${x.toFixed(1)} ${(yy - h * 0.7).toFixed(1)} ${b.toFixed(1)} ${(yy - h * 0.5).toFixed(1)} ${b.toFixed(1)} ${yy.toFixed(1)}S${x.toFixed(1)} ${(yy + h * 0.7).toFixed(1)} ${x.toFixed(1)} ${(yy + h * 1.5).toFixed(1)}`;
    };
    const paint = () => {
      const lo = Math.floor(s.at + 1e-6); let drawn = false;
      layers.forEach((l, j) => {
        let k = lo - 1; while (mod(k) !== j) k++;
        const f = k - s.at; l.style.zIndex = String(k - lo + 2);
        if (f <= 0.0001) { l.style.clipPath = 'none'; l.style.visibility = f < -1.0001 ? 'hidden' : 'visible'; return; }
        if (f > 1.0001) { l.style.visibility = 'hidden'; return; }
        const rest = Math.max(0, 1 - (1 - f) * 12), peek = Math.min(16, W * 0.018) * (1 + s.hover * 0.9) * rest; // a sliver of the next brand always shows
        const x = f * W - peek, bow = s.bow - peek * 0.9 * rest, y = s.by * (1 - rest) + 0.5 * rest, c = curve(x, bow, y);
        l.style.visibility = 'visible'; l.style.clipPath = `path("M${W + 2} -999L${x.toFixed(1)} -999L${c}L${x.toFixed(1)} ${H + 999}L${W + 2} ${H + 999}Z")`;
        edge.setAttribute('d', `M${x.toFixed(1)} -9L${c}L${x.toFixed(1)} ${H + 9}`); drawn = true;
      });
      edge.style.opacity = drawn ? '1' : '0';
    };
    const t = ticker((dt) => {
      const n = 6, h = dt / n;
      for (let i = 0; i < n; i++) {
        const k = s.held ? 900 : 190, c = s.held ? 60 : 25; // tight while it is under the finger, softer once it is let go
        if (still) { s.at = s.goal; s.v = 0; } else { s.v += ((s.goal - s.at) * k - s.v * c) * h; s.at += s.v * h; }
        const want = still ? 0 : Math.max(-0.16, Math.min(0.16, -s.v * 0.05)) * W * (s.held ? 1 : 0.7);
        s.bv += ((want - s.bow) * 260 - s.bv * 17) * h; s.bow += s.bv * h; s.by += (s.fy - s.by) * (1 - Math.exp(-h * 16));
        s.hv += (((s.held ? 0 : s.hover > -1 ? hov : 0) - s.hover) * 300 - s.hv * 30) * h; s.hover += s.hv * h;
      }
      const done = !s.held && Math.abs(s.goal - s.at) < 0.0004 && Math.abs(s.v) < 0.003 && Math.abs(s.bow) < 0.2 && Math.abs(s.bv) < 1 && Math.abs(hov - s.hover) < 0.01;
      if (done) { s.at = s.goal; s.v = 0; s.bow = 0; } tell(); paint(); return !done;
    });
    let hov = 0;
    size(); if (!live) s.at = s.goal = 0.44; paint(); tell(); if (live) say?.('Pull the edge across');
    const go = (d: number) => { s.goal = Math.round(s.goal) + d; s.fy = 0.5; snd.play('thud', 0.15); t.wake(); };
    if (act) act.current = () => go(1);
    const ro = new ResizeObserver(() => { size(); paint(); }); ro.observe(el);
    const ac = new AbortController(), o = { signal: ac.signal };
    if (live) {
      let id = -1, x0 = 0, t0 = 0, lx = 0, vx = 0;
      el.addEventListener('pointerdown', (e) => {
        if (id !== -1 || e.button) return; id = e.pointerId; el.setPointerCapture(id); x0 = lx = e.clientX; t0 = e.timeStamp; vx = 0; s.dir = 0;
        s.base = Math.round(s.at); const r = el.getBoundingClientRect(); s.fy = (e.clientY - r.top) / r.height;
        if (Math.abs(s.at - s.base) > 0.04) { s.dir = s.at > s.base ? 1 : -1; s.held = true; aim(e); } // caught mid-flight
      }, o);
      const aim = (e: PointerEvent) => { // the edge comes to the finger and stays there
        const r = el.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); s.fy = (e.clientY - r.top) / r.height;
        s.goal = s.dir > 0 ? s.base + 1 - f : s.base - f; t.wake();
      };
      el.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) { if (e.pointerType !== 'touch') { const r = el.getBoundingClientRect(), n = (e.clientX - r.left) / r.width > 0.88 ? 1 : 0; if (n !== hov) { hov = n; t.wake(); } } return; }
        const dt = Math.max(4, e.timeStamp - t0); vx = vx * 0.6 + ((e.clientX - lx) / dt) * 1000 * 0.4; lx = e.clientX; t0 = e.timeStamp;
        if (!s.dir) { if (Math.abs(e.clientX - x0) < 6) return; s.dir = e.clientX < x0 ? 1 : -1; s.held = true; el.dataset.held = 'true'; snd.play('click', 0.2); }
        aim(e);
      }, o);
      const up = (e: PointerEvent) => {
        if (e.pointerId !== id) return; id = -1; s.held = false; delete el.dataset.held; hov = 0;
        if (!s.dir) { const r = el.getBoundingClientRect(); go((e.clientX - r.left) / r.width > 0.28 ? 1 : -1); return; } // a tap turns the page
        const v = e.timeStamp - t0 > 90 ? 0 : -vx / W, land = s.goal + v * 0.16, lo = s.dir > 0 ? s.base : s.base - 1;
        s.goal = Math.max(lo, Math.min(lo + 1, Math.round(land))); s.v += v * 0.35; if (s.goal !== s.base) snd.play('thud', 0.15); t.wake();
      };
      el.addEventListener('pointerup', up, o); el.addEventListener('pointercancel', up, o);
      el.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } }, o);
    } else { s.at = 0.44; s.fy = s.by = 0.42; paint(); if (!still) { s.goal = 0.72; t.wake(); } } // the tile rests halfway, so you see two brands on one card
    return () => { ac.abort(); ro.disconnect(); t.stop(); };
  }, [live, say, act]);
  return (
    <div ref={root} className="piece br" {...(live ? { role: 'group', tabIndex: 0, 'aria-label': 'One card in six looks. Use the left and right arrow keys.' } : {})}>
      {LOOKS.map((l, i) => <div key={i} className="br-l" aria-hidden="true" style={{ background: l.ground, ...l.css } as CSSProperties}><Card /></div>)}
      <svg className="br-edge" aria-hidden="true"><path fill="none" /></svg>
    </div>
  );
}
