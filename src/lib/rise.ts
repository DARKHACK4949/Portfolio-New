/* The sheet everything opens in. It rises from the bottom edge, the page behind sinks back a little, and pulling
   its top down lets it go. There is one number, how far down the sheet is, and one spring moving it, so opening,
   dragging, throwing and changing your mind halfway are all the same motion. */
type Opt = { sheet: HTMLElement; scrim: HTMLElement; grip: HTMLElement; page?: HTMLElement | null; onOpen?: () => void; onShut: () => void; ask?: () => void };
export type Rise = { open: () => void; shut: () => void; free: () => void };

export function rise({ sheet, scrim, grip, page, onOpen, onShut, ask }: Opt): Rise {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let y = 0, v = 0, to = 0, raf = 0, last = 0, H = 1, resp = 0.5, held = false, told = false, gone = false;
  const paint = () => {
    const k = Math.max(0, Math.min(1, 1 - y / H));
    sheet.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`; scrim.style.opacity = k.toFixed(3);
    if (page) page.style.transform = k > 0.001 ? `scale(${(1 - 0.04 * k).toFixed(5)})` : '';
  };
  const done = () => { if (page) { page.style.transform = ''; page.style.transformOrigin = ''; } gone = true; onShut(); };
  const step = (now: number) => {
    raf = 0; const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016); last = now;
    if (!held) { const w = (2 * Math.PI) / resp; for (let i = 0; i < 4; i++) { v += (-(y - to) * w * w - 2 * w * v) * (dt / 4); y += v * (dt / 4); } }
    paint(); const rest = Math.abs(y - to) < 0.4 && Math.abs(v) < 12;
    if (to > 0 && (rest || y >= H)) { done(); return; }
    if (rest && !held) { y = to; v = 0; paint(); if (!told) { told = true; onOpen?.(); } return; }
    raf = requestAnimationFrame(step);
  };
  const run = () => { if (!raf && !gone) { last = 0; raf = requestAnimationFrame(step); } };
  const size = () => { H = innerHeight - sheet.offsetTop + 8; if (page) { const r = page.getBoundingClientRect(), s = r.width / (page.offsetWidth || 1) || 1; page.style.transformOrigin = `50% ${((innerHeight / 2 - r.top) / s).toFixed(0)}px`; } };
  const open = () => { size(); if (still) { y = to = 0; paint(); sheet.animate([{ opacity: 0 }, { opacity: 1 }], 160); onOpen?.(); return; } y = H; v = 0; to = 0; resp = 0.5; paint(); run(); };
  const shut = () => { if (gone || to > 0) return; if (still) { done(); return; } to = H; resp = 0.4; run(); };
  let y0 = 0, p0 = 0, hist: [number, number][] = [];
  const down = (e: PointerEvent) => { if (e.button || (e.target as Element).closest('button,a') || gone) return; held = true; to = 0; v = 0; y0 = e.clientY; p0 = y; hist = [[e.timeStamp, e.clientY]]; grip.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (!held) return; let d = p0 + e.clientY - y0; if (d < 0) d = -(Math.abs(d) * 48) / (48 + Math.abs(d)); y = d; hist.push([e.timeStamp, e.clientY]); if (hist.length > 5) hist.shift(); paint(); };
  const up = (e: PointerEvent) => { if (!held) return; held = false; const [t, a] = hist[0], s = e.timeStamp - hist[hist.length - 1][0] > 90 ? 0 : ((e.clientY - a) / Math.max(1, e.timeStamp - t)) * 1000; v = s; if (y + s * 0.18 > H * 0.34) (ask ?? shut)(); run(); };
  grip.addEventListener('pointerdown', down); grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
  return { open, shut, free() { gone = true; cancelAnimationFrame(raf); if (page) { page.style.transform = ''; page.style.transformOrigin = ''; } grip.removeEventListener('pointerdown', down); grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up); } };
}
