'use client';
/* A cover flow, as David uses on his About and Playground pages: one item faces you, the rest lean
   away in a stack on either side, and the row has no ends. Tap a side item, swipe, drag or use the arrow keys to move.
   With `every` set it moves on by itself: the bar fills, then the next one turns to face you. It waits while you point at
   it, hold it, tab into it, scroll away or prefer less motion. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

type Props<T> = { items: T[]; w: number; h: number; render: (it: T, active: boolean) => ReactNode; label: (it: T) => string; above?: (it: T) => ReactNode; below?: (it: T) => ReactNode; cls?: string; step?: number; first?: number; every?: number };

export default function CoverFlow<T>({ items, w: W0, h: H0, render, label, above, below, cls, step: S0 = 44, first = 0, every }: Props<T>) {
  const [at, setAt] = useState(first);
  /* the whole flow scales down on narrow screens so the front item always fits */
  const [k, setK] = useState(1);
  useEffect(() => { const f = () => setK(Math.min(1, (document.documentElement.clientWidth - 96) / W0)); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, [W0]);
  const w = Math.round(W0 * k), h = Math.round(H0 * k), step = S0 * Math.max(0.6, k);
  const n = items.length;
  const go = (i: number) => setAt(((i % n) + n) % n);
  /* the short way round: with seven, three always wait on each side */
  const away = (i: number, to: number) => { let d = (((i - to) % n) + n) % n; if (d > n / 2) d -= n; return d; };
  const past = useRef(first), from = past.current; useEffect(() => { past.current = at; }, [at]);
  const root = useRef<HTMLDivElement>(null), [run, setRun] = useState(false);
  useEffect(() => {
    if (!every || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current!, s = { seen: false, over: false, held: false, tab: false }, set = () => setRun(s.seen && !s.over && !s.held && !s.tab && !document.hidden), ac = new AbortController(), o = { signal: ac.signal };
    const io = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; set(); }, { threshold: 0.5 }); io.observe(el);
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { s.over = true; set(); } }, o); el.addEventListener('pointerleave', () => { s.over = false; set(); }, o);
    el.addEventListener('pointerdown', () => { s.held = true; set(); }, o); ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { s.held = false; set(); }, o));
    el.addEventListener('focusin', (e) => { s.tab = (e.target as HTMLElement).matches(':focus-visible'); set(); }, o); el.addEventListener('focusout', () => { s.tab = false; set(); }, o); document.addEventListener('visibilitychange', set, o);
    return () => { ac.abort(); io.disconnect(); };
  }, [every]);
  const drag = useRef({ x: 0, on: false, moved: false });
  return (
    <div ref={root} className={`cf${cls ? ' ' + cls : ''}`} role="group" aria-roledescription="carousel" tabIndex={0}
         onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } }}
         onPointerDown={(e) => { drag.current = { x: e.clientX, on: true, moved: false }; }}
         onPointerMove={(e) => { const d = drag.current; if (d.on && Math.abs(e.clientX - d.x) > 8) d.moved = true; }}
         onPointerUp={(e) => { const d = drag.current; if (!d.on) return; d.on = false; const dx = e.clientX - d.x; if (Math.abs(dx) > 40) go(at - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / 120))); }}>
      {above && <div className="cf-above" aria-live="polite">{above(items[at])}</div>}
      <div className="cf-stage" style={{ height: h }}>
        {items.map((it, i) => {
          const d = away(i, at), round = at !== from && Math.abs(d - away(i, from)) > n / 2, a = Math.abs(d), s = Math.sign(d);
          const style: CSSProperties = d === 0
            ? { width: w, height: h, transform: 'translate3d(-50%,-50%,0)', zIndex: 100 }
            : { width: w, height: h, zIndex: 100 - a, opacity: a > 6 ? 0 : 1, transition: round ? 'none' : undefined, // the one going round the back swaps sides unseen
                transform: `translate3d(calc(-50% + ${s * (w / 2 + 56 + (a - 1) * step)}px),-50%,${-180 - a * 10}px) rotateY(${-s * 62}deg) scale(.92)` };
          return (
            <button key={i} type="button" className={`cf-i${d === 0 ? ' on' : ''}${round ? ' round' : ''}`} style={style} aria-label={label(it)} aria-current={d === 0 ? 'true' : undefined}
                    tabIndex={-1} onClick={() => { if (!drag.current.moved) go(i); }}>
              {render(it, d === 0)}
            </button>
          );
        })}
      </div>
      {below && <div className="cf-below">{below(items[at])}</div>}
      <div className="cf-bars" role="tablist">
        {items.map((it, i) => <button key={i} type="button" role="tab" aria-selected={i === at} aria-label={label(it)} className={i === at ? 'on' : ''} onClick={() => go(i)}>{every && i === at ? <i key={at} style={{ animationDuration: `${every}ms`, animationPlayState: run ? 'running' : 'paused' }} onAnimationEnd={() => go(at + 1)} /> : null}</button>)}
      </div>
    </div>
  );
}
