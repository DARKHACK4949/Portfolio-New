'use client';
/* Drag a lead, from the Sline Sales board. The card has weight: it hangs from the point you picked it up by, leans
   into the way it is moving, and the others make room before you let go. Throw it and it lands where it was heading.
   Names and stages are the ones on the product's own board. */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

const COLS = ['Quote Sent', 'Negotiation', 'Job Won'];
const LEADS = [
  { n: 'Sarah Chen', k: 'New installation', u: 'Panoramic', v: 420, c: 0 },
  { n: 'Lucas Meyer', k: 'Modernization', u: 'Passenger', v: 215, c: 0 },
  { n: 'Aarav Sharma', k: 'New installation', u: 'Hospital', v: 170, c: 1 },
  { n: 'Rachel Foster', k: 'New installation', u: 'Panoramic', v: 310, c: 1 },
  { n: 'Tarun Khurana', k: 'New installation', u: 'Passenger', v: 305, c: 2 },
  { n: 'Ava Thompson', k: 'New installation', u: 'Home', v: 64, c: 0 },
  { n: 'Emily Rodriguez', k: 'Modernization', u: 'Hospital', v: 225, c: 1 },
  { n: 'Laura Bennett', k: 'New installation', u: 'Freight', v: 190, c: 2 },
];
type Body = { x: number; y: number; vx: number; vy: number; r: number; rv: number; z: number; zv: number };

export default function Lead({ live, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, cards = [...el.querySelectorAll<HTMLElement>('.ld-c')], cols = [...el.querySelectorAll<HTMLElement>('.ld-col')], sums = cols.map((c) => c.querySelector<HTMLElement>('i')!), ns = cols.map((c) => c.querySelector<HTMLElement>('em')!);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const order = COLS.map((_, c) => LEADS.map((l, i) => [l, i] as const).filter(([l]) => l.c === c).map(([, i]) => i));
    const b: Body[] = LEADS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, rv: 0, z: 0, zv: 0 }));
    const shown = order.map((o) => o.reduce((s, i) => s + LEADS[i].v, 0));
    let U = 1, X: number[] = [], Y0 = 0, CW = 0, CH = 0, room = 0, first = 0;
    const hold = { i: -1, id: -1, gx: 0, gy: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, col: 0, row: 0, from: 0 };
    const size = () => {
      const a = cards[0]; CW = a.offsetWidth; CH = a.offsetHeight; U = CW / 280; first = 0;
      X = cols.map((c) => c.offsetLeft + (c.offsetWidth - CW) / 2); Y0 = cols[2].offsetTop + 60 * U; room = cols[2].offsetTop + cols[2].offsetHeight - 8 * U - Y0 - CH;
      if (cols[0].offsetWidth === 0) { first = 1; X[0] = X[1] - CW * 1.2; } // the phone shows the last two stages
    };
    const spot = (c: number, row: number, n: number) => ({ x: X[c], y: Y0 + row * Math.min(CH + 12 * U, n > 1 ? room / (n - 1) : CH) });
    const lists = () => order.map((o, c) => { const l = o.filter((i) => i !== hold.i) as (number | null)[]; if (hold.i >= 0 && hold.col === c) l.splice(hold.row, 0, null); return l; });
    const total = (c: number) => order[c].reduce((s, i) => s + (i === hold.i && hold.col !== c ? 0 : LEADS[i].v), 0) + (hold.i >= 0 && hold.col === c && !order[c].includes(hold.i) ? LEADS[hold.i].v : 0);
    const t = ticker((dt) => {
      let busy = hold.i >= 0; const L = lists(), n = 4, h = dt / n;
      L.forEach((l, c) => {
        cols[c].dataset.over = String(hold.i >= 0 && hold.col === c && hold.from !== c);
        l.forEach((i, row) => {
          if (i === null) return; const q = b[i], g = spot(c, row, l.length);
          for (let j = 0; j < n; j++) {
            if (still) { q.x = g.x; q.y = g.y; q.r = q.z = 0; break; }
            q.vx += ((g.x - q.x) * 210 - q.vx * 26) * h; q.vy += ((g.y - q.y) * 210 - q.vy * 26) * h; q.x += q.vx * h; q.y += q.vy * h;
            q.rv += (-q.r * 230 - q.rv * 20) * h; q.r += q.rv * h; q.zv += (-q.z * 260 - q.zv * 28) * h; q.z += q.zv * h;
          }
          if (Math.abs(g.x - q.x) + Math.abs(g.y - q.y) > 0.1 || Math.abs(q.vx) + Math.abs(q.vy) > 2 || Math.abs(q.r) > 0.02 || q.z > 0.004) busy = true; else { q.x = g.x; q.y = g.y; q.r = q.z = q.vx = q.vy = 0; }
          cards[i].style.zIndex = String(q.z > 0.05 ? 40 : 1 + row);
        });
        const goal = total(c), d = goal - shown[c]; shown[c] = Math.abs(d) < 0.5 || still ? goal : shown[c] + d * (1 - Math.exp(-dt * 11)); if (shown[c] !== goal) busy = true;
        const s = `$${Math.round(shown[c]).toLocaleString('en-US')}K`; if (sums[c].textContent !== s) sums[c].textContent = s;
        const m = String(l.length); if (ns[c].textContent !== m) ns[c].textContent = m;
      });
      if (hold.i >= 0) {
        const q = b[hold.i]; hold.vx *= Math.exp(-dt * 9); hold.vy *= Math.exp(-dt * 9);
        q.x = hold.x - hold.gx; q.y = hold.y - hold.gy; q.vx = hold.vx; q.vy = hold.vy;
        /* it hangs from the finger, so it leans with speed, more when held by an end */
        const lean = still ? 0 : Math.max(-9, Math.min(9, hold.vx / U * 0.011)) * (0.8 + Math.abs(hold.gx / CW - 0.5) * 0.7);
        for (let j = 0; j < n; j++) { q.rv += ((lean - q.r) * 190 - q.rv * 15) * h; q.r += q.rv * h; q.zv += ((1 - q.z) * 420 - q.zv * 34) * h; q.z += q.zv * h; }
        cards[hold.i].style.zIndex = '50';
      }
      paint(); return busy;
    });
    const paint = () => cards.forEach((c, i) => { const q = b[i]; c.style.transform = `translate3d(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px,0) rotate(${q.r.toFixed(3)}deg) scale(${(1 + q.z * 0.035).toFixed(4)})`; (c.firstElementChild as HTMLElement).style.opacity = q.z.toFixed(3); });
    const settle = () => { size(); order.forEach((o, c) => o.forEach((i, r) => { const g = spot(c, r, o.length); Object.assign(b[i], { x: g.x, y: g.y, vx: 0, vy: 0 }); })); t.wake(); };
    settle(); const ro = new ResizeObserver(settle); ro.observe(el);
    const near = (cx: number, cy: number) => {
      let c = first; for (let i = first; i < 3; i++) if (Math.abs(X[i] + CW / 2 - cx) < Math.abs(X[c] + CW / 2 - cx)) c = i;
      const n = order[c].filter((i) => i !== hold.i).length, step = Math.min(CH + 12 * U, n ? room / n : CH);
      return { c, r: Math.max(0, Math.min(n, Math.round((cy - CH / 2 - Y0) / step))) };
    };
    const place = (i: number, c: number, r: number, was: number) => {
      order.forEach((o) => { const k = o.indexOf(i); if (k >= 0) o.splice(k, 1); }); order[c].splice(r, 0, i);
      if (c !== was) { const sum = order[c].reduce((s, j) => s + LEADS[j].v, 0); say?.(c === 2 ? `${LEADS[i].n} won. $${sum.toLocaleString('en-US')}K closed.` : `${LEADS[i].n} moved to ${COLS[c]}`); snd.play(c === 2 ? 'done' : 'thud', 0.3); if (live) navigator.vibrate?.(c === 2 ? [12, 40, 12] : 10); cards[i].setAttribute('aria-label', `${LEADS[i].n}, ${COLS[c]}`); }
      else snd.play('thud', 0.1);
    };
    const ac = new AbortController(), o = { signal: ac.signal };
    const at = (i: number) => order.findIndex((l) => l.includes(i));
    if (live) {
      say?.('Pick up a card');
      const loc = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      cards.forEach((c, i) => {
        c.addEventListener('pointerdown', (e) => {
          if (hold.i >= 0 || e.button) return; const p = loc(e), q = b[i]; c.setPointerCapture(e.pointerId);
          Object.assign(hold, { i, id: e.pointerId, gx: p.x - q.x, gy: p.y - q.y, x: p.x, y: p.y, vx: 0, vy: 0, t: e.timeStamp, col: at(i), from: at(i), row: order[at(i)].indexOf(i) });
          c.style.transformOrigin = `${hold.gx}px ${hold.gy}px`; el.dataset.held = 'true'; snd.play('click', 0.3); t.wake();
        }, o);
        c.addEventListener('pointermove', (e) => {
          if (e.pointerId !== hold.id || hold.i !== i) return; const p = loc(e), dt = Math.max(4, e.timeStamp - hold.t);
          hold.vx = hold.vx * 0.6 + ((p.x - hold.x) / dt) * 1000 * 0.4; hold.vy = hold.vy * 0.6 + ((p.y - hold.y) / dt) * 1000 * 0.4; hold.x = p.x; hold.y = p.y; hold.t = e.timeStamp;
          const s = near(p.x - hold.gx + CW / 2, p.y - hold.gy + CH / 2); if (s.c !== hold.col) snd.play('click', 0.1); hold.col = s.c; hold.row = s.r; t.wake();
        }, o);
        const up = (e: PointerEvent) => {
          if (e.pointerId !== hold.id || hold.i !== i) return; if (e.timeStamp - hold.t > 90) hold.vx = hold.vy = 0;
          const s = near(hold.x - hold.gx + CW / 2 + hold.vx * 0.13, hold.y - hold.gy + CH / 2 + hold.vy * 0.13), was = hold.from; b[i].vx = hold.vx; b[i].vy = hold.vy;
          hold.i = -1; hold.id = -1; delete el.dataset.held; place(i, s.c, s.r, was); t.wake();
        };
        c.addEventListener('pointerup', up, o); c.addEventListener('pointercancel', up, o);
        c.addEventListener('keydown', (e) => {
          const col = at(i), row = order[col].indexOf(i), d = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as Record<string, number[]>)[e.key]; if (!d) return; e.preventDefault();
          const nc = Math.max(first, Math.min(2, col + d[0])), nr = Math.max(0, Math.min(order[nc].length - (nc === col ? 1 : 0), row + d[1])); if (nc !== col || nr !== row) { place(i, nc, nr, col); t.wake(); }
        }, o);
      });
    } else if (!still) { const w = setTimeout(() => { place(2, 2, 0, 1); b[2].z = 1; b[2].zv = 4; b[2].rv = 60; t.wake(); }, 140); ac.signal.addEventListener('abort', () => clearTimeout(w)); }
    el.dataset.ready = 'true';
    return () => { ac.abort(); ro.disconnect(); t.stop(); };
  }, [live, say]);
  return (
    <div ref={root} className="piece ld" data-live={live}>
      {COLS.map((c) => <div key={c} className="ld-col"><b>{c}<em>0</em></b><i>$0K</i></div>)}
      {LEADS.map((l) => (
        <div key={l.n} className="ld-c" {...(live ? { role: 'button', tabIndex: 0, 'aria-label': `${l.n}, ${COLS[l.c]}`, 'aria-roledescription': 'draggable card, move with the arrow keys' } : {})}>
          <span className="ld-sh" /><span className="ld-top"><s>{l.n.split(' ').map((w) => w[0]).join('')}</s><b>{l.n}<small>{l.k}</small></b></span>
          <span className="ld-tags"><u>{l.u}</u><u className="m">${l.v}K</u></span>
        </div>
      ))}
    </div>
  );
}
