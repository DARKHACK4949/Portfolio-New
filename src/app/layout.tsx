import type { Metadata, Viewport } from 'next';
import Smooth from '@/components/Smooth';
import '@/styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://sanyam.space'),
  title: 'Sanyam Sharma, Product Designer',
  description: 'Sanyam Sharma, product designer at Psquare. Products on the surface, design systems underneath.',
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  openGraph: { type: 'website', url: 'https://sanyam.space/', title: 'Sanyam Sharma, Product Designer', images: ['/media/og.png'] },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/* the saved theme, or the system one, before anything paints. A project opened over the page takes the page's theme: inside a frame the
   browser reports the frame's own colour scheme instead of the system's */
const THEME = `try{if(sessionStorage.getItem('isl-in')==='1'&&(performance.getEntriesByType('navigation')[0]||{}).type!=='reload')document.documentElement.classList.add('isl-seen')}catch(x){}addEventListener('pagereveal',function(e){try{if(e.viewTransition&&window.navigation&&navigation.activation&&navigation.activation.navigationType==='traverse')e.viewTransition.types.add('back')}catch(x){}});{let s=null;try{if(self!==top){s=parent.document.documentElement.getAttribute('data-theme');addEventListener('storage',function(e){if(e.key==='theme'&&e.newValue)document.documentElement.setAttribute('data-theme',e.newValue)})}}catch(e){}try{s=s||localStorage.getItem('theme')}catch(e){}document.documentElement.setAttribute('data-theme',s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <meta name="theme-color" content="#FFFFFF" id="tc" />
        <link rel="preload" href="/fonts/geist-latin-wght.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/faculty-glyphic-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <Smooth />
      </body>
    </html>
  );
}
