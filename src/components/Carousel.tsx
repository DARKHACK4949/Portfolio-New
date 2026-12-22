'use client';
/* One company's work, the way David's rows behave: a real horizontal scroll that snaps card by card.
   Every card keeps its own shape at one height. Cards ahead ease down to 86% and close the gap they
   leave; the card you've passed folds back on its right edge and settles into a stack left of the
   column. Trackpads and touch scroll it natively; a mouse can drag it; arrow keys step it. */
import { useEffect, useRef, useState } from 'react';
import type { Chapter } from '@/data/chapters';
import { Placeholder } from '@/components/Placeholder';

const GAP = 32;

export default function Carousel({ c, label, role }: { c: Chapter; label: string; role: string }) {
  const n = c.slides.length;
  const vp = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [m, setM] = useState({ H: 416, left: 24, vw: 1440 });
  const atRef = useRef(0);

  useEffect(() => {
    const size = () => {
      const vw = document.documentElement.clientWidth;
      setM({ vw, left: Math.max(24, (vw - 680) / 2), H: Math.round(Math.min(416, ((vw - 48) * 9) / 16)) });
    };
    size();
    addEventListener('resize', size);
    return () => removeEventListener('resize', size);
  }, []);

  const widthOf = (shape: string) => Math.round(shape === 'web' ? (m.H * 16) / 9 : (m.H * 4) / 3);
  const widths = c.slides.map((s) => widthOf(s.shape));

  /* the transforms follow the scroll position directly, so scrubbing a trackpad feels 1:1 */
  useEffect(() => {
    const el = vp.current!;
    const slides = [...el.querySelectorAll<HTMLElement>('.cr-sl')];
    const cards = slides.map((s) => s.firstElementChild as HTMLElement);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const L = m.left, x0 = el.scrollLeft;
      let gather = 0, best = 0, bd = Infinity;
      slides.forEach((s, i) => {
        const W = widths[i], rel = s.offsetLeft - x0 - L, p = rel / (W + GAP), card = cards[i];
        if (Math.abs(p) < bd) { bd = Math.abs(p); best = i; }
        if (still) return;
        if (p >= 0) {
          const k = Math.min(1, p), sc = 1 - 0.14 * k;
          card.style.transformOrigin = '0 50%';
          card.style.transform = `translate3d(${(-gather).toFixed(1)}px,0,0) scale(${sc.toFixed(4)})`;
          card.style.opacity = (1 - 0.06 * k).toFixed(3);
          card.style.zIndex = String(100 - i);
          gather += W * (1 - sc);
        } else {
          /* passed, measured from David's rows: while it leaves, the card's left edge eases from the
             column edge to its resting spot (ease-out), and it turns and sinks back on a slower curve,
             so it never cuts across the card arriving. At rest a third of it shows, just left of the
             column; each older card waits one step further out. */
          const q = Math.min(1, -p), beyond = Math.max(0, -p - 1);
          const glide = 1 - Math.pow(1 - q, 3), turn = Math.pow(q, 1.5);
          const rest = L - 0.36 * W - Math.min(beyond, 2) * 0.116 * W;
          const left = L + (rest - L) * glide;
          const tx = left - (s.offsetLeft - x0);
          card.style.transformOrigin = '0 50%';
          card.style.transform = `perspective(3000px) translate3d(${tx.toFixed(1)}px,0,${(-120 * turn).toFixed(1)}px) rotateY(${(58 * turn).toFixed(2)}deg)`;
          card.style.opacity = Math.max(0, 1 - Math.max(0, beyond - 1) * 0.6).toFixed(3);
          card.style.zIndex = String(10 + i);
        }
      });
      if (best !== atRef.current) { atRef.current = best; setAt(best); }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    el.addEventListener('scroll', on, { passive: true });
    paint();
    return () => { el.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [m, widths.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (i: number) => {
    const el = vp.current!, s = el.querySelectorAll<HTMLElement>('.cr-sl')[Math.max(0, Math.min(n - 1, i))];
    el.scrollTo({ left: s.offsetLeft - m.left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  /* mouse drag: follow the pointer, then let snapping pick the nearest card */
  const drag = useRef({ on: false, x: 0, sl: 0, moved: false });
  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { on: true, x: e.clientX, sl: vp.current!.scrollLeft, moved: false };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d.on) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; vp.current!.classList.add('dragging'); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
    if (d.moved) vp.current!.scrollLeft = d.sl - dx;
  };
  const up = () => {
    const d = drag.current; if (!d.on) return; d.on = false;
    if (!d.moved) return;
    const el = vp.current!; el.classList.remove('dragging');
    const start = nearestFrom(d.sl), now = nearestFrom(el.scrollLeft), delta = el.scrollLeft - d.sl;
    go(now === start && Math.abs(delta) > 40 ? start + Math.sign(delta) : now);
  };
  const nearestFrom = (sl: number) => {
    const s = [...vp.current!.querySelectorAll<HTMLElement>('.cr-sl')];
    let b = 0, bd = Infinity; s.forEach((x, i) => { const d = Math.abs(x.offsetLeft - m.left - sl); if (d < bd) { bd = d; b = i; } }); return b;
  };

  return (
    <section className="cr" aria-roledescription="carousel" aria-label={`${label}, ${role}`}>
      <h3 className="cr-l col"><b>{label},</b> <span>{role}</span></h3>
      <div className="cr-vp" ref={vp} style={{ scrollPaddingLeft: m.left }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
           onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } }}>
        <div className="cr-row" style={{ paddingLeft: m.left, paddingRight: Math.max(24, m.vw - m.left - widths[n - 1]) }}>
          {c.slides.map((sl, i) => {
            const href = sl.slug ? `/work/${sl.slug}` : sl.href!;
            const ext = !sl.slug;
            return (
              <div key={sl.name} className="cr-sl" style={{ width: widths[i], height: m.H }}>
                <a href={href} className={`sl cr-c reel sh-${sl.shape}${i === at ? ' on' : ''}${i < at ? ' past' : ''}`} tabIndex={i < at ? -1 : 0} data-t={sl.t} draggable={false}
                   {...(ext ? { target: '_blank', rel: 'noopener' } : {})}
                   aria-label={`${sl.name}, ${sl.kind.toLowerCase()}${ext ? ', opens in a new tab' : ''}`}
                   onClick={(e) => { if (drag.current.moved) { e.preventDefault(); drag.current.moved = false; return; } if (i !== at) { e.preventDefault(); go(i); } }}>
                  <span className="sl-bg" aria-hidden="true" />
                  <Placeholder s={sl} />
                  <span className="pill l">{sl.name}</span>
                  <span className="pill r">{sl.kind}</span>
                </a>
              </div>
            );
          })}
        </div>
      </div>
      <div className="cr-bars col" role="tablist" aria-label={`${label} slides`}>
        {c.slides.map((sl, i) => (
          <button key={sl.name} type="button" role="tab" aria-selected={i === at} aria-label={sl.name} className={i === at ? 'on' : ''} onClick={() => go(i)} />
        ))}
      </div>
    </section>
  );
}
