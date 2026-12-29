/* The work on the homepage, grouped the way it happened: one chapter per place.
   Each slide uses its project's own card tint. Every card plays its own short film. */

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
      { slug: 'psquare-web', name: 'Psquare website', kind: 'Case study', t: 'psqweb', shape: 'web', film: 'psqweb' },
      { slug: 'slinetech', name: 'Sline Tech', kind: 'Case study', t: 'slinetech', shape: 'web', film: 'slinetech' },
    ],
  },
  {
    id: 'systems',
    who: 'Design systems',
    role: 'At Psquare, and my own',
    slides: [
      { slug: 'blast-radius', name: 'Blast Radius', kind: 'Case study', t: 'blast', shape: 'web', film: 'blast' },
      { slug: 'psquare-ds', name: 'Three products, three systems', kind: 'Case study', t: 'psds', shape: 'web', film: 'systems' },
      { slug: 'era', name: 'ERA', kind: 'Case study', t: 'era', shape: 'web', film: 'era' },
      { href: 'https://sanyamdesign.github.io/Era-Design-Foundation-Story-book/', name: 'ERA Storybook', kind: 'Storybook', t: 'era', shape: 'web', film: 'storybook' },
    ],
  },
];

/* Playground: twelve small ideas, each one answering a single everyday problem. All of them can be played with.
   The home page ring steps through them five at a time, so if the number changes keep it off multiples of 5. */
export type Piece = 'dial' | 'weight' | 'ahead' | 'peek' | 'undo' | 'split' | 'fit' | 'shade' | 'snooze' | 'looks' | 'closer' | 'glass';
export type Play = { name: string; from: string; piece: Piece };

export const PLAY: Play[] = [
  { name: 'Day dial', from: 'Made for fun', piece: 'dial' },
  { name: 'The weight of money', from: 'Pahad, a money app', piece: 'weight' },
  { name: 'Just enough frost', from: 'Liquid glass', piece: 'glass' },
  { name: 'Always readable', from: 'For any colour', piece: 'shade' },
  { name: 'Pull for later', from: 'Notifications', piece: 'snooze' },
  { name: 'Drag to next month', from: 'Pahad, a money app', piece: 'ahead' },
  { name: 'Say it shorter', from: 'Words that fit', piece: 'fit' },
  { name: 'Only you can see', from: 'Pahad, a money app', piece: 'peek' },
  { name: 'Pull it back', from: 'Pahad, a money app', piece: 'undo' },
  { name: 'Fair split', from: 'Pahad, a money app', piece: 'split' },
  { name: 'Six looks, one card', from: 'ERA', piece: 'looks' },
  { name: 'Look closer', from: 'A calendar', piece: 'closer' },
];
