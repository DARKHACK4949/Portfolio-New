/* A preview of the opening on the real homepage. Not linked from anywhere. */
import type { Metadata } from 'next';
import { CHAPTERS } from '@/data/chapters';
import { INTRO_ALWAYS } from '@/lib/intro';
import Carousel from '@/components/Carousel';
import PlayRing from '@/components/PlayRing';
import Footer from '@/components/Footer';
import Island from '@/components/Island';
import Hero from '@/components/Hero';
import Opening from '@/components/Opening';

export const metadata: Metadata = { title: 'Opening 2 (preview) | Sanyam Sharma', robots: { index: false, follow: false } };

export default function IntroPreview2() {
  return (
    <div className="home">
      <script dangerouslySetInnerHTML={{ __html: INTRO_ALWAYS }} />
      <Opening />
      <div className="sheet">
        <header className="logo-row"><a className="logo" href="/intro-preview-2" aria-label="Sanyam Sharma, home">Sanyam Sharma</a></header>
        <main id="main">
          <Hero />
          <section className="work" id="work" aria-labelledby="work-h">
            <div className="col work-h"><h2 id="work-h">Latest Work</h2></div>
            <Carousel c={CHAPTERS[0]} label="Psquare" role="Product Designer" />
            <Carousel c={CHAPTERS[1]} label="Design systems" role="At Psquare, and my own" />
          </section>
        </main>
      </div>
      <section className="play" id="playground"><PlayRing /></section>
      <Footer />
      <Island page="home" />
    </div>
  );
}
