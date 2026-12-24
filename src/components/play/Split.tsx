'use client';
/* Fair split. Splitting a bill any way but equally turns into sums in a group chat. Here the bill is one solid block
   and everyone owns a piece of it. Move the line between two people and one pays more exactly as the other pays
   less, so the total can never be wrong and there is nothing to work out. */
import { useEffect, useRef, useState } from 'react';
import type { PieceProps } from './pieces';
import { Mock, inr } from './Mock';
import { useUnit } from './money';
import { snd } from '@/lib/snd';

const TOTAL = 3240, STEP = 10, MIN = 46, GAP = 4;
const WHO = [{ n: 'You', c: '#D5EBDD' }, { n: 'Arjun', c: '#D3E3F6' }, { n: 'Meera', c: '#F8DFC4' }, { n: 'Kabir', c: '#E6D9F5' }];
const N = WHO.length, EVEN = WHO.map(() => 1 / N);
/* shares to rupees in tens, always adding up to the bill */
const money = (s: number[]) => { const q = TOTAL / STEP, raw = s.map((x) => x * q), out = raw.map(Math.floor); let r = q - out.reduce((a, b) => a + b, 0); raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (r-- > 0) out[i]++; }); return out.map((x) => x * STEP); };

export default function Split({ live = false, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null); useUnit(root);
  const [s, setS] = useState<number[]>(live ? EVEN : [0.16, 0.38, 0.3, 0.16]), [held, setHeld] = useState(-1), [asked, setAsked] = useState(false);
  const m = useRef({ i: -1, from: s, y: 0, room: 1, snap: false, amt: '' }), cur = useRef(s); cur.current = s;
  const rs = money(s), even = new Set(rs).size === 1 || s.every((x) => Math.abs(x - 1 / N) < 0.004), out = s.map((x) => x < 0.0015);
  const tell = (a: number[], i = -1) => { const r = money(a); say?.(i >= 0 ? `${WHO[i].n} ${inr(r[i])}, ${WHO[i + 1].n} ${inr(r[i + 1])}` : a.every((x) => Math.abs(x - 1 / N) < 0.004) ? 'Drag a line between two people' : 'Still adds up to ' + inr(TOTAL)); };
  /* move line i by d of the bill; when someone runs out, the push carries on to the next person */
  const push = (from: number[], i: number, d: number) => {
    const a = [...from], down = d > 0; let want = Math.abs(d), got = 0; for (let j = down ? i + 1 : i; j >= 0 && j < N && want > 0; j += down ? 1 : -1) { const t = Math.min(a[j], want); a[j] -= t; want -= t; got += t; } a[down ? i : i + 1] += got; return a;
  };
  const settle = (a: number[], i: number) => { // two neighbours who are nearly equal become equal
    const c = m.current, near = Math.abs(a[i] - a[i + 1]) < 0.028 && a[i] > 0.02; if (near) { const h = (a[i] + a[i + 1]) / 2; a[i] = a[i + 1] = h; } if (near !== c.snap) { c.snap = near; if (near) { snd.play('thud', 0.25); if (live) navigator.vibrate?.(10); } } return a;
  };
  const down = (i: number) => (e: React.PointerEvent) => { if (!live || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); const h = box.current!.clientHeight, k = box.current!.clientWidth / 358; setAsked(false); m.current = { i, from: cur.current, y: e.clientY, room: Math.max(1, h - k * (MIN * N + GAP * (N - 1))), snap: false, amt: '' }; setHeld(i); snd.play('click', 0.3); };
  const move = (e: React.PointerEvent) => { const c = m.current; if (c.i < 0) return; const a = settle(push(c.from, c.i, (e.clientY - c.y) / c.room), c.i), t = money(a).join(); if (t !== c.amt) { c.amt = t; snd.play('click', 0.08); } setS(a); };
  const up = () => { const c = m.current; if (c.i < 0) return; c.i = -1; setHeld(-1); tell(cur.current); };
  const keys = (i: number) => (e: React.KeyboardEvent) => { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); setAsked(false); const a = push(cur.current, i, (d * (e.shiftKey ? 100 : STEP)) / TOTAL); setS(a); tell(a, i); };
  const toggle = (i: number) => {
    const a = [...cur.current], others = a.map((x, j) => (j === i ? 0 : x)), sum = others.reduce((p, x) => p + x, 0); setAsked(false);
    if (a[i] < 0.0015) { const inn = a.filter((x) => x >= 0.0015).length, mine = 1 / (inn + 1); a.forEach((x, j) => { a[j] = j === i ? mine : x * (1 - mine); }); }
    else { if (sum < 0.0015) return; a.forEach((x, j) => { a[j] = j === i ? 0 : x / sum; }); }
    setS(a); snd.play('thud', 0.3); say?.(a[i] ? `${WHO[i].n} is back in` : `${WHO[i].n === 'You' ? 'You pay' : WHO[i].n + ' pays'} nothing`);
  };
  useEffect(() => {
    if (live) { tell(EVEN); return; } if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const T = [[0.3, 0.24, 0.3, 0.16], [0.3, 0.44, 0.1, 0.16], [0.16, 0.38, 0.3, 0.16]].map((x, i) => setTimeout(() => setS(x), 450 + i * 850)); return () => T.forEach(clearTimeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const B = live ? 'button' : 'span', tb = live ? { type: 'button' as const } : {}, owed = TOTAL - rs[0];
  return (
    <div ref={root} className="piece sp"><Mock bg="coal" tone="day"><div className="sp-in">
      <div className="sp-top"><p>Dinner at Café Sol<b>{inr(TOTAL)}</b></p><B {...tb} className="sp-even" data-off={even} disabled={live ? even : undefined} onClick={() => { setS(EVEN); setAsked(false); snd.play('thud', 0.3); tell(EVEN); }}>Split equally</B></div>
      <div ref={box} className="sp-box" data-drag={held >= 0}>
        {WHO.map((w, i) => <div key={w.n} className="sp-bit" data-out={out[i]} style={{ background: w.c, ['--s' as string]: s[i], height: `calc(var(--u)*${MIN} + (100% - var(--u)*${MIN * N + GAP * (N - 1)}) * ${s[i].toFixed(5)})` }}>
          <B {...tb} className="sp-who" aria-pressed={live ? !out[i] : undefined} aria-label={live ? `${w.n}, ${inr(rs[i])}. ${out[i] ? 'Add back' : 'Leave out'}` : undefined} onClick={() => toggle(i)}><span>{w.n}{asked && i > 0 && !out[i] && <small>Asked</small>}</span><em>{out[i] ? 'Nothing' : inr(rs[i])}</em></B>
          {i < N - 1 && <div className="sp-line" data-on={held === i} {...(live ? { role: 'slider', tabIndex: 0, 'aria-orientation': 'vertical' as const, 'aria-label': `Between ${w.n} and ${WHO[i + 1].n}`, 'aria-valuemin': 0, 'aria-valuemax': rs[i] + rs[i + 1], 'aria-valuenow': rs[i], 'aria-valuetext': `${w.n} ${inr(rs[i])}, ${WHO[i + 1].n} ${inr(rs[i + 1])}`, onKeyDown: keys(i) } : {})} onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><i /></div>}
        </div>)}
      </div>
      <B {...tb} className="sp-go" data-done={asked} disabled={live ? !owed : undefined} onClick={() => { setAsked(!asked); snd.play(asked ? 'click' : 'done'); say?.(asked ? 'Requests taken back' : `Asked for ${inr(owed)}`); }}>{!owed ? 'You’re paying for everyone' : asked ? 'Asked. Tap to take it back' : `Ask for ${inr(owed)}`}</B>
    </div></Mock></div>
  );
}
