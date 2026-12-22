'use client';
/* Plays the launch film in a dialog over the page. */
import { useRef } from 'react';
export default function FilmButton({ src }: { src: string }) {
  const d = useRef<HTMLDialogElement>(null), v = useRef<HTMLVideoElement>(null);
  return (
    <>
      <button type="button" className="film-btn" onClick={() => { d.current?.showModal(); v.current?.play().catch(() => {}); }}>
        <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M6 4.5v11l9-5.5z" fill="currentColor" /></svg>Play the film
      </button>
      <dialog ref={d} className="film" onClose={() => v.current?.pause()} onClick={(e) => { if (e.target === d.current) d.current?.close(); }}>
        <video ref={v} src={src} controls playsInline preload="none" />
        <button type="button" className="film-x" aria-label="Close film" onClick={() => d.current?.close()}>
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M6 6l8 8m0-8l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </dialog>
    </>
  );
}
