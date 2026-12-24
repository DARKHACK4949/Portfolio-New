'use client';
/* Send money without changing screens. Most payment apps cut to a new page four times between "who" and "paid", and
   each cut is a moment to wonder if you are still paying the right person the right amount. Here nothing is ever
   replaced: the row you tapped becomes the header, the button opens into the review, the review becomes the receipt,
   and the receipt goes back to being the row. The person and the amount stay in sight the whole way. */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, animate, motion, useAnimationControls, useMotionTemplate, useMotionValue } from 'motion/react';
import type { PieceProps } from './pieces';
import { Mock, inr } from './Mock';
import { snd } from '@/lib/snd';

type Who = { id: string; n: string; v: string; last: number; when: string; c: string; shop?: boolean };
const PEOPLE: Who[] = [
  { id: 'riya', n: 'Riya Thakur', v: 'riya@pahad', last: 450, when: 'Tuesday', c: '#E9DDF6' },
  { id: 'arjun', n: 'Arjun Negi', v: 'arjun.negi@pahad', last: 1200, when: 'Monday', c: '#D9E8F7' },
  { id: 'kirana', n: 'Sharma Kirana', v: 'sharmakirana@pahad', last: 386, when: 'Sunday', c: '#F8E3CF', shop: true },
  { id: 'meera', n: 'Meera Kapoor', v: 'meera@pahad', last: 2500, when: '18 Dec', c: '#D8EEDF' },
  { id: 'dev', n: 'Dev Verma', v: 'dev.flat@pahad', last: 14000, when: '1 Dec', c: '#F7DADC' },
  { id: 'kabir', n: 'Kabir Anand', v: 'kabir@pahad', last: 90, when: '28 Nov', c: '#E3E6EA' },
  { id: 'tara', n: 'Tara Bisht', v: 'tara@pahad', last: 640, when: '21 Nov', c: '#F3EBC8' },
];
const START = 84210;
const UI = { type: 'spring', bounce: 0, duration: 0.42 } as const, QUICK = { type: 'spring', bounce: 0, duration: 0.26 } as const;
const first = (w: Who) => (w.shop ? w.n : w.n.split(' ')[0]);
type Step = 'who' | 'amount' | 'review' | 'paying' | 'paid';

/* Every character has its own place, so typing slides the number along and the commas arrive where they belong.
   Indian grouping: the last three together, then twos. */
function Digits({ v, still }: { v: string; still: boolean }) {
  const s = Number(v || 0).toLocaleString('en-IN'), out: { k: string; c: string }[] = []; let d = 0;
  for (const c of s) { if (c === ',') out.push({ k: `c${d}`, c }); else out.push({ k: v ? `d${d}` : 'zero', c }), d++; }
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {out.map(({ k, c }) => (
        <motion.span key={k + (k[0] === 'd' ? c : '')} layout={still ? false : 'position'} className="sd-ch" initial={{ opacity: 0, y: '38%', filter: 'blur(5px)' }} animate={{ opacity: 1, y: '0%', filter: 'blur(0px)' }} exit={{ opacity: 0, y: '38%', filter: 'blur(5px)', transition: { duration: 0.13 } }} transition={QUICK}>{c}</motion.span>
      ))}
    </AnimatePresence>
  );
}
/* a figure that counts to its new value instead of jumping */
function Count({ v }: { v: number }) {
  const el = useRef<HTMLSpanElement>(null), was = useRef(v);
  useEffect(() => { const a = animate(was.current, v, { duration: was.current === v ? 0 : 0.7, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => { if (el.current) el.current.textContent = inr(x); } }); was.current = v; return () => a.stop(); }, [v]);
  return <span ref={el}>{inr(v)}</span>;
}
const Face = ({ w, big }: { w: Who; big?: boolean }) => (
  <motion.span layoutId={`face-${w.id}`} className={`sd-face${big ? ' big' : ''}`} style={{ background: w.c, borderRadius: 999 }} transition={UI}>
    <motion.i layout="position" transition={UI}>{w.shop ? <svg viewBox="0 0 24 24"><path fill="currentColor" fillRule="evenodd" d="M18 11.873C18.5669 12.2684 19.2565 12.5 20 12.5V21.25H22C22.4142 21.25 22.75 21.5858 22.75 22C22.75 22.4142 22.4142 22.75 22 22.75H2C1.58579 22.75 1.25001 22.4142 1.25 22C1.25 21.5858 1.58579 21.25 2 21.25H4V12.5C4.74354 12.5 5.43312 12.2684 6 11.873C6.56688 12.2684 7.25646 12.5 8 12.5C8.74354 12.5 9.43312 12.2684 10 11.873C10.5669 12.2684 11.2565 12.5 12 12.5C12.7435 12.5 13.4331 12.2684 14 11.873C14.5669 12.2684 15.2565 12.5 16 12.5C16.7435 12.5 17.4331 12.2684 18 11.873ZM12 16C11.0654 16 10.5981 16.0002 10.25 16.2012C10.022 16.3328 9.8328 16.522 9.70117 16.75C9.50021 17.0981 9.5 17.5654 9.5 18.5V21.25H14.5V18.5C14.5 17.5654 14.4998 17.0981 14.2988 16.75C14.1672 16.522 13.978 16.3328 13.75 16.2012C13.4019 16.0002 12.9346 16 12 16Z" clipRule="evenodd" /><path fill="currentColor" d="M16.5273 2C17.7302 2 18.3321 2.00013 18.8154 2.29883C19.2986 2.59755 19.5677 3.13536 20.1055 4.21094L21.5088 7.75977C21.833 8.57937 22.1169 9.5452 21.5713 10.2373C21.2051 10.7017 20.6373 10.9999 20 11C18.8954 11 18 10.1046 18 9C18 10.1045 17.1045 10.9999 16 11C14.8954 11 14 10.1046 14 9C14 10.1045 13.1045 10.9999 12 11C10.8954 11 10 10.1046 10 9C10 10.1045 9.10447 10.9999 8 11C6.89543 11 6 10.1046 6 9C6 10.1045 5.10447 10.9999 4 11C3.36266 11 2.79493 10.7017 2.42871 10.2373C1.88298 9.54523 2.16604 8.5794 2.49023 7.75977L3.89453 4.21094C4.43236 3.13528 4.70131 2.5975 5.18457 2.29883C5.66783 2.00016 6.26909 2 7.47168 2H16.5273Z" /></svg> : w.n.split(' ').map((x) => x[0]).join('')}</motion.i>
  </motion.span>
);
const Back = () => <svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 5L9 12L15 19" /></svg>;
const Del = () => <svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5"><path d="M3.48981 15.18L4.17061 16.24C5.35117 18.0781 5.94144 18.9971 6.87114 19.4986C7.80085 20 8.91458 20 11.142 20H13.779C17.6544 20 19.5921 20 20.7961 18.8284C22 17.6569 22 15.7712 22 12C22 8.22876 22 6.34315 20.7961 5.17157C19.5921 4 17.6544 4 13.779 4L11.142 4C8.91458 4 7.80085 4 6.87114 4.50143C5.94144 5.00286 5.35117 5.92191 4.17061 7.76001L3.48981 8.82001C2.4966 10.3664 2 11.1396 2 12C2 12.8604 2.4966 13.6336 3.48981 15.18Z" /><path d="M15.5 9.50004L13 12M13 12L10.5 14.5M13 12L10.5 9.50002M13 12L15.5 14.5" /></g></svg>;

export default function Send({ live = false, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), dock = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>(live ? 'who' : 'amount'), [list, setList] = useState(PEOPLE), [who, setWho] = useState<Who>(PEOPLE[0]);
  const [v, setV] = useState(live ? '' : '4500'), [bal, setBal] = useState(START), [u, setU] = useState(1), [still, setStill] = useState(false);
  const n = Number(v || 0), short = n > bal, shake = useAnimationControls();
  const now = useRef({ step, v, n, short, who }); now.current = { step, v, n, short, who };
  /* the green that means "paid" opens from the button and later closes into the person's face in the list */
  const fr = useMotionValue(0), fx = useMotionValue(0), fy = useMotionValue(0), flood = useMotionTemplate`circle(${fr}px at ${fx}px ${fy}px)`;

  useEffect(() => {
    const s = root.current!.querySelector<HTMLElement>('.mk-screen')!; const f = () => setU(s.clientWidth / 390); f(); setStill(matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ro = new ResizeObserver(f); ro.observe(s); return () => ro.disconnect();
  }, []);
  useEffect(() => {
    say?.(step === 'who' ? 'Pick someone to pay' : step === 'amount' ? (short ? 'That is more than you have' : `How much for ${first(who)}?`) : step === 'review' ? 'Check it, then pay' : step === 'paying' ? 'Paying' : `${inr(n)} paid to ${who.n}`);
  }, [step, short, who, n, say]);

  const pick = (w: Who) => { setWho(w); setV(''); setStep('amount'); snd.play('click', 0.3); };
  const put = (x: string) => { now.current.v = x; setV(x); };
  const key = (k: string) => {
    const c = now.current; if (c.step === 'review') setStep('amount'); else if (c.step !== 'amount') return;
    if (k === 'del') { put(c.v.slice(0, -1)); snd.play('click', 0.15); return; }
    const next = (c.v + k).replace(/^0+/, ''); if (next.length > 6) { shake.start({ x: [0, -5, 4, -2, 0].map((x) => x * u), transition: { duration: 0.26 } }); return; }
    const had = Number(c.v || 0); put(next); snd.play('click', 0.25); if (live) navigator.vibrate?.(4);
    if (Number(next) > bal && had <= bal) shake.start({ x: [0, -7, 6, -3, 0].map((x) => x * u), transition: { duration: 0.32 } });
  };
  const go = () => {
    const c = now.current;
    if (c.step === 'amount' && c.n > 0 && !c.short) { setStep('review'); snd.play('click', 0.4); }
    else if (c.step === 'review') {
      setStep('paying'); snd.play('click', 0.5);
      setTimeout(() => {
        const s = root.current?.querySelector<HTMLElement>('.mk-screen'); if (!s) return; const w = s.clientWidth, h = s.clientHeight;
        fx.set(w / 2); fy.set(h - 66 * (w / 390)); fr.set(28 * (w / 390)); setStep('paid'); snd.play('done'); if (live) navigator.vibrate?.([12, 50, 18]);
        animate(fr, Math.hypot(w, h) * 1.02, still ? { duration: 0 } : { duration: 0.62, ease: [0.3, 0, 0.1, 1] });
      }, 1250);
    } else if (c.step === 'paid') {
      const s = root.current!.querySelector<HTMLElement>('.mk-screen')!, k = s.clientWidth / 390, top = parseFloat(getComputedStyle(s).getPropertyValue('--top')) || 54;
      setList((l) => [{ ...c.who, last: c.n, when: 'Just now' }, ...l.filter((x) => x.id !== c.who.id)]); setBal((b) => b - c.n); setStep('who');
      animate(fx, 47 * k, { duration: 0.3, ease: [0.3, 0, 0.1, 1] }); animate(fy, (top + 203) * k, { duration: 0.3, ease: [0.3, 0, 0.1, 1] });
      animate(fr, 0, still ? { duration: 0 } : { duration: 0.44, ease: [0.4, 0, 0.1, 1] });
    }
  };
  const back = () => { const c = now.current; if (c.step === 'review') setStep('amount'); else if (c.step === 'amount') { setStep('who'); snd.play('click', 0.2); } };
  const acts = useRef({ key, go, back, pick }); acts.current = { key, go, back, pick };
  useEffect(() => {
    if (!live) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = [setTimeout(() => acts.current.key('0'), 420), setTimeout(() => acts.current.go(), 1500)]; return () => t.forEach(clearTimeout); }
    const f = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return; const on = (e.target as HTMLElement).closest?.('button');
      if (/^[0-9]$/.test(e.key)) acts.current.key(e.key); else if (e.key === 'Backspace') { e.preventDefault(); if (now.current.step === 'amount' && !now.current.v) acts.current.back(); else acts.current.key('del'); } else if (e.key === 'Enter' && !on && now.current.step !== 'who') acts.current.go();
    };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [live]);

  const B = live ? motion.button : motion.span, tb = live ? { type: 'button' as const } : {};
  const open = step === 'review' || step === 'paying', done = step === 'paid';
  const chips = [who.last, ...[200, 500, 1000, 2000].filter((x) => x !== who.last)].slice(0, 3);
  const label = step === 'amount' ? (short ? `${inr(n - bal)} too much` : 'Continue') : open ? `Pay ${inr(n)}` : 'Done';
  return (
    <div ref={root} className="piece sd"><Mock bg="stone" tone="day">
      <MotionConfig reducedMotion="user"><LayoutGroup id={live ? 'send' : undefined}>
        <motion.span className="sd-flood" style={{ clipPath: flood }} />
        <AnimatePresence initial={false}>
          {step === 'who' && (
            <motion.div key="who" className="sd-who" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.24, delay: 0.1 } }} exit={{ opacity: 0, transition: { duration: 0.14 } }}>
              <h3>Send money</h3><p><Count v={bal} /> in your account</p>
              <div className="sd-find" aria-hidden="true"><svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="11.5" cy="11.5" r="8" /><path d="M17.5 17.500L21 21" /></g></svg>Name, UPI ID or number</div>
              <div className="sd-list">{list.map((w) => (
                <B key={w.id} {...tb} layout={still ? false : 'position'} transition={UI} className="sd-row" onClick={() => pick(w)} aria-label={live ? `Pay ${w.n}` : undefined}>
                  <Face w={w} /><span className="sd-nm"><motion.b layoutId={`name-${w.id}`} layout="position" transition={UI}>{w.n}</motion.b><small>{w.when}</small></span><em>{inr(w.last)}</em>
                </B>))}</div>
            </motion.div>)}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          {step !== 'who' && (
            <motion.div key="pay" className="sd-pay" data-paid={done} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
              <motion.div className="sd-back" initial={{ opacity: 0 }} animate={{ opacity: done || step === 'paying' ? 0 : 1 }}>{live ? <button type="button" aria-label="Back" onClick={back} disabled={done || step === 'paying'}><Back /></button> : <span><Back /></span>}</motion.div>
              <div className="sd-to"><Face w={who} big /><motion.b layoutId={`name-${who.id}`} layout="position" transition={UI}>{who.n}</motion.b><motion.small initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}>{who.v}</motion.small></div>
              <motion.div className="sd-amt" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1, y: done ? 22 * u : 0 }} transition={UI}>
                <motion.div className="sd-num" animate={shake} data-empty={!v} data-short={short} onClick={live ? () => step === 'review' && setStep('amount') : undefined}>
                  <motion.span className="sd-in" animate={{ scale: v.length > 5 ? 0.8 : v.length > 4 ? 0.9 : 1 }} transition={QUICK}><motion.span layout={still ? false : 'position'} transition={QUICK} className="sd-ch">₹</motion.span><Digits v={v} still={still} /></motion.span>
                </motion.div>
                <div className="sd-hint"><AnimatePresence mode="popLayout" initial={false}><motion.span key={done ? 'p' : short ? 's' : n ? 'l' : 'a'} initial={{ opacity: 0, y: 6 * u }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 * u }} transition={QUICK} data-short={short}>{done ? 'Paid today, 9:41 AM' : short ? `You have ${inr(bal)}` : n ? `${inr(bal - n)} left after this` : `${inr(bal)} available`}</motion.span></AnimatePresence></div>
              </motion.div>
              <motion.div className="sd-pad" initial={{ opacity: 0, y: 40 * u }} animate={{ opacity: open || done ? 0 : 1, y: open || done ? 26 * u : 0 }} transition={UI} style={{ pointerEvents: open || done ? 'none' : 'auto' }} inert={open || done}>
                <div className="sd-chips">{chips.map((x, i) => <B key={x} {...tb} className="sd-chip" onClick={() => { setV(String(x)); snd.play('click', 0.3); }}>{i ? inr(x) : `${inr(x)} again`}</B>)}</div>
                <div className="sd-keys">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'del'].map((k) => <B key={k} {...tb} className="sd-key" aria-label={live ? (k === 'del' ? 'Delete' : k) : undefined} onClick={() => key(k)}>{k === 'del' ? <Del /> : k}</B>)}</div>
              </motion.div>
              {/* the button's own surface grows into the review */}
              <motion.div ref={dock} className="sd-sheet" initial={false} animate={{ height: (open ? 330 : 56) * u, left: (open ? 8 : 24) * u, right: (open ? 8 : 24) * u, bottom: (open ? 8 : 38) * u, borderRadius: (open ? 40 : 28) * u, opacity: open ? 1 : 0 }} transition={UI}>
                <motion.dl animate={{ opacity: open ? 1 : 0, y: open ? 0 : 14 * u }} transition={open ? { ...UI, delay: 0.07 } : { duration: 0.1 }}>
                  <div><dt>Name at bank</dt><dd>{who.n}<svg viewBox="0 0 24 24"><path fill="currentColor" fillRule="evenodd" d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM16.0303 8.96967C16.3232 9.26256 16.3232 9.73744 16.0303 10.0303L11.0303 15.0303C10.7374 15.3232 10.2626 15.3232 9.96967 15.0303L7.96967 13.0303C7.67678 12.7374 7.67678 12.2626 7.96967 11.9697C8.26256 11.6768 8.73744 11.6768 9.03033 11.9697L10.5 13.4393L12.7348 11.2045L14.9697 8.96967C15.2626 8.67678 15.7374 8.67678 16.0303 8.96967Z" clipRule="evenodd" /></svg></dd></div>
                  <div><dt>From</dt><dd>Pahad savings, 4417</dd></div><div><dt>Fee</dt><dd>None</dd></div><div><dt>Arrives</dt><dd>Right away</dd></div>
                </motion.dl>
              </motion.div>
              <motion.dl className="sd-rec" initial={false} animate={{ opacity: done ? 1 : 0, y: done ? 0 : 18 * u }} transition={done ? { ...UI, delay: 0.26 } : { duration: 0.1 }} aria-hidden={!done}>
                <div><dt>To</dt><dd>{who.v}</dd></div><div><dt>From</dt><dd>Pahad savings, 4417</dd></div><div><dt>UPI reference</dt><dd>4358 2107 6694</dd></div>
              </motion.dl>
              <div className="sd-dock"><B {...tb} className="sd-go" data-short={short} disabled={live ? !n || short || step === 'paying' : undefined} data-off={(!n || short) || undefined} onClick={go} initial={{ opacity: 0, y: 30 * u }} animate={{ opacity: 1, y: 0, width: (step === 'paying' ? 56 : open ? 334 : 342) * u, backgroundColor: done ? '#FFFFFF' : '#111413', color: done ? '#12382B' : '#FFFFFF' }} transition={UI} whileTap={live ? { scale: 0.975 } : undefined}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {step === 'paying' ? <motion.svg key="load" className="sd-load" viewBox="0 0 56 56" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}><circle cx="28" cy="28" r="17" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="3" /><motion.circle cx="28" cy="28" r="17" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" transform="rotate(-90 28 28)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.05, delay: 0.16, ease: [0.5, 0, 0.2, 1] }} /></motion.svg>
                    : <motion.span key={label} initial={{ opacity: 0, y: 10 * u, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10 * u, filter: 'blur(3px)', transition: { duration: 0.12 } }} transition={QUICK}>{label}</motion.span>}
                </AnimatePresence>
              </B></div>
            </motion.div>)}
        </AnimatePresence>
      </LayoutGroup></MotionConfig>
    </Mock></div>
  );
}
