'use client';
/* The top of a case study: the project moving. It is the same film its card plays on the home page, and when the project was opened
   from there the film carries on from the moment the card had reached. Silent, looping, and it rests when it is out of sight. */
import { useEffect, useRef, useState } from 'react';

export default function HeroFilm({ src, name }: { src: string; name: string }) {
  const ref = useRef<HTMLVideoElement>(null), [off, setOff] = useState(false), hold = useRef(false);
  useEffect(() => {
    const v = ref.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (still) { hold.current = true; setOff(true); }
    try { if (self !== top) { const card = [...parent.document.querySelectorAll<HTMLVideoElement>('video')].find((x) => x.src.endsWith(`${src}.mp4`)); if (card && card.currentTime > 0) { const at = card.currentTime; if (v.readyState) v.currentTime = at; else v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, { once: true }); } } } catch { /* opened on its own */ }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !hold.current) v.play().catch(() => setOff(true)); else v.pause(); }, { threshold: 0.2 }); io.observe(v);
    return () => io.disconnect();
  }, [src]);
  const flip = () => { const v = ref.current!; hold.current = !v.paused; setOff(!v.paused); if (v.paused) v.play().catch(() => {}); else v.pause(); };
  return (
    <figure className="hero-m mov">
      <img src={`${src}.webp`} alt={`${name}, shown working`} decoding="async" fetchPriority="high" />
      <video ref={ref} src={`${src}.mp4`} poster={`${src}.webp`} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
      <button type="button" className="mov-b" data-off={off || undefined} aria-label={off ? 'Play the preview' : 'Pause the preview'} onClick={flip}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d={off ? 'M6.5 4.5v11l9-5.5z' : 'M6 5h2.600v10H6zM11.400 5H14v10h-2.600z'} fill="currentColor" /></svg>
      </button>
    </figure>
  );
}
