'use client';
/* Case studies open as a sheet over the homepage. It rises from below, and closing returns you to exactly where you were.
   The case page itself stays a real page: the sheet shows it, and the address bar follows. */
import { useEffect, useRef, useState } from 'react';
import { hold, rise, type Rise } from '@/lib/rise';
import type Lenis from 'lenis';

type W = Window & { __lenis?: Lenis };

export default function CaseSheet() {
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [name, setName] = useState('');
  const st = useRef({ open: false, pushed: false, card: null as HTMLElement | null, busy: false });

  useEffect(() => {
    const el = sheet.current!, sc = scrim.current!, root = document.documentElement, grip = el.querySelector<HTMLElement>('.csh-top')!;
    let r: Rise | null = null, letGo: (() => void) | null = null;

    /* warm the page up on hover so it is usually ready by the time you click */
    let warm = '';
    /* every project gets a fresh frame. Reusing one frame leaves its old pages in the browser's history, and going
       back would then load a previous project inside the sheet, and its address, while the sheet is closing */
    let fr: HTMLIFrameElement | null = null;
    let eye: MutationObserver | null = null;
    const drop = () => { eye?.disconnect(); grip.style.visibility = ''; fr?.remove(); fr = null; };
    /* a picture or film opened inside the project has its own close button in the same corner, so the sheet's top bar steps aside for it */
    const watch = (f: HTMLIFrameElement) => {
      eye?.disconnect(); const doc = f.contentDocument; if (!doc?.body) return;
      const look = () => { grip.style.visibility = doc.querySelector('dialog[open]') ? 'hidden' : ''; };
      eye = new MutationObserver(look); eye.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] }); look();
    };
    const load = (href: string) => {
      drop(); warm = href;
      const f = document.createElement('iframe'); f.title = 'Case study'; f.src = href + '?sheet';
      f.addEventListener('load', () => { if (f === fr) onLoad(f); });
      fr = f; slot.current!.append(f);
    };
    const prefetch = (href: string) => { if (warm === href || st.current.open) return; load(href); };

    const open = (a: HTMLAnchorElement) => openAt(a.getAttribute('href')!, a.getAttribute('aria-label')?.split(',')[0] || 'Case study', a);
    const openAt = (href: string, label: string, card: HTMLElement | null) => {
      const s = st.current;
      if (s.open || s.busy) return;
      s.open = true; s.card = card; setName(label);
      if (warm !== href) load(href);
      history.pushState({ sheet: href }, '', href); s.pushed = true;
      (window as W).__lenis?.stop();
      letGo = hold(); root.classList.add('sheet-open');
      box.current!.hidden = false;

      r = rise({ sheet: el, scrim: sc, grip, ask: shut, onOpen: () => closeBtn.current?.focus({ preventScroll: true }), onShut: finish });
      r.open();
    };

    const finish = () => {
      const s = st.current;
      box.current!.hidden = true;
      root.classList.remove('sheet-open'); letGo?.(); letGo = null;
      r?.free(); r = null; drop(); warm = '';
      s.card?.focus({ preventScroll: true });
      (window as W).__lenis?.start();
      s.open = false; s.busy = false; s.card = null;
    };

    const shut = () => {
      const s = st.current; if (!s.open || s.busy) return; s.busy = true;
      if (s.pushed) { s.pushed = false; history.back(); }
      r?.shut();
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
    const onPop = () => { if (st.current.open && !st.current.busy) { st.current.pushed = false; shut(); } };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && st.current.open) shut(); };
    /* messages from the case page inside the sheet */
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return;
      if (e.data.sheet === 'close') shut();
      if (e.data.sheet === 'home') { const to = e.data.to as string; shut(); setTimeout(() => { const t = document.querySelector(to.replace('/', '')); if (t) (window as W).__lenis?.scrollTo(t as HTMLElement, { offset: -40 }); }, 650); }
    };
    /* the address bar follows the case page when you move to the next one inside the sheet */
    const onLoad = (fr: HTMLIFrameElement) => {
      if (st.current.busy) return;
      try {
        watch(fr);
        if (fr.contentWindow?.location.pathname.startsWith('/work/')) fr.classList.add('in');
        const p = fr.contentWindow?.location.pathname;
        if (st.current.open && p && p.startsWith('/work/') && p !== location.pathname) history.replaceState({ sheet: p }, '', p);
        const t = fr.contentDocument?.title; if (t && st.current.open) setName(t.split(' | ')[0]); if (t) fr.title = t;
      } catch { /* not readable */ }
    };

    /* the theme switch lives in the reading bar inside the sheet too: the page underneath follows it */
    const onTheme = (e: StorageEvent) => { if (e.key === 'theme' && e.newValue) root.setAttribute('data-theme', e.newValue); };
    addEventListener('storage', onTheme);
    document.addEventListener('click', onClick);
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('focusin', onOver);
    addEventListener('popstate', onPop);
    addEventListener('keydown', onKey);
    addEventListener('message', onMsg);

    /* someone followed a link to a project: the home page is under it, and the project rises over it like any other time */
    const to = new URLSearchParams(location.search).get('project'); let late = 0;
    if (to && /^[a-z0-9-]+$/.test(to)) { history.replaceState(null, '', '/'); load(`/work/${to}`); late = window.setTimeout(() => openAt(`/work/${to}`, 'Case study', null), 320); }

    return () => {
      clearTimeout(late);
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('focusin', onOver);
      removeEventListener('storage', onTheme);
      removeEventListener('popstate', onPop);
      removeEventListener('keydown', onKey);
      removeEventListener('message', onMsg);
      r?.free(); drop();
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
        <div className="csh-f" ref={slot} />
      </div>
    </div>
  );
}
