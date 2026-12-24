import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import Island from '@/components/Island';

export const metadata: Metadata = { title: 'Page not found | Sanyam Sharma' };

export default function NotFound() {
  return (
    <>
      <div className="sheet page">
        <header className="logo-row"><a className="logo" href="/" aria-label="Sanyam Sharma, home">Sanyam Sharma</a></header>
        <main id="main" className="col lost">
          <h1 className="h">This page isn’t here</h1>
          <p>The link may be old, or it has a typo in it. Everything else still stands.</p>
          <div className="hero-acts"><a className="film-btn" href="/#work">See the work</a><a className="film-btn" href="/playground">Playground</a></div>
        </main>
      </div>
      <Footer />
      <Island page="home" />
    </>
  );
}
