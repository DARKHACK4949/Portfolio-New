'use client';
/* Say it shorter. When there is less room, interfaces cut the sentence off and leave three dots where the useful
   part was. Here less room means fewer words. The same message is written at six lengths and the card shows the
   longest one that fits, so the thing you need to know is the last thing to go. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import type { PieceProps } from './pieces';
import { QUICK } from './money';
import { snd } from '@/lib/snd';

const SAY: { t: string; s: number }[] = [ // s: type size, in the piece's own points
  { t: '4:20', s: 46 },
  { t: 'Delhi, 4:20 pm', s: 32 },
  { t: 'Delhi now leaves at 4:20 pm, gate 4.', s: 27 },
  { t: 'Your flight to Delhi now leaves at 4:20 pm from gate 4. Check in by 2:20 pm.', s: 21 },
  { t: 'Your flight to Delhi is late because of fog. It now leaves at 4:20 pm instead of 3:05 pm, from gate 4. Check in by 2:20 pm.', s: 20 },
  { t: 'Your flight to Delhi is late because of fog over the runway. It now leaves at 4:20 pm instead of 3:05 pm, from gate 4. Check in by 2:20 pm, the same as before. If you would rather go tomorrow, you can change for free until noon.', s: 19 },
];
/* the same word in two versions is the same object, so it can move from one to the other */
const words = (t: string) => { const n: Record<string, number> = {}; return t.split(' ').map((w) => { const k = w.toLowerCase().replace(/[.,]/g, ''); n[k] = (n[k] ?? 0) + 1; return { k: k + n[k], w }; }); };
const TOP = SAY.length - 1;

export default function Fit({ live = false, say, act }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), test = useRef<HTMLDivElement>(null);
  const [lv, setLv] = useState(live ? 4 : 2), [cut, setCut] = useState(false), [still, setStill] = useState(false);
  const s = useRef({ w: live ? 372 : 268, h: live ? 214 : 132, u: 1, lv: live ? 4 : 2, held: false, x: 0, y: 0, w0: 0, h0: 0, raf: 0 });
  const tell = useCallback(() => say?.(s.current.lv === 0 ? 'Down to the one thing that matters' : s.current.lv === TOP ? 'Room for all of it' : 'Drag the corner. The words fit themselves'), [say]);
  const fit = useCallback(() => {
    const c = s.current, r = root.current; if (!r || !card.current) return; c.u = Math.min(r.clientHeight / (live ? 450 : 250), r.clientWidth / 400) || 1;
    c.w = Math.max(132, Math.min(c.w, r.clientWidth / c.u - 48)); c.h = Math.max(88, Math.min(c.h, r.clientHeight / c.u - 48));
    card.current.style.width = c.w * c.u + 'px'; card.current.style.height = c.h * c.u + 'px'; test.current!.style.width = (c.w - 48) * c.u + 'px'; card.current.style.setProperty('--lines', String(Math.max(1, Math.floor((c.h - 40) / (19 * 1.36)))));
    let k = 0; const room = (c.h - 42) * c.u + 1; for (let i = TOP; i > 0; i--) { const e = test.current!.children[i] as HTMLElement; if (e.offsetHeight <= room && e.scrollWidth <= e.clientWidth + 1) { k = i; break; } }
    if (k !== c.lv) { c.lv = k; setLv(k); snd.play('tick', 0.2 + 0.13 * k); if (live) navigator.vibrate?.(6); }
  }, [live]);
  useEffect(() => { setStill(matchMedia('(prefers-reduced-motion: reduce)').matches); const ro = new ResizeObserver(fit); ro.observe(root.current!); document.fonts?.ready.then(fit); return () => ro.disconnect(); }, [fit]);
  useEffect(() => {
    if (live) { tell(); if (act) act.current = () => setCut((x) => { say?.(x ? 'Drag the corner. The words fit themselves' : 'What most apps do. Try it small'); return !x; }); return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c = s.current, a = [[268, 132], [372, 214], [150, 88], [268, 132]]; let t0 = 0; // the tile resizes itself, once
    const f = (t: number) => { t0 ||= t + 450; const p = Math.max(0, (t - t0) / 1000), i = Math.min(2, Math.floor(p)), k = Math.min(1, Math.max(0, (p - i) / 0.7)), e = k * k * (3 - 2 * k); c.w = a[i][0] + (a[i + 1][0] - a[i][0]) * e; c.h = a[i][1] + (a[i + 1][1] - a[i][1]) * e; fit(); if (p < 3) c.raf = requestAnimationFrame(f); }; c.raf = requestAnimationFrame(f); return () => cancelAnimationFrame(c.raf);
  }, [live, act, say, tell, fit]);
  const down = (e: React.PointerEvent) => { if (!live || e.button) return; const c = s.current; e.currentTarget.setPointerCapture(e.pointerId); c.held = true; c.x = e.clientX; c.y = e.clientY; c.w0 = c.w; c.h0 = c.h; snd.play('click', 0.3); };
  /* it grows from the middle, so the corner has to cover twice the distance to stay under the finger */
  const move = (e: React.PointerEvent) => { const c = s.current; if (!c.held) return; c.w = c.w0 + (2 * (e.clientX - c.x)) / c.u; c.h = c.h0 + (2 * (e.clientY - c.y)) / c.u; fit(); };
  const up = () => { if (s.current.held) { s.current.held = false; if (!cut) tell(); } };
  const keys = (e: React.KeyboardEvent) => { const d = ({ ArrowRight: [24, 0], ArrowLeft: [-24, 0], ArrowDown: [0, 24], ArrowUp: [0, -24] } as Record<string, number[]>)[e.key]; if (!d) return; e.preventDefault(); s.current.w += d[0]; s.current.h += d[1]; fit(); };
  const v = SAY[lv];
  return (
    <div ref={root} className="piece ft"><MotionConfig reducedMotion="user">
      <div ref={card} className="ft-card" data-cut={cut}>
        {cut ? <p className="ft-cut">{SAY[TOP].t}</p> : <LayoutGroup><p className="ft-p" style={{ ['--s' as string]: v.s }} aria-live={live ? 'polite' : undefined}><span className="ft-sr">{v.t}</span>
          <AnimatePresence mode="popLayout" initial={false}>{words(v.t).map(({ k, w }) => <motion.span key={k} aria-hidden="true" layout={still ? false : 'position'} initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)', transition: { ...QUICK, delay: 0.07 } }} exit={{ opacity: 0, filter: 'blur(4px)', transition: { duration: 0.12 } }} transition={{ type: 'spring', bounce: 0, duration: 0.36 }} data-key={k.startsWith('4:20') || undefined}>{w}</motion.span>)}</AnimatePresence></p></LayoutGroup>}
        <div className="ft-grip" {...(live ? { role: 'slider', tabIndex: 0, 'aria-label': 'Card size. Use the arrow keys', 'aria-valuemin': 0, 'aria-valuemax': TOP, 'aria-valuenow': lv, 'aria-valuetext': v.t, onKeyDown: keys } : {})} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M28 6c0 12.200-9.800 22-22 22" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></div>
      </div>
      <div ref={test} className="ft-test" aria-hidden="true">{SAY.map((x) => <p key={x.s} className="ft-p" style={{ ['--s' as string]: x.s }}>{words(x.t).map(({ k, w }) => <span key={k}>{w}</span>)}</p>)}</div>
    </MotionConfig></div>
  );
}
