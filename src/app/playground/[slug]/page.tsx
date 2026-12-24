import type { Metadata } from 'next';
import { PLAY } from '@/data/chapters';
import { NOTES, bySlug, slugOf } from '@/data/notes';
import PlaygroundPage from '@/components/PlaygroundPage';

/* one address per piece: the Playground with that piece already open */
export function generateStaticParams() { return PLAY.map((p) => ({ slug: slugOf(p) })); }
export const dynamicParams = false;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = bySlug((await params).slug); return p ? { title: `${p.name} | Sanyam Sharma`, description: NOTES[p.piece]?.p[0] } : {};
}
export default async function Piece({ params }: { params: Promise<{ slug: string }> }) { return <PlaygroundPage start={(await params).slug} />; }
