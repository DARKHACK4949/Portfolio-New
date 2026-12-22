/* Stand-in screens until the real ones arrive: a browser, a phone, two phones, or a token stack. */
import type { Shape } from '@/data/chapters';

export function Placeholder({ s }: { s: { shape: Shape; tone?: 'dark' } }) {
  const dark = s.tone === 'dark' ? ' dk' : '';
  if (s.shape === 'phone')
    return <span className={`ph-shot phone${dark}`}><i className="isl" /><i className="sk" /><i className="sk s2" /><i className="sk s3" /></span>;
  if (s.shape === 'duo')
    return (
      <span className="ph-duo">
        <span className={`ph-shot phone back${dark}`}><i className="isl" /><i className="sk" /><i className="sk s2" /></span>
        <span className={`ph-shot phone${dark}`}><i className="isl" /><i className="sk" /><i className="sk s2" /><i className="sk s3" /></span>
      </span>
    );
  if (s.shape === 'system')
    return (
      <span className="ph-sys" aria-hidden="true">
        <i className="ly l3"><b>Component</b><em className="btn">Save changes</em></i>
        <i className="ly l2"><b>Semantic</b><em className="chips"><u /><u /><u /></em></i>
        <i className="ly l1"><b>Primitive</b><em className="sw"><u /><u /><u /><u /><u /><u /></em></i>
      </span>
    );
  return (
    <span className={`ph-shot web${dark}`}>
      <i className="dots"><u /><u /><u /></i>
      <i className="sk" /><i className="sk s2" /><i className="sk s3" />
      <i className="grid"><u /><u /><u /></i>
    </span>
  );
}
