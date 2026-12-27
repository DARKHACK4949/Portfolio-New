'use client';
/* A photo printed in small black and white dots. When it turns to face you the dots swell, from the middle outwards,
   until they touch and close up, and the colour comes in with them. Turning away lets them shrink back to print. */
import { useEffect, useRef } from 'react';

const P = 4, SMALL = 1.4, FULL = 2.95; // a dot every 4px; at 2.95 they cover everything between them
const rnd = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const ease = (u: number) => u * u * (3 - 2 * u);

export default function DotPhoto({ src, pos, on }: { src: string; pos: string; on: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), im = useRef<HTMLImageElement>(null);
  const api = useRef<((on: boolean) => void) | null>(null), want = useRef(on); want.current = on;
  useEffect(() => {
    const c = cv.current!, img = im.current!, g = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false, raf = 0, W = 0, H = 0, d = 1, nx = 0, ny = 0, grey: CanvasPattern | null = null, colour: CanvasPattern | null = null, lag = new Float32Array(0), u = new Float32Array(0), to = 0, last = 0, clock = 0;
    const done = (yes: boolean) => { c.dataset.done = String(yes); };
    const box = () => { const k = document.createElement('canvas'); k.width = W; k.height = H; return k; };
    const dots = (min: number) => { // one path for all the dots at least this far along
      g.beginPath();
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = u[j * nx + i]; if (v < min) continue; const r = (SMALL + (FULL - SMALL) * ease(v)) * d, x = (i + 0.5) * P * d, y = (j + 0.5) * P * d; g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); }
    };
    const paint = () => {
      g.clearRect(0, 0, W, H); g.globalAlpha = 1; g.fillStyle = grey!; dots(0); g.fill();
      g.fillStyle = colour!; for (let k = 1; k <= 5; k++) { g.globalAlpha = k === 5 ? 1 : 0.32; dots(k * 0.17); g.fill(); } // colour builds up in a few thin coats
      g.globalAlpha = 1;
    };
    const frame = (t: number) => {
      const dt = Math.min(40, last ? t - last : 16); last = t; clock += dt; let busy = false;
      for (let k = 0; k < u.length; k++) { if (to) { if (u[k] < 1) { if (clock > lag[k]) u[k] = Math.min(1, u[k] + dt / 360); busy ||= u[k] < 1; } } else if (u[k] > 0) { u[k] = Math.max(0, u[k] - dt / 220); busy = true; } }
      paint(); if (busy) raf = requestAnimationFrame(frame); else { raf = 0; if (to) done(true); }
    };
    const turn = (yes: boolean, wait = 80) => {
      if (!grey) return; to = yes ? 1 : 0; done(false); cancelAnimationFrame(raf);
      if (still) { u.fill(to); paint(); done(yes); return; }
      last = 0; clock = -wait; raf = requestAnimationFrame(frame);
    };
    const make = () => {
      const w = c.clientWidth, h = c.clientHeight; d = Math.min(2, devicePixelRatio || 1); if (!w) return;
      W = c.width = Math.round(w * d); H = c.height = Math.round(h * d); nx = Math.ceil(w / P); ny = Math.ceil(h / P); u = new Float32Array(nx * ny); lag = new Float32Array(nx * ny);
      const far = Math.hypot(nx / 2, ny / 2); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) lag[j * nx + i] = 340 * Math.hypot(i - nx / 2, j - ny / 2) / far + 90 * rnd(i, j);
      const [px, py] = pos.split(' ').map((v) => parseFloat(v) / 100), s = Math.max(W / img.naturalWidth, H / img.naturalHeight), sw = W / s, sh = H / s;
      const a = box(), ag = a.getContext('2d')!; ag.imageSmoothingQuality = 'high'; ag.drawImage(img, (img.naturalWidth - sw) * px, (img.naturalHeight - sh) * py, sw, sh, 0, 0, W, H); colour = g.createPattern(a, 'no-repeat');
      const b = box(), bg = b.getContext('2d')!; bg.drawImage(a, 0, 0); const z = bg.getImageData(0, 0, W, H), q = z.data; for (let k = 0; k < q.length; k += 4) { const l = (0.2126 * q[k] + 0.7152 * q[k + 1] + 0.0722 * q[k + 2] - 127.5) * 1.3 + 127.5; q[k] = q[k + 1] = q[k + 2] = l; } bg.putImageData(z, 0, 0); grey = g.createPattern(b, 'no-repeat');
    };
    const ro = new ResizeObserver(() => { if (grey && Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1)) !== W) { cancelAnimationFrame(raf); raf = 0; make(); u.fill(want.current ? 1 : 0); paint(); done(want.current); } });
    img.decode().catch(() => {}).then(() => { if (dead || !img.naturalWidth) return; make(); paint(); c.dataset.ready = ''; ro.observe(c); if (want.current) turn(true, 260); });
    api.current = turn;
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); };
  }, [src, pos]);
  const was = useRef(on);
  useEffect(() => { if (was.current === on) return; was.current = on; api.current?.(on); }, [on]);
  return <><img ref={im} fetchPriority={on ? "high" : undefined} src={src} alt="" style={{ objectPosition: pos }} draggable={false} decoding="async" /><canvas ref={cv} className="px" aria-hidden="true" /></>;
}
