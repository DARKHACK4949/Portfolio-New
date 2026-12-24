'use client';
/* Only you can see. Hiding a balance is all or nothing in most apps: tap the eye and the whole train carriage can
   read it. Here everything private stays frosted and only the spot you are reading is clear. Let go and it closes. */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { Mock, inr } from './Mock';
import { useUnit } from './money';
import { snd } from '@/lib/snd';

const ACC = [{ n: 'Savings', s: '4417', a: 61480 }, { n: 'Everyday', s: '9023', a: 22730 }];
const TX = [{ n: 'Sharma Kirana', w: 'Today', a: -386 }, { n: 'Dr. Mehta Clinic', w: 'Yesterday', a: -1500 }, { n: 'Salary, November', w: '30 Nov', a: 92000 }, { n: 'Meera Kapoor', w: '28 Nov', a: -2500 }, { n: 'Volini, Apollo', w: '27 Nov', a: -245 }];
const Row = ({ n, s, a, live }: { n: React.ReactNode; s: string; a: string; live: boolean }) => <div className="pk-row" tabIndex={live ? 0 : undefined}><span>{n}<small>{s}</small></span><em><u>{a}</u></em></div>;
function Page({ live }: { live: boolean }) {
  return <>
    <p className="pk-t">You have</p><div className="pk-num pk-stop" tabIndex={live ? 0 : undefined}><u>{inr(84210)}</u></div>
    <div className="pk-acc">{ACC.map((x) => <Row key={x.n} live={live} n={x.n} s={`Ending ${x.s}`} a={inr(x.a)} />)}</div>
    <h4>Recent</h4>{TX.map((x) => <Row key={x.n} live={live} n={<u>{x.n}</u>} s={x.w} a={(x.a > 0 ? '+' : '−') + inr(Math.abs(x.a))} />)}
  </>;
}
export default function Peek({ live = false, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), pg = useRef<HTMLDivElement>(null), { u } = useUnit(root), uu = useRef(u); uu.current = u;
  const s = useRef({ x: 156, y: 146, tx: 156, ty: 146, r: live ? 0 : 84, tr: live ? 0 : 84, raf: 0 });
  useEffect(() => {
    const el = pg.current!, c = s.current, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = () => { el.style.setProperty('--lx', c.x.toFixed(2)); el.style.setProperty('--ly', c.y.toFixed(2)); el.style.setProperty('--lr', c.r.toFixed(2)); el.dataset.open = String(c.r > 2); };
    const tick = () => { const k = still ? 1 : 0.42; c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k; c.r += (c.tr - c.r) * (still ? 1 : c.tr ? 0.24 : 0.34); c.raf = Math.abs(c.tx - c.x) + Math.abs(c.ty - c.y) + Math.abs(c.tr - c.r) > 0.1 ? requestAnimationFrame(tick) : 0; if (!c.raf) { c.x = c.tx; c.y = c.ty; c.r = c.tr; } draw(); };
    const to = (x: number, y: number, r = 84) => { if (c.r < 4 && r) { c.x = x; c.y = y; } if (!c.tr !== !r) { snd.play(r ? 'click' : 'tick', 0.25); if (live) { say?.(r ? 'Only this spot is clear' : 'Private again'); if (r) navigator.vibrate?.(6); } } c.tx = x; c.ty = y; c.tr = r; if (!c.raf) c.raf = requestAnimationFrame(tick); };
    draw();
    if (!live) { if (still) return; const T = [setTimeout(() => to(290, 306), 600), setTimeout(() => to(290, 378), 1300), setTimeout(() => to(156, 146), 2100)]; return () => { T.forEach(clearTimeout); cancelAnimationFrame(c.raf); }; }
    say?.(matchMedia('(hover: hover)').matches ? 'Move over the numbers to read them' : 'Hold and slide to read');
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(), k = 390 / r.width; to((e.clientX - r.left) * k, (e.clientY - r.top) * k - (e.pointerType === 'mouse' ? 0 : 58)); }; // a finger would cover what it is pointing at
    let held = false; const down = (e: PointerEvent) => { held = true; if (e.pointerType !== 'mouse') el.setPointerCapture(e.pointerId); at(e); }, move = (e: PointerEvent) => { if (e.pointerType === 'mouse' || held) at(e); }, off = (e: PointerEvent) => { held = false; if (e.pointerType !== 'mouse' || e.type === 'pointerleave') to(c.tx, c.ty, 0); };
    const focus = (e: FocusEvent) => { const t = e.target as HTMLElement; if (!t.matches(':focus-visible')) return; const a = el.getBoundingClientRect(), b = (t.querySelector('em') ?? t).getBoundingClientRect(), k = 390 / a.width; to(t.matches('.pk-stop') ? 150 : (b.left + b.width / 2 - a.left) * k, (b.top + b.height / 2 - a.top) * k); }, blur = () => to(c.tx, c.ty, 0);
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off); el.addEventListener('focusin', focus); el.addEventListener('focusout', blur); addEventListener('blur', blur);
    return () => { cancelAnimationFrame(c.raf); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', off); el.removeEventListener('pointercancel', off); el.removeEventListener('pointerleave', off); el.removeEventListener('focusin', focus); el.removeEventListener('focusout', blur); removeEventListener('blur', blur); };
  }, [live, say]);
  return <div ref={root} className="piece pk"><Mock bg="slate" tone="day"><div ref={pg} className="pk-in"><div className="pk-page">{<Page live={live} />}</div><div className="pk-page pk-clear" aria-hidden="true"><Page live={false} /></div><i className="pk-ring" /></div></Mock></div>;
}
