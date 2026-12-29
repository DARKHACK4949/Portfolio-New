import { CHAPTERS } from '@/data/chapters';
import Carousel from '@/components/Carousel';
import PlayRing from '@/components/PlayRing';
import CaseSheet from '@/components/CaseSheet';
import Footer from '@/components/Footer';
import Island from '@/components/Island';
import Hero from '@/components/Hero';
import Opening from '@/components/Opening';
import { INTRO, RING } from '@/lib/intro';

export default function Home() {
  return (
    <div className="home">
      <script dangerouslySetInnerHTML={{ __html: INTRO + RING }} />
      <Opening />
      <div className="sheet">
        <header className="logo-row"><a className="logo" href="/" aria-label="Sanyam Sharma, home">Sanyam Sharma</a></header>
        <main id="main">
          <Hero />
          <section className="work" id="work" aria-labelledby="work-h">
            <div className="col work-h"><h2 id="work-h">Latest Work</h2></div>
            <Carousel c={CHAPTERS[0]} label="Psquare" role="Product Designer" />
            <Carousel c={CHAPTERS[1]} label="Design systems" role="At Psquare, and my own" />
          </section>
        </main>
      </div>
      <section className="play" id="playground" aria-labelledby="play-h">
        <PlayRing />
      </section>
      <Footer />
      <Island page="home" />
      <CaseSheet />
    </div>
  );
}
