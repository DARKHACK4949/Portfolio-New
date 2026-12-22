'use client';
/* The floating island, as on David's site. Work, Playground and About as labels at the top of a page;
   once you are reading it shrinks to icons with tooltips. The arrows grow it into a panel with the
   theme switch, the same three places and the resume. Inside a case study it becomes a reading ruler.
   Motion is the iOS sheet curve throughout, and every state can be interrupted. */
import { useEffect, useRef, useState } from 'react';
import { currentTheme, setTheme } from '@/lib/theme';

type Id = 'work' | 'playground' | 'about';
const HREF: Record<Id, string> = { work: '/#work', playground: '/playground', about: '/about' };
const LABEL: Record<Id, string> = { work: 'Work', playground: 'Playground', about: 'About' };
const IDS: Id[] = ['work', 'playground', 'about'];
const RESUME = '/media/Sanyam_Sharma_Resume.pdf';
const TICKS = 40;

function Icon({ k }: { k: Id | 'resume' | 'sun' | 'moon' | 'chev' | 'x' }) {
  const p = {
    work: <><path d="M3.5 7.5h13v8a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z" fill="currentColor" stroke="none" /><path d="M7.5 7.5v-2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" /></>,
    playground: <><circle cx="10" cy="5.5" r="2" /><circle cx="5.5" cy="10" r="2" /><circle cx="14.5" cy="10" r="2" /><circle cx="10" cy="14.5" r="2" /></>,
    about: <><circle cx="10" cy="7" r="3" /><path d="M4.5 16.5c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5" /></>,
    resume: <><path d="M5.5 3.5h6l3 3v10h-9z" /><path d="M8 10h4.5M8 13h4.5" /></>,
    sun: <><circle cx="10" cy="10" r="3" /><path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1 1M14.3 14.3l1 1M4.7 15.3l1-1M14.3 5.7l1-1" /></>,
    moon: <path d="M15.8 12.3A6.5 6.5 0 0 1 7.7 4.2a6.5 6.5 0 1 0 8.1 8.1z" />,
    chev: <><path d="M7 8l3-3 3 3" /><path d="M7 12l3 3 3-3" /></>,
    x: <path d="M6 6l8 8m0-8l-8 8" />,
  }[k];
  return <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{p}</g></svg>;
}

export default function Island({ page }: { page: 'home' | Id | 'case' }) {
  const [mini, setMini] = useState(false);
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState<Id>(page === 'home' || page === 'case' ? 'work' : page);
  const [theme, setT] = useState<'light' | 'dark'>('light');
  const [read, setRead] = useState(0);
  const box = useRef<HTMLElement>(null);
  const tog = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setT(currentTheme());
    let raf = 0;
    const tick = () => {
      raf = 0;
      setMini(scrollY > innerHeight * 0.5);
      const max = document.documentElement.scrollHeight - innerHeight;
      setRead(max > 0 ? Math.min(1, scrollY / max) : 0);
      if (page === 'home') {
        const pg = document.getElementById('playground');
        setHere(pg && pg.getBoundingClientRect().top < innerHeight * 0.5 ? 'playground' : 'work');
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener('scroll', on, { passive: true });
    tick();
    const mo = new MutationObserver(() => setT(currentTheme()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { removeEventListener('scroll', on); mo.disconnect(); };
  }, [page]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); tog.current?.focus(); } };
    const out = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    addEventListener('keydown', key);
    addEventListener('pointerdown', out);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out); };
  }, [open]);

  const go = (id: Id) => (e: React.MouseEvent) => {
    setOpen(false);
    if (page !== 'home' || id !== 'work') return;
    const el = document.getElementById('work');
    if (!el) return;
    e.preventDefault();
    const l = (window as Window & { __lenis?: { scrollTo: (t: HTMLElement, o: object) => void } }).__lenis;
    if (l) l.scrollTo(el, { offset: -32, duration: 1.2 }); else el.scrollIntoView({ behavior: 'smooth' });
  };
  const pick = (t: 'light' | 'dark') => (e: React.MouseEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setTheme(t, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };
  const toTop = () => {
    const l = (window as Window & { __lenis?: { scrollTo: (t: number, o: object) => void } }).__lenis;
    if (l) l.scrollTo(0, { duration: 1.2 }); else scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reading = page === 'case';
  return (
    <>
      <div className="isl-fade" aria-hidden="true" />
      <nav ref={box} className={`isl${reading ? ' ruler' : ''}${mini && !open && !reading ? ' mini' : ''}${open ? ' open' : ''}`} aria-label="Site">
        <div className="isl-bg" aria-hidden="true" />
        <div className="isl-bar" inert={open}>
          {reading ? (
            <>
              <a className="isl-x" href="/" aria-label="Close, back to work"><Icon k="x" /></a>
              <button type="button" className="isl-rule" aria-label={`${Math.round(read * 100)}% read, back to top`} onClick={toTop}>
                {Array.from({ length: TICKS }, (_, i) => <i key={i} className={i / (TICKS - 1) <= read ? 'on' : ''} style={{ height: i % 5 === 0 ? 14 : 8 }} />)}
              </button>
            </>
          ) : IDS.map((id) => (
            <a key={id} href={HREF[id]} onClick={go(id)} className={`isl-tab${here === id ? ' on' : ''}`} aria-current={here === id ? 'page' : undefined}>
              <span className="isl-t">{LABEL[id]}</span>
              <span className="isl-i"><Icon k={id} /></span>
              <span className="isl-tip" aria-hidden="true">{LABEL[id]}</span>
            </a>
          ))}
          <button ref={tog} type="button" className="isl-tog" aria-expanded={open} aria-controls="isl-panel" aria-label="Open menu" onClick={() => setOpen(true)}>
            <Icon k="chev" />
          </button>
        </div>
        <div className="isl-panel" id="isl-panel" inert={!open}>
          <div className="isl-seg" role="group" aria-label="Theme">
            <i style={{ translate: theme === 'light' ? '100% 0' : '0 0' }} aria-hidden="true" />
            <button type="button" aria-pressed={theme === 'dark'} onClick={pick('dark')}><Icon k="moon" />Dark</button>
            <button type="button" aria-pressed={theme === 'light'} onClick={pick('light')}><Icon k="sun" />Light</button>
          </div>
          <ul>
            {IDS.map((id) => (
              <li key={id}><a href={HREF[id]} onClick={go(id)} className={here === id && !reading ? 'on' : ''}><Icon k={id} />{LABEL[id]}</a></li>
            ))}
            <li><a href={RESUME} target="_blank" rel="noopener" onClick={() => setOpen(false)}><Icon k="resume" />Resume</a></li>
          </ul>
        </div>
      </nav>
    </>
  );
}
