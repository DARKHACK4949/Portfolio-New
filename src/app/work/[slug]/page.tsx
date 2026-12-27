import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CASES, ORDER, type CaseStudy, type Media } from '@/data/cases';
import { CHAPTERS } from '@/data/chapters';
import Island from '@/components/Island';
import Footer from '@/components/Footer';
import { Screen, Trio } from '@/components/Figs';
import HeroFilm from '@/components/HeroFilm';
import FilmButton from '@/components/FilmButton';

/* Inside the homepage sheet: the sheet supplies the chrome, so the page hands home links and Esc back to it. */
const IN_SHEET = `{if(self!==top&&/[?&]sheet/.test(location.search)){document.documentElement.classList.add('in-sheet');const say=m=>parent.postMessage(m,location.origin);addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('.isl.open,dialog[open]'))say({sheet:'close'})});document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank')return;const h=a.getAttribute('href');if(h==='/'||h.startsWith('/#')){e.preventDefault();say(h==='/'||h==='/#top'?{sheet:'close'}:{sheet:'home',to:h})}else if(h.startsWith('/work/')&&!h.includes('?')){e.preventDefault();location.replace(h+'?sheet')}else if(h==='/playground'||h==='/about'){e.preventDefault();top.location.href=h}})}}`;

export function generateStaticParams() { return ORDER.map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = CASES[slug];
  return c ? { title: `${c.title || c.n} | Sanyam Sharma`, description: c.one.slice(0, 180) } : {};
}

function Ink({ t }: { t: string }) {
  return <>{t.split(/(\*\*[^*]+\*\*)/).map((x, i) => (x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : x))}</>;
}

function Fig({ m, name }: { m: Media; name: string }) {
  if (m.t === 'web') return <figure className="fig"><Screen src={m.src!} cap={m.cap} /><figcaption>{m.cap}</figcaption></figure>;
  if (m.t === 'phones') return <figure className="fig">{m.img ? <Trio src={m.img} cap={m.cap} /> : <div className="fig-ph">{(m.src || []).map((s) => <img key={s} src={s} alt="" loading="lazy" />)}</div>}<figcaption>{m.cap}</figcaption></figure>;
  return <figure className="fig"><div className="fig-slot">{name}</div><figcaption>{m.cap}</figcaption></figure>;
}

function Hero({ c, slug }: { c: CaseStudy; slug: string }) {
  const film = CHAPTERS.flatMap((x) => x.slides).find((x) => x.slug === slug)?.film; // the same film its card plays on the home page
  if (film) return <HeroFilm src={`/media/films/${film}`} name={c.title || c.n} />;
  if (!c.mac) return <figure className="hero-m">{c.cover ? <img src={c.cover} alt="" decoding="async" fetchPriority="high" /> : null}</figure>;
  /* the devices stand in a lit space in the project's own colour, with room around them */
  return <figure className="hero-m set" data-duo={c.phone ? '' : undefined} style={{ '--tint': c.tint } as CSSProperties}><img className="mac" src={c.mac} alt="" decoding="async" fetchPriority="high" />{c.phone && <img className="pho" src={c.phone} alt="" decoding="async" />}</figure>;
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CASES[slug];
  if (!c) notFound();
  const i = ORDER.indexOf(slug), nextSlug = ORDER[(i + 1) % ORDER.length], next = CASES[nextSlug];
  return (
    <div className="case-wrap">
      <script dangerouslySetInnerHTML={{ __html: IN_SHEET }} />
      <div className="sheet case-sheet">
        <main id="main" className="case col">
          <h1 className="h">{c.title || c.n}</h1>
          <p className="case-by">{c.tag || `Case study · ${c.k}`}</p>
          <Hero c={c} slug={slug} />
          {(c.film || c.link) && <div className="hero-acts">
            {c.film && <FilmButton src={c.film} />}
            {c.link && <a className="film-btn" href={c.link[0]} target="_blank" rel="noopener">{c.link[1]}<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M6 14l8-8M7.5 6H14v6.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></a>}
          </div>}
          <dl className="facts">
            {c.facts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>
          {c.story ? c.story.map((b) => (
            <section className="beat" key={b.h}>
              {b.label && <p className="kick">{b.label}</p>}
              <h2 className="h">{b.h}</h2>
              <p><Ink t={b.b} /></p>
              {b.done && <ul className="res">{b.done.map(([k, d]) => <li key={k}><b>{k}</b> {d}</li>)}</ul>}
              {b.media?.map((m) => <Fig key={m.cap} m={m} name={c.n} />)}
            </section>
          )) : (
            <>
              <section className="beat"><p>{c.one}</p></section>
              {c.s.map((s) => (
                <section className="beat" key={s.h}>
                  <h2 className="h">{s.h}</h2>
                  {s.lead && <p>{s.lead}</p>}
                  {s.items && <ul className="pts">{s.items.map(([t, d]) => <li key={t}><b>{t}.</b> {d}</li>)}</ul>}
                  {s.media?.map((m) => <Fig key={m.cap} m={m} name={c.n} />)}
                </section>
              ))}
            </>
          )}
          <a className="next" href={`/work/${nextSlug}`}><span>Next</span><b>{next.title || next.n}</b></a>
        </main>
      </div>
      <Footer />
      <Island page="case" />
    </div>
  );
}
