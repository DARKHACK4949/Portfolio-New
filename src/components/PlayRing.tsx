'use client';
/* Homepage Playground, as David builds it: one ring of same-height tiles around the word, sitting
   under the work sheet. Scrolling lifts the sheet like a shutter and the ring is already there, turning
   right on its own. Hold it to stop it, drag sideways to spin it either way, drag up or down to tilt it
   flat or open. Let go and it carries the throw, then settles back into turning right. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { Placeholder } from '@/components/Placeholder';

const N = 16;
const TILES = Array.from({ length: N }, (_, i) => PLAY[(i * 3) % PLAY.length]);
const ASPECT = (shape: string) => (shape === 'web' ? 16 / 9 : shape === 'phone' ? 4 / 3 : 3 / 2);
const DRIFT = 0.16; // rad/s when nobody touches it

export default function PlayRing() {
  const sec = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!, root = sec.current!, pin = root.querySelector<HTMLElement>('.pr-pin')!;
    const tiles = [...el.querySelectorAll<HTMLElement>('.pr-t')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let Rx = 560, Ry = 150;
    const s = {
      turn: 0, vel: DRIFT,          // rad/s, positive = front of the ring moves right
      tilt: 1, tiltTo: 1,           // 1 = resting view; small = edge on; bigger = looking down more
      drag: false, x0: 0, y0: 0, t0: 1, lastX: 0, lastT: 0, dragV: 0, moved: 0,
    };
    const size = () => {
      const w = document.documentElement.clientWidth, h = innerHeight;
      Rx = Math.min(600, w * (w < 700 ? 0.36 : 0.31));
      let th = Math.round(Math.min(224, Math.max(96, w * 0.117)));
      Ry = Math.min(th * (w < 700 ? 1.85 : 1.24), h * 0.31); // David: about one tile height, so the word sits clear between the rows
      /* short screens: shrink the whole ring so ring + 48 gap + 40 button + 96 nav room + 48 air all fit */
      const room = h - 96 - 48 - 40 - 48, need = 2 * (Ry + th * 0.6);
      const f = need > room ? Math.max(0.55, room / need) : 1;
      if (f < 1) { th = Math.round(th * f); Ry *= f; Rx *= f; }
      el.style.setProperty('--wf', f.toFixed(3)); // the word shrinks with the ring so the hierarchy holds
      el.style.setProperty('--th', th + 'px');
      /* the stage is exactly as tall as the ring (front tiles are 1.2x, kept centred), snapped up to the 8px grid,
         so the button always sits 48px under the lowest tile */
      el.style.setProperty('--sh', Math.ceil((2 * (Ry + th * 0.6)) / 8) * 8 + 'px');
    };
    const paint = () => {
      tiles.forEach((tile, i) => {
        const a = (i / N) * Math.PI * 2 + s.turn;
        const c = Math.cos(a);
        const x = Math.sin(a) * Rx, y = c * Ry * s.tilt;
        const sc = 1.03 + 0.17 * c;
        tile.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
        const z = String(Math.round((c + 1) * 8)); // 17 depth levels are plenty, and change rarely
        if (tile.style.zIndex !== z) tile.style.zIndex = z;
      });
    };
    size(); paint();
    const rs = () => { size(); paint(); };
    addEventListener('resize', rs);
    if (still) return () => removeEventListener('resize', rs);

    /* time drives the ring, not scroll: it turns right on its own whenever it is on screen */
    let raf = 0, prev = 0, seen = false;
    const loop = (now: number) => {
      const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 0.016); prev = now;
      if (!s.drag) {
        s.vel += (DRIFT - s.vel) * (1 - Math.exp(-dt * 1.1)); // a throw slows down and hands back to the drift
        s.turn += s.vel * dt;
        s.tilt += (s.tiltTo - s.tilt) * (1 - Math.exp(-dt * 5)); // tilt eases back to rest
      }
      paint();
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([en]) => {
      seen = en.isIntersecting;
      if (seen && !raf) { prev = 0; raf = requestAnimationFrame(loop); }
    });
    io.observe(pin);

    /* hold to stop it, drag sideways to spin it (either way), drag up or down to tilt it, let go to throw it */
    const k = () => 1 / Math.max(240, Rx); // px to radians along the front of the ring
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('.pr-w a, .pr-go')) return;
      s.drag = true; s.vel = 0; s.dragV = 0; s.moved = 0;
      s.x0 = s.lastX = e.clientX; s.y0 = e.clientY; s.t0 = s.tilt; s.lastT = performance.now();
      pin.setPointerCapture(e.pointerId); root.classList.add('grab');
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const now = performance.now(), dx = e.clientX - s.lastX, d = Math.max(1, now - s.lastT);
      s.turn += dx * k();
      s.dragV = s.dragV * 0.5 + ((dx * k()) / d) * 1000 * 0.5;
      s.moved += Math.abs(dx);
      if (e.pointerType !== 'touch') {
        const dy = e.clientY - s.y0;
        s.tilt = Math.max(0.06, Math.min(1, s.t0 + dy / 260));
      }
      s.lastX = e.clientX; s.lastT = now;
    };
    const up = (e: PointerEvent) => {
      if (!s.drag) return;
      if (performance.now() - s.lastT > 80) s.dragV = 0; // held still before letting go: no throw
      s.drag = false; s.vel = Math.max(-7, Math.min(7, s.dragV));
      pin.releasePointerCapture?.(e.pointerId); root.classList.remove('grab');
    };
    /* a drag must not also open a tile */
    const click = (e: MouseEvent) => { if (s.moved > 6) { e.preventDefault(); e.stopPropagation(); s.moved = 0; } };
    pin.addEventListener('pointerdown', down);
    pin.addEventListener('pointermove', move);
    pin.addEventListener('pointerup', up);
    pin.addEventListener('pointercancel', up);
    pin.addEventListener('click', click, true);
    return () => {
      io.disconnect(); cancelAnimationFrame(raf); raf = 0; seen = false;
      removeEventListener('resize', rs);
      pin.removeEventListener('pointerdown', down); pin.removeEventListener('pointermove', move);
      pin.removeEventListener('pointerup', up); pin.removeEventListener('pointercancel', up);
      pin.removeEventListener('click', click, true);
    };
  }, []);

  return (
    <div className="pr" ref={sec}>
      <div className="pr-pin">
        <div className="pr-stage" ref={stage}>
          {TILES.map((p, i) => (
            <a key={i} href="/playground" className={`pr-t reel sh-${p.shape}`} data-t={p.t} tabIndex={-1} aria-hidden="true"
               draggable={false} style={{ '--ar': p.piece ? 3 / 2 : ASPECT(p.shape) } as CSSProperties}>
              {p.piece ? <img className="still" src={`/media/play/${p.piece}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
                : <><span className="sl-bg" /><Placeholder s={{ shape: p.shape }} /></>}
            </a>
          ))}
          <h2 className="pr-w" id="play-h"><a href="/playground">Playground</a></h2>
        </div>
        <a className="pr-go" href="/playground">Explore the Playground
          <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      </div>
    </div>
  );
}
