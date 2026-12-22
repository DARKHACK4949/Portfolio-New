import { CHAPTERS } from '@/data/chapters';
import Carousel from '@/components/Carousel';
import PlayRing from '@/components/PlayRing';
import CaseSheet from '@/components/CaseSheet';
import Footer from '@/components/Footer';
import Island from '@/components/Island';

export default function Home() {
  return (
    <>
      <div className="sheet">
        <header className="logo-row"><a className="logo" href="/" aria-label="Sanyam Sharma, home">Sanyam Sharma</a></header>
        <main id="main">
          <section className="intro col">
            <h1 className="intro-t u-reveal">I&apos;m Sanyam Sharma</h1>
            <p className="intro-d u-reveal">A product designer who designs products and the design systems underneath them, with a love for prototyping and the small details.</p>
            <p className="intro-c u-reveal"><span>Currently designing</span> <b className="chip">@ Psquare</b> <span>From the hills</span> <b className="chip">@ Himachal</b></p>
          </section>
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
    </>
  );
}
