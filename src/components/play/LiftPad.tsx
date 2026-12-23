'use client';
/* Lift control. Just the panel, because that is where the design is. Press as many floors as you like: it takes
   them in the order a good lift would, finishing the direction it is going before it turns round. The line on
   the left is the shaft, with a light at every floor that is waiting. */
import { useEffect, useRef, useState } from 'react';
import type { PieceProps } from './pieces';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

const FL = ['G', '1', '2', '3', '4', '5', '6', '7', '8'], TOP = FL.length - 1;
const V = 2.9, A = 3.4, WAIT = 1150;

function drive(p: number, v: number, to: number, dt: number): [number, number] {
  const d = to - p, want = Math.sign(d) * Math.min(V, Math.sqrt(2 * A * 0.9 * Math.abs(d)), Math.abs(d) * 7);
  v += Math.max(-A * 1.5 * dt, Math.min(A * 1.5 * dt, want - v)); p += v * dt;
  return Math.abs(to - p) < 0.0015 && Math.abs(v) < 0.07 ? [to, 0] : [p, v];
}

export default function LiftPad({ live, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null);
  const press = useRef<(i: number) => void>(() => {});
  const [lit, setLit] = useState<number[]>([]);
  const [at, setAt] = useState(2);
  useEffect(() => {
    const el = root.current!, digits = el.querySelector<HTMLElement>('.lp-digits')!, car = el.querySelector<HTMLElement>('.lp-car')!, arrow = el.querySelector<HTMLElement>('.lp-arrow')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const q = new Set<number>(); let pos = 2, vel = 0, to = 2, dir = 0, until = 0, moving = false;
    const sync = () => setLit([...q]);
    const paint = () => {
      const b = Math.floor(pos), f = pos - b, r = Math.max(0, Math.min(1, (f - 0.2) / 0.6)), roll = b + r * r * (3 - 2 * r);
      digits.style.transform = `translate3d(0,${(-(TOP - roll) * (100 / FL.length)).toFixed(3)}%,0)`;
      car.style.transform = `translate3d(0,${((TOP - pos) * 100).toFixed(2)}%,0)`;
    };
    const pick = () => {
      const all = [...q]; if (!all.length) return null; const room = (vel * vel) / (2 * A * 0.8);
      const ahead = (d: number) => all.filter((f) => (f - pos) * d > (vel ? room : 0.001)).sort((a, b) => (a - b) * d)[0];
      if (dir) { const f = ahead(dir); if (f !== undefined) return f; if (vel) return null; }
      return all.sort((a, b) => Math.abs(a - pos) - Math.abs(b - pos))[0];
    };
    const t = ticker((dt, now) => {
      if (!moving && q.size && now >= until) { const f = pick()!; to = f; dir = Math.sign(f - pos); moving = true; say?.(`Going ${dir > 0 ? 'up' : 'down'}`); }
      if (moving) {
        const f = pick(); if (f !== null && (!q.has(to) || (to - f) * dir > 0)) to = f;
        const w = Math.round(pos); if (still) { pos = to; vel = 0; } else [pos, vel] = drive(pos, vel, to, dt);
        if (Math.round(pos) !== w) snd.play('click', 0.1);
        if (pos === to && vel === 0) {
          const up = dir > 0; moving = false; q.delete(to); sync(); setAt(to); until = now + WAIT; snd.play('ding', up ? 0.2 : 1); if (live) navigator.vibrate?.(12);
          if (![...q].some((x) => (x - pos) * dir > 0)) dir = q.size ? -dir : 0;
          say?.(to ? `Floor ${FL[to]}` : 'Ground floor');
        }
      }
      arrow.dataset.go = dir > 0 ? 'up' : dir < 0 ? 'down' : ''; arrow.dataset.run = String(moving);
      paint(); return moving || q.size > 0;
    });
    press.current = (i) => {
      if (live) navigator.vibrate?.(6); snd.play('thud', 0.1);
      if (!moving && Math.round(pos) === i) { setLit([...q, i]); setTimeout(sync, 280); return; }
      if (!q.size && !moving) until = 0;
      q.add(i); sync(); t.wake();
    };
    paint(); say?.('Press a few floors');
    const ac = new AbortController();
    if (live) addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const i = FL.findIndex((f) => f.toLowerCase() === e.key.toLowerCase()); if (i >= 0) { e.preventDefault(); press.current(i); } }, { signal: ac.signal });
    const demo = live || still ? 0 : window.setTimeout(() => { press.current(6); }, 120);
    return () => { t.stop(); ac.abort(); clearTimeout(demo); };
  }, [live, say]);
  const B = live ? 'button' : 'span';
  return (
    <div ref={root} className="piece lp"><div className="lp-in">
      <div className="lp-plate">
        <div className="lp-glass" aria-hidden="true">
          <span className="lp-shaft"><i className="lp-car" />{[...FL.keys()].reverse().map((i) => <i key={i} className="lp-dot" data-lit={lit.includes(i)} />)}</span>
          <span className="lp-win"><span className="lp-digits">{[...FL].reverse().map((f) => <b key={f}>{f}</b>)}</span></span>
          <span className="lp-arrow"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12.3704 8.16485L18.8001 14.7953C19.2013 15.2091 18.9581 16 18.4297 16H5.5703C5.04189 16 4.79869 15.2091 5.1999 14.7953L11.6296 8.16485C11.8427 7.94505 12.1573 7.94505 12.3704 8.16485Z" /></svg></span>
        </div>
        <div className="lp-keys" {...(live ? { role: 'group', 'aria-label': 'Floors' } : {})}>
          {[6, 7, 8, 3, 4, 5, 0, 1, 2].map((i) => <B key={i} {...(live ? { type: 'button' as const, 'aria-label': i ? `Floor ${FL[i]}` : 'Ground floor', 'aria-current': at === i ? 'true' as const : undefined, onClick: () => press.current(i) } : {})} className="lp-k" data-lit={lit.includes(i)}><span>{FL[i]}</span></B>)}
        </div>
      </div>
    </div></div>
  );
}
