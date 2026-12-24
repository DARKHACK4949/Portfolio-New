'use client';
/* The weight of money. Paying fifty rupees and paying fifty thousand are the same tap in every app, so nothing in
   the hand says "this one matters". Here the amount has mass. The figure is set heavier as it grows, and so is the
   slider: a small one can be flicked, a big one has to be pulled and held, and lets itself go back if you hesitate.
   Weight is measured against what is in the account, because that is what makes an amount big or small. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, animate, motion, useAnimationControls, useMotionTemplate, useMotionValue } from 'motion/react';
import type { PieceProps } from './pieces';
import { Mock, inr } from './Mock';
import { Digits, QUICK, UI, useUnit } from './money';
import { snd } from '@/lib/snd';

const START = 84210, KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'del'];
const heft = (n: number, bal: number) => (n <= 0 ? 0 : Math.min(1, Math.max(0, Math.log10(n / 25) / Math.log10(Math.max(bal, 100) / 25))));
/* three amounts worth comparing: nothing much, some, most of it */
const trio = (bal: number) => { const top = [50000, 20000, 10000, 5000].find((x) => x <= bal * 0.7) ?? 5000; return [50, top >= 50000 ? 5000 : top / 10, top]; };
const Del = () => <svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5"><path d="M3.48981 15.18L4.17061 16.24C5.35117 18.0781 5.94144 18.9971 6.87114 19.4986C7.80085 20 8.91458 20 11.142 20H13.779C17.6544 20 19.5921 20 20.7961 18.8284C22 17.6569 22 15.7712 22 12C22 8.22876 22 6.34315 20.7961 5.17157C19.5921 4 17.6544 4 13.779 4L11.142 4C8.91458 4 7.80085 4 6.87114 4.50143C5.94144 5.00286 5.35117 5.92191 4.17061 7.76001L3.48981 8.82001C2.4966 10.3664 2 11.1396 2 12C2 12.8604 2.4966 13.6336 3.48981 15.18Z" /><path d="M15.5 9.50004L13 12M13 12L10.5 14.5M13 12L10.5 9.50002M13 12L15.5 14.5" /></g></svg>;

export default function Weight({ live = false, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), knob = useRef<HTMLDivElement>(null);
  const { u, still } = useUnit(root), shake = useAnimationControls();
  const [bal, setBal] = useState(START), [v, setV] = useState(live ? '50' : '50000'), [paid, setPaid] = useState(false);
  const n = Number(v || 0), short = n > bal, w = heft(n, bal), set = trio(bal), kw = 56 + 40 * w;
  const now = useRef({ v, n, bal, w, u, paid, short, kw }); now.current = { v, n, bal, w, u, paid, short, kw };
  const m = useRef({ x: 0, v: 0, finger: 0, grab: 0, held: false, key: false, fly: false, raf: 0, t: 0, notch: 0, slip: false });
  const fr = useMotionValue(0), fx = useMotionValue(0), fy = useMotionValue(0), flood = useMotionTemplate`circle(${fr}px at ${fx}px ${fy}px)`;

  const span = () => Math.max(1, track.current!.clientWidth - (8 + now.current.kw) * now.current.u);
  const draw = useCallback(() => {
    const t = track.current, s = m.current, c = now.current; if (!t) return;
    const ahead = s.held || s.key ? Math.max(0, s.finger - s.x) : 0;
    t.style.setProperty('--x', s.x + 'px'); t.style.setProperty('--p', String(Math.min(1, s.x / span())));
    t.style.setProperty('--ah', Math.min(ahead, span() - s.x + 4 * c.u) + 'px'); t.style.setProperty('--thin', String(1 / (1 + ahead / (70 * c.u))));
    /* pull something heavy enough and the phone comes with you a little */
    const ph = root.current?.querySelector<HTMLElement>('.mk-phone'); if (ph && live && !still && ph.clientWidth < root.current!.clientWidth) { const lean = Math.min(1, ahead / (180 * c.u)) * c.w ** 2; ph.style.transform = lean > 0.002 ? `translateX(${lean * 12 * c.u}px) rotate(${lean * 0.7}deg)` : ''; }
  }, [live, still]);

  const pay = useCallback(() => {
    const c = now.current, s = m.current; if (c.paid) return; s.held = s.key = s.fly = false; s.x = span(); draw();
    const sc = root.current!.querySelector<HTMLElement>('.mk-screen')!, a = sc.getBoundingClientRect(), b = knob.current!.getBoundingClientRect(), k = sc.clientWidth / a.width;
    fx.set((b.left + b.width / 2 - a.left) * k); fy.set((b.top + b.height / 2 - a.top) * k); fr.set(20 * c.u); setPaid(true); snd.play('done'); if (live) navigator.vibrate?.([10 + 20 * c.w, 40, 14]);
    animate(fr, Math.hypot(sc.clientWidth, sc.clientHeight) * 1.05, still ? { duration: 0 } : { duration: 0.46 + 0.3 * c.w, ease: [0.3, 0, 0.1, 1] });
  }, [draw, fr, fx, fy, live, still]);

  const step = useCallback((t: number) => {
    const s = m.current, c = now.current, L = span(), dt = Math.min(0.032, Math.max(0.001, (t - s.t) / 1000)), was = s.x; s.t = t; s.raf = 0; if (c.paid) return;
    const slow = 0.012 + 1.35 * c.w ** 2.4; // seconds the slider lags behind the hand
    if (s.key) s.finger = s.x + 130 * c.u;
    if (s.held || s.key) { const d = s.finger - s.x; s.x += d > 0 ? Math.min(d, ((d + 44 * c.u) / slow) * dt) : d * Math.min(1, dt / (0.02 + slow * 0.2)); s.v += ((s.x - was) / dt - s.v) * 0.4; }
    else if (s.fly) s.x += s.v * dt;
    else { s.v -= (1500 + 1900 * c.w) * c.u * dt; s.x += s.v * dt; }
    s.x = Math.min(L, s.x);
    if (s.x <= 0 && !s.held && !s.key) { if (s.v < -260 * c.u) { snd.play('thud', c.w); if (live && c.w > 0.4) navigator.vibrate?.(8 + 16 * c.w); } s.x = 0; s.v = 0; draw(); return; }
    s.x = Math.max(0, s.x);
    const k = Math.floor((s.x / L) * 14); if (k !== s.notch) { if (s.held || s.key || s.fly) { snd.play('tick', 0.9 - 0.8 * c.w); if (live && c.w > 0.35) navigator.vibrate?.(2 + 6 * c.w); } s.notch = k; }
    draw(); if (s.x >= L - 0.5) { pay(); return; }
    s.raf = requestAnimationFrame(step);
  }, [draw, live, pay]);
  const run = useCallback(() => { const s = m.current; if (!s.raf) { s.t = performance.now(); s.raf = requestAnimationFrame(step); } }, [step]);
  useEffect(() => () => cancelAnimationFrame(m.current.raf), []);

  const letGo = useCallback(() => {
    const s = m.current, c = now.current; if (!s.held && !s.key) return; s.held = s.key = false;
    /* a light amount keeps the speed you gave it; a heavy one has none to keep */
    if (s.v > 0 && s.x + s.v * 0.32 * (1 - c.w) ** 1.6 >= span() * 0.86) { s.fly = true; s.v = Math.max(s.v, 1000 * c.u); }
    else { s.v = Math.min(0, s.v); if (s.x > span() * 0.15) { s.slip = true; say?.(c.w > 0.6 ? 'It slipped back. Pull a little longer' : 'Slipped back. Nothing was paid'); } }
    run();
  }, [run, say]);
  const down = (e: React.PointerEvent) => { const c = now.current, s = m.current; if (!live || c.paid || c.short || !c.n || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); s.fly = false; s.held = true; s.v = 0; s.grab = e.clientX - s.x; s.finger = s.x; run(); };
  const move = (e: React.PointerEvent) => { const s = m.current; if (s.held) s.finger = e.clientX - s.grab; };

  const put = (x: string) => { const s = m.current; now.current.v = x; setV(x); if (s.slip) s.slip = false; };
  const key = (k: string) => {
    const c = now.current; if (c.paid || m.current.held) return; if (k === 'del') { put(c.v.slice(0, -1)); snd.play('click', 0.15); return; }
    const next = (c.v + k).replace(/^0+/, ''), had = Number(c.v || 0); if (next.length > 6) { shake.start({ x: [0, -5, 4, -2, 0].map((x) => x * u), transition: { duration: 0.26 } }); return; }
    put(next); snd.play('click', 0.25); if (live) navigator.vibrate?.(4); if (Number(next) > c.bal && had <= c.bal) shake.start({ x: [0, -7, 6, -3, 0].map((x) => x * u), transition: { duration: 0.32 } });
  };
  const again = () => {
    const c = now.current; if (!c.paid) return; let left = c.bal - c.n; if (left < 8000) left = START;
    const t = trio(left), i = c.w < 0.3 ? 1 : c.w < 0.75 ? 2 : 0; setBal(left); put(String(t[i])); setPaid(false); m.current.x = m.current.v = 0; m.current.notch = 0; draw(); snd.play('click', 0.4);
    animate(fr, 0, still ? { duration: 0 } : { duration: 0.42, ease: [0.4, 0, 0.1, 1] });
  };
  const acts = useRef({ key, again }); acts.current = { key, again };

  useEffect(() => { m.current.slip = false; say?.(paid ? `${inr(n)} paid` : short ? 'That is more than you have' : !n ? 'Type an amount' : w < 0.3 ? 'Light. Flick it across' : w < 0.75 ? 'This one has some weight. Pull it across' : 'Heavy. Give it a proper pull'); }, [paid, n, w, short, say]);
  useEffect(() => { draw(); }, [u, kw, draw]);
  useEffect(() => {
    const s = m.current;
    if (!live) { // on the tile: a hand at work on a heavy one
      s.x = span() * 0.3; s.key = true; s.finger = s.x + 110 * now.current.u; draw(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const t = setTimeout(run, 500); return () => clearTimeout(t);
    }
    const f = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return; const c = now.current;
      if (e.key === 'ArrowRight') { e.preventDefault(); if (!c.paid && !c.short && c.n && !s.key) { s.key = true; s.fly = false; s.v = 0; run(); } }
      else if (/^[0-9]$/.test(e.key)) acts.current.key(e.key); else if (e.key === 'Backspace') { e.preventDefault(); acts.current.key('del'); }
      else if (e.key === 'Enter' && c.paid && !(e.target as HTMLElement).closest?.('button')) acts.current.again();
    }, up = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') letGo(); };
    addEventListener('keydown', f); addEventListener('keyup', up); addEventListener('blur', letGo); return () => { removeEventListener('keydown', f); removeEventListener('keyup', up); removeEventListener('blur', letGo); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, u, run, letGo, draw]);

  const B = live ? 'button' : 'span', tb = live ? { type: 'button' as const } : {}, share = (n / bal) * 100;
  const hint = paid ? 'Paid today, 9:41 AM' : short ? `You have ${inr(bal)}` : !n ? `${inr(bal)} available` : share < 1 ? 'Less than 1% of what you have' : `${Math.round(share)}% of what you have`;
  return (
    <div ref={root} className="piece sd wt"><Mock bg="stone" tone="day">
      <MotionConfig reducedMotion="user"><LayoutGroup>
        <motion.span className="sd-flood" style={{ clipPath: flood }} />
        <div className="sd-pay" data-paid={paid}>
          <div className="sd-to"><span className="sd-face big" style={{ background: '#E9DDF6', borderRadius: 999 }}><i>RT</i></span><b>Riya Thakur</b><small>riya@pahad</small></div>
          <motion.div className="sd-amt" animate={{ y: paid ? 22 * u : 0 }} transition={UI} initial={false}>
            <motion.div className="sd-num" animate={shake} data-empty={!v} data-short={short} style={{ fontWeight: Math.round(260 + 590 * w) }}>
              <motion.span className="sd-in" animate={{ scale: v.length > 5 ? 0.78 : v.length > 4 ? 0.88 : 1 }} transition={QUICK}><motion.span layout={still ? false : 'position'} transition={QUICK} className="sd-ch">₹</motion.span><Digits v={v} still={still} /></motion.span>
            </motion.div>
            <div className="sd-hint"><AnimatePresence mode="popLayout" initial={false}><motion.span key={hint} initial={{ opacity: 0, y: 6 * u }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 * u }} transition={QUICK} data-short={short}>{hint}</motion.span></AnimatePresence></div>
          </motion.div>
          <motion.div className="sd-pad" initial={false} animate={{ opacity: paid ? 0 : 1, y: paid ? 26 * u : 0 }} transition={UI} inert={paid}>
            <div className="sd-chips">{set.map((x) => <B key={x} {...tb} className="sd-chip" data-on={x === n} style={{ fontWeight: Math.round(380 + 400 * heft(x, bal)) }} onClick={() => { put(String(x)); snd.play('click', 0.3); }}>{inr(x)}</B>)}</div>
            <div className="sd-keys">{KEYS.map((k) => <B key={k} {...tb} className="sd-key" aria-label={live ? (k === 'del' ? 'Delete' : k) : undefined} onClick={() => key(k)}>{k === 'del' ? <Del /> : k}</B>)}</div>
          </motion.div>
          <motion.dl className="sd-rec" initial={false} animate={{ opacity: paid ? 1 : 0, y: paid ? 0 : 18 * u }} transition={paid ? { ...UI, delay: 0.26 } : { duration: 0.1 }} aria-hidden={!paid}>
            <div><dt>From</dt><dd>Pahad savings, 4417</dd></div><div><dt>Left in account</dt><dd>{inr(bal - n)}</dd></div><div><dt>UPI reference</dt><dd>4358 2107 6694</dd></div>
          </motion.dl>
          <div ref={track} className="wt-track" data-paid={paid} data-off={!n || short || undefined} style={{ ['--k' as string]: kw }}>
            <span className="wt-lab" aria-hidden="true">{short ? 'Not enough money' : 'Slide to pay'}</span>
            <i className="wt-fill" /><i className="wt-band" />
            <div ref={knob} className="wt-knob" role={live ? 'slider' : undefined} tabIndex={live && !paid ? 0 : undefined} aria-label={live ? `Pay ${inr(n)}. Hold the right arrow key to pull` : undefined} aria-valuemin={live ? 0 : undefined} aria-valuemax={live ? 100 : undefined} aria-valuenow={live ? (paid ? 100 : 0) : undefined}
              onPointerDown={down} onPointerMove={move} onPointerUp={letGo} onPointerCancel={letGo}>
              <svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" d="M4 12h16m-6-6 6 6-6 6" /></svg></div>
          </div>
          {live ? <button type="button" className="wt-done" data-on={paid} disabled={!paid} onClick={again}>{w < 0.75 ? `Now try ${inr(trio(bal - n < 8000 ? START : bal - n)[w < 0.3 ? 1 : 2])}` : 'Start again'}</button> : null}
        </div>
      </LayoutGroup></MotionConfig>
    </Mock></div>
  );
}
