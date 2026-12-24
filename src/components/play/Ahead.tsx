'use client';
/* Drag to next month. A balance is a true number that gives a false feeling: most of it already belongs to rent,
   the card and the bills. Instead of a budget to keep, this lets you pull the date forward and watch the balance
   become the amount that is really yours. */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { PieceProps } from './pieces';
import { Mock, inr } from './Mock';
import { Count, QUICK, useUnit } from './money';
import { snd } from '@/lib/snd';

const BAL = 84210, END = 37, FROM = Date.UTC(2026, 11, 24), DAY = 864e5;
const BILLS = [{ n: 'Rent', a: 22000, d: 8 }, { n: 'Mutual fund SIP', a: 10000, d: 12 }, { n: 'Electricity', a: 1840, d: 15 }, { n: 'Phone and wifi', a: 1178, d: 17 }, { n: 'Credit card', a: 18650, d: 22 }, { n: 'Insurance', a: 6200, d: 27 }];
const TOTAL = BILLS.reduce((a, b) => a + b.a, 0);
const day = (i: number) => new Date(FROM + i * DAY).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
const date = (i: number) => new Date(FROM + i * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const left = (i: number) => BAL - BILLS.reduce((a, b) => a + (b.d <= i ? b.a : 0), 0);
/* the chart, drawn in the app's own points: 390 wide, 170 tall */
const X0 = 24, X1 = 366, X = (i: number) => X0 + (i / END) * (X1 - X0), Y = (b: number) => 14 + (1 - b / BAL) * 176;
const LINE = (() => { let s = `M${X0} ${Y(BAL)}`, b = BAL; for (const t of BILLS) { const x = X(t.d), y0 = Y(b), y1 = Y((b -= t.a)), r = Math.min(5, (y1 - y0) / 2); s += `H${x - r}Q${x} ${y0} ${x} ${y0 + r}V${y1 - r}Q${x} ${y1} ${x + r} ${y1}`; } return s + `H${X1}`; })();

export default function Ahead({ live = false, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), plot = useRef<HTMLDivElement>(null), { u } = useUnit(root);
  const [d, setD] = useState(live ? 0 : 13), [fall, setFall] = useState<{ k: number; n: string } | null>(null);
  const s = useRef({ x: X(live ? 0 : 13), to: X(live ? 0 : 13), y: Y(left(live ? 0 : 13)), held: false, raf: 0, d: live ? 0 : 13, off: 0 });
  const now = left(d), done = BILLS.filter((b) => b.d <= d).length, last = BILLS[done - 1];

  const draw = () => { const p = plot.current, c = s.current; if (!p) return; p.style.setProperty('--px', String(c.x)); p.style.setProperty('--py', String(c.y)); };
  const go = (x: number, snap = false) => {
    const c = s.current; x = Math.max(X0, Math.min(X1, x)); const i = Math.round(((x - X0) / (X1 - X0)) * END); c.to = snap ? X(i) : x;
    if (i !== c.d) { const hit = BILLS.filter((b) => (b.d <= i) !== (b.d <= c.d)), fwd = i > c.d; c.d = i; setD(i);
      if (hit.length) { snd.play('thud', 0.35); if (live) navigator.vibrate?.(10); if (fwd) setFall({ k: performance.now(), n: '−' + inr(hit.reduce((a, b) => a + b.a, 0)) }); else setFall(null); } else snd.play('click', 0.1); }
    if (snap) tell(i); if (!c.raf) c.raf = requestAnimationFrame(tick);
  };
  const tick = () => { const c = s.current, ty = Y(left(c.d)); c.x += (c.to - c.x) * (c.held ? 0.55 : 0.24); c.y += (ty - c.y) * 0.3; c.raf = 0; if (Math.abs(c.to - c.x) > 0.05 || Math.abs(ty - c.y) > 0.05) c.raf = requestAnimationFrame(tick); else { c.x = c.to; c.y = ty; } draw(); };
  const tell = (i: number) => say?.(i === 0 ? 'Drag the day forward' : i >= 27 ? `${inr(left(i))} is really yours` : `${inr(left(i))} on ${date(i)}`);
  const at = (e: React.PointerEvent) => { const r = plot.current!.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 390; };
  const down = (e: React.PointerEvent) => { if (!live || e.button || (e.target as HTMLElement).closest('button')) return; const c = s.current, x = at(e); e.currentTarget.setPointerCapture(e.pointerId); c.held = true;
    /* on the chart the line comes to the finger; anywhere else on the screen the drag is relative */
    const onPlot = plot.current!.contains(e.target as Node); c.off = onPlot ? 0 : c.x - x; if (onPlot) go(x); };
  const move = (e: React.PointerEvent) => { if (s.current.held) go(at(e) + s.current.off); };
  const up = () => { const c = s.current; if (!c.held) return; c.held = false; go(c.x, true); };
  const acts = useRef(go); acts.current = go;
  useEffect(() => {
    draw(); if (live) { tell(0); const c = s.current; return () => cancelAnimationFrame(c.raf); }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t: ReturnType<typeof setTimeout>[] = []; // the tile drags itself to the end of the month
    for (let i = 14; i <= 30; i++) t.push(setTimeout(() => acts.current(X(i)), 500 + (i - 14) * 95)); const c = s.current; return () => { t.forEach(clearTimeout); cancelAnimationFrame(c.raf); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (!fall) return; const t = setTimeout(() => setFall(null), 700); return () => clearTimeout(t); }, [fall]);
  const keys = (e: React.KeyboardEvent) => { const c = s.current, k = e.key, i = k === 'ArrowRight' || k === 'ArrowUp' ? c.d + 1 : k === 'ArrowLeft' || k === 'ArrowDown' ? c.d - 1 : k === 'PageDown' ? c.d + 7 : k === 'PageUp' ? c.d - 7 : k === 'Home' ? 0 : k === 'End' ? END : null; if (i === null) return; e.preventDefault(); go(X(i), true); };
  const B = live ? 'button' : 'div', free = done === BILLS.length;
  const text = d === 0 ? `But ${inr(TOTAL)} of it is already spoken for.` : done === 0 ? 'Nothing has gone out yet.' : free ? 'Every bill is paid. This is really yours until payday.' : `${last.n} is gone. ${BILLS.length - done === 1 ? 'One bill' : BILLS.length - done + ' bills'} to go.`;
  return (
    <div ref={root} className="piece ah"><Mock bg="green" tone="night"><MotionConfig reducedMotion="user">
      <div className="ah-in" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <p className="ah-day">{d === 0 ? 'Today you have' : `On ${day(d)} you’ll have`}</p>
        <div className="ah-num" data-free={free}><Count v={now} t={0.45} />
          <AnimatePresence>{fall && <motion.em key={fall.k} initial={{ opacity: 0, y: -4 * u }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 18 * u }} transition={QUICK}>{fall.n}</motion.em>}</AnimatePresence></div>
        <p className="ah-say">{text}</p>
        <div ref={plot} className="ah-plot" {...(live ? { role: 'slider', tabIndex: 0, 'aria-label': 'Day', 'aria-valuemin': 0, 'aria-valuemax': END, 'aria-valuenow': d, 'aria-valuetext': `${day(d)}, ${inr(now)}`, onKeyDown: keys } : {})}>
          <svg viewBox="0 0 390 170" aria-hidden="true"><path className="g" d={LINE} /><path className="l" d={LINE} /></svg><i className="ah-rule" /><i className="ah-dot" />
          <span className="ah-ax"><b>Today</b><b style={{ left: `${(X(8) / 390) * 100}%` }}>1 Jan</b><b style={{ left: `${(X(22) / 390) * 100}%` }}>15 Jan</b><b>30 Jan</b></span>
        </div>
        <div className="ah-list">{BILLS.map((b) => <B key={b.n} {...(live ? { type: 'button' as const, onClick: () => go(X(b.d), true) } : {})} className="ah-row" data-gone={b.d <= d}>
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.200" fill="none" stroke="currentColor" strokeWidth="1.600" /><path d="m8 12.300 2.800 2.700L16 9.500" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" pathLength="1" /></svg>
          <span>{b.n}</span><small>{date(b.d)}</small><em>{inr(b.a)}</em></B>)}</div>
      </div>
    </MotionConfig></Mock></div>
  );
}
