'use client';
/* One company's work, the way David's rows behave: a real horizontal scroll that snaps card by card.
   Every card keeps its own shape at one height. Cards ahead ease down to 86% and close the gap they
   leave; the card you've passed folds back on its right edge and settles into a stack left of the
   column. Trackpads and touch scroll it natively; a mouse can drag it; arrow keys step it. */
import { useEffect, useRef, useState } from 'react';
import type { Chapter } from '@/data/chapters';
import { Placeholder } from '@/components/Placeholder';
import { Film } from '@/components/Film';


export default function Carousel({ c, label, role }: { c: Chapter; label: string; role: string }) {
  const n = c.slides.length;
  const vp = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [m, setM] = useState({ H: 416, left: 24, vw: 1440 });
  const atRef = useRef(0);
  const offsRef = useRef<number[]>([]);
  const paintRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const size = () => {
      const vw = document.documentElement.clientWidth;
      /* the row starts on the page's column edge, whatever width the page's column is */
      const el = document.querySelector('.home') || document.documentElement;
      const col = parseFloat(getComputedStyle(el).getPropertyValue('--col')) || 680;
      const gut = vw < 700 ? 24 : 40;
      setM({ vw, left: Math.max(gut, (vw - Math.min(col, vw - gut * 2)) / 2), H: Math.round(Math.min(416, (Math.min(col, vw - gut * 2) * 9) / 16)) }); // never wider than the column it sits in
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
    /* measured once per layout, never inside a frame: reading offsetLeft right after writing a transform
       would make the browser redo layout for every card, every frame */
    const offs = slides.map((sl) => sl.offsetLeft);
    offsRef.current = offs;
    const paint = () => {
      raf = 0;
      const L = m.left, x0 = el.scrollLeft;
      let gather = 0, best = 0, bd = Infinity;
      const P = slides.map((_, i) => (offs[i] - x0 - L) / (widths[i] + (m.vw <= 700 ? 16 : 32)));
      /* how many newer cards have folded on top of each card: each one pushes the stack a step */
      /* the fold, measured off David's: 70 degrees in a tight 1400px perspective whose centre sits right
         of the card, 24px of air before the front card, 81px between sheets. All of it scales with the row. */
      const u = m.H / 416, F = 1400 * u, SINK = 120 * u, SIDE = 224 * u, AIR = 24 * u, STEP = 81 * u;
      const A = (70 * Math.PI) / 180, NEAR = 1 + SINK / F;
      const shownOf = widths.map((w) => (w * Math.cos(A) - SIDE) / (NEAR + (w * Math.sin(A)) / F) + SIDE / NEAR);
      const pushed = new Array(slides.length).fill(0);
      for (let i = slides.length - 2; i >= 0; i--) pushed[i] = pushed[i + 1] + Math.min(1, Math.max(0, -P[i + 1]));
      slides.forEach((sl, i) => {
        const W = widths[i], p = P[i], card = cards[i];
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
          /* passed: the left edge glides from the column to its resting spot (ease-out) while the card
             turns and sinks back on a slower curve. Folded cards stack like pressed pages: each one's
             far edge sits one step (81px) behind the newer card's, every new fold pushes the whole stack one step left, and nothing fades: older cards just slide out past the edge. */
          const q = Math.min(1, -p);
          const glide = 1 - Math.pow(1 - q, 3), turn = Math.pow(q, 1.5);
          /* on-screen width of a folded card, interpolated between cards so the stack is measured
             from whichever card is newest: every older card then shows the same strip */
          const x = Math.min(slides.length - 1, i + pushed[i]), a = Math.floor(x), f = x - a;
          const S = shownOf[a] + ((shownOf[Math.min(a + 1, slides.length - 1)] - shownOf[a]) * f);
          const rest = L - AIR - S - pushed[i] * STEP;
          const left = L + (rest - L) * glide;
          /* the sideways offset inside the perspective is what opens the fold up; this cancels the shift it causes */
          const side = SIDE * turn, tx = left - (offs[i] - x0) + side / (1 + (SINK * turn) / F);
          card.style.transformOrigin = '0 50%';
          /* move first, then apply perspective, so every card folds about its own edge, wherever it is */
          card.style.transform = `translate3d(${tx.toFixed(2)}px,0,0) perspective(${F.toFixed(0)}px) translate3d(${(-side).toFixed(2)}px,0,${(-SINK * turn).toFixed(2)}px) rotateY(${(70 * turn).toFixed(2)}deg)`;
          card.style.opacity = '1';
          card.style.zIndex = String(10 + i);
        }
      });
      if (best !== atRef.current) { atRef.current = best; setAt(best); }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    el.addEventListener('scroll', on, { passive: true });
    paintRef.current = () => { cancelAnimationFrame(raf); paint(); };
    paint();
    return () => { el.removeEventListener('scroll', on); cancelAnimationFrame(raf); paintRef.current = null; };
  }, [m, widths.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Motion. On touch screens the row is a native snapping scroll. With a mouse or trackpad the row
     owns its motion: it eases toward a target every frame, so a swipe moves with your fingers, a throw
     keeps its momentum, and the row always comes to rest on a card along the same curve as a click. */
  const ctl = useRef({ target: 0, cur: 0, raf: 0, idle: 0, fine: false, dragging: false });
  const offsetOf = (i: number) => {
    const k = Math.max(0, Math.min(n - 1, i));
    const o = offsRef.current[k] ?? vp.current!.querySelectorAll<HTMLElement>('.cr-sl')[k].offsetLeft;
    return o - m.left;
  };
  const maxX = () => offsetOf(n - 1);
  const nearest = (x: number) => { let b = 0, bd = Infinity; for (let i = 0; i < n; i++) { const d = Math.abs(offsetOf(i) - x); if (d < bd) { bd = d; b = i; } } return b; };
  const loop = () => {
    const c = ctl.current, el = vp.current;
    if (!el) { c.raf = 0; return; }
    c.cur += (c.target - c.cur) * (c.dragging ? 0.4 : 0.1);
    if (Math.abs(c.target - c.cur) < 0.4) c.cur = c.target;
    el.scrollLeft = c.cur;
    paintRef.current?.(); // transforms land in the same frame as the scroll, so the row never judders
    c.raf = c.cur === c.target ? 0 : requestAnimationFrame(loop);
  };
  const run = () => { const c = ctl.current; if (!c.raf) c.raf = requestAnimationFrame(loop); };
  const go = (i: number) => {
    const c = ctl.current, el = vp.current!;
    const x = offsetOf(Math.max(0, Math.min(n - 1, i)));
    if (!c.fine) { el.scrollTo({ left: x, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    c.target = x; run();
  };

  useEffect(() => {
    const el = vp.current!, c = ctl.current;
    c.fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    el.classList.toggle('owned', c.fine);
    c.cur = c.target = el.scrollLeft;
    if (!c.fine) return;
    /* sideways swipes belong to the row, so the page's smooth scroll never swallows them */
    const wheel = (e: WheelEvent) => {
      /* Shift + mouse wheel scrolls sideways too: some browsers turn it into deltaX, others leave it as deltaY */
      const dx = e.shiftKey ? (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) : e.deltaX;
      if (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      if (!dx) return;
      e.preventDefault(); e.stopPropagation();
      c.target = Math.max(0, Math.min(maxX(), c.target + dx));
      run();
      clearTimeout(c.idle);
      const dir = Math.sign(dx);
      c.idle = window.setTimeout(() => {
        const from = offsetOf(atRef.current);
        let i = nearest(c.target);
        if (i === atRef.current && Math.abs(c.target - from) > 48) i = Math.max(0, Math.min(n - 1, i + dir));
        c.target = offsetOf(i); run();
      }, 110);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { el.removeEventListener('wheel', wheel); clearTimeout(c.idle); cancelAnimationFrame(c.raf); c.raf = 0; };
  }, [m, n]); // eslint-disable-line react-hooks/exhaustive-deps

  /* mouse drag: follow the pointer closely, resist past the ends, then throw with the release velocity */
  const drag = useRef({ on: false, x: 0, sl: 0, moved: false });
  const hist = useRef<[number, number][]>([]);
  const down = (e: React.PointerEvent) => {
    const c = ctl.current;
    if (!c.fine || e.button !== 0) return;
    drag.current = { on: true, x: e.clientX, sl: c.target, moved: false };
    hist.current = [[performance.now(), e.clientX]];
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current, c = ctl.current; if (!d.on) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; c.dragging = true; vp.current!.classList.add('dragging'); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
    if (!d.moved) return;
    let t = d.sl - dx;
    if (t < 0) t = -Math.pow(-t, 0.75); else if (t > maxX()) t = maxX() + Math.pow(t - maxX(), 0.75);
    c.target = t; run();
    hist.current.push([performance.now(), e.clientX]); if (hist.current.length > 6) hist.current.shift();
  };
  const up = () => {
    const d = drag.current, c = ctl.current; if (!d.on) return; d.on = false;
    c.dragging = false; vp.current!.classList.remove('dragging');
    if (!d.moved) return;
    const h = hist.current, [t0, x0] = h[0], [t1, x1] = h[h.length - 1];
    const v = ((x1 - x0) / Math.max(1, t1 - t0)) * 1000; // px per second
    const thrown = Math.max(0, Math.min(maxX(), c.target - v * 0.12));
    const start = nearest(d.sl);
    let i = nearest(thrown);
    if (i === start && Math.abs(thrown - d.sl) > 40) i = Math.max(0, Math.min(n - 1, start + Math.sign(thrown - d.sl)));
    c.target = offsetOf(i); run();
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
                  {sl.film ? <Film name={sl.film} on={i === at} /> : <Placeholder s={sl} />}
                  <span className="pill l">{sl.name}</span>
                  <span className="pill r">{sl.kind}</span>
                </a>
              </div>
            );
          })}
        </div>
      </div>
      {/* on touch the names sit under the picture instead of over it, and follow whichever card is in front */}
      <p className="cr-cap col" aria-hidden="true"><span key={at}><b>{c.slides[at].name}</b> {c.slides[at].kind}</span></p>
      <div className="cr-bars col" role="tablist" aria-label={`${label} slides`}>
        {c.slides.map((sl, i) => (
          <button key={sl.name} type="button" role="tab" aria-selected={i === at} aria-label={sl.name} className={i === at ? 'on' : ''} onClick={() => go(i)} />
        ))}
      </div>
    </section>
  );
}
