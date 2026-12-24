'use client';
/* A tile's film: the piece being played, on a loop. The first frame shows at once; the film loads and runs only while
   the tile is on screen and nothing is open over it. With reduced motion it stays a picture. */
import { useEffect, useRef } from 'react';
import type { Piece } from '@/data/chapters';

export default function Clip({ p, cut = '', on = true }: { p: Piece; cut?: '' | '-tall' | '-wide' | '-m'; on?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null), src = `/media/play/film/${p}${cut}`;
  useEffect(() => {
    const v = ref.current!; if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v); return () => { io.disconnect(); v.pause(); };
  }, [on, src]);
  return <><img className="still" src={`${src}.webp`} alt="" loading="lazy" decoding="async" draggable={false} />
    <video ref={ref} key={src} className="still" src={`${src}.mp4`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} /></>;
}
