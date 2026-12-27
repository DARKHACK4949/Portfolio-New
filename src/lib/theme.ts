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

/* a softer in-out than cubic, so the reveal glides instead of lurching in the middle */
const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.pow(t, 0.92));

/* The pixels are the reveal. Ahead of the solid edge, cells of the new theme's background drop in at
   random, densest right at the edge and thinning out ahead of it, so the new theme dissolves in cell
   by cell. A blue tint rides the edge. The canvas is its own view-transition layer, live and on top,
   so it paints over the old page while the solid circle follows right behind it. */
function ring(x: number, y: number, R: number, ms: number, dark: boolean, c: HTMLCanvasElement, bg: string, clip: Animation) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const g = c.getContext('2d')!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const P = 8, lead = 64, tail = 24;
  const tint = dark ? '134,166,255' : '43,89,195';
  const seed = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const seed2 = (i: number, j: number) => { const v = Math.sin(i * 269.5 + j * 183.3) * 24634.6345; return v - Math.floor(v); };
  const t0 = performance.now();
  const tick = (now: number) => {
    const k = Math.min(1, (now - t0) / ms), r = ease(k) * (R + lead);
    clip.currentTime = k * ms; // the solid circle is driven by the same clock as the pixels, so they never drift
    g.clearRect(0, 0, innerWidth, innerHeight);
    /* only the ring of cells around the edge changes, so only those are visited */
    const ro = r + lead, ri = Math.max(0, r - tail), cols = Math.ceil(innerWidth / P), rowsN = Math.ceil(innerHeight / P);
    const visit = (fn: (i: number, j: number, d: number) => void) => {
      for (let j = 0; j < rowsN; j++) {
        const dy = j * P + P / 2 - y; if (Math.abs(dy) > ro) continue;
        const xo = Math.sqrt(ro * ro - dy * dy), xi = Math.abs(dy) < ri ? Math.sqrt(ri * ri - dy * dy) : 0;
        const spans: [number, number][] = xi > 0 ? [[x - xo, x - xi], [x + xi, x + xo]] : [[x - xo, x + xo]];
        for (const [a0, a1] of spans) {
          for (let i = Math.max(0, Math.floor(a0 / P)); i <= Math.min(cols - 1, Math.floor(a1 / P)); i++) {
            const d = Math.hypot(i * P + P / 2 - x, dy) - r;
            if (d <= lead && d >= -tail) fn(i, j, d);
          }
        }
      }
    };
    g.fillStyle = bg;
    visit((i, j, d) => {
      if (d <= 0) return;
      /* a thin, sparse scatter of new-theme cells just ahead of the edge; each one fades in instead of popping */
      const p = Math.pow(1 - d / lead, 2.4), a = Math.min(1, Math.max(0, (p - seed(i, j)) / 0.22));
      if (a > 0) { g.globalAlpha = a; g.fillRect(i * P, j * P, P, P); }
    });
    /* a faint blue tint on the edge, few cells, fading as the ring grows */
    g.fillStyle = `rgb(${tint})`;
    visit((i, j, d) => {
      const w = 1 - Math.abs(d - 8) / 32;
      if (w <= 0 || seed2(i, j) > w * 0.45) return;
      g.globalAlpha = 0.4 * w * (1 - k * 0.6); g.fillRect(i * P, j * P, P - 1, P - 1);
    });
    g.globalAlpha = 1; g.fillStyle = bg;
    if (k < 1) requestAnimationFrame(tick); else clip.finish();
  };
  requestAnimationFrame(tick);
}

export function setTheme(t: 'light' | 'dark', at?: { x: number; y: number }) {
  if (t === currentTheme()) return;
  const d = document as D;
  if (!d.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(t); return; }
  const x = at?.x ?? innerWidth / 2, y = at?.y ?? innerHeight - 48;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const ms = 1100, lead = 64;
  const c = document.createElement('canvas');
  const dpr = Math.min(2, devicePixelRatio || 1);
  /* sized in pixels, not vh: on a phone 100vh is taller than the visible page, which stretched the pixels */
  const vw = innerWidth, vh = innerHeight;
  c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr);
  Object.assign(c.style, { position: 'fixed', inset: '0', width: `${vw}px`, height: `${vh}px`, zIndex: '2147483000', pointerEvents: 'none', viewTransitionName: 'theme-px' });
  let bg = t === 'dark' ? '#0A0A0A' : '#FFFFFF';
  document.documentElement.classList.add('theme-fx');
  const vt = d.startViewTransition(() => {
    apply(t);
    bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || bg;
    document.body.appendChild(c);
  });
  vt.ready.then(() => {
    /* the solid circle runs on the exact same curve as the pixels, just behind them */
    /* On a phone the transition's own box starts behind the address bar, while the canvas starts below it.
       The browser places the canvas inside that box, so its position is the exact gap; the circle is moved by it. */
    let ox = 0, oy = 0;
    try {
      const m = new DOMMatrixReadOnly(getComputedStyle(document.documentElement, '::view-transition-group(theme-px)').transform);
      ox = m.m41 || 0; oy = m.m42 || 0;
    } catch { /* no transform to read: the two boxes match */ }
    const N = 40, frames: Keyframe[] = [];
    for (let i = 0; i <= N; i++) frames.push({ clipPath: `circle(${Math.max(0, ease(i / N) * (R + lead) - 0).toFixed(1)}px at ${x + ox}px ${y + oy}px)` });
    const clip = document.documentElement.animate(frames, { duration: ms, easing: 'linear', fill: 'forwards', pseudoElement: '::view-transition-new(root)' });
    clip.pause(); clip.currentTime = 0;
    ring(x, y, R, ms, t === 'dark', c, bg, clip);
  }).catch(() => {});
  vt.finished.finally(() => { c.remove(); document.documentElement.classList.remove('theme-fx'); });
}
