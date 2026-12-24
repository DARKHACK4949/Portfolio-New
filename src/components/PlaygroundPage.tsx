import PlaygroundView from '@/components/PlaygroundView';
import Footer from '@/components/Footer';
import Island from '@/components/Island';

export default function PlaygroundPage({ start }: { start?: string }) {
  return (
    <div className="wide">
      <div className="sheet page">
      <header className="logo-row"><a className="logo" href="/" aria-label="Sanyam Sharma, home">Sanyam Sharma</a></header>
      <main id="main"><h1 className="sr">Playground</h1><PlaygroundView start={start} /></main>
      </div>
      <Footer />
      <Island page="playground" />
    </div>
  );
}
