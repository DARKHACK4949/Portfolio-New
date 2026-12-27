'use client';
/* The Playground, the way David builds his.
   GRID   up to 6 across, picked on a five-step slider. Changing it glides every tile from where it was
          to where it lands (FLIP, 0.32s ease-out). Hover lifts the media a touch and brings in its name.
   SHELF  one piece faces you, the rest lean back 76deg in tight stacks on either side. Click a side piece,
          drag, scroll sideways or use the arrow keys. Moves run on the shared spring.
   SWITCH between the two, each piece flies from its old spot to its new one on the spring, 22ms apart. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { PLAY, type Play } from '@/data/chapters';
import { fetchOpen, warmUp } from './play/pieces';
import Clip from './play/Clip';
import './play/play.css';
import Stage from './play/Stage';
import { bySlug, slugOf } from '@/data/notes';
import { SPRING, SPRING_MS, EASE_OUT } from '@/lib/spring';

const COLS = [2, 3, 4, 5, 6], COLS_S = [1, 2]; // a phone has room for one or two
const WIDE = ['fit', 'glass']; // these two stretch when the grid would otherwise end with a gap
type Snap = Map<string, { r: DOMRect; html: string }>;

/* the piece being played, on a loop; pointing at it fetches the picture it will open with */
function Tile({ p, tall, wide, up, on }: { p: Play; tall?: boolean; wide?: boolean; up?: boolean; on: boolean }) {
  return <span className="tile" onPointerEnter={() => fetchOpen(p.piece)}><Clip p={p.piece} cut={up ? '-m' : tall ? '-tall' : wide ? '-wide' : ''} on={on} /></span>;
}

export default function PlaygroundView({ start }: { start?: string }) {
  const [view, setView] = useState<'grid' | 'shelf'>('grid');
  const [tickL, setTickL] = useState(2), [tickS, setTickS] = useState(0);
  const [at, setAt] = useState(Math.floor(PLAY.length / 2));
  const [narrow, setNarrow] = useState(false);
  const [W, setW] = useState(560);
  const [open, setOpen] = useState<{ p: Play; el: HTMLElement | null } | null>(null), [bye, setBye] = useState(false); // the tile a piece was opened from; bye: its sheet is on the way down
  const pushed = useRef(false), openRef = useRef(false); openRef.current = !!open;
  const root = useRef<HTMLDivElement>(null);
  const snap = useRef<{ kind: 'flip' | 'morph'; m: Snap } | null>(null);
  const still = useRef(false);

  useLayoutEffect(() => { // before the first paint, so the films asked for are the ones this screen shows
    still.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { const v = localStorage.getItem('pg-view'); if (v === 'grid' || v === 'shelf') setView(v); const cs = localStorage.getItem('pg-cols'); if (cs !== null && +cs >= 0 && +cs < 5) setTickL(+cs); if (localStorage.getItem('pg-cols-s') === '1') setTickS(1); } catch { /* storage off */ }
    const f = () => { const w = document.documentElement.clientWidth; setNarrow(w < 700); setW(Math.round(w < 700 ? Math.max(220, Math.min(420, w - 72, (innerHeight - 330) / 1.25)) : Math.max(260, Math.min(640, w * (w < 1100 ? 0.46 : 0.36), (innerHeight - 300) * 1.48)))); };
    f(); addEventListener('resize', f); return () => removeEventListener('resize', f);
  }, []);
  const steps = narrow ? COLS_S : COLS, tick = narrow ? tickS : tickL, top = steps.length - 1, cols = steps[tick];

  /* each piece has its own address: opening one goes there, Back or closing comes home again */
  const show = (p: Play, el: HTMLElement | null) => { if (openRef.current) return; setBye(false); setOpen({ p, el }); history.pushState({ play: 1 }, '', `/playground/${slugOf(p)}`); pushed.current = true; document.title = `${p.name} | Sanyam Sharma`; };
  const ask = () => { if (pushed.current) { pushed.current = false; history.back(); } else history.replaceState(null, '', '/playground'); setBye(true); };
  useEffect(() => {
    const p = start && bySlug(start); if (p) { setAt(PLAY.indexOf(p)); setOpen({ p, el: null }); }
    const pop = () => { const q = bySlug(location.pathname.split('/')[2] ?? ''); if (openRef.current) { pushed.current = false; setBye(true); } else if (q) { pushed.current = true; setBye(false); setOpen({ p: q, el: null }); } }; warmUp(PLAY.map((x) => x.piece)); addEventListener('popstate', pop); return () => removeEventListener('popstate', pop);
  }, [start]);

  /* remember where every piece is right now, so the next layout can start from here */
  const capture = (kind: 'flip' | 'morph') => {
    const m: Snap = new Map();
    root.current?.querySelectorAll<HTMLElement>('[data-k]').forEach((el) => {
      const key = kind === 'flip' ? el.dataset.k! : el.dataset.p!;
      if (!m.has(key)) m.set(key, { r: el.getBoundingClientRect(), html: '' });
    });
    snap.current = { kind, m };
  };
  const setCols = (i: number) => {
    const n = Math.max(0, Math.min(top, i)); if (n === tick) return;
    capture('flip'); (narrow ? setTickS : setTickL)(n); try { localStorage.setItem(narrow ? 'pg-cols-s' : 'pg-cols', String(n)); } catch { /* storage off */ }
  };
  const pick = (v: 'grid' | 'shelf') => {
    if (v === view) return;
    capture('morph'); setDir(0); setView(v); try { localStorage.setItem('pg-view', v); } catch { /* storage off */ }
  };

  /* the shelf can sit anywhere between two cards while you hold it, so its layout is a function of a
     fractional position rather than a whole index */
  const posRef = useRef(at);
  const held = useRef(false);
  const gap = narrow ? (W + 16) / W : 1.06, peek = 40;
  const layoutShelf = (pos: number) => {
    root.current?.querySelectorAll<HTMLElement>('.pg-shelf__item').forEach((el, i) => {
      const d = i - pos, a = Math.abs(d), s2 = Math.sign(d), t = Math.min(1, a);
      if (narrow) { // a phone has no room to turn cards on edge: they stay flat, 16px apart, and the ones beside the front one step back a little
        el.style.transform = `translate3d(calc(-50% + ${(d * (W + 16) - s2 * W * 0.03 * t).toFixed(1)}px),-50%,0) scale(${(1 - 0.06 * t).toFixed(3)})`;
        el.style.zIndex = '1'; el.style.opacity = ''; el.classList.toggle('on', a < 0.5); return;
      }
      const x = s2 * (a <= 1 ? a * W * gap : W * gap + peek * (a - 1));
      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px),-50%,${(-120 * t).toFixed(1)}px) rotateY(${(-s2 * 76 * t).toFixed(2)}deg)`;
      el.style.zIndex = String(Math.round(1000 - a * 10));
      el.style.opacity = a > 7.5 ? '0' : '';
      el.classList.toggle('on', a < 0.5);
    });
  };
  useLayoutEffect(() => {
    if (view !== 'shelf' || held.current) return;
    posRef.current = at; layoutShelf(at);
  });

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
    /* grid <-> shelf: every visible piece starts where it was and moves into its new place on the spring,
       22ms apart (capped at 176ms). Into the shelf the real cards turn as they travel, so nothing swaps mid-flight. */
    if (narrow) { // on a phone they arrive one by one, the front one first, instead of all flying across a small screen at once
      let k = 0;
      els.map((el) => ({ el, r: el.getBoundingClientRect(), i: +el.dataset.p! })).filter(({ r }) => r.right > 0 && r.left < innerWidth && r.top < vh && r.bottom > 0)
        .sort((a, b) => (view === 'shelf' ? Math.abs(a.i - at) - Math.abs(b.i - at) || b.i - a.i : a.i - b.i)).forEach(({ el }) => {
          const to = view === 'shelf' ? el.style.transform : 'none', from = view === 'shelf' ? to.replace('-50%,0)', 'calc(-50% + 40px),0)') : 'translateY(40px)';
          el.animate([{ transform: from, opacity: 0 }, { transform: to, opacity: 1 }], { duration: 620, easing: EASE_OUT, delay: 60 + k++ * 110, fill: 'backwards' });
        });
      return;
    }
    const inView = (r: DOMRect) => r.bottom > 0 && r.top < vh && r.width > 1;
    let n = 0;
    const seen = new Set<string>();
    if (view === 'shelf') {
      const st = root.current.querySelector('.pg-shelf__stage')!.getBoundingClientRect();
      const cx = st.left + st.width / 2, cy = st.top + st.height / 2;
      els.forEach((el) => {
        const p = el.dataset.p!, b = s.m.get(p), target = el.style.transform;
        const delay = Math.min(n * 22, 176);
        el.style.transition = 'none';
        if (b && inView(b.r)) {
          const w = el.offsetWidth, h = el.offsetHeight;
          const dx = b.r.left + b.r.width / 2 - cx, dy = b.r.top + b.r.height / 2 - cy;
          el.style.transform = `translate3d(calc(-50% + ${dx}px),calc(-50% + ${dy}px),0) scale(${b.r.width / w},${b.r.height / h})`;
          n++;
        } else { el.style.opacity = '0'; }
        el.getBoundingClientRect();
        requestAnimationFrame(() => {
          el.style.transition = `transform ${SPRING_MS}ms ${SPRING} ${delay}ms, opacity .24s ${EASE_OUT} ${delay}ms`;
          el.style.transform = target; el.style.opacity = '';
          setTimeout(() => { el.style.transition = ''; }, SPRING_MS + delay + 50);
        });
      });
      return;
    }
    els.forEach((el) => {
      const p = el.dataset.p!; if (seen.has(p)) return; seen.add(p);
      const b = s.m.get(p); const a2 = el.getBoundingClientRect();
      if (!b || (!inView(a2) && !inView(b.r))) return;
      const dx = b.r.left - a2.left, dy = b.r.top - a2.top, sx = b.r.width / a2.width, sy = b.r.height / a2.height;
      el.animate([{ transformOrigin: '0 0', transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transformOrigin: '0 0', transform: 'none' }],
        { duration: SPRING_MS, easing: SPRING, delay: Math.min(n++ * 22, 176), fill: 'backwards' });
    });
  }, [tick, view, narrow]);

  /* shelf: arrows, sideways scroll and drag */
  const go = (i: number) => { const n2 = Math.max(0, Math.min(PLAY.length - 1, i)); setDir(Math.sign(n2 - at)); setAt(n2); };
  const wheel = useRef({ acc: 0, t: 0, done: false });
  const [dir, setDir] = useState(0);
  const move = (k: number) => { setDir(k); setAt((a) => Math.max(0, Math.min(PLAY.length - 1, a + k))); };
  const drag = useRef({ x: 0, on: false, moved: false });
  useEffect(() => {
    if (view !== 'shelf') return;
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,textarea,[role=slider]')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [view]);
  /* one step per swipe: a trackpad keeps sending scroll events after the fingers lift, so once a swipe has
     moved the shelf, nothing more happens until the events stop for a moment */
  const onWheel = (e: React.WheelEvent) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!d) return;
    const w = wheel.current, now = performance.now();
    if (now - w.t > 180) { w.acc = 0; w.done = false; }
    w.t = now;
    if (w.done) return;
    w.acc += d;
    if (Math.abs(w.acc) > 30) { w.done = true; move(Math.sign(w.acc)); }
  };
  const H = Math.round(narrow ? W * 1.25 : W / 1.48);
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
             aria-valuemin={steps[0]} aria-valuemax={steps[top]} aria-valuenow={cols} data-s={narrow || undefined} style={{ '--v': tick / top } as CSSProperties}
             onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setCols(tick + 1); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setCols(tick - 1); } }}
             onPointerDown={(e) => {
               const el = e.currentTarget, r = el.getBoundingClientRect();
               const at = (x: number) => setCols(Math.round(((x - r.left - 16) / (r.width - 32)) * top));
               el.setPointerCapture(e.pointerId); at(e.clientX);
               const mv = (ev: PointerEvent) => at(ev.clientX);
               const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); };
               el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
             }}>
          <span className="pg-size__track" aria-hidden="true">{steps.map((c, i) => <i key={c} data-on={i <= tick} />)}<b /></span>
        </div>
      </div>

      {view === 'grid' ? (
        <ul className="pg-wall" data-cols={cols} style={{ '--cols': cols } as CSSProperties}>
          {PLAY.map((p, i) => (
            <li key={i} data-k={'g' + i} data-p={String(i)} className={`pg-tile${i === 0 && cols >= 3 ? ' big' : i === 1 && cols >= 3 ? ' tall' : (cols === 3 || cols === 6) && WIDE.includes(p.piece) ? ' wide' : ''}`} data-play-host="">
              <span className="pg-media"><Tile p={p} tall={i === 1 && cols >= 3} wide={(cols === 3 || cols === 6) && WIDE.includes(p.piece)} on={!open} /></span>
              <span className="card-pill">{p.name}</span>
              <button type="button" className="pg-open" aria-label={`Open ${p.name}`} onClick={(e) => show(p, e.currentTarget.parentElement!.querySelector<HTMLElement>('.pg-media')!)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="pg-shelf" role="group" aria-roledescription="carousel" aria-label="Playground shelf" onWheel={onWheel}
             onPointerDown={(e) => {
               if (e.button !== 0) return;
               const el = e.currentTarget;
               drag.current = { x: e.clientX, on: true, moved: false };
               held.current = true; el.classList.add('held');
               const p0 = posRef.current, per = W * gap, n = PLAY.length;
               let lastX = e.clientX, lastT = performance.now(), v = 0;
               const pid = e.pointerId;
               const mv = (ev: PointerEvent) => {
                 const dx = ev.clientX - drag.current.x;
                 if (!drag.current.moved && Math.abs(dx) > 6) { drag.current.moved = true; el.setPointerCapture(pid); }
                 let pos = p0 - dx / per;
                 /* past either end it resists instead of stopping dead */
                 if (pos < 0) pos = -(1 - 1 / (1 + (-pos) * 0.55)) / 0.55 * 0.55;
                 if (pos > n - 1) pos = n - 1 + (1 - 1 / (1 + (pos - n + 1) * 0.55));
                 posRef.current = pos; layoutShelf(pos);
                 const now = performance.now(), dt = Math.max(1, now - lastT);
                 v = v * 0.6 + (-(ev.clientX - lastX) / per / dt * 1000) * 0.4; // cards per second
                 lastX = ev.clientX; lastT = now;
                 const r = Math.max(0, Math.min(n - 1, Math.round(pos)));
                 setAt((a) => { if (a !== r) setDir(Math.sign(r - a)); return r; });
               };
               const up = () => {
                 el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
                 drag.current.on = false; held.current = false; el.classList.remove('held');
                 if (performance.now() - lastT > 90) v = 0; // held still before letting go: no throw
                 const throwBy = Math.max(-3, Math.min(3, v * 0.3)); // a flick carries, but never more than 3 cards
                 const target = Math.max(0, Math.min(n - 1, Math.round(posRef.current + throwBy)));
                 posRef.current = target; layoutShelf(target);
                 setAt((a) => { if (a !== target) setDir(Math.sign(target - a)); return target; });
               };
               el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
             }}>
          <p className="pg-shelf__title pg-in" data-dir={dir} key={'t' + at} aria-live="polite">{PLAY[at].name}</p>
          <div className="pg-shelf__stage" style={{ height: H }}>
            {PLAY.map((p, i) => (
              <button key={i} type="button" data-k={'s' + i} data-p={String(i)} className="pg-shelf__item"
                      style={{ width: W, height: H }}
                      aria-label={p.name} aria-current={i === at ? 'true' : undefined} tabIndex={-1}
                      data-play-host=""
                      onClick={(e) => { if (drag.current.moved) return; if (i === at) show(p, e.currentTarget); else go(i); }}>
                <Tile p={p} up={narrow} on={!open && i === at} />
              </button>
            ))}
          </div>
          <p className="pg-shelf__kind pg-in" data-dir={dir} key={'k' + at}>{PLAY[at].from}</p>
          <p className="pg-dots" aria-hidden="true">{PLAY.map((p, i) => <i key={p.piece} data-on={i === at || undefined} />)}</p>
        </div>
      )}
      {open && <Stage key={open.p.piece} p={open.p} from={open.el} bye={bye} onAsk={ask} onClose={() => { setOpen(null); setBye(false); document.title = 'Playground | Sanyam Sharma'; }} />}
    </div>
  );
}
