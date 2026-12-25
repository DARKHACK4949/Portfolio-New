import { useId } from 'react';
import { BOLD, BOX, CUT, GLYPH, MID, SPECK, strips } from '@/lib/mark';
export default function Mark() {
  const id = useId(), up = MID + CUT.gap / 2;
  return (
    <svg viewBox={`${BOX.x} ${-BOX.y - BOX.h} ${BOX.w} ${BOX.h}`} aria-hidden="true">
      <clipPath id={id}><rect x="-50" y={up} width="700" height="600" />{strips(CUT, -40).map(([y, h], i) => <rect key={y} x={i === 1 ? SPECK : -50} y={y - h} width="700" height={h} />)}</clipPath>
      <g transform="scale(1 -1)"><g clipPath={`url(#${id})`}><path d={GLYPH} fill="currentColor" stroke="currentColor" strokeWidth={BOLD} strokeLinejoin="round" /></g></g>
    </svg>
  );
}
