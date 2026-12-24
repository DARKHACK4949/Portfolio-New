'use client';
/* Pull for later. Putting a notification off normally takes three steps: swipe, tap a clock, read a menu. Here the
   distance is the answer. A short pull is ten minutes, a long one is next week, and the colour behind it goes from
   now to night to another day as you pull, so you know when you have reached the one you want. */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useTransform, type AnimationPlaybackControls } from 'motion/react';
import type { PieceProps } from './pieces';
import { QUICK, UI } from './money';
import { snd } from '@/lib/snd';

type Note = { id: string; from: string; t: string; ago: string; c: string; i: string };
const NOTES: Note[] = [
  { id: 'maa', from: 'Maa', t: 'Call me when you’re free, nothing urgent', ago: 'now', c: '#F3D9C6', i: 'M' },
  { id: 'meera', from: 'Meera', t: 'Left 3 comments on the booking flow', ago: '4 min', c: '#D3E3F6', i: 'MK' },
  { id: 'plants', from: 'Home', t: 'The balcony plants need water', ago: '20 min', c: '#D5EBDD', i: 'H' },
  { id: 'trek', from: 'Kabir', t: 'Triund trek photos are up', ago: '1 h', c: '#E6D9F5', i: 'KA' },
];
const STOPS = [{ x: 76, n: '10 min', s: 'Back in 10 minutes', c: '#CFE6D8', k: '#143B2A' }, { x: 130, n: '1 hour', s: 'Back in an hour', c: '#F4DFA8', k: '#4A3503' }, { x: 184, n: 'Tonight', s: 'Back tonight at 8', c: '#EBA27C', k: '#431C08' }, { x: 236, n: 'Tomorrow', s: 'Back tomorrow at 9', c: '#37508C', k: '#FFFFFF' }, { x: 296, n: 'Next week', s: 'Back on Thursday', c: '#2A2348', k: '#FFFFFF' }];
const at = (x: number) => { let i = -1; STOPS.forEach((s, j) => { if (x >= s.x - 16) i = j; }); return i; };

function Row({ n, live, u, rest, onLater, say }: { n: Note; live: boolean; u: () => number; rest?: number; onLater: (n: Note, i: number) => void; say?: (t: string) => void }) {
  const x = useMotionValue((rest ?? 0) * u()), [i, setI] = useState(rest ? at(rest) : -1), [gone, setGone] = useState(false), back = useTransform(x, (v) => Math.max(0, v - 6 * u()));
  const c = useRef({ held: false, x0: 0, y0: 0, from: 0, i: rest ? at(rest) : -1, v: 0, lx: 0, lt: 0, an: null as AnimationPlaybackControls | null, dead: false });
  const see = (v: number) => { const k = at(v / u()), r = c.current; if (k !== r.i) { snd.play('tick', 0.9 - 0.17 * Math.max(0, k)); if (live) navigator.vibrate?.(8); r.i = k; setI(k); if (k >= 0) say?.(STOPS[k].s); } };
  const later = (k: number) => { const r = c.current; if (r.dead) return; r.dead = true; setGone(true); setI(k); snd.play('thud', 0.35); r.an = animate(x, 400 * u(), { type: 'spring', bounce: 0, duration: 0.38, velocity: Math.max(0, r.v) }); setTimeout(() => onLater(n, k), 620); };
  const down = (e: React.PointerEvent) => { const r = c.current; if (!live || e.button || r.dead) return; e.currentTarget.setPointerCapture(e.pointerId); r.an?.stop(); r.held = true; r.x0 = r.lx = e.clientX; r.lt = e.timeStamp; r.from = x.get(); r.v = 0; };
  const move = (e: React.PointerEvent) => { const r = c.current; if (!r.held) return; let v = r.from + e.clientX - r.x0; const max = 330 * u(); if (v < 0) v *= 0.15; if (v > max) v = max + (v - max) * 0.2; const dt = e.timeStamp - r.lt; if (dt > 0) { r.v += (((e.clientX - r.lx) / dt) * 1000 - r.v) * 0.5; r.lx = e.clientX; r.lt = e.timeStamp; } x.set(v); see(v); };
  const up = (e: React.PointerEvent) => { const r = c.current; if (!r.held) return; r.held = false; if (e.timeStamp - r.lt > 80) r.v = 0; if (r.i >= 0 && r.v > -500 * u() && e.type !== 'pointercancel') later(r.i); else { r.an = animate(x, 0, { ...UI, velocity: r.v, onUpdate: (v) => see(v) }); say?.('Pull one to the right. Further is later'); } };
  const keys = (e: React.KeyboardEvent) => { const r = c.current; if (r.dead) return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); const k = Math.max(-1, Math.min(4, r.i + d)); r.an = animate(x, k < 0 ? 0 : STOPS[k].x * u(), QUICK); see(k < 0 ? 0 : STOPS[k].x * u()); } else if ((e.key === 'Enter' || e.key === ' ') && r.i >= 0) { e.preventDefault(); later(r.i); } };
  useEffect(() => { if (live || !rest) return; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = c.current, t = setTimeout(() => { r.an = animate(x, [rest * u(), 76 * u(), 296 * u(), rest * u()], { duration: 3.2, ease: [0.4, 0, 0.2, 1], onUpdate: see }); }, 450); return () => { clearTimeout(t); r.an?.stop(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const s = STOPS[Math.max(0, i)];
  return (
    <motion.li layout="position" className="sz-row" exit={{ opacity: 0, transition: { duration: 0.16 } }} transition={UI} data-gone={gone}>
      <div className="sz-under" style={{ background: i < 0 ? '#D3DAD7' : s.c, color: s.k }}>
        <motion.span className="sz-when" style={{ width: gone ? '100%' : back }}><AnimatePresence mode="popLayout" initial={false}>{i >= 0 && <motion.b key={gone ? 'g' : i} initial={{ opacity: 0, y: '40%' }} animate={{ opacity: 1, y: '0%' }} exit={{ opacity: 0, y: '-40%', transition: { duration: 0.1 } }} transition={QUICK}>{gone ? s.s : s.n}</motion.b>}</AnimatePresence></motion.span></div>
      <motion.div className="sz-card" style={{ x }} {...(live ? { tabIndex: 0, role: 'button', 'aria-label': `${n.from}. ${n.t}. ${i >= 0 ? s.s + '. Press Enter to confirm' : 'Right arrow to put it off'}`, onKeyDown: keys } : {})} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <i style={{ background: n.c }}>{n.i}</i><span><b>{n.from}</b><small>{n.t}</small></span><em>{n.ago}</em></motion.div>
    </motion.li>
  );
}
export default function Snooze({ live = false, say, act }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), [list, setList] = useState(NOTES), [later, setLater] = useState<{ n: Note; k: number }[]>([]);
  const [ready, setReady] = useState(false), u = () => { const r = root.current; return r ? Math.min(r.clientHeight / (live ? 480 : 310), r.clientWidth / 400) || 1 : 1; };
  const reset = () => { setList(NOTES); setLater([]); say?.('Pull one to the right. Further is later'); snd.play('click', 0.4); };
  useEffect(() => { setReady(true); if (live) { say?.('Pull one to the right. Further is later'); if (act) act.current = reset; }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, say, act]);
  const put = (n: Note, k: number) => { setList((l) => l.filter((x) => x.id !== n.id)); setLater((l) => [...l, { n, k }].sort((a, b) => a.k - b.k)); say?.(`${n.from}: ${STOPS[k].s.toLowerCase()}`); };
  return (
    <div ref={root} className="piece sz"><MotionConfig reducedMotion="user">
      <ul className="sz-list">{ready && <AnimatePresence mode="popLayout" initial={false}>{list.map((n, i) => <Row key={n.id} n={n} live={live} u={u} rest={!live && i === 1 ? 190 : undefined} onLater={put} say={say} />)}</AnimatePresence>}</ul>
      <AnimatePresence>{!list.length && <motion.div className="sz-done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { ...UI, delay: 0.1 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}><h3>All quiet</h3>{later.map(({ n, k }) => <p key={n.id}><i style={{ background: STOPS[k].c }} /><b>{n.from}</b><span>{STOPS[k].s}</span></p>)}</motion.div>}</AnimatePresence>
    </MotionConfig></div>
  );
}
