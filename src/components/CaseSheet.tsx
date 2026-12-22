'use client';
/* Case studies open as a sheet over the homepage. The card you tapped grows into the sheet,
   the homepage sinks back behind it, and closing returns you to exactly where you were.
   The case page itself stays a real page: the sheet shows it, and the address bar follows. */
import { useEffect, useRef, useState } from 'react';
import { motion } from '@/lib/motion';
import type Lenis from 'lenis';

type W = Window & { __lenis?: Lenis };

export default function CaseSheet() {
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [name, setName] = useState('');
  const st = useRef({ open: false, pushed: false, card: null as HTMLElement | null, busy: false });

  useEffect(() => {
    const { gsap } = motion();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = sheet.current!, fr = frame.current!, sc = scrim.current!, root = document.documentElement;
    const page = document.getElementById('top');

    const top = () => (innerWidth < 700 ? 10 : 20);
    /* the card's rectangle, expressed as an inset of the sheet's box */
    const insetOf = (r: DOMRect) => {
      const T = top(), H = innerHeight - T + 48;
      return `inset(${(r.top - T).toFixed(1)}px ${(innerWidth - r.right).toFixed(1)}px ${(T + H - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round 28px)`;
    };
    const FULL = 'inset(0px 0px 0px 0px round 28px)';

    /* warm the page up on hover so it is usually ready by the time you click */
    let warm = '';
    const prefetch = (href: string) => { if (warm === href || st.current.open) return; warm = href; fr.src = href + '?sheet'; };

    const open = (a: HTMLAnchorElement) => {
      const s = st.current;
      if (s.open || s.busy) return;
      const href = a.getAttribute('href')!;
      s.open = true; s.card = a; setName(a.getAttribute('aria-label')?.split(',')[0] || 'Case study');
      if (warm !== href) { warm = href; fr.src = href + '?sheet'; }
      history.pushState({ sheet: href }, '', href); s.pushed = true;
      (window as W).__lenis?.stop();
      root.classList.add('sheet-open');
      box.current!.hidden = false;

      /* a copy of the card rides on top and fades as the sheet takes its place */
      const r = a.getBoundingClientRect();
      const ghost = a.cloneNode(true) as HTMLElement;
      ghost.removeAttribute('href'); ghost.setAttribute('aria-hidden', 'true');
      Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', transform: 'none', opacity: '1', zIndex: '92', pointerEvents: 'none' });
      ghost.className += ' sh-ghost';
      document.body.appendChild(ghost);
      a.style.visibility = 'hidden';

      const T = top();
      const tl = gsap.timeline({ onComplete: () => { ghost.remove(); closeBtn.current?.focus({ preventScroll: true }); } });
      if (reduce) {
        tl.fromTo(el, { opacity: 0, clipPath: FULL, y: 0 }, { opacity: 1, duration: 0.25, ease: 'none' }).to(ghost, { opacity: 0, duration: 0.2 }, 0).fromTo(sc, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0);
        return;
      }
      tl.fromTo(el, { clipPath: insetOf(r), y: 0, opacity: 1 }, { clipPath: FULL, duration: 0.75, ease: 'expo.out' }, 0)
        .to(ghost, { top: T, left: 0, width: innerWidth, height: innerHeight - T + 48, borderRadius: 28, duration: 0.75, ease: 'expo.out' }, 0)
        .to(ghost, { opacity: 0, duration: 0.32, ease: 'power1.out' }, 0.12)
        .fromTo(sc, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
        .fromTo(page, { scale: 1 }, { scale: 0.955, transformOrigin: `50% ${scrollY + innerHeight / 2}px`, duration: 0.75, ease: 'expo.out' }, 0);
    };

    const finish = () => {
      const s = st.current;
      box.current!.hidden = true;
      root.classList.remove('sheet-open');
      gsap.set(page, { clearProps: 'transform,scale,transformOrigin' });
      gsap.set(el, { clearProps: 'all' });
      if (s.card) { s.card.style.visibility = ''; s.card.focus({ preventScroll: true }); }
      (window as W).__lenis?.start();
      s.open = false; s.busy = false; s.card = null;
      fr.src = 'about:blank'; warm = '';
    };

    /* closing from the button or Esc folds the sheet back into its card; a drag throws it down */
    const shut = (how: 'card' | 'down', v = 0) => {
      const s = st.current;
      if (!s.open || s.busy) return;
      s.busy = true;
      if (s.pushed) { s.pushed = false; history.back(); }
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(sc, { opacity: 0, duration: 0.45, ease: 'power2.out' }, 0).to(page, { scale: 1, duration: 0.6, ease: 'expo.out' }, 0);
      if (reduce) { tl.to(el, { opacity: 0, duration: 0.2, ease: 'none' }, 0); return; }
      const card = s.card;
      if (how === 'card' && card && card.getBoundingClientRect().bottom > 0 && card.getBoundingClientRect().top < innerHeight) {
        card.style.visibility = '';
        gsap.set(card, { opacity: 0 });
        tl.to(el, { clipPath: insetOf(card.getBoundingClientRect()), duration: 0.6, ease: 'expo.inOut' }, 0)
          .to(card, { opacity: 1, duration: 0.25, ease: 'none', clearProps: 'opacity' }, 0.42)
          .to(el, { opacity: 0, duration: 0.18, ease: 'none' }, 0.48);
      } else {
        const d = innerHeight - (gsap.getProperty(el, 'y') as number);
        tl.to(el, { y: innerHeight, duration: Math.max(0.28, Math.min(0.55, d / Math.max(1.2, v) / 1000)), ease: 'power2.out' }, 0);
      }
    };

    /* homepage: slides that point at a case study open the sheet instead of leaving the page */
    const pick = (e: Event) => (e.target as Element | null)?.closest?.('a.sl[href^="/work/"], a.pp-case[href^="/work/"]') as HTMLAnchorElement | null;
    const onClick = (e: MouseEvent) => {
      const a = pick(e);
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(a);
    };
    const onOver = (e: Event) => { const a = pick(e); if (a) prefetch(a.getAttribute('href')!); };
    const onPop = () => { if (st.current.open && !st.current.busy) { st.current.pushed = false; shut('card'); } };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && st.current.open) shut('card'); };
    /* messages from the case page inside the sheet */
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return;
      if (e.data.sheet === 'close') shut('card');
      if (e.data.sheet === 'home') { const to = e.data.to as string; shut('card'); setTimeout(() => { const t = document.querySelector(to.replace('/', '')); if (t) (window as W).__lenis?.scrollTo(t as HTMLElement, { offset: -40 }); }, 650); }
    };
    /* the address bar follows the case page when you move to the next one inside the sheet */
    const onLoad = () => {
      try {
        const p = fr.contentWindow?.location.pathname;
        if (st.current.open && p && p.startsWith('/work/') && p !== location.pathname) history.replaceState({ sheet: p }, '', p);
        const t = fr.contentDocument?.title; if (t && st.current.open) setName(t.split(' | ')[0]);
      } catch { /* not readable */ }
    };

    document.addEventListener('click', onClick);
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('focusin', onOver);
    addEventListener('popstate', onPop);
    addEventListener('keydown', onKey);
    addEventListener('message', onMsg);
    fr.addEventListener('load', onLoad);

    /* drag the top of the sheet down to dismiss it; a quick flick is enough */
    const grip = el.querySelector<HTMLElement>('.csh-top')!;
    let y0 = 0, t0 = 0, dy = 0, hist: [number, number][] = [], drag = false;
    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest('button') || !st.current.open || st.current.busy) return;
      drag = true; y0 = e.clientY; t0 = performance.now(); dy = 0; hist = [[t0, 0]];
      grip.setPointerCapture(e.pointerId); el.classList.add('dragging');
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const raw = e.clientY - y0;
      /* past the top it resists instead of stopping dead */
      dy = raw >= 0 ? raw : -(Math.abs(raw) * 60) / (60 + Math.abs(raw));
      const now = performance.now(); hist.push([now, dy]); if (hist.length > 6) hist.shift();
      gsap.set(el, { y: dy });
      gsap.set(sc, { opacity: 1 - Math.max(0, dy) / innerHeight });
      gsap.set(page, { scale: 0.955 + Math.min(1, Math.max(0, dy) / innerHeight) * 0.045 });
    };
    const up = () => {
      if (!drag) return;
      drag = false; el.classList.remove('dragging');
      const [ta, ya] = hist[0], [tb, yb] = hist[hist.length - 1];
      const v = (yb - ya) / Math.max(1, tb - ta); // px per ms
      if (dy > innerHeight * 0.22 || v > 0.5) shut('down', v);
      else gsap.to(el, { y: 0, duration: 0.5, ease: 'expo.out' }), gsap.to(sc, { opacity: 1, duration: 0.4 }), gsap.to(page, { scale: 0.955, duration: 0.5, ease: 'expo.out' });
    };
    grip.addEventListener('pointerdown', down);
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up);
    grip.addEventListener('pointercancel', up);

    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('focusin', onOver);
      removeEventListener('popstate', onPop);
      removeEventListener('keydown', onKey);
      removeEventListener('message', onMsg);
      fr.removeEventListener('load', onLoad);
    };
  }, []);

  return (
    <div className="csh" ref={box} hidden>
      <div className="csh-scrim" ref={scrim} onClick={() => { (document.querySelector('.csh-x') as HTMLButtonElement)?.click(); }} />
      <div className="csh-sheet" ref={sheet} role="dialog" aria-modal="true" aria-label={name}>
        <div className="csh-top">
          <span className="csh-grab" aria-hidden="true" />
          <button ref={closeBtn} type="button" className="csh-x" aria-label="Close, back to all work"
                  onClick={() => dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))}>
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5.5 5.5l9 9m0-9l-9 9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button>
        </div>
        <iframe ref={frame} title={name || 'Case study'} src="about:blank" />
      </div>
    </div>
  );
}
