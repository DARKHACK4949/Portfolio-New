/* Sanyam's mark: an S that follows the river in his photo of the valley below home. Three strands, thin where the river
   is far and wide where it reaches you. The logo and the preloader both draw from the points here. */
export type P = [number, number];
/* the S, in a 100-unit box */
export const S: P[] = [[69, 9], [56, 7], [43, 13], [41, 27], [55, 40], [71, 53], [77, 71], [63, 87], [41, 91], [21, 89]];
/* the same ten points on the river itself, as fractions of /media/hills.webp */
export const RIVER: P[] = [[.457, .393], [.441, .434], [.405, .478], [.436, .511], [.507, .553], [.593, .589], [.652, .622], [.628, .645], [.555, .664], [.5, .705]];
export const STRANDS: P[] = [[-.5, -.235], [-.1325, .1325], [.235, .5]];
export const WIDTH = (u: number) => 8 + 19 * u ** 1.1;

const N = 96;
/* a natural cubic spline through the points, sampled evenly, with its normals */
export function run(pts: P[]) {
  const n = pts.length, t = [0]; for (let i = 1; i < n; i++) t.push(t[i - 1] + Math.sqrt(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])));
  const ax = [0, 1].map((k) => { const h = (i: number) => t[i + 1] - t[i], c = Array(n).fill(0), d = Array(n).fill(0), m = Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) { const a = h(i - 1), b = 2 * (h(i - 1) + h(i)), r = 6 * ((pts[i + 1][k] - pts[i][k]) / h(i) - (pts[i][k] - pts[i - 1][k]) / h(i - 1)), w = b - a * c[i - 1]; c[i] = h(i) / w; d[i] = (r - a * d[i - 1]) / w; }
    for (let i = n - 2; i > 0; i--) m[i] = d[i] - c[i] * m[i + 1]; return m; });
  const q: P[] = []; let j = 0;
  for (let i = 0; i <= N; i++) { const x = (t[n - 1] * i) / N; while (j < n - 2 && x > t[j + 1]) j++; const h = t[j + 1] - t[j], a = (t[j + 1] - x) / h, b = 1 - a;
    q.push([0, 1].map((k) => a * pts[j][k] + b * pts[j + 1][k] + (((a ** 3 - a) * ax[k][j] + (b ** 3 - b) * ax[k][j + 1]) * h * h) / 6) as P); }
  const L = [0]; for (let i = 1; i <= N; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  return q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: p[0], y: p[1], nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l, u: L[i] / L[N] }; });
}
/* one strand's outline, from u = from to u = to along the line */
export function strand(r: ReturnType<typeof run>, [a, b]: P, w: (u: number) => number, to = 1): P[] {
  const s = r.filter((p) => p.u <= to); if (s.length < 2) return [];
  return [...s.map((p) => [p.x + p.nx * w(p.u) * a, p.y + p.ny * w(p.u) * a] as P), ...s.reverse().map((p) => [p.x + p.nx * w(p.u) * b, p.y + p.ny * w(p.u) * b] as P)];
}
/* ---- the options being compared ---- */
type U = (u: number) => number;
export type Letter = { kind: 'letter'; pts: P[]; strands: P[]; w: U };
export type Disc = { kind: 'disc'; pts: P[]; w: U; lines: number };
export type Spec = (Letter | Disc) & { name: string };
/* the river running through a circle: it enters over the ridge and leaves at your feet */
const G: P[] = [[70, -7], [51, 7], [40.5, 20], [45, 34], [57, 45.5], [67, 57], [65, 71], [51, 83], [36, 94], [26, 113]];
const C: P[] = [[74, 18], [60, 8], [44, 9], [33, 21], [37, 35], [51, 45], [66, 56], [69, 72], [57, 88], [28, 82]];
export const MARKS: Spec[] = [
  { name: 'River', kind: 'disc', pts: G, w: (u) => 3 + 19 * u ** 1.2, lines: 0 },
  { name: 'River in layers', kind: 'disc', pts: G, w: (u) => 4 + 19 * u ** 1.2, lines: 9 },
  { name: 'Three streams', kind: 'letter', pts: S, strands: STRANDS, w: WIDTH },
  { name: 'Contours', kind: 'letter', pts: C, strands: [[-.5, -.235], [-.1325, .1325], [.235, .5]], w: () => 20 },
  { name: 'One stroke', kind: 'letter', pts: S, strands: [[-.5, .5]], w: (u) => 3.6 + 17 * u ** 1.3 },
];
const str = (o: P[]) => 'M' + o.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z';
export const slices = (n: number) => { const h = 100 / (n - .4); return Array.from({ length: n }, (_, i) => [i * h, h * .6] as P); };
export const boxOf = (m: Spec) => {
  if (m.kind === 'disc') return { x: 0, y: 0, w: 100, h: 100 };
  const all = m.strands.flatMap((k) => strand(run(m.pts), k, m.w)), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};
export const pathsOf = (m: Spec) => (m.kind === 'disc' ? [str(strand(run(m.pts), [-.5, .5], m.w))] : m.strands.map((k) => str(strand(run(m.pts), k, m.w))));
