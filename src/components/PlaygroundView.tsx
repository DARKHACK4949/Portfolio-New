'use client';
/* The Playground, the way David builds his.
   GRID   up to 6 across, picked on a five-step slider. Changing it glides every tile from where it was
          to where it lands (FLIP, 0.32s ease-out). Hover lifts the media a touch and brings in its name.
   SHELF  one piece faces you, the rest lean back 76deg in tight stacks on either side. Click a side piece,
          drag, scroll sideways or use the arrow keys. Moves run on the shared spring.
   SWITCH between the two, each piece flies from its old spot to its new one on the spring, 22ms apart. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { Placeholder } from './Placeholder';
import { SPRING, SPRING_MS, EASE_OUT } from '@/lib/spring';

const COLS = [2, 3, 4, 5, 6];
const GRID = PLAY.concat(PLAY);
type Snap = Map<string, { r: DOMRect; html: string }>;

function Tile({ p }: { p: (typeof PLAY)[number] }) {
  return <span className="tile reel" data-t={p.t}><span className="sl-bg" /><Placeholder s={{ shape: p.shape }} /></span>;
}

export default function PlaygroundView() {
  const [view, setView] = useState<'grid' | 'shelf'>('grid');
  const [tick, setTick] = useState(2);
  const [at, setAt] = useState(Math.floor(PLAY.length / 2));
  const [narrow, setNarrow] = useState(false);
  const [W, setW] = useState(560);
  const root = useRef<HTMLDivElement>(null);
  const snap = useRef<{ kind: 'flip' | 'morph'; m: Snap } | null>(null);
  const still = useRef(false);

  useEffect(() => {
    still.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { const v = localStorage.getItem('pg-view'); if (v === 'grid' || v === 'shelf') setView(v); const cs = localStorage.getItem('pg-cols'); if (cs !== null && +cs >= 0 && +cs < 5) setTick(+cs); } catch { /* storage off */ }
    const f = () => { const w = document.documentElement.clientWidth; setNarrow(w < 700); setW(Math.round(Math.max(260, Math.min(640, w * (w < 700 ? 0.72 : 0.36))))); };
    f(); addEventListener('resize', f); return () => removeEventListener('resize', f);
  }, []);
  const cols = narrow ? Math.min(COLS[tick], 2) : COLS[tick];

  /* remember where every piece is right now, so the next layout can start from here */
  const capture = (kind: 'flip' | 'morph') => {
    const m: Snap = new Map();
    root.current?.querySelectorAll<HTMLElement>('[data-k]').forEach((el) => {
      const key = kind === 'flip' ? el.dataset.k! : el.dataset.p!;
      if (!m.has(key)) m.set(key, { r: el.getBoundingClientRect(), html: el.querySelector('.tile')?.outerHTML || '' });
    });
    snap.current = { kind, m };
  };
  const setCols = (i: number) => {
    const n = Math.max(0, Math.min(4, i)); if (n === tick) return;
    capture('flip'); setTick(n); try { localStorage.setItem('pg-cols', String(n)); } catch { /* storage off */ }
  };
  const pick = (v: 'grid' | 'shelf') => {
    if (v === view) return;
    capture('morph'); setView(v); try { localStorage.setItem('pg-view', v); } catch { /* storage off */ }
  };

  useLayoutEffect(() => {
    const s = snap.current; snap.current = null;
    if (!s || still.current || !root.current) return;
    const vh = innerHeight;
    const els = [...root.current.querySelectorAll<HTMLElement>('[data-k]')];
    if (s.kind === 'flip') {
      els.forEach((el) => {
        const b = s.m.get(el.dataset.k!); if (!b) return;
        const a = el.getBoundingClientRect();
        if ((a.bottom < 0 || a.top > vh) && (b.r.bottom < 0 || b.r.top > vh)) return;
        const dx = b.r.left - a.left, dy = b.r.top - a.top, sx = b.r.width / a.width, sy = b.r.height / a.height;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.002) return;
        el.animate([{ transformOrigin: '0 0', transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transformOrigin: '0 0', transform: 'none' }],
          { duration: 320, easing: EASE_OUT });
      });
      return;
    }
    /* grid <-> shelf: a ghost of each visible piece flies from its old box to its new one */
    let n = 0;
    const seen = new Set<string>();
    els.forEach((el) => {
      const p = el.dataset.p!; if (seen.has(p)) return; seen.add(p);
      const b = s.m.get(p); if (!b) return;
      const a = el.getBoundingClientRect();
      const inView = (r: DOMRect) => r.bottom > 0 && r.top < vh && r.width > 1;
      if (!inView(a) && !inView(b.r)) return;
      const g = document.createElement('div');
      g.className = 'pg-ghost';
      g.innerHTML = b.html;
      Object.assign(g.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
      document.body.appendChild(g);
      el.style.opacity = '0';
      const dx = b.r.left - a.left, dy = b.r.top - a.top, sx = b.r.width / a.width, sy = b.r.height / a.height;
      const anim = g.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transform: 'none' }],
        { duration: SPRING_MS, easing: SPRING, delay: Math.min(n++ * 22, 176), fill: 'backwards' });
      anim.finished.finally(() => { el.style.opacity = ''; g.remove(); });
    });
  }, [tick, view, narrow]);

  /* shelf: arrows, sideways scroll and drag */
  const go = (i: number) => setAt(Math.max(0, Math.min(PLAY.length - 1, i)));
  const wheel = useRef({ acc: 0, t: 0 });
  const drag = useRef({ x: 0, on: false, moved: false });
  useEffect(() => {
    if (view !== 'shelf') return;
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,textarea,[role=slider]')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); setAt((a) => Math.min(PLAY.length - 1, a + 1)); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setAt((a) => Math.max(0, a - 1)); }
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [view]);
  const onWheel = (e: React.WheelEvent) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!d) return;
    const w = wheel.current, now = performance.now();
    if (now - w.t > 260) w.acc = 0;
    w.acc += d; w.t = now;
    if (Math.abs(w.acc) > 60) { go(at + Math.sign(w.acc)); w.acc = 0; w.t = now + 160; }
  };

  const H = Math.round(W / 1.48);
  return (
    <div className="pgv" ref={root} data-view={view}>
      <div className="pgv-bar">
        <div className="seg" role="group" aria-label="View" style={{ '--i': view === 'grid' ? 0 : 1 } as CSSProperties}>
          <i aria-hidden="true" />
          <button type="button" aria-pressed={view === 'grid'} onClick={() => pick('grid')}>
            <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><g fill="currentColor"><rect x="3" y="3" width="6" height="14" rx="1.5" /><rect x="11" y="3" width="6" height="6" rx="1.5" /><rect x="11" y="11" width="6" height="6" rx="1.5" /></g></svg>Grid</button>
          <button type="button" aria-pressed={view === 'shelf'} onClick={() => pick('shelf')}>
            <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><g fill="currentColor"><rect x="7" y="3" width="6" height="14" rx="1.5" /><rect x="2" y="5" width="3" height="10" rx="1" /><rect x="15" y="5" width="3" height="10" rx="1" /></g></svg>Shelf</button>
        </div>
        <div className="pg-size" role="slider" tabIndex={view === 'grid' ? 0 : -1} aria-label="Tiles per row" aria-hidden={view !== 'grid'}
             aria-valuemin={2} aria-valuemax={6} aria-valuenow={COLS[tick]} style={{ '--v': tick / 4 } as CSSProperties}
             onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setCols(tick + 1); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setCols(tick - 1); } }}
             onPointerDown={(e) => {
               const el = e.currentTarget, r = el.getBoundingClientRect();
               const at = (x: number) => setCols(Math.round(((x - r.left - 16) / (r.width - 32)) * 4));
               el.setPointerCapture(e.pointerId); at(e.clientX);
               const mv = (ev: PointerEvent) => at(ev.clientX);
               const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); };
               el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
             }}>
          <span className="pg-size__track" aria-hidden="true">{COLS.map((c, i) => <i key={c} data-on={i <= tick} />)}<b /></span>
        </div>
      </div>

      {view === 'grid' ? (
        <ul className="pg-wall" style={{ '--cols': cols } as CSSProperties}>
          {GRID.map((p, i) => (
            <li key={i} data-k={'g' + i} data-p={String(i % PLAY.length)} className={`pg-tile${i === 6 && cols >= 3 ? ' big' : ''}`}>
              <span className="pg-media"><Tile p={p} /></span>
              <span className="card-pill">{p.name}</span>
              <span className="sr">{p.name}, {p.from}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="pg-shelf" role="group" aria-roledescription="carousel" aria-label="Playground shelf" onWheel={onWheel}
             onPointerDown={(e) => { drag.current = { x: e.clientX, on: true, moved: false }; }}
             onPointerMove={(e) => { const d = drag.current; if (d.on && Math.abs(e.clientX - d.x) > 8) d.moved = true; }}
             onPointerUp={(e) => { const d = drag.current; if (!d.on) return; d.on = false; const dx = e.clientX - d.x; if (Math.abs(dx) > 40) go(at - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / 140))); }}>
          <p className="pg-shelf__title" key={'t' + at} aria-live="polite">{PLAY[at].name}</p>
          <div className="pg-shelf__stage" style={{ height: H }}>
            {PLAY.map((p, i) => {
              const d = i - at, a = Math.abs(d), s = Math.sign(d);
              const tf = d === 0 ? 'translate3d(-50%,-50%,0)'
                : `translate3d(calc(-50% + ${s * (W * 0.58 + 48 * (a - 1))}px),-50%,-120px) rotateY(${-s * 76}deg)`;
              return (
                <button key={i} type="button" data-k={'s' + i} data-p={String(i)} className={`pg-shelf__item${d === 0 ? ' on' : ''}`}
                        style={{ width: W, height: H, transform: tf, zIndex: 1000 - a * 10, opacity: a > 7 ? 0 : 1 }}
                        aria-label={p.name} aria-current={d === 0 ? 'true' : undefined} tabIndex={-1}
                        onClick={() => { if (!drag.current.moved) go(i); }}>
                  <Tile p={p} />
                </button>
              );
            })}
          </div>
          <p className="pg-shelf__kind" key={'k' + at}>{PLAY[at].from}</p>
        </div>
      )}
    </div>
  );
}
