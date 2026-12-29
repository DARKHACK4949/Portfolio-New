'use client';
/* Homepage Playground: every piece once, in one full ring around the word, sitting under the work sheet. Scrolling
   lifts the sheet like a shutter and the ring is already there, turning right on its own. Pieces stack over each other
   down the sides, where one is clearly nearer than the next. At the very front and back, where two of them trade
   places, the spacing is exactly wide enough that they are side by side, so the change of order is never seen.
   Hold it to stop it, drag sideways to spin it, drag up or down to tilt it, let go and it carries the throw.
   On a phone held upright it is a different thing: a drum standing on its side, one piece at the front at a time (see wheel). */
import { useEffect, useRef, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { slugOf } from '@/data/notes';
import { useLater } from '@/lib/later';
import { Still } from '@/components/play/pieces';
import '@/components/play/play.css';

const N = PLAY.length; // stepping by five keeps neighbours different
const TILES = Array.from({ length: N }, (_, i) => PLAY[(i * 5) % PLAY.length]);
const KERN = [0, 0, 0, -0.0403, -0.03, 0, -0.0401]; // the letters of Playground are apart so they can come in one by one; this puts the font's own kerning back
const DRIFT = 0.16; // rad/s when nobody touches it

const PHONE = '(max-width: 699px) and (min-height: 480px) and (orientation: portrait)'; // the same query as in globals.css

/* The opening (html.ring-on, see lib/intro). k goes from 0, everything in one flat strip, to 1, open, and it is geared to how far
   the work sheet has lifted: stop scrolling half way and it waits half way. Once fully open it stays open. The word comes in
   letter by letter when there is room for it, and leaves again when the sheet covers it. */
type Open = { k: number; done: boolean; off: () => void };
function opening(root: HTMLDivElement, stage: HTMLDivElement, rise: number, paint?: () => void): Open {
  const html = document.documentElement, o: Open = { k: 1, done: true, off: () => {} };
  if (!html.classList.contains('ring-on')) return o;
  o.done = root.classList.contains('opened'); o.k = o.done ? 1 : 0;
  let raf = 0, prev = 0;
  const step = (now: number) => {
    const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 0.016), h = innerHeight, lift = -root.getBoundingClientRect().top / h; prev = now;
    const p = Math.max(0, Math.min(1, (lift - 0.46) / 0.42)), to = o.done ? 1 : p * p * (3 - 2 * p);
    o.k += (to - o.k) * (1 - Math.exp(-dt * 11)); const at = Math.abs(to - o.k) < 0.0006; if (at) o.k = to;
    if (lift > 0.24) root.classList.add('lit');
    if (lift > 0.42 && o.k > 0.6) root.classList.add('said'); else if (lift < 0.3 || o.k < 0.4) root.classList.remove('said');
    if (!o.done && o.k > 0.985) { o.done = true; root.classList.add('opened'); }
    stage.style.translate = o.k < 1 ? `0 ${((1 - o.k) * rise * h).toFixed(2)}px` : ''; paint?.();
    if (at && (o.done || p === 0 || p === 1 || to === o.k)) { raf = 0; prev = 0; } else raf = requestAnimationFrame(step);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); wake();
  o.off = () => { cancelAnimationFrame(raf); removeEventListener('scroll', wake); removeEventListener('resize', wake); stage.style.translate = ''; };
  return o;
}

/* Phones: the pieces sit around a drum. It turns one piece at a time and rests, so each one gets its moment at the front.
   Scrolling the page is geared to it: every 130px brings the next one round, and scrolling back turns it back. A sideways
   swipe steps it too. Tap a piece above or below to bring it to the front, tap the front one to open it. */
function wheel(el: HTMLDivElement, root: HTMLDivElement) {
  const pin = root.querySelector<HTMLElement>('.pr-pin')!, cap = root.querySelector<HTMLElement>('.pr-cap')!;
  const tiles = [...el.querySelectorAll<HTMLElement>('.pr-t')], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP = (37 * Math.PI) / 180, GEAR = 130, REST = 2600, AIR = 0.045, P = 1000;
  let R = 250, at = 0, to = 0, v = 0, raf = 0, prev = 0, seen = false, shown = -1, last = 0, bank = 0, sy = scrollY, timer: ReturnType<typeof setTimeout>;
  const mod = (n: number) => ((n % N) + N) % N;
  const size = () => {
    const w = document.documentElement.clientWidth, room = pin.clientHeight - 96 - 32 - 56 - 20 - 44 - 60; // nav, air, word, gap, name, button
    let th = Math.min((w * 0.72) / 1.5, 220), sh = 0;
    for (;;) { // the largest drum that fits: how far down its lower pieces reach, seen in perspective
      R = th / (2 * Math.tan(STEP / 2)) + th * 0.07; sh = 0;
      for (const a of [STEP + AIR, 2 * STEP + AIR]) { const y = R * Math.sin(a) + (th / 2) * Math.cos(a), z = R * Math.cos(a) - (th / 2) * Math.sin(a) - R; sh = Math.max(sh, (2 * y * P) / (P - z)); }
      if (sh <= room || th < 90) break; th -= 2;
    }
    th = Math.round(th);
    el.style.setProperty('--th', th + 'px'); el.style.setProperty('--sh', Math.round(sh) + 'px'); el.style.setProperty('--wf', '1');
  };
  const name = () => { const i = mod(Math.round(at)); if (i === shown) return; shown = i; const [a, b] = cap.children; a.textContent = TILES[i].name; b.textContent = TILES[i].from; if (!still) cap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); };
  let op: Open = { k: 1, done: true, off: () => {} };
  const paint = () => {
    if (!op.done) last = performance.now(); // the first piece gets its full rest after the opening
    tiles.forEach((t, i) => {
      let o = mod(i - at); if (o > N / 2) o -= N;
      const a = (o * STEP + Math.max(-1, Math.min(1, o)) * AIR) * op.k, d = Math.abs(o), on = d < 2.4, lift = 44 * Math.max(0, 1 - d) ** 1.5; // the front one comes a little closer
      t.style.visibility = on ? '' : 'hidden'; if (!on) return;
      t.style.transform = `translate(-50%,-50%) perspective(${P}px) translateZ(${-R}px) rotateX(${(-a).toFixed(4)}rad) translateZ(${(R + lift).toFixed(2)}px)`;
      t.style.zIndex = String(100 - Math.round(d * 10)); t.style.setProperty('--o', Math.max(0, 1 - d * 0.3 * op.k ** 6).toFixed(3));
    });
    name();
  };
  /* a spring that arrives without wobbling */
  const loop = (now: number) => {
    const dt = Math.min(0.032, prev ? (now - prev) / 1000 : 0.016), W = 8.5; prev = now;
    for (let i = 0; i < 2; i++) { v += (W * W * (to - at) - 2 * 0.86 * W * v) * (dt / 2); at += v * (dt / 2); }
    if (Math.abs(to - at) < 0.0008 && Math.abs(v) < 0.004) { at = to = mod(to); v = 0; raf = 0; paint(); return; }
    paint(); raf = requestAnimationFrame(loop);
  };
  const go = (n: number) => { to += n; if (still) { at = to = mod(to); paint(); return; } if (!raf) { prev = 0; raf = requestAnimationFrame(loop); } };
  const user = () => { last = performance.now(); };
  const rest = () => { clearTimeout(timer); if (still || !seen) return; timer = setTimeout(() => { if (op.done && performance.now() - last > REST - 100 && !document.hidden) go(1); rest(); }, REST); };

  /* the work sheet lies over the drum and lifts off it, so it only counts as seen once most of it is uncovered */
  const look = () => { const b = root.getBoundingClientRect(), h = innerHeight, was = seen; seen = b.top < -h * 0.35 && b.bottom > h * 0.4; if (seen !== was) { bank = 0; rest(); } };
  const scroll = () => {
    const d = scrollY - sy; sy = scrollY; look(); if (!seen || !op.done) return;
    user(); rest(); if (d * bank < 0) bank = 0; bank += d; const n = Math.trunc(bank / GEAR); if (!n) return;
    bank -= n * GEAR; const ahead = to - at; if (Math.abs(ahead + n) < 2.5) go(Math.sign(n) * Math.min(2, Math.abs(n))); // a hard flick does not wind it up
  };
  let x0 = 0, held = false, swiped = false;
  const down = (e: PointerEvent) => { x0 = e.clientX; held = true; swiped = false; user(); };
  const move = (e: PointerEvent) => { if (!held || swiped) return; const d = e.clientX - x0; if (Math.abs(d) > 32) { swiped = true; user(); rest(); go(d < 0 ? 1 : -1); } };
  const up = () => { held = false; };
  const click = (e: MouseEvent) => {
    if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; return; }
    const i = tiles.indexOf((e.target as HTMLElement).closest('.pr-t') as HTMLElement); if (i < 0) return;
    let o = mod(i - to); if (o > N / 2) o -= N;
    if (Math.round(o)) { e.preventDefault(); e.stopPropagation(); user(); rest(); go(Math.round(o)); }
  };
  const rs = () => { size(); paint(); };
  size(); let wait = true; op = opening(root, el, 0.12, () => { paint(); if (wait && op.done) { wait = false; rest(); } }); paint(); // its rests are counted from when it is open
  look(); addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', rs);
  pin.addEventListener('pointerdown', down); pin.addEventListener('pointermove', move); pin.addEventListener('pointerup', up); pin.addEventListener('pointercancel', up); pin.addEventListener('click', click, true);
  return () => {
    op.off(); clearTimeout(timer); cancelAnimationFrame(raf); removeEventListener('scroll', scroll); removeEventListener('resize', rs);
    pin.removeEventListener('pointerdown', down); pin.removeEventListener('pointermove', move); pin.removeEventListener('pointerup', up); pin.removeEventListener('pointercancel', up); pin.removeEventListener('click', click, true);
    tiles.forEach((t) => { t.style.visibility = ''; t.style.removeProperty('--o'); });
  };
}

function ring(el: HTMLDivElement, root: HTMLDivElement) {
    const pin = root.querySelector<HTMLElement>('.pr-pin')!;
    const tiles = [...el.querySelectorAll<HTMLElement>('.pr-t')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { turn: 0, vel: DRIFT, tilt: 1, tiltTo: 1, drag: false, lastX: 0, lastT: 0, y0: 0, t0: 1, dragV: 0, moved: 0 }; // rad/s, positive = the front moves right
    const op = opening(root, el, 0.22);
    if (!op.done) s.vel = 0; // it only starts to turn once it is open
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
      tile.style.transform = `translate(-50%,-50%) translate3d(${(Math.sin(a) * Rx * k).toFixed(2)}px,${(c * Ry * s.tilt * op.k).toFixed(2)}px,0) scale(${k.toFixed(4)})`;
      const z = String(Math.round((c + 1) * 400)); if (tile.style.zIndex !== z) tile.style.zIndex = z;
    });
    size(); paint();
    const rs = () => { size(); paint(); };
    addEventListener('resize', rs);
    if (still) return () => removeEventListener('resize', rs);

    /* time drives the ring, not scroll: it turns right on its own whenever it is on screen */
    let raf = 0, prev = 0, seen = false;
    const loop = (now: number) => {
      const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 0.016); prev = now;
      if (!s.drag) {
        s.vel += ((op.done ? DRIFT : 0) - s.vel) * (1 - Math.exp(-dt * 1.1)); // a throw slows down and hands back to the drift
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
      op.off(); io.disconnect(); cancelAnimationFrame(raf); raf = 0; seen = false;
      removeEventListener('resize', rs);
      pin.removeEventListener('pointerdown', down); pin.removeEventListener('pointermove', move);
      pin.removeEventListener('pointerup', up); pin.removeEventListener('pointercancel', up);
      pin.removeEventListener('click', click, true);
    };
}

export default function PlayRing() {
  const sec = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const m = matchMedia(PHONE); let off: () => void;
    const set = () => { off?.(); off = (m.matches ? wheel : ring)(stage.current!, sec.current!); };
    set(); m.addEventListener('change', set);
    return () => { m.removeEventListener('change', set); off(); };
  }, []);
  /* a tile shows itself once its picture is ready to draw, so none of them pop in half way round */
  const later = useLater();
  useEffect(() => {
    if (!later) return; let live = true;
    stage.current!.querySelectorAll<HTMLElement>('.pr-t').forEach((t, i) => { Promise.all([...t.querySelectorAll('img')].map((x) => x.decode().catch(() => {}))).then(() => setTimeout(() => { if (live) t.classList.add('in'); }, i * 40)); });
    return () => { live = false; };
  }, [later]);

  return (
    <div className="pr" ref={sec}>
      <div className="pr-pin">
        <div className="pr-stage" ref={stage}>
          {TILES.map((p, i) => (
            <a key={i} href={`/playground/${slugOf(p)}`} className={`pr-t `} tabIndex={-1} aria-hidden="true"
               draggable={false} style={{ '--ar': 3 / 2 } as CSSProperties}>
              <Still p={p.piece} now wait={!later} />
            </a>
          ))}
          <h2 className="pr-w" id="play-h"><a href="/playground" aria-label="Playground">{[...'Playground'].map((c, i) => <i key={i} aria-hidden="true" style={{ '--i': i, marginLeft: KERN[i] && `${KERN[i]}em` } as CSSProperties}>{c}</i>)}</a></h2>
        </div>
        <p className="pr-cap" aria-hidden="true"><b>{TILES[0].name}</b><span>{TILES[0].from}</span></p>
        <a className="pr-go" href="/playground">Explore the Playground
          <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      </div>
    </div>
  );
}
