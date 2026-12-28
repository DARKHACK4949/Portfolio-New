import type { Metadata } from 'next';
import AboutPhotos from '@/components/AboutPhotos';
import Signature from '@/components/Signature';
import SigReveal from '@/components/SigReveal';
import Footer from '@/components/Footer';
import Island from '@/components/Island';

export const metadata: Metadata = { title: 'About | Sanyam Sharma', description: 'Product designer at Psquare. From Himachal, trained as a computer science engineer.' };

const WORK: [string, string][] = [
  ['UX/UI Designer and Design Systems Specialist @ Psquare', 'May 2025 - Present'],
  ['Freelance Product Designer', 'Apr 2023 - Sep 2025'],
];
const EDU: [string, string][] = [['B.E. Computer Science and Engineering @ Chandigarh University', '2021 - 2025']];

function Rows({ rows }: { rows: [string, string][] }) {
  return <ul className="rows">{rows.map(([r, d]) => <li key={r} className="u-reveal"><span>{r}</span><span>{d}</span></li>)}</ul>;
}

export default function About() {
  return (
    <>
      <div className="sheet page">
      <header className="logo-row"><a className="logo" href="/" aria-label="Sanyam Sharma, home">Sanyam Sharma</a></header>
      <main id="main" className="about">
        <AboutPhotos />
        <article className="col about-t">
          <h1 className="h u-reveal">Hey, I’m Sanyam Sharma</h1>
          <p className="u-reveal">I’m a product designer. I design <b>products, and the design systems under them</b>, and I like to build a rough version before I write a spec. I trained as a <b>computer science engineer</b> before I moved into design.</p>
          <p className="u-reveal">Where I grew up in <b>Himachal</b>, the old houses go stone, then wood, then stone again, with no mortar, and some have stood through earthquakes for over a hundred years. <b>That’s how I like to design</b>: each layer doing its job, so the whole thing holds.</p>
          <p className="u-reveal">I’m currently designing products at <b>Psquare</b>: elevator sales and service tools, AI interiors and the systems under them. On the side, I’m building <b>ERA</b>, my own design system.</p>
          <p className="u-reveal">I like to explore through <b>photography</b>, <b>the hills back home</b> and <b>making small tools</b>.</p>
          <div className="h-row u-reveal"><h2 className="h">Work</h2><a className="cv" href="/media/Sanyam_Sharma_Resume.pdf?v=4" target="_blank" rel="noopener">Resume</a></div>
          <Rows rows={WORK} />
          <h2 className="h u-reveal">Education</h2>
          <Rows rows={EDU} />
          <div className="sig-wrap"><Signature /></div>
        </article>
      </main>
      </div>
      <Footer />
      <Island page="about" />
      <SigReveal />
    </>
  );
}
