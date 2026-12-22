'use client';
/* Homepage Playground, as David builds it: one ring of same-height tiles around the word.
   It drifts round on its own. The cursor steers it: level with the ring it lies flat (edge on),
   further above or below it opens up; left or right of centre it turns faster that way.
   Grab it to spin it, let go and it keeps the throw. Scrolling in opens the ring and turns it a little. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { Placeholder } from '@/components/Placeholder';
import { motion } from '@/lib/motion';

const N = 16;
const TILES = Array.from({ length: N }, (_, i) => PLAY[(i * 4) % PLAY.length]);
const ASPECT = (shape: string) => (shape === 'web' ? 16 / 9 : shape === 'phone' ? 4 / 3 : 3 / 2);
const DRIFT = 0.16; // rad/s when nobody touches it

export default function PlayRing() {
  const sec = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!, root = sec.current!;
    const tiles = [...el.querySelectorAll<HTMLElement>('.pr-t')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let Rx = 560, Ry = 150;
    const s = {
      open: still ? 1 : 0, scrollTurn: 0,
      turn: 0, vel: DRIFT, steer: 0,      // steer: extra speed from the cursor's x
      tilt: 1, tiltTo: 1,                  // 1 = fully open, ~0.1 = edge on
      drag: false, lastX: 0, lastT: 0, dragV: 0,
    };
    const size = () => {
      const w = document.documentElement.clientWidth, h = innerHeight;
      Rx = Math.min(600, w * (w < 700 ? 0.36 : 0.31));
      const th = Math.round(Math.min(224, Math.max(96, w * 0.117)));
      Ry = Math.min(th * (w < 700 ? 1.35 : 0.95), h * 0.22);
      el.style.setProperty('--th', th + 'px');
    };
    const paint = () => {
      const e = 1 - Math.pow(1 - s.open, 3), t = s.tilt;
      tiles.forEach((tile, i) => {
        const a = (i / N) * Math.PI * 2 + s.turn + s.scrollTurn;
        const c = Math.cos(a);
        const x = Math.sin(a) * Rx * (0.4 + 0.6 * e), y = c * Ry * e * t;
        const sc = (1.03 + 0.17 * c) * (0.7 + 0.3 * e);
        tile.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
        tile.style.zIndex = String(Math.round((c + 1) * 500));
        tile.style.opacity = e.toFixed(3);
      });
    };
    size(); paint();
    if (still) return;

    /* scroll: open the ring as it arrives, and turn it a little */
    const { gsap } = motion();
    const st = { turn: 0, open: 0 };
    const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 85%', end: 'bottom bottom', scrub: 0.6 },
      onUpdate: () => { s.scrollTurn = st.turn; s.open = st.open; } });
    tl.to(st, { open: 1, duration: 0.25, ease: 'none' }, 0).to(st, { turn: Math.PI * 0.5, duration: 1, ease: 'none' }, 0);

    /* the loop runs only while the ring is on screen */
    let raf = 0, prev = 0, seen = false;
    const loop = (now: number) => {
      const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 0.016); prev = now;
      if (!s.drag) {
        const want = DRIFT + s.steer;
        s.vel += (want - s.vel) * (1 - Math.exp(-dt * 2.2)); // a throw eases back to the drift
        s.turn += s.vel * dt;
      }
      s.tilt += (s.tiltTo - s.tilt) * (1 - Math.exp(-dt * 6)); // critically damped follow
      paint();
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([en]) => {
      seen = en.isIntersecting;
      if (seen && !raf) { prev = 0; raf = requestAnimationFrame(loop); }
    });
    io.observe(root);

    /* cursor steering, on mouse and trackpad only */
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (s.drag) {
        const now = performance.now(), dx = e.clientX - s.lastX, d = Math.max(1, now - s.lastT);
        const k = 1 / Math.max(240, Rx); // px to radians along the front of the ring
        s.turn += dx * k; s.dragV = s.dragV * 0.6 + ((dx * k) / d) * 1000 * 0.4;
        s.lastX = e.clientX; s.lastT = now;
      } else {
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (innerWidth / 2)));
        s.steer = Math.sign(nx) * Math.pow(Math.abs(nx), 1.6) * 0.9;
      }
      const ny = Math.min(1, Math.abs(e.clientY - cy) / (Ry * 1.6 + 60));
      s.tiltTo = 0.1 + 0.9 * (1 - Math.pow(1 - ny, 2));
    };
    const leave = () => { if (!s.drag) { s.steer = 0; s.tiltTo = 1; } };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('.pr-w')) return;
      s.drag = true; s.lastX = e.clientX; s.lastT = performance.now(); s.dragV = 0;
      root.setPointerCapture(e.pointerId); root.classList.add('grab');
    };
    const up = (e: PointerEvent) => {
      if (!s.drag) return;
      s.drag = false; s.vel = Math.max(-6, Math.min(6, s.dragV)); // keep the throw
      root.releasePointerCapture?.(e.pointerId); root.classList.remove('grab');
    };
    /* a drag should not also follow a tile's link */
    const click = (e: MouseEvent) => { if (Math.abs(s.dragV) > 0.2) { e.preventDefault(); s.dragV = 0; } };
    if (fine) {
      root.addEventListener('pointermove', move);
      root.addEventListener('pointerleave', leave);
      root.addEventListener('pointerdown', down);
      root.addEventListener('pointerup', up);
      root.addEventListener('pointercancel', up);
      root.addEventListener('click', click, true);
    }
    const rs = () => { size(); paint(); };
    addEventListener('resize', rs);
    return () => {
      tl.scrollTrigger?.kill(); tl.kill(); io.disconnect(); cancelAnimationFrame(raf); raf = 0; seen = false;
      removeEventListener('resize', rs);
      root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave);
      root.removeEventListener('pointerdown', down); root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', up); root.removeEventListener('click', click, true);
    };
  }, []);

  return (
    <div className="pr" ref={sec}>
      <div className="pr-pin">
        <div className="pr-stage" ref={stage}>
          {TILES.map((p, i) => (
            <a key={i} href="/playground" className={`pr-t reel sh-${p.shape}`} data-t={p.t} tabIndex={-1} aria-hidden="true"
               draggable={false} style={{ '--ar': ASPECT(p.shape) } as CSSProperties}>
              <span className="sl-bg" />
              <Placeholder s={{ shape: p.shape }} />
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
