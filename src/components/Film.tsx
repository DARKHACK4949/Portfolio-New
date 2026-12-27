'use client';
/* A card's film. The still shows at once; the film itself loads and plays only while its card is the
   front one and on screen. With reduced motion it stays a still. */
import { useEffect, useRef } from 'react';
import { useLater } from '@/lib/later';

export function Film({ name, on }: { name: string; on: boolean }) {
  const ref = useRef<HTMLVideoElement>(null), later = useLater();
  useEffect(() => {
    const v = ref.current!;
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.35 });
    io.observe(v);
    return () => { io.disconnect(); v.pause(); };
  }, [on]);
  return <video ref={ref} className="sl-film" src={`/media/films/${name}.mp4`} poster={on || later ? `/media/films/${name}.webp` : undefined} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
}
