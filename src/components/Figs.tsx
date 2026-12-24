'use client';
/* The case study pictures. A screen opens large when you tap it: on a phone it fills the height and you slide along it.
   Three phones side by side are too small to read on a phone, so there they are shown one at a time and swiped. */
import { useEffect, useRef, useState } from 'react';

export function Screen({ src, cap }: { src: string; cap: string }) {
  const [open, setOpen] = useState(false), d = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open) d.current?.showModal(); }, [open]);
  const shut = () => d.current?.close();
  return (
    <>
      <button type="button" className="fig-web" onClick={() => setOpen(true)} aria-label={`Enlarge: ${cap}`}>
        <img src={src} alt={cap} loading="lazy" decoding="async" />
        <span className="fig-plus" aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M11.5 4H16v4.5M16 4l-5 5M8.500 16H4v-4.500M4 16l5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
      </button>
      {open && (
        <dialog ref={d} className="zoom" aria-label={cap} onClose={() => setOpen(false)} onClick={(e) => { if ((e.target as Element).tagName !== 'IMG') shut(); }}>
          <div className="zoom-in" data-lenis-prevent=""><img src={src} alt={cap} draggable={false} /></div>
          <button type="button" className="film-x" aria-label="Close picture" onClick={shut}><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M6 6l8 8m0-8l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></button>
        </dialog>
      )}
    </>
  );
}

export function Trio({ src, cap }: { src: string; cap: string }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => { // starts on the middle one, with the edges of the others showing
    const el = r.current!, f = () => { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; }; f();
    const im = el.querySelector('img')!; im.addEventListener('load', f, { once: true }); return () => im.removeEventListener('load', f);
  }, []);
  return <div className="fig-ph trio" ref={r} tabIndex={0} role="group" aria-label={`${cap}. Swipe to see each one`}><img src={src} alt={cap} loading="lazy" decoding="async" draggable={false} /><i /><i /><i /></div>;
}
