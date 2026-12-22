'use client';
/* Homepage Playground, as David builds it: one tilted ring of same-height tiles around the word.
   Tiles at the back sit higher and smaller and pass behind the word; tiles in front sit lower and
   larger and pass over it. The section holds still while you scroll, and the scroll turns the ring. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { Placeholder } from '@/components/Placeholder';
import { motion } from '@/lib/motion';

const N = 16;
const TILES = Array.from({ length: N }, (_, i) => PLAY[(i * 4) % PLAY.length]);
const ASPECT = (shape: string) => (shape === 'web' ? 16 / 9 : shape === 'phone' ? 4 / 3 : 3 / 2);

export default function PlayRing() {
  const sec = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!;
    const tiles = [...el.querySelectorAll<HTMLElement>('.pr-t')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let Rx = 560, Ry = 150, turn = 0, open = still ? 1 : 0;
    const size = () => {
      const w = document.documentElement.clientWidth, h = innerHeight;
      Rx = Math.min(600, w * (w < 700 ? 0.36 : 0.31));
      const th = Math.round(Math.min(224, Math.max(96, w * 0.117)));
      Ry = Math.min(th * (w < 700 ? 1.35 : 0.95), h * 0.22);
      el.style.setProperty('--th', th + 'px');
    };
    const paint = () => {
      const e = 1 - Math.pow(1 - open, 3);
      tiles.forEach((t, i) => {
        const a = (i / N) * Math.PI * 2 + turn;
        const c = Math.cos(a), x = Math.sin(a) * Rx * (0.4 + 0.6 * e), y = c * Ry * e;
        const sc = (1.03 + 0.17 * c) * (0.7 + 0.3 * e);
        t.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
        t.style.zIndex = String(Math.round((c + 1) * 500));
        t.style.opacity = e.toFixed(3);
      });
    };
    size(); paint();
    if (still) return;
    const { gsap } = motion();
    const st = { turn: 0, open: 0 };
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec.current!, start: 'top 85%', end: 'bottom bottom', scrub: 0.6 }, onUpdate: () => { turn = st.turn; open = st.open; paint(); } });
    tl.to(st, { open: 1, duration: 0.25, ease: 'none' }, 0).to(st, { turn: Math.PI * 0.9, duration: 1, ease: 'none' }, 0);
    const rs = () => { size(); paint(); };
    addEventListener('resize', rs);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); removeEventListener('resize', rs); };
  }, []);

  return (
    <div className="pr" ref={sec}>
      <div className="pr-pin">
        <div className="pr-stage" ref={stage}>
          {TILES.map((p, i) => (
            <a key={i} href="/playground" className={`pr-t reel sh-${p.shape}`} data-t={p.t} tabIndex={-1} aria-hidden="true"
               style={{ '--ar': ASPECT(p.shape) } as CSSProperties}>
              <span className="sl-bg" />
              <Placeholder s={{ shape: p.shape }} />
            </a>
          ))}
          <h2 className="pr-w" id="play-h"><a href="/playground">Playground</a></h2>
        </div>
        <a className="pr-go" href="/playground">Explore the Playground
          <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      </div>
    </div>
  );
}
