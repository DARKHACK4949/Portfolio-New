/* A preview of the new About page. Not linked from anywhere and hidden from search until it replaces /about. */
import type { Metadata } from 'next';
import Story, { type Part } from '@/components/Story';
import LineSign from '@/components/LineSign';
import Footer from '@/components/Footer';
import Island from '@/components/Island';

export const metadata: Metadata = { title: 'About (preview) | Sanyam Sharma', robots: { index: false, follow: false } };

const PARTS: Part[] = [
  { h: 'Home', p: 'I’m Sanyam. I’m from Himachal and I live in Chandigarh now, for work. When I’m back in the hills I usually have a camera with me, and the hills are most of what I shoot.', src: '/media/portrait.webp', alt: 'Sanyam in the Himachal hills, in a black hoodie', pos: '50% 30%', sub: 'Me, back home' },
  { h: 'Engineering', p: 'I studied computer science before design. It’s why I still ask what happens under a screen: where the data comes from, what can fail, and what someone sees when it does.', src: '/media/hills.webp', alt: 'A river running down a green valley in the hills', pos: '50% 62%', sub: 'The valley below home' },
  { h: 'Design', p: 'At Psquare I design sales and service tools for elevator companies, and an operations platform for architecture firms. On the side I’m building ERA, a design system where three brands share one set of components.', src: '/media/photos/p1.webp', alt: 'Snow peaks above a forested ridge', pos: '50% 100%', sub: 'Snow above the ridge' },
];
const HABITS = [
  { h: 'I read what’s there before I draw anything new', p: 'Three products had no design system. I put every main button on one board and found twelve versions of the same thing. Each product now has its own system, 268 variables in each, all built the same way.', href: '/work/psquare-ds', to: 'Three products, three systems', img: ['/media/case/psds_audit.webp'], alt: 'Twelve primary buttons from three products on one board', cls: 'audit' },
  { h: 'I’ll set aside work that’s already built', p: 'My first version of the Psquare site was finished, and the client and my boss liked it. I thought it read like every other company site, so I made the case for starting again.', href: '/work/psquare-web', to: 'Psquare Company website', img: ['/media/case/psqweb-v1-hero.webp', '/media/case/psqweb-light-hero.webp'], alt: 'The first version of the Psquare site, and the one that replaced it', cls: 'two' },
  { h: 'I design for the bad day too', p: 'In a lift service app, the screen that matters most is the one for somebody stuck between floors. It’s one big button you press and hold, and then it tells you who is coming.', href: '/work/sline-services', to: 'Sline Services', img: ['/media/case/trio-2.webp'], alt: 'The Sline client app: finding help, the emergency button, and the technician on the way', cls: 'phones' },
];
const WORK: [string, string][] = [['UX/UI Designer and Design Systems Specialist, Psquare', 'May 2025 to now'], ['Freelance Product Designer', 'Apr 2023 to Sep 2025'], ['B.E. Computer Science and Engineering, Chandigarh University', '2021 to 2025']];

export default function AboutPreview() {
  return (
    <>
      <div className="sheet page wide">
        <header className="logo-row"><a className="logo" href="/" aria-label="Sanyam Sharma, home">Sanyam Sharma</a></header>
        <main id="main" className="ab col">
          <h1 className="u-reveal">Where I grew up in Himachal, the old houses go stone, then wood, then stone again.</h1>
          <figure className="ab-open u-reveal"><img src="/media/photos/p3.webp" alt="A hill village with an old temple tower, under snow mountains" fetchPriority="high" /><figcaption className="ab-sub">A temple village under the snow</figcaption></figure>
          <div className="ab-why u-reveal">
            <p>No mortar. Some have stood through earthquakes for over a hundred years.</p>
            <p>I think about products the same way. <b>The screen is the part you see. The system under it is why it holds.</b></p>
          </div>

          <Story parts={PARTS} />

          <h2 className="ab-h u-reveal">How I work</h2>
          <div className="ab-stack">
            {HABITS.map((h, i) => (
              <article className="ab-card" key={h.h} style={{ '--i': i } as React.CSSProperties}>
                <div className="ab-say"><h3>{h.h}</h3><p>{h.p}</p><a href={h.href}>{h.to}</a></div>
                <div className={`ab-proof ${h.cls}`}>{h.img.map((s, k) => <img key={s} src={s} alt={k ? '' : h.alt} loading="lazy" />)}</div>
              </article>
            ))}
          </div>

          <div className="ab-cv">
            <h2 className="ab-h u-reveal">Work and education</h2>
            <ul className="rows">{WORK.map(([r, d]) => <li key={r} className="u-reveal"><span>{r}</span><span>{d}</span></li>)}</ul>
          </div>
          <LineSign />
        </main>
      </div>
      <Footer />
      <Island page="about" />
    </>
  );
}
