'use client';
/* The Playground, two ways: a shelf to flip through one piece at a time, or a grid to scan, with a
   slider for how many fit in a row. The choice is remembered. */
import { useEffect, useState, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { Placeholder } from './Placeholder';
import CoverFlow from './CoverFlow';

export default function PlaygroundView() {
  const [view, setView] = useState<'grid' | 'shelf'>('shelf');
  const [cols, setCols] = useState(4);
  useEffect(() => { try { const v = localStorage.getItem('pg-view'); if (v === 'grid' || v === 'shelf') setView(v); } catch { /* storage off */ } }, []);
  const pick = (v: 'grid' | 'shelf') => { setView(v); try { localStorage.setItem('pg-view', v); } catch { /* storage off */ } };
  const tile = (p: (typeof PLAY)[number]) => (<span className="tile reel" data-t={p.t}><span className="sl-bg" /><Placeholder s={{ shape: p.shape }} /></span>);
  return (
    <div className="pgv">
      <div className="pgv-bar">
        <div className="seg" role="group" aria-label="View" style={{ '--i': view === 'grid' ? 0 : 1 } as CSSProperties}>
          <i aria-hidden="true" />
          <button type="button" aria-pressed={view === 'grid'} onClick={() => pick('grid')}>
            <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><g fill="currentColor"><rect x="3" y="3" width="6" height="14" rx="1.5" /><rect x="11" y="3" width="6" height="6" rx="1.5" /><rect x="11" y="11" width="6" height="6" rx="1.5" /></g></svg>Grid</button>
          <button type="button" aria-pressed={view === 'shelf'} onClick={() => pick('shelf')}>
            <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><g fill="currentColor"><rect x="7" y="3" width="6" height="14" rx="1.5" /><rect x="2" y="5" width="3" height="10" rx="1" /><rect x="15" y="5" width="3" height="10" rx="1" /></g></svg>Shelf</button>
        </div>
        {view === 'grid' && <label className="dens"><span className="sr">Tiles per row</span><input type="range" min={2} max={6} step={1} value={cols} onChange={(e) => setCols(+e.target.value)} /></label>}
      </div>
      {view === 'grid' ? (
        <ul className="grid" style={{ '--cols': cols } as CSSProperties}>
          {PLAY.concat(PLAY).map((p, i) => (
            <li key={i} className={i === 6 ? 'big' : ''}>{tile(p)}<span className="sr">{p.name}, {p.from}</span></li>
          ))}
        </ul>
      ) : (
        <CoverFlow cls="cf-shelf" items={PLAY} w={560} h={360} step={30} first={Math.floor(PLAY.length / 2)} label={(p) => p.name}
          render={(p) => tile(p)} above={(p) => <span className="cf-t">{p.name}</span>} below={(p) => <span className="cf-tag">{p.from}</span>} />
      )}
    </div>
  );
}
