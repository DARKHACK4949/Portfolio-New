/* Theme switching: the new theme opens as a circle from where you clicked, and its edge is drawn
   as a ring of 8px pixels in the accent colour that thins out as it travels. */
type D = Document & { startViewTransition?: (f: () => void) => { ready: Promise<void>; finished: Promise<void> } };

export function currentTheme(): 'light' | 'dark' {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function apply(t: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('theme', t); } catch { /* storage off */ }
  const m = document.getElementById('tc');
  if (m) m.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || (t === 'dark' ? '#0A0A0A' : '#FFFFFF'));
}

function ring(x: number, y: number, R: number, ms: number, dark: boolean, c: HTMLCanvasElement) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '2147483000', pointerEvents: 'none' });
  const g = c.getContext('2d')!;
  g.scale(dpr, dpr);
  const P = 8, band = 88;
  const col = dark ? [134, 166, 255] : [43, 89, 195];
  /* a fixed random value per cell, so the dither holds still while the ring moves through it */
  const seed = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const t0 = performance.now();
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const tick = (now: number) => {
    const k = Math.min(1, (now - t0) / ms), r = ease(k) * R;
    g.clearRect(0, 0, innerWidth, innerHeight);
    const x0 = Math.max(0, Math.floor((x - r - band) / P)), x1 = Math.min(Math.ceil(innerWidth / P), Math.ceil((x + r + band) / P));
    const y0 = Math.max(0, Math.floor((y - r - band) / P)), y1 = Math.min(Math.ceil(innerHeight / P), Math.ceil((y + r + band) / P));
    for (let i = x0; i < x1; i++) for (let j = y0; j < y1; j++) {
      const cx = i * P + P / 2, cy = j * P + P / 2, d = Math.hypot(cx - x, cy - y) - r;
      if (d > 4 || d < -band) continue;
      const w = 1 - Math.abs(d + band * 0.35) / (band * 0.65); // strongest just inside the edge
      if (w <= 0 || seed(i, j) > w * 1.15) continue;
      g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(0.85 * w * (1 - k * 0.6)).toFixed(3)})`;
      g.fillRect(i * P, j * P, P - 1, P - 1);
    }
    if (k < 1) requestAnimationFrame(tick); else c.remove();
  };
  requestAnimationFrame(tick);
}

export function setTheme(t: 'light' | 'dark', at?: { x: number; y: number }) {
  if (t === currentTheme()) return;
  const d = document as D;
  if (!d.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(t); return; }
  const x = at?.x ?? innerWidth / 2, y = at?.y ?? innerHeight - 48;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const ms = 900;
  const c = document.createElement('canvas');
  const vt = d.startViewTransition(() => { apply(t); document.body.appendChild(c); });
  vt.ready.then(() => {
    document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
      { duration: ms, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
    ring(x, y, R, ms, t === 'dark', c);
  }).catch(() => c.remove());
}
