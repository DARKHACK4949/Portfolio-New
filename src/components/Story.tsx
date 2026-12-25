'use client';
/* Three short parts of the story. On a wide screen the photo stays put and changes as each part reaches the middle;
   on a narrow one every part carries its own photo. */
import { useEffect, useRef, useState } from 'react';

export type Part = { h: string; p: string; src: string; alt: string; pos: string; sub: string };

export default function Story({ parts }: { parts: Part[] }) {
  const r = useRef<HTMLDivElement>(null), [at, setAt] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAt(+(e.target as HTMLElement).dataset.i!); }), { rootMargin: '-50% 0px -50% 0px' });
    r.current!.querySelectorAll('[data-i]').forEach((e) => io.observe(e)); return () => io.disconnect();
  }, []);
  return (
    <div className="ab-story" ref={r}>
      <div className="ab-pin" aria-hidden="true">
        <div className="ab-frame">{parts.map((p, i) => <img key={p.src} src={p.src} alt="" data-on={i <= at || undefined} style={{ objectPosition: p.pos }} />)}</div>
        <p className="ab-sub" key={at}>{parts[at].sub}</p>
      </div>
      <div>
        {parts.map((p, i) => (
          <section className="ab-part" key={p.h} data-i={i} data-on={i === at || undefined}>
            <figure><img src={p.src} alt={p.alt} style={{ objectPosition: p.pos }} loading="lazy" /><figcaption className="ab-sub">{p.sub}</figcaption></figure>
            <h2>{p.h}</h2><p>{p.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
