'use client';
/* A Playground piece opens in a sheet that comes up from below: the piece on top, ready to play with, and what it is
   about underneath. Pull the top down, press Escape or tap outside to put it away. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { W } from '@/lib/motion';
import { hold, rise, type Rise } from '@/lib/rise';
import type { DialEl } from './Dial';
import { PIECES } from './pieces';
import type { Play } from '@/data/chapters';
import { NOTES } from '@/data/notes';
import { snd } from '@/lib/snd';
import './play.css';

export default function Stage({ p, from, onAsk, onClose, bye }: { p: Play; from: HTMLElement | null; onAsk: () => void; onClose: () => void; bye: boolean }) {
  const dlg = useRef<HTMLDialogElement>(null), r = useRef<Rise | null>(null);
  const line = useRef<HTMLParagraphElement>(null), act = useRef<(() => void) | null>(null);
  const [up, setUp] = useState(false); // the piece itself only wakes once the sheet has landed; until then a picture of it, exactly as it will look
  const [sound, setSound] = useState(snd.on);
  const def = PIECES[p.piece], note = NOTES[p.piece];
  const say = useCallback((t: string) => { if (line.current && line.current.textContent !== t) line.current.textContent = t; }, []);
  const cb = useRef({ onAsk, onClose }); cb.current = { onAsk, onClose };
  useEffect(() => {
    const d = dlg.current!, q = (s: string) => d.querySelector<HTMLElement>(s)!, lenis = (window as W).__lenis;
    /* opening a dialog focuses something inside it and scrolls that into view. The sheet starts below the screen, so that
       scroll would bring it up in one jump and hide the rise. The dialog takes the focus itself, and cannot scroll */
    d.setAttribute('autofocus', ''); d.showModal(); d.scrollTop = 0; q('.stage-in').focus({ preventScroll: true }); lenis?.stop(); const letGo = hold();
    r.current = rise({ sheet: q('.stage-sheet'), scrim: q('.stage-bg'), grip: q('.stage-top'), onOpen: () => setUp(true), ask: () => cb.current.onAsk(), onShut: () => {
      const now = d.querySelector<DialEl>('.dial')?.turn?.(); if (now) from?.querySelector<DialEl>('.dial')?.take?.(now); cb.current.onClose(); // the tile carries on from here
    } });
    /* wait for the picture, but never long enough to be felt */
    let off = false; Promise.race([q('.stage-box img') instanceof HTMLImageElement ? (q('.stage-box img') as HTMLImageElement).decode().catch(() => {}) : null, new Promise((z) => setTimeout(z, 280))]).then(() => { if (!off) r.current?.open(); });
    return () => { off = true; r.current?.free(); letGo(); lenis?.start(); if (d.open) d.close(); (from?.matches('button') ? from : from?.parentElement?.querySelector<HTMLElement>('.pg-open'))?.focus({ preventScroll: true }); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (bye) r.current?.shut(); }, [bye]);
  return (
    <dialog ref={dlg} className="stage" aria-labelledby="stage-t" onCancel={(e) => { e.preventDefault(); onAsk(); }}>
      <div className="stage-bg" onClick={onAsk} />
      <div className="stage-sheet">
        <div className="stage-in" tabIndex={-1} data-lenis-prevent="">
          <div className="stage-w">
            <div className="stage-box" data-piece={p.piece} data-app={def.app || undefined} style={{ backgroundImage: `url(/media/play/${p.piece}.webp)` }}><picture><source media="(max-width:700px)" srcSet={`/media/play/open/${p.piece}-m.webp`} /><img className="still" src={`/media/play/open/${p.piece}.webp`} alt="" decoding="sync" fetchPriority="high" draggable={false} /></picture>
              {up && <def.C live say={say} act={act} from={from} />}</div>
            <div className="stage-row">
              <p ref={line} className="stage-say" aria-live="polite" />
              {def.act && <button type="button" className="stage-b" onClick={() => act.current?.()}>{def.act}</button>}
              <button type="button" className="stage-b" aria-pressed={sound} onClick={() => { snd.set(!sound); setSound(!sound); }}>Sound</button>
            </div>
            <div className="stage-txt"><h2 id="stage-t">{p.name}</h2>{note?.p.map((t) => <p key={t}>{t}</p>)}{note && <ul>{note.tags.map((t) => <li key={t}>{t}</li>)}</ul>}</div>
          </div>
        </div>
        <div className="stage-top"><span aria-hidden="true" />
          <button type="button" className="stage-x" aria-label="Close" onClick={onAsk}><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5.5 5.5l9 9m0-9l-9 9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg></button></div>
      </div>
    </dialog>
  );
}
