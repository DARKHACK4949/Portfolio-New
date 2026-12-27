'use client';
/* Every Playground piece in one place. Each is loaded only when someone reaches for it; until then its tile is a
   still picture of the piece at rest. */
import dynamic from 'next/dynamic';
import type { ComponentType, RefObject } from 'react';
import type { Piece } from '@/data/chapters';

export type PieceProps = {
  live?: boolean;                               // the playable one, on the stage
  say?: (text: string) => void;                 // the line under the piece
  act?: RefObject<(() => void) | null>;         // what the extra button does, for pieces that have one
  from?: HTMLElement | null;                    // the tile it was opened from
};
type Def = { C: ComponentType<PieceProps>; act?: string; dark?: boolean; app?: boolean }; // app: a screen of Pahad, on a phone
const all: (() => Promise<unknown>)[] = [];
const load = (f: () => Promise<{ default: ComponentType<PieceProps> }>) => { all.push(f); return dynamic(f, { ssr: false }); };
/* once the page is quiet, fetch the ones on show so they open without a gap */
export const fetchOpen = (k: Piece) => { new Image().src = `/media/play/open/${k}${innerWidth <= 700 ? '-m' : ''}.webp`; };
export const warmUp = (names: Piece[]) => { const n = names.length, go = () => { if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return; names.forEach(fetchOpen); return all.slice(0, n).reduce<Promise<unknown>>((a, f) => a.then(f).catch(() => {}), Promise.resolve()); }; const idle = () => { if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500); }; if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true }); };

export const PIECES: Record<Piece, Def> = {
  dial: { C: load(() => import('./Dial')), act: 'Now' },
  weight: { C: load(() => import('./Weight')), app: true },
  ahead: { C: load(() => import('./Ahead')), app: true },
  undo: { C: load(() => import('./Undo')), app: true },
  split: { C: load(() => import('./Split')), app: true },
  peek: { C: load(() => import('./Peek')), app: true },
  fit: { C: load(() => import('./Fit')), act: 'Compare' },
  shade: { C: load(() => import('./Shade')), act: 'New word' },
  snooze: { C: load(() => import('./Snooze')), act: 'Bring them back' },
  looks: { C: load(() => import('./Looks')), act: 'Next' },
  closer: { C: load(() => import('./Closer')) },
  glass: { C: load(() => import('./Glass')), act: 'Keep it clear' },
  pass: { C: load(() => import('./Pass')), act: 'Flip' },
  sos: { C: load(() => import('./Sos')) },
  brands: { C: load(() => import('./Brands')), act: 'Next' },
  lead: { C: load(() => import('./Lead')) },
  lift: { C: load(() => import('./LiftPad')) },
  paper: { C: load(() => import('./Paper')), act: 'New note' },
  cord: { C: load(() => import('./Cord')), dark: true },
};

export function Still({ p, tall, wide, now, wait }: { p: Piece; tall?: boolean; wide?: boolean; now?: boolean; wait?: boolean }) {
  const src = (d = '') => `/media/play/${p}${tall ? '-tall' : wide ? '-wide' : ''}${d}.webp`;
  if (wait) return null;
  return <>
    <img className={`still${PIECES[p].dark ? ' day' : ''}`} src={src()} alt="" loading={now ? 'eager' : 'lazy'} decoding="async" draggable={false} />
    {PIECES[p].dark && <img className="still night" src={src('-dark')} alt="" loading={now ? 'eager' : 'lazy'} decoding="async" draggable={false} />}
  </>;
}
