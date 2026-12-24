'use client';
/* Look closer. Calendars make you choose: the whole month with nothing readable in it, or one day and no idea what
   surrounds it. Here the month never leaves. The day under your finger opens up in place and the rest make room,
   so you get the detail and keep the context. (The maths is the graphical fisheye: the point you are on never
   moves, everything else slides away from it.) */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

type E = [string, string, 'w' | 'l' | 't', string?]; // time, what, kind (work, life, travel), where
const START = Date.UTC(2026, 10, 30), DAY = 864e5, TODAY = 24, COLS = 7, ROWS = 5;
const EV: Record<number, E[]> = {
  1: [['10:00', 'Research calls', 'w', 'Three elevator techs']], 2: [['4:00', 'Design critique', 'w', 'Bring the empty states']], 3: [['6:30', 'Dentist', 'l', 'Sector 22']], 5: [['5:00', 'Triund trek', 't', 'Meet at the bus stand']], 6: [['All day', 'Triund trek', 't', 'Back by dark']],
  8: [['11:00', 'Handoff', 'w', 'Service app, 14 screens'], ['8:00', 'Badminton', 'l', 'Court 3']], 9: [['4:00', 'Design critique', 'w', 'Kabir presents']], 11: [['12:00', 'Release review', 'w', 'Go or no go'], ['7:30', 'Kabir’s birthday', 'l', 'Don’t forget the cake']], 14: [['10:00', 'Sprint planning', 'w', 'Two weeks, keep it small']], 16: [['4:00', 'Design critique', 'w', 'The new calendar']], 17: [['8:00', 'Dinner with Maa', 'l', 'Her pick this time']], 19: [['7:00', 'Sunrise shoot', 'l', 'Kasauli, tripod, gloves']],
  21: [['11:00', 'Portfolio review', 'w', 'Meera and Arjun']], 22: [['3:00', 'Usability test', 'w', 'Five people, 30 min each'], ['8:00', 'Badminton', 'l', 'Court 1']], 24: [['11:00', 'Wrap up', 'w', 'Send the handoff notes'], ['5:00', 'Pack', 'l', 'Warm things, camera'], ['9:30', 'Bus to Shimla', 't', 'Sector 43, seat 12']], 25: [['1:00', 'Christmas lunch', 'l', 'Everyone at home']], 26: [['6:00', 'Kufri walk', 't', 'If it snows']], 28: [['2:00', 'Bus back', 't', 'Seat 8']], 29: [['11:00', 'Year in review', 'w', 'One page, no slides']], 31: [['9:00', 'New Year’s Eve', 'l', 'Terrace, bring a jacket']],
};
const CELLS = Array.from({ length: COLS * ROWS }, (_, i) => { const d = new Date(START + i * DAY), n = d.getUTCDate(), inn = d.getUTCMonth() === 11; return { n, inn, ev: inn ? EV[n] ?? [] : [], name: d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) }; });
/* keeps p still and pushes everything else towards the edges, harder the closer it is */
const lens = (x: number, p: number, d: number) => { const m = x < p ? p : 1 - p; if (m < 1e-6) return x; const t = Math.abs(x - p) / m; return p + (Math.sign(x - p) * m * ((d + 1) * t)) / (d * t + 1); };

export default function Closer({ live = false, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, g = grid.current!, cells = [...g.querySelectorAll<HTMLElement>('.cl-d')], heads = [...el.querySelectorAll<HTMLElement>('.cl-w span')], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const home = 24, mid = (i: number) => [((i % COLS) + 0.5) / COLS, (Math.floor(i / COLS) + 0.5) / ROWS]; // cell 24 is the 24th
    const [hx, hy] = mid(home), s = { x: hx, y: hy, d: live ? 1.5 : 2.6, gx: hx, gy: hy, gd: live ? 1.5 : 2.6, pin: -1, cur: home, on: home, told: -1, down: false, hover: false, moved: 0, sx: 0, sy: 0 }; let W = 1, H = 1, u = 1;
    const paint = () => {
      const X: number[] = [], Y: number[] = [], gap = 3 * u; for (let i = 0; i <= COLS; i++) X.push(lens(i / COLS, s.x, s.d) * W); for (let i = 0; i <= ROWS; i++) Y.push(lens(i / ROWS, s.y, s.d) * H);
      cells.forEach((c, i) => { const a = i % COLS, b = Math.floor(i / COLS), w = X[a + 1] - X[a] - gap, h = Y[b + 1] - Y[b] - gap; c.style.transform = `translate(${X[a].toFixed(2)}px,${Y[b].toFixed(2)}px)`; c.style.width = Math.max(2, w).toFixed(2) + 'px'; c.style.height = Math.max(2, h).toFixed(2) + 'px';
        const l = w > 176 * u && h > (76 + 65 * Math.max(1, CELLS[i].ev.length)) * u ? '3' : w > 104 * u && h > (35 + 29 * Math.max(1, CELLS[i].ev.length)) * u ? '2' : w > 62 * u && h > (30 + 24 * Math.max(1, CELLS[i].ev.length)) * u ? '1' : w < 25 * u || h < 22 * u ? 'x' : '0'; if (c.dataset.l !== l) c.dataset.l = l; });
      heads.forEach((c, i) => { c.style.transform = `translateX(${((X[i] + X[i + 1] - gap) / 2).toFixed(2)}px) translateX(-50%)`; c.style.opacity = String(Math.max(0, Math.min(1, (X[i + 1] - X[i] - 18 * u) / (14 * u)))); });
      const a = X.findIndex((x, i) => i < COLS && s.x * W >= x && s.x * W <= X[i + 1]), b = Y.findIndex((y, i) => i < ROWS && s.y * H >= y && s.y * H <= Y[i + 1]), k = Math.max(0, b) * COLS + Math.max(0, a); if (k !== s.on) { cells[s.on].removeAttribute('data-on'); s.on = k; if (s.down || s.hover) s.cur = k; if (live) { snd.play('click', 0.12); } } cells[s.on].setAttribute('data-on', '');
    };
    const loop = ticker((dt) => { const k = still ? 1 : 1 - Math.exp(-dt * (s.pin >= 0 || !s.down ? 13 : 24)); s.x += (s.gx - s.x) * k; s.y += (s.gy - s.y) * k; s.d += (s.gd - s.d) * (still ? 1 : 1 - Math.exp(-dt * 11)); const on = Math.abs(s.gx - s.x) + Math.abs(s.gy - s.y) + Math.abs(s.gd - s.d) * 0.1 > 0.0006; if (!on) { s.x = s.gx; s.y = s.gy; s.d = s.gd; } paint(); return on; });
    const size = () => { W = g.clientWidth; H = g.clientHeight; u = parseFloat(getComputedStyle(g).fontSize) / 16; paint(); }; size(); const ro = new ResizeObserver(size); ro.observe(g);
    const to = (x: number, y: number, d: number) => { s.gx = Math.max(0, Math.min(1, x)); s.gy = Math.max(0, Math.min(1, y)); s.gd = d; loop.wake(); };
    if (!live) { if (still) return () => { ro.disconnect(); loop.stop(); }; const T = [9, 13, 18, 24].map((i, k) => setTimeout(() => { const [x, y] = mid(i); to(x, y, 2.6); }, 350 + k * 750)); return () => { T.forEach(clearTimeout); ro.disconnect(); loop.stop(); }; }
    const mouse = matchMedia('(hover: hover)').matches, tell = (i: number) => { const c = CELLS[i]; say?.(`${c.name}${c.ev.length ? '. ' + c.ev.map((e) => e[1]).join(', ') : ', free'}`); };
    say?.(mouse ? 'Move over the days. Click one to open it fully' : 'Slide over the days. Tap one to open it fully');
    const OPEN = 13, pin = (i: number) => { s.pin = i; const [x, y] = mid(i); to(i % COLS === 0 ? x * 0.7 : i % COLS === COLS - 1 ? 1 - (1 - x) * 0.7 : x, y, OPEN); snd.play('thud', 0.25); tell(i); }, unpin = () => { s.pin = -1; s.gd = 2.6; snd.play('click', 0.3); loop.wake(); say?.(mouse ? 'Move over the days. Click one to open it fully' : 'Slide over the days. Tap one to open it fully'); };
    const at = (e: PointerEvent) => { const r = g.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }, ac = new AbortController(), o = { signal: ac.signal };
    el.addEventListener('pointerdown', (e) => { if (e.button) return; el.setPointerCapture(e.pointerId); s.down = true; s.moved = 0; s.sx = e.clientX; s.sy = e.clientY; if (s.pin < 0) { const [x, y] = at(e); to(x, y, 2.6); } }, o);
    el.addEventListener('pointermove', (e) => { if (s.down) s.moved = Math.max(s.moved, Math.hypot(e.clientX - s.sx, e.clientY - s.sy)); if (s.pin >= 0) { if (!s.down || s.moved < 14) return; s.pin = -1; } if (e.pointerType !== 'mouse' && !s.down) return; s.hover = e.pointerType === 'mouse'; const [x, y] = at(e); to(x, y, 2.6); }, o);
    el.addEventListener('pointerup', (e) => { if (!s.down) return; s.down = false; if (s.moved > 8) { tell(s.on); return; } if (s.pin >= 0) { unpin(); return; }
      const [x, y] = at(e); s.x = s.gx = Math.max(0, Math.min(1, x)); s.y = s.gy = Math.max(0, Math.min(1, y)); paint(); s.cur = s.on; pin(s.on); }, o);
    el.addEventListener('pointercancel', () => { s.down = false; }, o); el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && s.pin < 0 && !s.down) to(...(mid(home) as [number, number]), 1.5); }, o);
    el.addEventListener('keydown', (e) => { const a = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[e.key]; if (a) { e.preventDefault(); s.hover = false; const i = s.cur + a; if (i < 0 || i >= CELLS.length) return; s.cur = i; if (s.pin >= 0) pin(i); else { const [x, y] = mid(i); to(x, y, 2.6); tell(i); } } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (s.pin >= 0) unpin(); else pin(s.cur); } }, o);
    return () => { ac.abort(); ro.disconnect(); loop.stop(); };
  }, [live, say]);
  return (
    <div ref={root} className="piece cl" {...(live ? { role: 'group', tabIndex: 0, 'aria-label': 'December 2026. Arrow keys move between days, Enter opens one' } : {})}>
      <p className="cl-m">December</p><div className="cl-w" aria-hidden="true">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}</div>
      <div ref={grid} className="cl-g" aria-hidden="true">{CELLS.map((c, i) => (
        <div key={i} className="cl-d" data-l="0" data-in={c.inn} data-today={(c.inn && c.n === TODAY) || undefined}>
          <b><span>{c.n}</span></b><div className="cl-e">{c.ev.map((e, k) => <p key={k} data-k={e[2]}><i>{e[1]}</i><small>{e[0]}</small><em>{e[3]}</em></p>)}{c.inn && !c.ev.length && <u>Free</u>}</div>
        </div>))}</div>
    </div>
  );
}
