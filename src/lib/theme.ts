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

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* The pixels are the reveal. Ahead of the solid edge, cells of the new theme's background drop in at
   random, densest right at the edge and thinning out ahead of it, so the new theme dissolves in cell
   by cell. A blue tint rides the edge. The canvas is its own view-transition layer, live and on top,
   so it paints over the old page while the solid circle follows right behind it. */
function ring(x: number, y: number, R: number, ms: number, dark: boolean, c: HTMLCanvasElement, bg: string) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const g = c.getContext('2d')!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const P = 8, lead = 112, tail = 40;
  const tint = dark ? '134,166,255' : '43,89,195';
  const seed = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const seed2 = (i: number, j: number) => { const v = Math.sin(i * 269.5 + j * 183.3) * 24634.6345; return v - Math.floor(v); };
  const t0 = performance.now();
  const tick = (now: number) => {
    const k = Math.min(1, (now - t0) / ms), r = ease(k) * (R + lead);
    g.clearRect(0, 0, innerWidth, innerHeight);
    const x0 = Math.max(0, Math.floor((x - r - lead) / P)), x1 = Math.min(Math.ceil(innerWidth / P), Math.ceil((x + r + lead) / P));
    const y0 = Math.max(0, Math.floor((y - r - lead) / P)), y1 = Math.min(Math.ceil(innerHeight / P), Math.ceil((y + r + lead) / P));
    for (let i = x0; i < x1; i++) for (let j = y0; j < y1; j++) {
      const cx = i * P + P / 2, cy = j * P + P / 2, d = Math.hypot(cx - x, cy - y) - r; // >0 ahead of the solid edge
      if (d > lead || d < -tail) continue;
      if (d > 0) {
        /* new-theme cells ahead of the edge: the closer to the edge, the more of them */
        const p = Math.pow(1 - d / lead, 1.6);
        if (seed(i, j) < p) { g.fillStyle = bg; g.fillRect(i * P, j * P, P, P); }
      }
      /* blue tint on the edge, a little either side of it */
      const w = 1 - Math.abs(d - lead * 0.15) / (lead * 0.55);
      if (w > 0 && seed2(i, j) < w * 0.7) {
        g.fillStyle = `rgba(${tint},${(0.55 * w * (1 - k * 0.5)).toFixed(3)})`;
        g.fillRect(i * P, j * P, P - 1, P - 1);
      }
    }
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function setTheme(t: 'light' | 'dark', at?: { x: number; y: number }) {
  if (t === currentTheme()) return;
  const d = document as D;
  if (!d.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(t); return; }
  const x = at?.x ?? innerWidth / 2, y = at?.y ?? innerHeight - 48;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const ms = 950, lead = 112;
  const c = document.createElement('canvas');
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '2147483000', pointerEvents: 'none', viewTransitionName: 'theme-px' });
  let bg = t === 'dark' ? '#0A0A0A' : '#FFFFFF';
  const vt = d.startViewTransition(() => {
    apply(t);
    bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || bg;
    document.body.appendChild(c);
  });
  vt.ready.then(() => {
    /* the solid circle runs on the exact same curve as the pixels, just behind them */
    const N = 40, frames: Keyframe[] = [];
    for (let i = 0; i <= N; i++) frames.push({ clipPath: `circle(${Math.max(0, ease(i / N) * (R + lead) - 0).toFixed(1)}px at ${x}px ${y}px)` });
    document.documentElement.animate(frames, { duration: ms, easing: 'linear', fill: 'forwards', pseudoElement: '::view-transition-new(root)' });
    ring(x, y, R, ms, t === 'dark', c, bg);
  }).catch(() => {});
  vt.finished.finally(() => c.remove());
}
