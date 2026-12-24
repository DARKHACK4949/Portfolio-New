'use client';
/* Homepage Playground: every piece once, on one track around the word, sitting under the work sheet. Scrolling lifts
   the sheet like a shutter and the ring is already there, turning right on its own. The pieces are spaced by distance
   along the track, not by angle, and made as large as they can be without ever touching, so nothing has to pass in
   front of anything else. Hold it to stop it, drag sideways to spin it, let go and it carries the throw. */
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
    const s = { turn: 0, vel: DRIFT, drag: false, lastX: 0, lastT: 0, dragV: 0, moved: 0 }; // rad/s, positive = the front moves right
    /* the track: an oval with squarer shoulders, measured once so any distance along it is one lookup */
    const M = 720, X = new Float32Array(M + 1), Y = new Float32Array(M + 1);
    let Rx = 560, Ry = 200;
    const track = () => {
      const px: number[] = [], py: number[] = [], len = [0], K = 1440, e = 2 / 3;
      for (let i = 0; i <= K; i++) { const a = (i / K) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); px.push(Math.sign(n) * Math.abs(n) ** e * Rx); py.push(Math.sign(c) * Math.abs(c) ** e * Ry); if (i) len.push(len[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1])); }
      for (let i = 0, k = 0; i <= M; i++) { const d = (i / M) * len[K]; while (k < K - 1 && len[k + 1] < d) k++; const f = (d - len[k]) / (len[k + 1] - len[k] || 1); X[i] = px[k] + (px[k + 1] - px[k]) * f; Y[i] = py[k] + (py[k + 1] - py[k]) * f; }
      return len[K];
    };
    const at = (a: number) => { const t = (((a / (Math.PI * 2)) % 1) + 1) % 1 * M, i = Math.floor(t), f = t - i; return [X[i] + (X[i + 1] - X[i]) * f, Y[i] + (Y[i + 1] - Y[i]) * f]; };
    const near = (y: number) => 1 + 0.07 * (y / Ry); // the front row sits a touch closer
    let loop0 = 3000;
    const size = () => {
      const w = document.documentElement.clientWidth, h = innerHeight, small = w < 700, gap = small ? 7 : 12, tall = small ? 2 : h > w ? 1 : 0.62;
      const room = h - 96 - 48 - 40 - 48; // ring + 48 gap + 40 button + 96 nav room + 48 air all fit
      const clear = (th: number) => { // do any two neighbours touch, anywhere on the way round?
        for (let q = 0; q < 24; q++) { let [ax, ay] = at((q / 24) * (Math.PI * 2 / N)); for (let i = 1; i <= N; i++) { const [bx, by] = at(((i + q / 24) / N) * Math.PI * 2), k = (near(ay) + near(by)) / 2; if (Math.abs(ax - bx) < th * 1.5 * k + gap && Math.abs(ay - by) < th * k + gap) return false; ax = bx; ay = by; } } return true;
      };
      let lo = 40, hi = 200;
      for (let i = 0; i < 12; i++) { const th = (lo + hi) / 2; Rx = small ? w / 2 - 26 : Math.min(680, w / 2 - th * 0.8 - 32); Ry = Math.max(80, Math.min(room / 2 - th * 0.55, Rx * tall)); loop0 = track(); if (clear(th)) lo = th; else hi = th; }
      const th = Math.floor(lo); Rx = small ? w / 2 - 26 : Math.min(680, w / 2 - th * 0.8 - 32); Ry = Math.max(80, Math.min(room / 2 - th * 0.55, Rx * tall)); loop0 = track();
      el.style.setProperty('--th', th + 'px');
      el.style.setProperty('--sh', Math.ceil((2 * (Ry + th * 0.55)) / 8) * 8 + 'px'); // so the button always sits 48px under the lowest tile
      /* the word takes the space the pieces leave it */
      const a = el.querySelector<HTMLElement>('.pr-w a')!; el.style.setProperty('--wf', '1'); el.style.setProperty('--wf', Math.min(1, (2 * Rx - th * 1.6 - (small ? 8 : 64)) / a.offsetWidth).toFixed(3));
    };
    const paint = () => tiles.forEach((tile, i) => { const [x, y] = at((i / N) * Math.PI * 2 + s.turn); tile.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${near(y).toFixed(4)})`; });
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
      }
      paint();
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([en]) => {
      seen = en.isIntersecting;
      if (seen && !raf) { prev = 0; raf = requestAnimationFrame(loop); }
    });
    io.observe(pin);

    /* hold to stop it, drag sideways to spin it either way, let go to throw it */
    const k = () => (Math.PI * 2) / loop0; // px along the track to radians
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('.pr-w a, .pr-go')) return;
      s.drag = true; s.vel = 0; s.dragV = 0; s.moved = 0;
      s.lastX = e.clientX; s.lastT = performance.now();
      pin.setPointerCapture(e.pointerId); root.classList.add('grab');
    };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const now = performance.now(), dx = e.clientX - s.lastX, d = Math.max(1, now - s.lastT);
      s.turn += dx * k();
      s.dragV = s.dragV * 0.5 + ((dx * k()) / d) * 1000 * 0.5;
      s.moved += Math.abs(dx);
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
