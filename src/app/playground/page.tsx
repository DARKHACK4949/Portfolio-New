import type { Metadata } from 'next';
import PlaygroundView from '@/components/PlaygroundView';
import Footer from '@/components/Footer';
import Island from '@/components/Island';

export const metadata: Metadata = { title: 'Playground — Sanyam Sharma', description: 'Small interactions from the products Sanyam designs and from this site.' };

export default function Playground() {
  return (
    <div className="wide">
      <div className="sheet page">
      <header className="logo-row"><a className="logo" href="/" aria-label="Sanyam Sharma, home">Sanyam Sharma</a></header>
      <main id="main"><h1 className="sr">Playground</h1><PlaygroundView /></main>
      </div>
      <Footer />
      <Island page="playground" />
    </div>
  );
}
