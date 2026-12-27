import { useEffect, useState } from 'react';
/* false until the page has finished loading what it needs first, then true: for pictures nobody can see yet */
export function useLater() {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const f = () => setGo(true); if (document.readyState === 'complete') { f(); return; }
    addEventListener('load', f, { once: true }); addEventListener('scroll', f, { once: true, passive: true });
    return () => { removeEventListener('load', f); removeEventListener('scroll', f); };
  }, []);
  return go;
}
