'use client';
/* A Playground piece opens out of its own tile onto a clear stage where it can be played with, and goes back
   into the tile when closed. One animation runs both ways, so closing halfway through opening just turns it round. */
import { useEffect, useRef, useState } from 'react';
import type { W } from '@/lib/motion';
import { SPRING } from '@/lib/spring';
import Lift, { FLOORS, LIFT_START, type LiftEl } from './Lift';

export default function Stage({ from, onClose }: { from: HTMLElement; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null), shut = useRef<() => void>(() => {});
  const [seed] = useState(() => from.querySelector<LiftEl>('.lift')?.ride?.());
  const [floor, setFloor] = useState(seed?.at ?? LIFT_START);
  useEffect(() => {
    const d = dlg.current!, box = d.querySelector<HTMLElement>('.stage-box')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = (window as W).__lenis;
    d.showModal(); lenis?.stop();
    const over = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    const a = from.getBoundingClientRect(), b = box.getBoundingClientRect(), k = a.width / b.width;
    const start = still ? 'none' : `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${k})`;
    const same = Math.abs(a.width / a.height - b.width / b.height) < 0.1;
    from.style.visibility = 'hidden';
    const anims = [
      box.animate([{ transform: start, opacity: same && !still ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: still ? 160 : 460, easing: still ? 'ease' : SPRING, fill: 'both' }),
      ...[...d.querySelectorAll('.stage-bg,.stage-cap,.stage-x')].map((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease', fill: 'both' })),
    ];
    let closing = false;
    shut.current = () => {
      if (closing) return; closing = true;
      anims.forEach((x) => { x.updatePlaybackRate(-1.35); x.play(); });
      anims[0].finished.catch(() => {}).then(() => {
        const now = d.querySelector<LiftEl>('.lift')?.ride?.();
        if (now) from.querySelector<LiftEl>('.lift')?.take?.(now); // the tile carries on from here
        onClose();
      });
    };
    return () => { anims.forEach((x) => x.cancel()); from.style.visibility = ''; document.documentElement.style.overflow = over; lenis?.start(); if (d.open) d.close(); (from.matches('button') ? from : from.parentElement?.querySelector<HTMLElement>('.pg-open'))?.focus({ preventScroll: true }); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <dialog ref={dlg} className="stage" aria-labelledby="stage-t" onCancel={(e) => { e.preventDefault(); shut.current(); }}>
      <div className="stage-bg" onClick={() => shut.current()} />
      <div className="stage-in">
        <div className="stage-box"><Lift live seed={seed} onFloor={setFloor} /></div>
        <div className="stage-cap"><h2 id="stage-t">Lift to the hills</h2><p className="pg-in" key={floor}>{FLOORS[floor].say}</p></div>
      </div>
      <button type="button" className="stage-x" aria-label="Close" onClick={() => shut.current()}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>
    </dialog>
  );
}
