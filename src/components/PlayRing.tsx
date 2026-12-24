'use client';
/* Homepage Playground: every piece once, in one full ring around the word, sitting under the work sheet. Scrolling
   lifts the sheet like a shutter and the ring is already there, turning right on its own. Pieces stack over each other
   down the sides, where one is clearly nearer than the next. At the very front and back, where two of them trade
   places, the spacing is exactly wide enough that they are side by side, so the change of order is never seen.
   Hold it to stop it, drag sideways to spin it, drag up or down to tilt it, let go and it carries the throw. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { slugOf } from '@/data/notes';
import { Still } from '@/components/play/pieces';
import '@/components/play/play.css';

const N = PLAY.length; // stepping by five keeps neighbours different
const TILES = Array.from({ length: N }, (_, i) => PLAY[(i * 5) % PLAY.length]);
const DRIFT = 0.16; // rad/s when nobody touches it

export default function PlayRing() {
  const sec = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!, root = sec.current!, pin = root.querySelector<HTMLElement>('.pr-pin')!;
    const tiles = [...el.querySelectorAll<HTMLElement>('.pr-t')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { turn: 0, vel: DRIFT, tilt: 1, tiltTo: 1, drag: false, lastX: 0, lastT: 0, y0: 0, t0: 1, dragV: 0, moved: 0 }; // rad/s, positive = the front moves right
    const STEP = 2 * Math.sin(Math.PI / N); // how far apart the two front pieces are, as a share of the radius
    let Rx = 560, Ry = 150;
    const near = (c: number) => 0.9 + 0.1 * c; // 1 at the front, 0.8 at the back; the ring narrows with it, so the back is as full as the front
    const size = () => {
      const w = document.documentElement.clientWidth, h = innerHeight, small = w < 700, gap = small ? 5 : 10;
      const room = h - 96 - 48 - 40 - 48; // ring + 48 gap + 40 button + 96 nav room + 48 air all fit
      const reach = small ? w * 0.5 : (w / 2 + 16) / (1 + STEP * 0.46); // on a phone the sides run off the edge
      const th = Math.round(Math.min(230, small ? 999 : room * 0.31, (reach * STEP - gap) / 1.5)); Rx = (th * 1.5 + gap) / STEP;
      Ry = Math.min(room / 2 - th * 0.5, th * (small ? 2.1 : 1.3));
      el.style.setProperty('--th', th + 'px');
      el.style.setProperty('--sh', Math.ceil((2 * Ry + th) / 8) * 8 + 'px'); // so the button always sits 48px under the lowest tile
      const a = el.querySelector<HTMLElement>('.pr-w a')!; el.style.setProperty('--wf', '1'); // the word takes the space the pieces leave it
      el.style.setProperty('--wf', Math.min(1, (2 * Rx * 0.9 - th * 1.35 - (small ? 4 : 72)) / a.offsetWidth, (2 * Ry - th * 0.9 - 24) / (a.offsetHeight * 0.9)).toFixed(3));
    };
    const paint = () => tiles.forEach((tile, i) => {
      const a = (i / N) * Math.PI * 2 + s.turn, c = Math.cos(a), k = near(c);
      tile.style.transform = `translate(-50%,-50%) translate3d(${(Math.sin(a) * Rx * k).toFixed(2)}px,${(c * Ry * s.tilt).toFixed(2)}px,0) scale(${k.toFixed(4)})`;
      const z = String(Math.round((c + 1) * 400)); if (tile.style.zIndex !== z) tile.style.zIndex = z;
    });
    size(); paint();
    /* a tile shows itself once its picture is ready to draw, so none of them pop in half way round */
    tiles.forEach((tile, i) => { const im = [...tile.querySelectorAll('img')]; Promise.all(im.map((x) => x.decode().catch(() => {}))).then(() => setTimeout(() => tile.classList.add('in'), i * 40)); });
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

    /* hold to stop it, drag sideways to spin it either way, drag up or down to tilt it, let go to throw it */
    const k = () => 1 / Math.max(120, Rx); // px along the front of the ring to radians
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('.pr-w a, .pr-go')) return;
      s.drag = true; s.vel = 0; s.dragV = 0; s.moved = 0;
      s.lastX = e.clientX; s.y0 = e.clientY; s.t0 = s.tilt; s.lastT = performance.now();
      pin.setPointerCapture(e.pointerId); root.classList.add('grab');
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const now = performance.now(), dx = e.clientX - s.lastX, d = Math.max(1, now - s.lastT);
      s.turn += dx * k();
      s.dragV = s.dragV * 0.5 + ((dx * k()) / d) * 1000 * 0.5;
      s.moved += Math.abs(dx);
      if (e.pointerType !== 'touch') s.tilt = Math.max(0.12, Math.min(1, s.t0 + (e.clientY - s.y0) / 260));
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
            <a key={i} href={`/playground/${slugOf(p)}`} className={`pr-t `} tabIndex={-1} aria-hidden="true"
               draggable={false} style={{ '--ar': 3 / 2 } as CSSProperties}>
              <Still p={p.piece} now />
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
