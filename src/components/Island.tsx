'use client';
/* The floating island, as on David's site. Work, Playground and About as labels at the top of a page;
   once you are reading it shrinks to icons with tooltips. The arrows grow it into a panel with the
   theme switch, the same three places and the resume. Inside a case study it becomes a reading ruler.
   Motion is the iOS sheet curve throughout, and every state can be interrupted. */
import { useEffect, useRef, useState } from 'react';
import { currentTheme, setTheme } from '@/lib/theme';
import { StackIcon, SparkleIcon, MountainsIcon, ReadCvLogoIcon, SunIcon, MoonIcon, CaretUpDownIcon, XIcon } from '@phosphor-icons/react';

type Id = 'work' | 'playground' | 'about';
const HREF: Record<Id, string> = { work: '/#work', playground: '/playground', about: '/about' };
const LABEL: Record<Id, string> = { work: 'Work', playground: 'Playground', about: 'About' };
const IDS: Id[] = ['work', 'playground', 'about'];
const RESUME = '/media/Sanyam_Sharma_Resume.pdf';
const TICKS = 40;

/* Phosphor icons: one family, one stroke weight. The current place is filled. */
/* Work is layers (built in layers), Playground a spark, About the hills back home */
const ICONS = { work: StackIcon, playground: SparkleIcon, about: MountainsIcon, resume: ReadCvLogoIcon, sun: SunIcon, moon: MoonIcon, chev: CaretUpDownIcon, x: XIcon };
function Icon({ k, on }: { k: keyof typeof ICONS; on?: boolean }) {
  const C = ICONS[k];
  return <C size={18} weight={on ? 'fill' : 'regular'} aria-hidden="true" />;
}

export default function Island({ page }: { page: 'home' | Id | 'case' }) {
  const [mini, setMini] = useState(false);
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState<Id>(page === 'home' || page === 'case' ? 'work' : page);
  const [theme, setT] = useState<'light' | 'dark'>('light');
  const [read, setRead] = useState(0);
  /* first arrival: the island rises as a capsule of icons, settles, then widens and its labels arrive.
     It plays on a fresh load or a refresh, after the page says it is ready (the hero, or later the preloader).
     Moving between pages keeps the island where it is, so it does not replay. */
  const [enter, setEnter] = useState<'pre' | 'rise' | 'done'>('pre');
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
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    let seen = false; try { seen = sessionStorage.getItem('isl-in') === '1'; sessionStorage.setItem('isl-in', '1'); } catch { /* storage off */ }
    if (still || document.documentElement.classList.contains('isl-seen') || (seen && nav?.type !== 'reload')) { setEnter('done'); return; }
    const timers: ReturnType<typeof setTimeout>[] = [];
    const go = () => {
      const lead = page === 'home' ? 700 : 120; // on the home page it lands as the hero finishes drawing
      timers.push(setTimeout(() => setEnter('rise'), lead));
      timers.push(setTimeout(() => setEnter('done'), lead + 520));
    };
    const w = window as Window & { __siteReady?: boolean };
    if (page !== 'home' || w.__siteReady) go(); else addEventListener('site:ready', go, { once: true });
    timers.push(setTimeout(() => { if (!w.__siteReady) setEnter('done'); }, 4000)); // never leave the nav hidden
    return () => { timers.forEach(clearTimeout); removeEventListener('site:ready', go); };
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
      <nav ref={box} className={`isl${reading ? ' ruler' : ''}${(mini || enter === 'rise') && !open && !reading ? ' mini' : ''}${open ? ' open' : ''}${enter === 'pre' ? ' pre' : ''}`} aria-label="Site">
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
              <span className="isl-i"><Icon k={id} on={here === id} /></span>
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
            <button type="button" aria-pressed={theme === 'dark'} onClick={pick('dark')}><span className="isl-ti"><Icon k="moon" on={theme === 'dark'} /></span>Dark</button>
            <button type="button" aria-pressed={theme === 'light'} onClick={pick('light')}><span className="isl-ti"><Icon k="sun" on={theme === 'light'} /></span>Light</button>
          </div>
          <ul>
            {IDS.map((id, i) => (
              <li key={id} style={{ '--i': i + 1 } as React.CSSProperties}><a href={HREF[id]} onClick={go(id)} className={here === id && !reading ? 'on' : ''}><Icon k={id} on={here === id && !reading} />{LABEL[id]}</a></li>
            ))}
            <li style={{ '--i': 4 } as React.CSSProperties}><a href={RESUME} target="_blank" rel="noopener" onClick={() => setOpen(false)}><Icon k="resume" />Resume</a></li>
          </ul>
        </div>
      </nav>
    </>
  );
}
