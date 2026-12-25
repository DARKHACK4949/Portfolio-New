/* Sanyam's mark: an S standing on its layers. The opening builds the same S out of many thin ones, so both are drawn from here.
   Points are in units where the S is about 90 wide, centred on 0,0. */
export type P = [number, number];
const GAP = 33, R = GAP / 2, TOP = -GAP, L = -14, RT = 14, A = -34, B = 34, W = 20, N = 22;
const mid: P[] = [[B, TOP], [L, TOP]];
for (let i = 1; i < N; i++) { const a = -Math.PI / 2 - (Math.PI * i) / N; mid.push([L + R * Math.cos(a), TOP + R + R * Math.sin(a)]); }
mid.push([L, 0], [RT, 0]);
for (let i = 1; i < N; i++) { const a = -Math.PI / 2 + (Math.PI * i) / N; mid.push([RT + R * Math.cos(a), R + R * Math.sin(a)]); }
mid.push([RT, GAP], [A, GAP]);
const side = (s: number) => mid.map((p, i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - ((b[1] - a[1]) / l) * s, p[1] + ((b[0] - a[0]) / l) * s] as P; });
export const FACE: P[] = [...side(W / 2), ...side(-W / 2).reverse()];
/* how the finished mark is seen: the tilt, the turn, and how far apart its layers sit */
export const TILT = 47 * Math.PI / 180, TURN = -27 * Math.PI / 180, STEP = 9.5, UNDER = 3, SEAM = 3.4;
export const place = (tilt: number, turn: number, y = 0): P[] => { const c = Math.cos(turn), s = Math.sin(turn), k = Math.cos(tilt); return FACE.map(([x, v]) => [x * c - v * s, (x * s + v * c) * k + y]); };
const all = [...place(TILT, TURN), ...place(TILT, TURN, UNDER * STEP)], xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
export const BOX = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
export const LAYERS = Array.from({ length: UNDER + 1 }, (_, i) => 'M' + place(TILT, TURN, i * STEP).map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z'); // top first
