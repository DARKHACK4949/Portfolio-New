'use client';
/* Pull it back. A payment to the wrong person is final the moment you press the button, though nobody needed it to
   arrive in that same second. Here the money takes a few seconds to cross the screen and it stays yours until it
   lands: grab it and pull it home. The Pay button is the thing that travels, so there is no undo to go looking for. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PieceProps } from './pieces';
import { Mock, inr } from './Mock';
import { Count, useUnit } from './money';
import { snd } from '@/lib/snd';

const BAL = 84210, AMT = 4500, TRIP = 7; // seconds from you to them
type St = 'ready' | 'going' | 'held' | 'home' | 'landed';

export default function Undo({ live = false, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), pg = useRef<HTMLDivElement>(null), pill = useRef<HTMLElement>(null), { u, still } = useUnit(root);
  const [st, setSt] = useState<St>(live ? 'ready' : 'going'), [secs, setSecs] = useState(live ? TRIP : 2), [back, setBack] = useState(false);
  const [geo, setGeo] = useState({ top: 54, h: 800 });
  const g = useRef({ d: 380, u: 1 }), s = useRef({ p: 0, v: 0, st: (live ? 'ready' : 'going') as St, held: false, from: 0, y0: 0, moved: 0, lastY: 0, lastT: 0, raf: 0, t: 0, n: 0, to: -1 });
  const home = geo.h - 162, end = geo.top + 222; g.current = { d: home - end, u };
  const set = useCallback((x: St) => { s.current.st = x; setSt(x); }, []);
  const draw = useCallback(() => { const c = s.current, e = pg.current; if (!e) return; e.style.setProperty('--y', c.p.toFixed(2)); e.style.setProperty('--f', Math.max(0, Math.min(1, c.p / g.current.d)).toFixed(4)); setSecs(Math.max(1, Math.ceil((1 - c.p / g.current.d) * TRIP))); }, []);
  const tick = useCallback((t: number) => {
    const c = s.current, D = g.current.d, dt = Math.min(0.04, Math.max(0.001, (t - c.t) / 1000)); c.t = t; c.raf = 0;
    if (c.held) { draw(); return; }
    if (c.st === 'going') { if (c.to >= 0) { c.p += (c.to - c.p) * Math.min(1, dt * 5); if (Math.abs(c.to - c.p) < 2) c.to = -1; } else c.p += (D / TRIP) * dt;
      const k = Math.floor((c.p / D) * TRIP); if (k !== c.n && k > c.n) snd.play('tick', 0.3 + 0.6 * (c.p / D)); c.n = k;
      if (c.p >= D) { c.p = D; draw(); set('landed'); snd.play('done'); if (live) navigator.vibrate?.([14, 60, 10]); say?.('It landed. Now it’s hers'); return; } }
    else if (c.st === 'home') { /* a stiff spring that keeps the speed of the pull */
      c.v += (-190 * c.p - 26 * c.v) * dt; c.p += c.v * dt; if (c.p <= 0.6) { c.p = 0; c.v = 0; draw(); set('ready'); setBack(true); snd.play('thud', 0.4); if (live) navigator.vibrate?.(14); say?.('Back with you. Nothing was sent'); return; } }
    else return;
    draw(); c.raf = requestAnimationFrame(tick);
  }, [draw, live, say, set]);
  const run = useCallback(() => { const c = s.current; if (!c.raf) { c.t = performance.now(); c.raf = requestAnimationFrame(tick); } }, [tick]);
  const send = () => { const c = s.current; if (c.st !== 'ready') return; c.p = 0; c.n = 0; setBack(false); set('going'); snd.play('click', 0.6); say?.('Wrong person? Grab it and pull it back'); run(); };
  const take = () => { const c = s.current; if (c.st !== 'going' && c.st !== 'held') return; c.held = false; set('home'); if (still) { c.p = 2; c.v = 0; } run(); };
  const reset = () => { const c = s.current; c.p = 0; set('ready'); setBack(false); draw(); snd.play('click', 0.4); say?.('Pay, then change your mind'); };

  const down = (e: React.PointerEvent) => { const c = s.current; if (!live || e.button || (c.st !== 'going' && c.st !== 'home')) return; e.currentTarget.setPointerCapture(e.pointerId); cancelAnimationFrame(c.raf); c.raf = 0; c.held = true; c.to = -1; c.from = c.p; c.y0 = c.lastY = e.clientY; c.lastT = e.timeStamp; c.moved = 0; c.v = 0; set('held'); snd.play('click', 0.3); if (live) navigator.vibrate?.(6); };
  const move = (e: React.PointerEvent) => { const c = s.current; if (!c.held) return; const D = g.current.d, k = g.current.u, up = (c.y0 - e.clientY) / k; let p = c.from + up; if (p > c.from) p = c.from + (p - c.from) * 0.25; if (p < 0) p *= 0.2; c.p = Math.min(D - 1, p); c.moved = Math.max(c.moved, Math.abs(up));
    const dt = e.timeStamp - c.lastT; if (dt > 0) { c.v += ((-(e.clientY - c.lastY) / k / dt) * 1000 - c.v) * 0.5; c.lastY = e.clientY; c.lastT = e.timeStamp; } draw(); };
  const up = (e: React.PointerEvent) => { const c = s.current; if (!c.held) return; c.held = false; if (e.timeStamp - c.lastT > 90) c.v = 0; if (e.type === 'pointercancel') { set('going'); run(); return; }
    /* a tap takes it back too, and so does a flick that would have reached home */
    if (c.moved < 5 || c.p + c.v * 0.28 < g.current.d * 0.3) take(); else { c.v = 0; c.n = Math.floor((c.p / g.current.d) * TRIP); set('going'); say?.('Let go, and it carries on'); run(); } };
  useEffect(() => {
    const sc = root.current!.querySelector<HTMLElement>('.mk-screen')!, f = () => { const k = sc.clientWidth / 390 || 1; setGeo({ top: parseFloat(getComputedStyle(sc).getPropertyValue('--top')) || 54, h: sc.clientHeight / k }); }; f(); const ro = new ResizeObserver(f); ro.observe(sc); const c = s.current; if (live) say?.('Pay, then change your mind'); return () => { ro.disconnect(); cancelAnimationFrame(c.raf); };
  }, [live, say]);
  useEffect(() => {
    if (live) { draw(); return; } const c = s.current; c.p = g.current.d * 0.72; draw(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const T = [setTimeout(run, 400), setTimeout(() => { c.to = g.current.d * 0.4; }, 1100)]; return () => T.forEach(clearTimeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo]);
  const B = live ? 'button' : 'span', out = st === 'going' || st === 'held';
  return (
    <div ref={root} className="piece un"><Mock bg="clay" tone="day"><div ref={pg} className="un-in" data-st={st} style={{ ['--home' as string]: home, ['--end' as string]: end }}>
      <div className="un-to"><span className="un-face"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="39.500" /><circle className="p" cx="42" cy="42" r="39.500" pathLength="1" transform="rotate(-90 42 42)" /></svg><i>RT</i></span><b>Riya Thapa</b>
        <small>{st === 'landed' ? `Has your ${inr(AMT)}` : st === 'home' ? 'Coming back' : out ? `Gets it in ${secs} ${secs === 1 ? 'second' : 'seconds'}` : 'riya.thapa@pahad'}</small></div>
      <i className="un-way" /><i className="un-trail" />
      <p className="un-tip" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m6-6-6 6-6-6" /></svg>Pull it back</p>
      <B ref={pill as never} {...(live ? { type: 'button' as const, disabled: st === 'landed', 'aria-label': st === 'ready' ? `Pay ${inr(AMT)}` : `Take back ${inr(AMT)}` } : {})} className="un-pill" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClick={(e: React.MouseEvent) => { if (!live) return; if (s.current.st === 'ready' && !(e.timeStamp - s.current.lastT < 60 && s.current.moved)) send(); else if (e.detail === 0) take(); }}><span>{back && st === 'ready' ? `Pay ${inr(AMT)} again` : st === 'ready' ? `Pay ${inr(AMT)}` : inr(AMT)}</span></B>
      {live && <button type="button" className="un-again" data-on={st === 'landed'} disabled={st !== 'landed'} onClick={reset}>Try again, faster</button>}
      <div className="un-you"><span>Pahad savings<small>{st === 'landed' ? 'Sent' : out || st === 'home' ? `${inr(AMT)} still yours` : back ? 'Nothing was sent' : 'Ending 4417'}</small></span><em><Count v={st === 'landed' ? BAL - AMT : BAL} /></em></div>
    </div></Mock></div>
  );
}
