'use client';
/* Figures that move: shared by the money pieces. */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, animate, motion } from 'motion/react';
import { inr } from './Mock';

export const UI = { type: 'spring', bounce: 0, duration: 0.42 } as const, QUICK = { type: 'spring', bounce: 0, duration: 0.26 } as const;

/* Every character has its own place, so typing slides the number along and the commas arrive where they belong.
   Indian grouping: the last three together, then twos. */
export function Digits({ v, still }: { v: string; still: boolean }) {
  const s = Number(v || 0).toLocaleString('en-IN'), out: { k: string; c: string }[] = []; let d = 0;
  for (const c of s) { if (c === ',') out.push({ k: `c${d}`, c }); else out.push({ k: v ? `d${d}` : 'zero', c }), d++; }
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {out.map(({ k, c }) => (
        <motion.span key={k + (k[0] === 'd' ? c : '')} layout={still ? false : 'position'} className="sd-ch" initial={{ opacity: 0, y: '38%', filter: 'blur(5px)' }} animate={{ opacity: 1, y: '0%', filter: 'blur(0px)' }} exit={{ opacity: 0, y: '38%', filter: 'blur(5px)', transition: { duration: 0.13 } }} transition={QUICK}>{c}</motion.span>
      ))}
    </AnimatePresence>
  );
}
/* a figure that counts to its new value instead of jumping */
export function Count({ v, t = 0.7 }: { v: number; t?: number }) {
  const el = useRef<HTMLSpanElement>(null), at = useRef(v);
  useEffect(() => { if (at.current === v) return; const a = animate(at.current, v, { duration: t, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => { at.current = x; if (el.current) el.current.textContent = inr(x); } }); return () => a.stop(); }, [v, t]);
  const [first] = useState(() => inr(v)); return <span ref={el}>{first}</span>;
}
/* one point of the app, in real pixels */
export function useUnit(root: RefObject<HTMLElement | null>) {
  const [u, setU] = useState(1), [still, setStill] = useState(false);
  useEffect(() => {
    const s = root.current!.querySelector<HTMLElement>('.mk-screen')!, f = () => setU(s.clientWidth / 390 || 1); f(); setStill(matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ro = new ResizeObserver(f); ro.observe(s); return () => ro.disconnect();
  }, [root]);
  return { u, still };
}
