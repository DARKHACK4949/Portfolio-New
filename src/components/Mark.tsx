import { useId } from 'react';
import { BOX, LAYERS, SEAM } from '@/lib/mark';
export default function Mark() {
  const id = useId();
  return (
    <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} aria-hidden="true">
      {LAYERS.map((d, i) => (
        <g key={i}>
          {i > 0 && <mask id={id + i} maskUnits="userSpaceOnUse" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h}><rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="#fff" /><path d={LAYERS[i - 1]} fill="#000" stroke="#000" strokeWidth={SEAM * 2} /></mask>}
          <path d={d} fill="currentColor" mask={i ? `url(#${id}${i})` : undefined} />
        </g>
      ))}
    </svg>
  );
}
