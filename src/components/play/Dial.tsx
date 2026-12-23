'use client';
/* Day dial. Turn the ring and the day in the glass turns with it. The orange mark is the sun: up on the left at
   six, overhead at noon, down on the right at six, and under the horizon all night.
   The ring has weight. It follows your finger, clicks over a rib every fifteen minutes, keeps turning if you throw
   it and always comes to rest in a click. Dragging, throwing, scrolling, keys and "Now" all act on the same ring. */
import { useEffect, useRef } from 'react';
import { dialGL, type DialGL } from './dial-gl';
import type { PieceProps } from './pieces';
import { snd } from '@/lib/snd';

export const DAY_START = 18.25;
const TAU = Math.PI * 2, N = 96, RIB = TAU / N;
const toA = (h: number) => (h / 24) * TAU, toH = (a: number) => (((a / TAU) * 24) % 24 + 24) % 24;
export const clock = (h: number) => {
  const q = Math.round(h * 4) % 96, H = Math.floor(q / 4), m = (q % 4) * 15;
  return `${H % 12 || 12}:${String(m).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`;
};

export type Turn = { a: number; v: number };
export type DialEl = HTMLDivElement & { turn?: () => Turn; take?: (t: Turn) => void };

export default function Dial({ live = false, say, act, from }: PieceProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current! as DialEl, cv = el.querySelector('canvas')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seed = live ? from?.querySelector<DialEl>('.dial')?.turn?.() : undefined; // carry on from the tile, mid-turn or not
    /* a: where the ring is. raw: where the finger says it should be. The ribs pull a little between the two. */
    const s = { a: seed?.a ?? toA(DAY_START), v: seed?.v ?? 0, raw: 0, held: false, goal: null as number | null, mx: 0, my: 0, tx: 0, ty: 0 };
    let gl: DialGL | null = null, raf = 0, prev = 0, dead = false, rib = Math.round(s.a / RIB);

    const click = (hard: number) => { if (live) { navigator.vibrate?.(4); snd.play('click', Math.min(1, hard / 8)); } };
    const tell = () => {
      const h = toH(s.a), c = clock(h); say?.(c);
      if (live) { el.setAttribute('aria-valuenow', String(Math.round(h * 4) % 96)); el.setAttribute('aria-valuetext', c); }
    };
    const loop = (now: number) => {
      const dt = Math.min(0.034, prev ? (now - prev) / 1000 : 0.016); prev = now;
      if (s.held) {
        const a = s.raw - (RIB * 0.62 / TAU) * Math.sin(s.raw * N); // it sticks in each rib and slips to the next
        s.a = a;
      } else if (still) { s.a = s.goal ?? Math.round(s.a / RIB) * RIB; s.v = 0; s.goal = null; }
      else {
        const k = 8;
        for (let i = 0; i < k; i++) {
          const h = dt / k; let f: number;
          if (s.goal !== null) { f = (s.goal - s.a) * 42 - s.v * 13; if (Math.abs(s.goal - s.a) < RIB * 0.4 && Math.abs(s.v) < 0.5) s.goal = null; }
          else { const slow = Math.max(0, 1 - Math.abs(s.v) / 1.6); f = -(1500 / N) * Math.sin(s.a * N) * (0.35 + 0.65 * slow) - s.v * (1.5 + 34 * slow); }
          s.v += f * h; s.a += s.v * h;
        }
      }
      const r = Math.round(s.a / RIB); if (r !== rib) { rib = r; click(Math.abs(s.v)); tell(); }
      const e = 1 - Math.exp(-dt * 6); s.tx += (s.mx - s.tx) * e; s.ty += (s.my - s.ty) * e;
      const rest = !s.held && s.goal === null && Math.abs(s.v) < 0.004 && Math.abs(s.a / RIB - r) < 0.004;
      if (rest) { s.a = r * RIB; s.v = 0; }
      gl?.draw((s.a / TAU) * 24, s.tx, s.ty);
      raf = !rest || Math.abs(s.mx - s.tx) + Math.abs(s.my - s.ty) > 0.004 ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!raf && !dead) { prev = 0; raf = requestAnimationFrame(loop); } };

    dialGL(cv).then((g) => {
      if (dead) { g?.free(); return; }
      gl = g; if (!g) return;
      g.draw((s.a / TAU) * 24, 0, 0); el.dataset.ready = 'true'; wake();
    }).catch(() => { /* the still underneath stays */ });
    const ro = new ResizeObserver(() => { gl?.size(); gl?.draw((s.a / TAU) * 24, s.tx, s.ty); });
    ro.observe(cv);

    const kick = (v: number) => { s.goal = null; s.v = Math.max(-16, Math.min(16, v)); wake(); };
    const to = (h: number) => { let g = toA(h); g += Math.round((s.a - g) / TAU) * TAU; s.goal = Math.round(g / RIB) * RIB; s.held = false; wake(); };
    if (act) act.current = () => { const n = new Date(); to(n.getHours() + n.getMinutes() / 60); };
    el.turn = () => ({ a: s.a, v: s.held ? 0 : s.v });
    el.take = (t) => { s.a = t.a; s.v = t.v; s.goal = null; s.held = false; home = null; rib = Math.round(s.a / RIB); wake(); };

    const ac = new AbortController(), o = { signal: ac.signal };
    let home: number | null = null; // where the tile was before it was hovered
    const host = live ? el : (el.closest<HTMLElement>('[data-play-host]') ?? el);
    host.addEventListener('pointermove', (e) => {
      if (still || e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect(); s.mx = ((e.clientX - r.left) / r.width) * 2 - 1; s.my = 1 - ((e.clientY - r.top) / r.height) * 2; wake();
    }, o);
    host.addEventListener('pointerleave', () => { s.mx = s.my = 0; if (home !== null) { s.goal = home; home = null; } wake(); }, o);
    if (!live) host.addEventListener('pointerenter', (e) => { if (still || e.pointerType === 'touch' || home !== null) return; home = Math.round(s.a / RIB) * RIB; s.goal = home - 3 * RIB; wake(); }, o); // the tile turns back to golden light while you are over it
    if (live) {
      let id = -1, x = 0, y = 0, moved = 0;
      el.addEventListener('pointerdown', (e) => {
        if (id !== -1 || e.button !== 0) return;
        id = e.pointerId; x = e.clientX; y = e.clientY; el.setPointerCapture(id);
        s.goal = null; s.held = true; s.v = 0; s.raw = s.a; moved = e.timeStamp; el.dataset.held = 'true'; wake();
      }, o);
      el.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        const r = el.getBoundingClientRect(), R = Math.min(r.width * 0.43, r.height * 0.41), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const ax = x - cx, ay = y - cy, dx = e.clientX - x, dy = e.clientY - y;
        /* turn by the part of the movement that goes round; near the middle it stays calm instead of spinning */
        const d = (ax * dy - ay * dx) / Math.max(ax * ax + ay * ay, R * R * 0.3), t = e.timeStamp;
        s.raw += d; if (t > moved) s.v = s.v * 0.55 + (d / Math.max(4, t - moved)) * 1000 * 0.45; // speed comes from the finger, not from the frames
        x = e.clientX; y = e.clientY; moved = t; wake();
      }, o);
      const up = (e: PointerEvent) => {
        if (e.pointerId !== id) return; id = -1; s.held = false; delete el.dataset.held;
        kick(e.timeStamp - moved > 90 ? 0 : s.v);
      };
      el.addEventListener('pointerup', up, o); el.addEventListener('pointercancel', up, o);
      el.addEventListener('wheel', (e) => { e.preventDefault(); if (s.held) return; const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; kick(s.v + d * 0.02); }, { ...o, passive: false });
      el.addEventListener('keydown', (e) => {
        const step = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4 } as Record<string, number>)[e.key];
        if (e.key === 'Home') { e.preventDefault(); to(0); return; }
        if (!step) return;
        e.preventDefault(); s.goal = (Math.round((s.goal ?? s.a) / RIB) + step) * RIB; wake();
      }, o);
    }
    tell();
    return () => { dead = true; ac.abort(); ro.disconnect(); cancelAnimationFrame(raf); gl?.free(); };
  }, [live, say, act, from]);

  return (
    <div ref={root} className="piece dial" data-live={live} {...(live ? { role: 'slider', tabIndex: 0, 'aria-label': 'Time of day', 'aria-valuemin': 0, 'aria-valuemax': 95, 'aria-valuenow': 73 } : {})}>
      <canvas aria-hidden="true" />
    </div>
  );
}
