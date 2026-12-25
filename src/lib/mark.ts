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
const R = run(S), OUT = STRANDS.map((k) => strand(R, k, WIDTH)), all = OUT.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
export const BOX = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
export const PATH = OUT.map((o) => 'M' + o.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z').join('');
