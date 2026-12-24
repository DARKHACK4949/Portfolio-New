/* The sheet everything opens in. It rises from the bottom edge and pulling its top down lets it go. The way up is
   handed to the browser's compositor, so it stays smooth however busy the page is, and nothing else moves with it.
   From then on there is one number, how far down the sheet is, and a spring that drags, throws and closes it. */
/* the closing spring, run the other way: it eases off the bottom edge and settles without a bump */
const UP = 'linear(0, 0.0249, 0.0852, 0.1646, 0.2521, 0.3406, 0.4256, 0.5045, 0.576, 0.6397, 0.6956, 0.7442, 0.7859, 0.8216, 0.8518, 0.8773, 0.8988, 0.9167, 0.9316, 0.944, 0.9542, 0.9627, 0.9696, 0.9754, 0.9801, 0.9839, 0.9871, 0.9896, 0.9917, 0.9934, 0.9948, 0.9959, 0.9968, 0.9976, 0.9982, 0.9987, 0.9991, 0.9994, 0.9996, 0.9998, 1)';
type Opt = { sheet: HTMLElement; scrim: HTMLElement; grip: HTMLElement; onOpen?: () => void; onShut: () => void; ask?: () => void };
export type Rise = { open: () => void; shut: () => void; free: () => void };

export function rise({ sheet, scrim, grip, onOpen, onShut, ask }: Opt): Rise {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let y = 0, v = 0, to = 0, raf = 0, last = 0, H = 1, resp = 0.5, held = false, told = false, gone = false;
  const paint = () => {
    const k = Math.max(0, Math.min(1, 1 - y / H));
    sheet.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`; scrim.style.opacity = k.toFixed(3);
  };
  const done = () => { gone = true; onShut(); };
  const step = (now: number) => {
    raf = 0; const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016); last = now;
    if (!held) { const w = (2 * Math.PI) / resp; for (let i = 0; i < 4; i++) { v += (-(y - to) * w * w - 2 * w * v) * (dt / 4); y += v * (dt / 4); } }
    paint(); const rest = Math.abs(y - to) < 0.4 && Math.abs(v) < 12;
    if (to > 0 && (rest || y >= H)) { done(); return; }
    if (rest && !held) { y = to; v = 0; paint(); if (!told) { told = true; onOpen?.(); } return; }
    raf = requestAnimationFrame(step);
  };
  const run = () => { if (!raf && !gone) { last = 0; raf = requestAnimationFrame(step); } };
  let up1: Animation | null = null, up2: Animation | null = null;
  /* taken over on the way up: carry on from wherever it is */
  const grab = () => { if (!up1) return; y = new DOMMatrix(getComputedStyle(sheet).transform).m42; up1.onfinish = null; up1.cancel(); up2?.cancel(); up1 = up2 = null; paint(); };
  const open = () => {
    H = innerHeight - sheet.offsetTop + 8; to = 0; v = 0;
    if (still) { y = 0; paint(); sheet.animate([{ opacity: 0 }, { opacity: 1 }], 160); onOpen?.(); return; }
    y = H; paint();
    /* two frames for the sheet to be laid out and painted before it moves */
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => {
      raf = 0; if (gone || to > 0) return; const t = { duration: 800, easing: UP, fill: 'both' as const };
      up1 = sheet.animate([{ transform: `translate3d(0,${H}px,0)` }, { transform: 'translate3d(0,0,0)' }], t); up2 = scrim.animate([{ opacity: 0 }, { opacity: 1 }], { ...t, duration: 640 });
      up1.onfinish = () => { y = 0; paint(); up1?.cancel(); up2?.cancel(); up1 = up2 = null; if (!told) { told = true; onOpen?.(); } };
    }); });
  };
  const shut = () => { if (gone || to > 0) return; if (still) { done(); return; } grab(); if (!told && (y >= H || H === 1)) { cancelAnimationFrame(raf); done(); return; } to = H; resp = 0.42; run(); };
  let y0 = 0, p0 = 0, hist: [number, number][] = [];
  const down = (e: PointerEvent) => { if (e.button || (e.target as Element).closest('button,a') || gone) return; grab(); held = true; to = 0; v = 0; y0 = e.clientY; p0 = y; hist = [[e.timeStamp, e.clientY]]; grip.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (!held) return; let d = p0 + e.clientY - y0; if (d < 0) d = -(Math.abs(d) * 48) / (48 + Math.abs(d)); y = d; hist.push([e.timeStamp, e.clientY]); if (hist.length > 5) hist.shift(); paint(); };
  const up = (e: PointerEvent) => { if (!held) return; held = false; const [t, a] = hist[0], s = e.timeStamp - hist[hist.length - 1][0] > 90 ? 0 : ((e.clientY - a) / Math.max(1, e.timeStamp - t)) * 1000; v = s; if (y + s * 0.18 > H * 0.34) (ask ?? shut)(); run(); };
  grip.addEventListener('pointerdown', down); grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
  return { open, shut, free() { gone = true; cancelAnimationFrame(raf); up1?.cancel(); up2?.cancel(); grip.removeEventListener('pointerdown', down); grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up); } };
}

/* stop the page scrolling without its scrollbar vanishing, which would nudge everything sideways */
export function hold() { const r = document.documentElement.style, a = r.overflow, b = r.scrollbarGutter; if (innerWidth > document.documentElement.clientWidth) r.scrollbarGutter = 'stable'; r.overflow = 'hidden'; return () => { r.overflow = a; r.scrollbarGutter = b; }; }
