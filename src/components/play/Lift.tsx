'use client';
/* Lift to the hills. A steel lift cabin whose doors open onto photos from home.
   It behaves like a real one: it speeds up, cruises and slows into the floor; press several buttons and it
   collects them in the direction it is already going; press the floor you are leaving and the doors come back.
   The six photos really are stacked in a shaft behind the doors, so the gap between them shows floors going past.
   One loop drives everything and it sleeps when nothing moves.
   `live` is the playable one. Without it the piece is a quiet tile that takes one ride when you hover it. */
import { useEffect, useRef, useState } from 'react';
import './lift.css';

export const FLOORS = [
  { n: 'G', say: 'The valley below home' },
  { n: '1', say: 'Orchards in the evening' },
  { n: '2', say: 'A temple village under the snow' },
  { n: '3', say: 'Prayer flags over the valley' },
  { n: '4', say: 'Clouds over the ridge' },
  { n: '5', say: 'The moon, still up in daylight' },
];
export const LIFT_START = 3;
const TOP = FLOORS.length - 1;
const V = 2.1, A = 2.6;            // lift: floors per second, and per second squared
const DV = 2, DA = 5.5;            // doors: the same, measured in door widths
const DWELL = 1100;                // how long it waits at a stop on the way

/* Solar icons by 480 Design (CC BY 4.0), the same family as the nav */
const D = {
  up: 'M12.3704 8.16485L18.8001 14.7953C19.2013 15.2091 18.9581 16 18.4297 16H5.5703C5.04189 16 4.79869 15.2091 5.1999 14.7953L11.6296 8.16485C11.8427 7.94505 12.1573 7.94505 12.3704 8.16485Z',
  left: 'M8.16485 11.6296L14.7953 5.1999C15.2091 4.79869 16 5.04189 16 5.5703L16 18.4297C16 18.9581 15.2091 19.2013 14.7953 18.8001L8.16485 12.3704C7.94505 12.1573 7.94505 11.8427 8.16485 11.6296Z',
  right: 'M15.8351 11.6296L9.20467 5.1999C8.79094 4.79869 8 5.04189 8 5.5703L8 18.4297C8 18.9581 8.79094 19.2013 9.20467 18.8001L15.8351 12.3704C16.055 12.1573 16.0549 11.8427 15.8351 11.6296Z',
  bell: 'M8.35179 20.2418C9.19288 21.311 10.5142 22 12 22C13.4858 22 14.8071 21.311 15.6482 20.2418C13.2264 20.57 10.7736 20.57 8.35179 20.2418ZM18.7491 9V9.7041C18.7491 10.5491 18.9903 11.3752 19.4422 12.0782L20.5496 13.8012C21.5612 15.3749 20.789 17.5139 19.0296 18.0116C14.4273 19.3134 9.57274 19.3134 4.97036 18.0116C3.21105 17.5139 2.43882 15.3749 3.45036 13.8012L4.5578 12.0782C5.00972 11.3752 5.25087 10.5491 5.25087 9.7041V9C5.25087 5.13401 8.27256 2 12 2C15.7274 2 18.7491 5.13401 18.7491 9Z',
};
const Ic = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={d} /></svg>;

/* one step of a motion that speeds up, cruises and brakes to a clean stop, from any position and speed */
function drive(p: number, v: number, to: number, vmax: number, acc: number, dt: number): [number, number] {
  const d = to - p, a = Math.abs(d);
  const want = Math.sign(d) * Math.min(vmax, Math.sqrt(2 * acc * 0.9 * a), a * 7);
  const dv = Math.max(-acc * 1.5 * dt, Math.min(acc * 1.5 * dt, want - v));
  v += dv; p += v * dt;
  if (Math.abs(to - p) < 0.0015 && Math.abs(v) < 0.06) return [to, 0];
  return [p, v];
}

/* a ride in progress, so the tile and the stage can hand it to each other without a jump */
export type Ride = { pos: number; vel: number; door: number; dv: number; doorTo: number; dir: number; phase: 'idle' | 'closing' | 'moving' | 'opening'; target: number; at: number; queue: number[] };
export type LiftEl = HTMLElement & { ride?: () => Ride; take?: (r: Ride) => void };

type Api = { press: (i: number) => void; hold: (on: boolean) => void; shut: () => void; sound: (on: boolean) => void };

export default function Lift({ live = false, seed, onFloor }: { live?: boolean; seed?: Ride; onFloor?: (i: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const api = useRef<Api>(null);
  const told = useRef(onFloor); told.current = onFloor;
  const [lit, setLit] = useState<number[]>([]);
  const [at, setAt] = useState(seed?.at ?? LIFT_START);
  const [say, setSay] = useState('');
  const [bell, setBell] = useState(false);
  const [warm, setWarm] = useState(live); // the tile only loads the photo it shows until someone hovers it

  useEffect(() => {
    const el = root.current! as LiftEl;
    const q = (s: string) => el.querySelector<HTMLElement>(s)!;
    const shaft = q('.lf-shaft'), view = q('.lf-view'), dl = q('.lf-d.l'), dr = q('.lf-d.r'), spill = q('.lf-spill'),
      digits = q('.lf-digits'), arrow = q('.lf-arrow'), car = q('.lf-car'), sheen = el.querySelectorAll<HTMLElement>('.lf-sheen');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = {
      pos: LIFT_START, vel: 0, door: 1, dv: 0, doorTo: 1, dir: 0, jolt: 0,
      phase: 'idle' as 'idle' | 'closing' | 'moving' | 'opening', held: false, until: 0,
      px: 0, py: 0, mx: 0, my: 0,
    };
    const queue = new Set<number>();
    let raf = 0, prev = 0, ctx: AudioContext | null = null, ring = false;
    const sync = () => setLit([...queue]);

    /* lifts ring once for up and twice for down */
    const chime = (n: number) => {
      if (!ring) return;
      ctx ??= new AudioContext(); ctx.resume();
      for (let k = 0; k < n; k++) [[784, 0.1], [1568, 0.03], [2352, 0.012]].forEach(([f, g]) => {
        const t = ctx!.currentTime + k * 0.34, o = ctx!.createOscillator(), a = ctx!.createGain();
        o.frequency.value = k ? f * 0.84 : f;
        a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        o.connect(a).connect(ctx!.destination); o.start(t); o.stop(t + 1.15);
      });
    };

    /* the next stop: the nearest wanted floor ahead that it can still brake for, or else turn round */
    const next = (): number | null => {
      if (!queue.size) return null;
      const all = [...queue], room = (s.vel * s.vel) / (2 * A * 0.8);
      const ahead = (d: number) => all.filter((f) => (f - s.pos) * d > (s.vel ? room : 0.001)).sort((a, b) => (a - b) * d)[0];
      if (s.dir) { const f = ahead(s.dir); if (f !== undefined) return f; if (s.vel) return null; }
      const f = all.sort((a, b) => Math.abs(a - s.pos) - Math.abs(b - s.pos))[0];
      return f;
    };
    let target = LIFT_START, last = LIFT_START;

    const paint = () => {
      shaft.style.transform = `translate3d(0,${((s.pos - TOP) * (100 / FLOORS.length)).toFixed(3)}%,0)`;
      const o = s.door;
      dl.style.transform = `translate3d(${(-o * 86).toFixed(2)}%,0,0)`;
      dr.style.transform = `translate3d(${(o * 86).toFixed(2)}%,0,0)`;
      view.style.transform = `translate3d(${(-s.px * 1.6).toFixed(2)}%,${(-s.py * 1.2).toFixed(2)}%,0) scale(${(1.1 - 0.05 * o).toFixed(4)})`;
      spill.style.opacity = o.toFixed(3); spill.style.transform = `scaleX(${(0.06 + 0.94 * o).toFixed(3)})`;
      /* the number waits on each floor and rolls between them, like a drum indicator */
      const b = Math.floor(s.pos), f = s.pos - b, r = Math.max(0, Math.min(1, (f - 0.24) / 0.52)), roll = b + r * r * (3 - 2 * r);
      digits.style.transform = `translate3d(0,${(-roll * (100 / FLOORS.length)).toFixed(3)}%,0)`;
      car.style.transform = `translate3d(0,${s.jolt.toFixed(2)}px,0)`;
      sheen.forEach((x) => { x.style.transform = `translate3d(${(s.px * 14).toFixed(2)}%,0,0)`; });
    };

    const loop = (now: number) => {
      const dt = Math.min(0.034, prev ? (now - prev) / 1000 : 0.016); prev = now;
      const v0 = s.vel;
      if (s.phase === 'moving') {
        /* a floor it is already braking for stays the target; only a nearer one can cut in */
        const t = next(); if (t !== null && (!queue.has(target) || (target - t) * s.dir > 0)) target = t;
        [s.pos, s.vel] = drive(s.pos, s.vel, target, V, A, dt);
        if (still) { s.pos = target; s.vel = 0; }
        if (s.pos === target && s.vel === 0) {
          s.phase = 'opening'; s.doorTo = 1; queue.delete(target); sync(); setAt(target); last = target;
          setSay(`Floor ${FLOORS[target].n}. ${FLOORS[target].say}.`); told.current?.(target);
          chime(s.dir < 0 ? 2 : 1); if (live) navigator.vibrate?.(12);
        }
      }
      if (still) { s.door = s.doorTo; s.dv = 0; }
      else [s.door, s.dv] = drive(s.door, s.dv, s.doorTo, DV, DA, dt);
      if (s.phase === 'closing' && s.door === 0) {
        const t = next();
        if (t === null) s.phase = 'idle';
        else { target = t; s.dir = Math.sign(t - s.pos) || 0; s.phase = 'moving'; if (t === s.pos) s.dir = 0; }
      }
      if (s.phase === 'opening' && s.door === 1) { s.phase = 'idle'; s.until = now + DWELL; if (!queue.size) s.dir = 0; }
      if (s.phase === 'idle' && queue.size && !s.held && now >= s.until) { s.phase = 'closing'; s.doorTo = 0; }
      const going = s.phase === 'moving' ? s.dir : queue.size && s.phase !== 'idle' ? s.dir : 0;
      arrow.dataset.go = going > 0 ? 'up' : going < 0 ? 'down' : '';
      arrow.dataset.run = String(s.phase === 'moving');
      /* you feel the start and the stop in the cabin, never the cruise */
      const acc = still ? 0 : (s.vel - v0) / dt;
      s.jolt += (acc * 0.55 - s.jolt) * (1 - Math.exp(-dt * 11));
      const k = 1 - Math.exp(-dt * 7);
      s.px += (s.mx - s.px) * k; s.py += (s.my - s.py) * k;
      paint();
      const busy = s.phase !== 'idle' || queue.size || s.door !== s.doorTo || Math.abs(s.jolt) > 0.01 || Math.abs(s.mx - s.px) + Math.abs(s.my - s.py) > 0.002;
      raf = busy ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!raf) { prev = 0; raf = requestAnimationFrame(loop); } };

    api.current = {
      press: (i) => {
        if (live) navigator.vibrate?.(6);
        const here = s.phase !== 'moving' && Math.round(s.pos) === i;
        if (here) { // already on this floor: open up, even if the doors were on their way shut
          queue.delete(i); s.doorTo = 1; s.phase = s.door === 1 ? 'idle' : 'opening'; s.until = performance.now() + DWELL;
          setLit((l) => [...l.filter((x) => x !== i), i]); setTimeout(sync, 260);
        } else {
          if (!queue.size) s.until = 0; // nobody waiting: leave straight away
          queue.add(i); sync();
        }
        wake();
      },
      hold: (on) => { s.held = on; if (on && s.phase !== 'moving') { s.doorTo = 1; if (s.door !== 1) s.phase = 'opening'; } if (!on) s.until = performance.now() + (queue.size ? 500 : 0); wake(); },
      shut: () => { if (s.phase !== 'moving') { s.until = 0; s.phase = 'closing'; s.doorTo = 0; wake(); } },
      sound: (on) => { ring = on; if (on) chime(1); },
    };

    const move = (e: PointerEvent) => {
      if (still || e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect(); s.mx = ((e.clientX - r.left) / r.width) * 2 - 1; s.my = ((e.clientY - r.top) / r.height) * 2 - 1; wake();
    };
    const leave = () => { s.mx = s.my = 0; wake(); };
    const host = live ? el : (el.closest<HTMLElement>('[data-lift-host]') ?? el);
    let trip = 0;
    const enter = (e: PointerEvent) => {
      if (live || still || e.pointerType === 'touch') return;
      setWarm(true);
      trip = window.setTimeout(() => { if (!queue.size && s.phase === 'idle') api.current!.press((Math.round(s.pos) + 2) % FLOORS.length); }, 180);
    };
    const out = () => { clearTimeout(trip); leave(); };
    host.addEventListener('pointermove', move); host.addEventListener('pointerleave', out); host.addEventListener('pointerenter', enter);
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const i = FLOORS.findIndex((f) => f.n.toLowerCase() === e.key.toLowerCase());
      if (i >= 0) { e.preventDefault(); api.current!.press(i); }
    };
    if (live) addEventListener('keydown', key);
    el.ride = () => ({ pos: s.pos, vel: s.vel, door: s.door, dv: s.dv, doorTo: s.doorTo, dir: s.dir, phase: s.phase, target, at: last, queue: [...queue] });
    el.take = (r) => {
      const { queue: qs, target: t, at: a, ...rest } = r;
      Object.assign(s, rest); target = t; last = a; queue.clear(); qs.forEach((f) => queue.add(f)); s.until = 0;
      sync(); setAt(a); setWarm(true); paint(); wake();
    };
    if (seed) el.take(seed);
    paint();
    return () => {
      cancelAnimationFrame(raf); clearTimeout(trip); ctx?.close();
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', out); host.removeEventListener('pointerenter', enter);
      removeEventListener('keydown', key);
    };
  // the seed is only where the ride starts
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  const order = [4, 5, 2, 3, 0, 1]; // two columns, ground at the bottom
  return (
    <div className="lift" ref={root} data-live={live}>
      <div className="lf-in">
        <div className="lf-car">
          <span className="lf-wall"><i className="lf-sheen" /></span>
          <span className="lf-floor"><i className="lf-spill" style={{ '--c': `var(--lf${at})` } as React.CSSProperties} /></span>
          <div className="lf-way">
            <div className="lf-view"><div className="lf-shaft">
              {[...FLOORS.keys()].reverse().map((i) => <span key={i} className="lf-lvl">
                {(warm || i === LIFT_START) && <img src={`/media/lift/${i}.webp`} alt={live ? FLOORS[i].say : ''} draggable={false} decoding="async" />}
              </span>)}
            </div></div>
            <span className="lf-d l"><i className="lf-sheen" /></span>
            <span className="lf-d r"><i className="lf-sheen" /></span>
          </div>
          <div className="lf-panel">
            <div className="lf-read" aria-hidden="true">
              <span className="lf-arrow"><Ic d={D.up} /></span>
              <span className="lf-win"><span className="lf-digits">{FLOORS.map((f) => <b key={f.n}>{f.n}</b>)}</span></span>
            </div>
            <div className="lf-keys" role={live ? 'group' : undefined} aria-label={live ? 'Floors' : undefined}>
              {order.map((i) => live
                ? <button key={i} type="button" className="lf-k" data-lit={lit.includes(i)} aria-label={`Floor ${FLOORS[i].n}`} aria-current={at === i ? 'true' : undefined} onClick={() => api.current?.press(i)}><span>{FLOORS[i].n}</span></button>
                : <span key={i} className="lf-k" data-lit={lit.includes(i)}><span>{FLOORS[i].n}</span></span>)}
            </div>
            <div className="lf-keys sm">
              {live ? <>
                <button type="button" className="lf-k" aria-label="Hold the doors open"
                        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); api.current?.hold(true); }}
                        onPointerUp={() => api.current?.hold(false)} onPointerCancel={() => api.current?.hold(false)}
                        onClick={(e) => { if (e.detail === 0) { api.current?.hold(true); api.current?.hold(false); } }}><span className="lf-pair"><Ic d={D.left} /><Ic d={D.right} /></span></button>
                <button type="button" className="lf-k" aria-label="Close the doors" onClick={() => api.current?.shut()}><span className="lf-pair"><Ic d={D.right} /><Ic d={D.left} /></span></button>
                <button type="button" className="lf-k" data-lit={bell} aria-label="Bell sound" aria-pressed={bell} onClick={() => { api.current?.sound(!bell); setBell(!bell); }}><span className="lf-bell"><Ic d={D.bell} /></span></button>
              </> : <>
                <span className="lf-k"><span className="lf-pair"><Ic d={D.left} /><Ic d={D.right} /></span></span>
                <span className="lf-k"><span className="lf-pair"><Ic d={D.right} /><Ic d={D.left} /></span></span>
                <span className="lf-k"><span className="lf-bell"><Ic d={D.bell} /></span></span>
              </>}
            </div>
          </div>
        </div>
      </div>
      {live && <p className="sr" aria-live="polite">{say}</p>}
    </div>
  );
}
