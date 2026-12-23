/* The work on the homepage, grouped the way it happened: one chapter per place.
   Each slide uses its project's own card tint. Screens are placeholders until the real crops are ready. */

export type Shape = 'web' | 'phone' | 'duo' | 'system';

export type Slide = {
  slug?: string;          // case study it opens, when there is one
  href?: string;          // or an outside link
  name: string;
  kind: 'Case study' | 'Live site' | 'Storybook';
  t: string;              // the project's tint, the same one its card uses (data-t in home.css)
  shape: Shape;           // what the placeholder screen looks like
  tone?: 'dark';          // dark placeholder screen
  film?: string;          // the card's film, in /media/films (mp4 + webp still); replaces the placeholder
};

export type Chapter = { id: string; who: string; role: string; slides: Slide[] };

export const CHAPTERS: Chapter[] = [
  {
    id: 'psquare',
    who: 'Psquare',
    role: 'Products, 2025 to now',
    slides: [
      { slug: 'sline-sales', name: 'Sline Sales', kind: 'Case study', t: 'sales', shape: 'web', film: 'sales' },
      { slug: 'sline-services', name: 'Sline Services', kind: 'Case study', t: 'services', shape: 'web', film: 'services' },
      { slug: 'arcgrow', name: 'ArcGrow', kind: 'Case study', t: 'arcgrow', shape: 'web', film: 'arcgrow' },
      { slug: 'psquare-web', name: 'Psquare website', kind: 'Case study', t: 'psqweb', shape: 'web', tone: 'dark' },
      { slug: 'slinetech', name: 'Sline Tech', kind: 'Case study', t: 'slinetech', shape: 'web', tone: 'dark' },
    ],
  },
  {
    id: 'systems',
    who: 'Design systems',
    role: 'At Psquare, and my own',
    slides: [
      { slug: 'psquare-ds', name: 'Three products, three systems', kind: 'Case study', t: 'psds', shape: 'web', film: 'systems' },
      { slug: 'era', name: 'ERA', kind: 'Case study', t: 'era', shape: 'web', film: 'era' },
      { href: 'https://darkhack4949.github.io/Era-Design-Foundation-Story-book/', name: 'ERA Storybook', kind: 'Storybook', t: 'era', shape: 'web', film: 'storybook' },
    ],
  },
];

/* Playground: small interactions pulled out of the products and this site.
   A tile with a `piece` is the real thing and opens to be played with; the rest are placeholders for now. */
export type Play = { name: string; from: string; t: string; shape: Shape; size?: 'w' | 't'; piece?: 'lift' };

export const PLAY: Play[] = [
  { name: 'Lift to the hills', from: 'Made for the Playground', t: 'sales', shape: 'web', piece: 'lift' },
  { name: 'Hold for SOS', from: 'Sline Services', t: 'services', shape: 'phone', size: 't' },
  { name: 'Brand switch', from: 'ERA', t: 'era', shape: 'system' },
  { name: 'Dragging a lead', from: 'Sline Sales', t: 'sales', shape: 'web', size: 'w' },
  { name: 'Chat into tasks', from: 'ArcGrow', t: 'arcgrow', shape: 'phone', size: 't' },
  { name: 'Hello, in layers', from: 'This site', t: 'psqweb', shape: 'web' },
  { name: 'Theme switch', from: 'This site', t: 'slinetech', shape: 'web', size: 'w' },
  { name: 'Spare parts bag', from: 'Sline Services', t: 'services', shape: 'phone' },
];
