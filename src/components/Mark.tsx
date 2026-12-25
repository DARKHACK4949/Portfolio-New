'use client';
import { useEffect, useId, useState } from 'react';
import { MARKS, boxOf, pathsOf, slices } from '@/lib/mark';
export default function Mark({ v }: { v: number }) {
  const m = MARKS[v], b = boxOf(m), id = useId();
  return (
    <svg viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} aria-hidden="true">
      {m.kind === 'disc' ? (<><mask id={id}><rect width="100" height="100" fill="#fff" /><path d={pathsOf(m)[0]} fill="#000" /></mask>
        <clipPath id={id + 'c'}>{m.lines ? slices(m.lines).map(([y, h]) => <rect key={y} y={y} width="100" height={h} />) : <rect width="100" height="100" />}</clipPath>
        <g clipPath={`url(#${id}c)`}><circle cx="50" cy="50" r="50" fill="currentColor" mask={`url(#${id})`} /></g></>)
        : <path d={pathsOf(m).join('')} fill="currentColor" />}
    </svg>
  );
}
export const pickV = () => Math.max(0, Math.min(MARKS.length - 1, (parseInt(new URLSearchParams(location.search).get('v') || '1', 10) || 1) - 1));
/* the preview's logo, and the row that switches between the options */
export function MarkLive() { const [v, setV] = useState(0); useEffect(() => setV(pickV()), []); return <Mark v={v} />; }
export function MarkPick() {
  const [v, setV] = useState(-1); useEffect(() => setV(pickV()), []);
  return <nav className="mk-pick" aria-label="Logo options">{MARKS.map((m, i) => <a key={m.name} href={`/intro-preview?v=${i + 1}`} aria-label={`${i + 1}. ${m.name}`} aria-current={i === v ? 'true' : undefined}><Mark v={i} /><span>{i + 1}</span></a>)}</nav>;
}
