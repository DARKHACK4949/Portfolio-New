'use client';
/* A Playground piece opens out of its own tile onto a clear stage where it can be played with, and goes back
   into the tile when closed. One animation runs both ways, so closing halfway through opening just turns it round. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { W } from '@/lib/motion';
import { SPRING } from '@/lib/spring';
import type { DialEl } from './Dial';
import { PIECES } from './pieces';
import type { Play } from '@/data/chapters';
import { snd } from '@/lib/snd';
import './play.css';

export default function Stage({ p, from, onClose }: { p: Play; from: HTMLElement; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null), shut = useRef<() => void>(() => {});
  const line = useRef<HTMLParagraphElement>(null), act = useRef<(() => void) | null>(null);
  const [sound, setSound] = useState(snd.on);
  const def = PIECES[p.piece!];
  const say = useCallback((t: string) => { if (line.current && line.current.textContent !== t) line.current.textContent = t; }, []);
  useEffect(() => {
    const d = dlg.current!, box = d.querySelector<HTMLElement>('.stage-box')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = (window as W).__lenis;
    d.showModal(); d.focus({ preventScroll: true }); lenis?.stop(); // nothing is outlined until someone uses the keyboard
    const over = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    const a = from.getBoundingClientRect(), b = box.getBoundingClientRect(), k = a.width / b.width;
    const start = still ? 'none' : `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${k})`;
    const same = p.piece === 'dial' && Math.abs(a.width / a.height - b.width / b.height) < 0.1; // the dial hands its turn back; the others fade into their still
    from.style.visibility = 'hidden';
    const anims = [
      box.animate([{ transform: start, opacity: same && !still ? 1 : 0, offset: 0 }, { opacity: 1, offset: still ? 1 : 0.3 }, { transform: 'none', opacity: 1, offset: 1 }], { duration: still ? 160 : 460, easing: still ? 'ease' : SPRING, fill: 'both' }),
      ...[...d.querySelectorAll('.stage-bg,.stage-cap,.stage-x')].map((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease', fill: 'both' })),
    ];
    let closing = false;
    shut.current = () => {
      if (closing) return; closing = true;
      anims.forEach((x) => { x.updatePlaybackRate(-1.35); x.play(); });
      anims[0].finished.catch(() => {}).then(() => {
        const now = d.querySelector<DialEl>('.dial')?.turn?.();
        if (now) from.querySelector<DialEl>('.dial')?.take?.(now); // the tile carries on from here
        onClose();
      });
    };
    return () => { anims.forEach((x) => x.cancel()); from.style.visibility = ''; document.documentElement.style.overflow = over; lenis?.start(); if (d.open) d.close(); (from.matches('button') ? from : from.parentElement?.querySelector<HTMLElement>('.pg-open'))?.focus({ preventScroll: true }); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <dialog ref={dlg} tabIndex={-1} className="stage" aria-labelledby="stage-t" onCancel={(e) => { e.preventDefault(); shut.current(); }}>
      <div className="stage-bg" onClick={() => shut.current()} />
      <div className="stage-in">
        <div className="stage-box" data-piece={p.piece} data-app={def.app || undefined}><def.C live say={say} act={act} from={from} /></div>
        <div className="stage-cap">
          <h2 id="stage-t">{p.name}</h2>
          <p ref={line} className="stage-say" aria-live="polite" />
          <div className="stage-row">
            {def.act && <button type="button" className="stage-b" onClick={() => act.current?.()}>{def.act}</button>}
            <button type="button" className="stage-b" aria-pressed={sound} onClick={() => { snd.set(!sound); setSound(!sound); }}>Sound</button>
          </div>
        </div>
      </div>
      <button type="button" className="stage-x" aria-label="Close" onClick={() => shut.current()}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>
    </dialog>
  );
}
