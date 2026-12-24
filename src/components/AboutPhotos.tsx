'use client';
/* About: the photos as a cover flow. The one facing you is in colour in a white frame; the rest
   wait on either side printed in dots, which close up into the photo when it turns to face you. */
import CoverFlow from './CoverFlow';
import DotPhoto from './DotPhoto';

const PICS = [
  { src: '/media/hills.webp', alt: 'A river running down a green valley in the hills', pos: '50% 62%', sub: 'The valley below home' },
  { src: '/media/photos/p1.webp', alt: 'Snow peaks above a forested ridge', pos: '50% 62%', sub: 'Snow above the ridge' },
  { src: '/media/photos/p2.webp', alt: 'Orchard trees in evening light below the mountains', pos: '50% 55%', sub: 'Orchards in the evening' },
  { src: '/media/portrait.webp', alt: 'Sanyam in the Himachal hills, in a black hoodie', pos: '50% 30%', sub: 'Me, back home' },
  { src: '/media/photos/p3.webp', alt: 'A hill village with a temple tower under snow mountains', pos: '50% 70%', sub: 'A temple village under the snow' },
  { src: '/media/photos/p5.webp', alt: 'Prayer flags over a mountain valley', pos: '50% 40%', sub: 'Prayer flags over the valley' },
  { src: '/media/photos/p6.webp', alt: 'Evening clouds over the hills', pos: '50% 85%', sub: 'I shoot mostly the hills' },
];

export default function AboutPhotos() {
  return (
    <CoverFlow cls="cf-photos" items={PICS} w={220} h={280} step={34} first={3} every={4500} label={(p) => p.alt}
      render={(p, on) => <DotPhoto src={p.src} pos={p.pos} on={on} />}
      below={(p) => <span className="cf-sub">{p.sub}</span>} />
  );
}
