'use client';
/* Technician pass, from Sline Services. When a technician takes a job their pass drops in, and the job is on the
   back. It hangs on a real strap: a chain of points for the webbing, the card as a weight on the end, and a swivel
   that lets it turn. Grab it anywhere, swing it, flick it round. The person on it is made up. */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { kit, canvasTex, pool, T } from './three-kit';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

const W = 0.76, H = 1.16, R = 0.062, D = 0.018, PX = 1024 / W; // the card, and its print resolution
const NAVY = '#17145A', LILAC = '#CDB9FF', ORANGE = '#FF6A2B', INK = '#16153A';

/* a portrait in ink dots: a hard hat, a head and a hi-vis vest, shaded softly and then screened like print */
function portrait(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const q = 4, c = document.createElement('canvas'); c.width = w / q; c.height = h / q; const s = c.getContext('2d', { willReadFrequently: true })!; s.scale(1 / q, 1 / q);
  const ball = (cx: number, cy: number, r: number, a: number, b: number) => { const G = s.createRadialGradient(cx - r * 0.42, cy - r * 0.42, r * 0.1, cx, cy, r * 1.25); G.addColorStop(0, `rgb(${a},${a},${a})`); G.addColorStop(1, `rgb(${b},${b},${b})`); return G; };
  s.fillStyle = '#000'; s.fillRect(0, 0, w, h); const X = w / 2, U = h / 640;
  const bg = s.createRadialGradient(X - 160 * U, 170 * U, 20, X, 300 * U, 520 * U); bg.addColorStop(0, 'rgb(62,62,62)'); bg.addColorStop(1, 'rgb(0,0,0)'); s.fillStyle = bg; s.fillRect(0, 0, w, h);
  /* shoulders and vest */
  s.fillStyle = ball(X - 60 * U, 600 * U, 330 * U, 150, 18); s.beginPath(); s.moveTo(X - 300 * U, h); s.bezierCurveTo(X - 290 * U, 520 * U, X - 200 * U, 492 * U, X - 84 * U, 462 * U); s.lineTo(X + 84 * U, 462 * U); s.bezierCurveTo(X + 200 * U, 492 * U, X + 290 * U, 520 * U, X + 300 * U, h); s.fill();
  s.fillStyle = 'rgba(255,255,255,.92)'; for (const d of [-1, 1]) { s.beginPath(); s.moveTo(X + d * 122 * U, 478 * U); s.lineTo(X + d * 172 * U, 492 * U); s.lineTo(X + d * 150 * U, h); s.lineTo(X + d * 94 * U, h); s.fill(); }
  s.fillStyle = 'rgb(20,20,20)'; s.beginPath(); s.moveTo(X - 60 * U, 462 * U); s.lineTo(X, 560 * U); s.lineTo(X + 60 * U, 462 * U); s.fill();
  /* neck, head, ears */
  s.fillStyle = ball(X - 30 * U, 400 * U, 120 * U, 120, 14); s.fillRect(X - 58 * U, 372 * U, 116 * U, 104 * U); s.beginPath(); s.ellipse(X, 474 * U, 58 * U, 34 * U, 0, 0, 7); s.fill();
  s.fillStyle = ball(X - 14 * U, 330 * U, 150 * U, 205, 16); s.beginPath(); s.moveTo(X - 112 * U, 250 * U); s.bezierCurveTo(X - 116 * U, 360 * U, X - 74 * U, 436 * U, X, 440 * U); s.bezierCurveTo(X + 74 * U, 436 * U, X + 116 * U, 360 * U, X + 112 * U, 250 * U); s.fill();
  for (const d of [-1, 1]) { s.beginPath(); s.ellipse(X + d * 114 * U, 312 * U, 15 * U, 32 * U, d * -0.12, 0, 7); s.fill(); }
  s.fillStyle = 'rgba(0,0,0,.55)'; s.beginPath(); s.ellipse(X, 262 * U, 122 * U, 30 * U, 0, 0, 7); s.fill(); // shade under the brim
  /* safety glasses and the start of a beard */
  const bd = s.createLinearGradient(0, 360 * U, 0, 440 * U); bd.addColorStop(0, 'rgba(0,0,0,0)'); bd.addColorStop(1, 'rgba(0,0,0,.62)'); s.fillStyle = bd; s.beginPath(); s.ellipse(X, 390 * U, 92 * U, 54 * U, 0, 0, 7); s.fill();
  s.fillStyle = 'rgb(16,16,16)'; for (const d of [-1, 1]) { s.beginPath(); s.roundRect(X + d * 50 * U - 44 * U, 284 * U, 88 * U, 50 * U, 20 * U); s.fill(); } s.fillRect(X - 110 * U, 298 * U, 220 * U, 9 * U);
  s.fillStyle = 'rgba(255,255,255,.85)'; for (const d of [-1, 1]) { s.beginPath(); s.ellipse(X + d * 50 * U - 18 * U, 300 * U, 15 * U, 7 * U, -0.3, 0, 7); s.fill(); }
  /* hat: shell, ridge, brim */
  s.fillStyle = ball(X - 10 * U, 160 * U, 168 * U, 255, 70); s.beginPath(); s.moveTo(X - 138 * U, 244 * U); s.bezierCurveTo(X - 138 * U, 40 * U, X + 138 * U, 40 * U, X + 138 * U, 244 * U); s.fill();
  s.strokeStyle = 'rgba(0,0,0,.4)'; s.lineWidth = 9 * U; for (const d of [-1, 1]) { s.beginPath(); s.moveTo(X + d * 24 * U, 94 * U); s.quadraticCurveTo(X + d * 32 * U, 160 * U, X + d * 34 * U, 236 * U); s.stroke(); }
  s.fillStyle = ball(X - 60 * U, 220 * U, 220 * U, 255, 60); s.beginPath(); s.ellipse(X, 246 * U, 164 * U, 24 * U, 0, 0, 7); s.fill();
  const d = s.getImageData(0, 0, c.width, c.height).data, step = 14, a = Math.PI / 4;
  const hat = (px: number, py: number) => py < 268 * U && Math.abs(px - X) < 170 * U && d[(Math.floor(py / q) * c.width + Math.floor(px / q)) * 4] > 74;
  for (let i = -64; i < 64; i++) for (let j = -64; j < 64; j++) {
    const px = w / 2 + (i * Math.cos(a) - j * Math.sin(a)) * step, py = h / 2 + (i * Math.sin(a) + j * Math.cos(a)) * step; if (px < 2 || py < 2 || px > w - 3 || py > h - 3) continue;
    const l = d[(Math.floor(py / q) * c.width + Math.floor(px / q)) * 4] / 255; if (l < 0.03) continue;
    g.fillStyle = hat(px, py) ? ORANGE : '#E9E3FF'; g.beginPath(); g.arc(x + px, y + py, Math.sqrt(l) * step * 0.64, 0, 7); g.fill();
  }
}
const type = (g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, w = 400, c = INK, track = -0.01) => { g.font = `${w} ${size}px Lexend, sans-serif`; g.letterSpacing = `${size * track}px`; g.fillStyle = c; g.fillText(t, x, y); };
const front = () => canvasTex(1024, Math.round(H * PX), (g) => {
  const h = g.canvas.height; g.fillStyle = '#F7F6FC'; g.fillRect(0, 0, 1024, h);
  type(g, 'Sline Services', 80, 236, 50, 500, NAVY); g.textAlign = 'right'; type(g, 'On duty', 944, 236, 40, 400, '#6B688F'); g.textAlign = 'left';
  g.save(); g.beginPath(); g.roundRect(80, 290, 864, 768, 44); g.clip(); g.fillStyle = NAVY; g.fillRect(80, 290, 864, 768); portrait(g, 80, 290, 864, 768); g.restore();
  type(g, 'Yusuf Karim', 78, 1198, 108, 500, INK, -0.03); type(g, 'Lift technician', 80, 1272, 48, 400, '#5C5982');
  type(g, 'Pass 0417', 80, h - 92, 40, 400, '#5C5982', 0);
});
const back = () => canvasTex(1024, Math.round(H * PX), (g) => {
  const h = g.canvas.height; g.fillStyle = NAVY; g.fillRect(0, 0, 1024, h);
  type(g, 'Next job', 80, 236, 50, 500, LILAC); g.textAlign = 'right'; type(g, '10:12 AM', 944, 236, 40, 400, LILAC, 0); g.textAlign = 'left';
  ['Stopped', 'between', 'floors'].forEach((t, i) => type(g, t, 74, 444 + i * 140, 138, 500, '#fff', -0.035));
  /* the way there */
  const y = 930; g.strokeStyle = 'rgba(205,185,255,.35)'; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([1, 22]); g.beginPath(); g.moveTo(110, y); g.lineTo(914, y); g.stroke(); g.setLineDash([]); g.strokeStyle = LILAC; g.beginPath(); g.moveTo(110, y); g.lineTo(560, y); g.stroke();
  g.fillStyle = LILAC; g.beginPath(); g.arc(110, y, 16, 0, 7); g.fill(); g.fillStyle = ORANGE; g.beginPath(); g.arc(560, y, 26, 0, 7); g.fill(); g.strokeStyle = LILAC; g.lineWidth = 7; g.beginPath(); g.arc(914, y, 18, 0, 7); g.fillStyle = NAVY; g.fill(); g.stroke();
  type(g, 'On the way', 80, 1040, 48, 400, '#fff'); g.textAlign = 'right'; type(g, '12 min', 944, 1040, 48, 400, '#fff', 0); g.textAlign = 'left';
  g.fillStyle = 'rgba(205,185,255,.22)'; g.fillRect(80, 1130, 864, 3);
  type(g, 'Lift 2, main lobby', 80, 1236, 56, 500, '#fff', -0.02); type(g, 'One person inside, talking to us', 80, 1312, 42, 400, LILAC);
  type(g, 'Pass 0417', 80, h - 92, 40, 400, LILAC, 0);
});

export default function Pass({ live, say, act }: PieceProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, cv = el.querySelector('canvas')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false, stop = () => {};
    Promise.all(['400', '500'].map((w) => document.fonts.load(`${w} 50px Lexend`))).catch(() => null).then(() => {
      if (dead) return;
      const k = kit(cv, 24, '#A9ABB8', { sky: 0.34, key: 2.35, pos: [-1.9, 2.5, 3.6], exp: 0.92 }), { scene } = k;
      const wall = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), new T.MeshStandardMaterial({ map: pool('#C3C5D2', '#8386A0'), roughness: 1, envMapIntensity: 0.6 })); wall.position.z = -0.42; wall.receiveShadow = true; scene.add(wall);
      const metal = new T.MeshStandardMaterial({ color: '#8A8F99', metalness: 1, roughness: 0.34, envMapIntensity: 1.9 });
      /* card */
      const card = new T.Group(), sh = new T.Shape(), x = -W / 2, y = -H / 2;
      sh.moveTo(x + R, y); sh.lineTo(x + W - R, y); sh.quadraticCurveTo(x + W, y, x + W, y + R); sh.lineTo(x + W, y + H - R); sh.quadraticCurveTo(x + W, y + H, x + W - R, y + H); sh.lineTo(x + R, y + H); sh.quadraticCurveTo(x, y + H, x, y + H - R); sh.lineTo(x, y + R); sh.quadraticCurveTo(x, y, x + R, y);
      const slot = new T.Path(), sy = H / 2 - 0.062; slot.absarc(-0.062, sy, 0.0165, Math.PI / 2, Math.PI * 1.5, false); slot.absarc(0.062, sy, 0.0165, -Math.PI / 2, Math.PI / 2, false); slot.closePath(); sh.holes.push(slot);
      const body = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 20 }), new T.MeshStandardMaterial({ color: '#E7E4F6', roughness: 0.4 })); body.position.z = -D / 2; body.castShadow = true; card.add(body);
      const face = (map: T.Texture, flip: boolean) => {
        const g = new T.ShapeGeometry(sh, 20), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
        const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ map, roughness: 0.55, clearcoat: 0.55, clearcoatRoughness: 0.12, envMapIntensity: 1 })); m.position.z = (D / 2 + 0.0006) * (flip ? -1 : 1); if (flip) m.rotation.y = Math.PI; m.receiveShadow = true; card.add(m);
      };
      face(front(), false); face(back(), true);
      /* the seal: foil that changes colour as the card turns */
      const lines = canvasTex(512, 512, (g) => { g.fillStyle = '#777'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? '#bbb' : '#444'; g.lineWidth = 3; g.beginPath(); for (let a = 0; a <= 6.3; a += 0.05) { const r = 12 + i * 4.2 + Math.sin(a * 9 + i * 0.35) * 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } }); lines.colorSpace = T.NoColorSpace;
      const foil = canvasTex(512, 512, (g) => { const G = g.createConicGradient(0.4, 256, 256), c = ['#FFD9C9', '#F3B7F0', '#B9B4FF', '#9FE3FF', '#B4F5D8', '#FBF3B0']; for (let i = 0; i <= 12; i++) G.addColorStop(i / 12, c[i % 6]); g.fillStyle = G; g.fillRect(0, 0, 512, 512); }); foil.center.set(0.5, 0.5);
      const seal = new T.Mesh(new T.CircleGeometry(0.078, 64), new T.MeshPhysicalMaterial({ map: foil, metalness: 0.55, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.1, bumpMap: lines, bumpScale: 0.8, envMapIntensity: 1.8 })); seal.position.set(W / 2 - 0.06 - 0.078, -H / 2 + 0.128, D / 2 + 0.0014); card.add(seal);
      /* swivel, ring and crimp */
      const hook = new T.Group(), loop = new T.Mesh(new T.TorusGeometry(0.046, 0.0085, 14, 40), metal); loop.scale.y = 1.25; loop.position.y = -0.066; const pin = new T.Mesh(new T.CylinderGeometry(0.0165, 0.021, 0.05, 28), metal); pin.position.y = 0.012;
      const crimp = new T.Mesh(new T.BoxGeometry(0.158, 0.058, 0.05), metal); crimp.position.y = 0.064; hook.add(loop, pin); const joint = new T.Group(); joint.add(crimp); scene.add(joint, hook, card); for (const m of [loop, pin, crimp]) m.castShadow = true;
      /* two straps meeting at the crimp */
      const web = canvasTex(1024, 128, (g) => { g.fillStyle = ORANGE; g.fillRect(0, 0, 1024, 128); for (let i = 0; i < 1024; i += 4) { g.fillStyle = `rgba(${i % 8 ? '255,255,255' : '90,20,0'},.10)`; g.fillRect(i, 0, 2, 128); } g.fillStyle = 'rgba(90,20,0,.22)'; g.fillRect(0, 0, 1024, 7); g.fillRect(0, 121, 1024, 7); g.fillStyle = '#fff'; g.font = '500 56px Lexend, sans-serif'; g.textBaseline = 'middle'; g.fillText('Sline Services', 60, 66); g.fillText('Sline Services', 572, 66); }); web.wrapS = T.RepeatWrapping;
      const SEG = 44, strap = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((SEG + 1) * 6), 3)); const uv = new Float32Array((SEG + 1) * 4), ix: number[] = []; for (let i = 0; i <= SEG; i++) { uv.set([(i / SEG) * 1.35, 0, (i / SEG) * 1.35, 1], i * 4); if (i < SEG) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: web, roughness: 0.82, side: T.DoubleSide, envMapIntensity: 0.8 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
      const straps = [strap(), strap()];

      /* chain: 0 is fixed above the frame, N-1 is the swivel, Q is the middle of the card hanging under it */
      const N = 12, TOPY = 1.62, REST = 0.5, GAP = (TOPY - REST) / (N - 1), L = H / 2 + 0.058, CW = 9;
      type P = { x: number; y: number; z: number; ox: number; oy: number; oz: number };
      const pt = (x0: number, y0: number, z0 = 0): P => ({ x: x0, y: y0, z: z0, ox: x0, oy: y0, oz: z0 }), up0 = live && !still ? 1.9 : 0;
      const ch = Array.from({ length: N }, (_, i) => pt(up0 ? Math.sin(i * 1.9) * 0.05 : 0, TOPY - i * GAP + (up0 * i) / (N - 1))), Q = pt(up0 ? 0.12 : 0, REST - L + up0, up0 ? 0.05 : 0);
      const s = { yaw: up0 ? -2.4 : 0, yv: up0 ? 1 : 0, face: 0, held: false, px: 0, py: 0, gu: 0, gv: 0, acc: 0, mx: 0, my: 0, tx: 0, ty: 0, side: 0 };
      const hz = 1 / 240, tie = (a: P, b: P, r: number, wa: number, wb: number) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1e-6, f = (l - r) / l / (wa + wb); a.x += dx * f * wa; a.y += dy * f * wa; a.z += dz * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb; b.z -= dz * f * wb; };
      const sim = () => {
        for (const p of [...ch.slice(1), Q]) { const d = p === Q ? 0.9972 : 0.995, vx = (p.x - p.ox) * d, vy = (p.y - p.oy) * d, vz = (p.z - p.oz) * (d - 0.004); p.ox = p.x; p.oy = p.y; p.oz = p.z; p.x += vx; p.y += vy - 11 * hz * hz; p.z += vz - p.z * 14 * hz * hz; }
        const end = ch[N - 1];
        for (let i = 0; i < 22; i++) {
          ch[0].x = 0; ch[0].y = TOPY; ch[0].z = 0;
          if (s.held) { const l = Math.hypot(end.x - Q.x, end.y - Q.y) || 1, ux = (end.x - Q.x) / l, uy = (end.y - Q.y) / l, cx = s.px - (s.gu * uy + s.gv * ux), cy = s.py - (-s.gu * ux + s.gv * uy); Q.x += (cx - Q.x) * 0.22; Q.y += (cy - Q.y) * 0.22; Q.z += (0.22 - Q.z) * 0.02; }
          for (let j = 1; j < N; j++) tie(ch[j - 1], ch[j], GAP, j === 1 ? 0 : 1, j === N - 1 ? 0.5 : 1);
          tie(end, Q, L, 1, 1 / CW);
        }
      };
      const v = new T.Vector3(), u = new T.Vector3(), f = new T.Vector3(), m4 = new T.Matrix4(), yq = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
      const curve = new T.CatmullRomCurve3(ch.map((p) => new T.Vector3(p.x, p.y, p.z)));
      const paint = () => {
        const end = ch[N - 1]; u.set(end.x - Q.x, end.y - Q.y, end.z - Q.z).normalize(); f.set(0, 0, 1).addScaledVector(u, -u.z).normalize(); v.crossVectors(u, f); m4.makeBasis(v, u, f);
        card.position.set(Q.x, Q.y, Q.z); card.quaternion.setFromRotationMatrix(m4).multiply(yq.setFromAxisAngle(Y, s.yaw + s.tx * 0.2)); card.rotateX(-s.ty * 0.07);
        foil.rotation = s.yaw * 1.6 + (s.tx - s.ty) * 0.9 + Q.x * 2; // foil: the colours slide as the angle changes
        hook.position.set(end.x, end.y, end.z); hook.quaternion.copy(card.quaternion); const a = ch[N - 2]; joint.position.copy(hook.position); joint.rotation.set(0, 0, Math.atan2(a.x - end.x, a.y - end.y) * -0.8);
        curve.points.forEach((p, i) => p.set(ch[i].x, ch[i].y, ch[i].z)); curve.points[N - 1].addScaledVector(v.set(end.x - a.x, end.y - a.y, 0).normalize(), -0.05);
        straps.forEach((m, k2) => {
          const P2 = m.geometry.attributes.position as T.BufferAttribute, d = k2 ? 1 : -1;
          for (let i = 0; i <= SEG; i++) { const t0 = i / SEG, c = curve.getPoint(t0), g = curve.getTangent(t0), sp = Math.pow(1 - t0, 1.15) * 0.3 * d, nx = -g.y, ny = g.x, l = Math.hypot(nx, ny) || 1, w = 0.062, tw = Math.sin(t0 * Math.PI) * 0.018 * d; P2.setXYZ(i * 2, c.x + sp - (nx / l) * w, c.y - (ny / l) * w, c.z + 0.006 * d + tw); P2.setXYZ(i * 2 + 1, c.x + sp + (nx / l) * w, c.y + (ny / l) * w, c.z + 0.006 * d - tw); }
          P2.needsUpdate = true; m.geometry.computeVertexNormals();
        });
        k.r.render(scene, k.cam);
      };
      const size = () => { const tall = cv.clientWidth < cv.clientHeight; k.size(tall ? 1.16 : 1.5, tall ? 1.9 : 1.98); k.cam.position.y = 0.05; k.cam.lookAt(0, tall ? 0.0 : 0.04, 0); };
      const tell = () => { const b = Math.abs(Math.round(s.face / Math.PI)) % 2; if (b !== s.side) { s.side = b; } say?.(b ? 'The job is on the back' : 'Swing it, or tap to turn it over'); };
      const t = ticker((dt) => {
        if (still) { ch.forEach((p, i) => Object.assign(p, pt(0, TOPY - i * GAP))); if (!s.held) Object.assign(Q, pt(0, REST - L)); s.yaw = s.face; s.yv = 0; paint(); return s.held; }
        s.acc += dt; while (s.acc > hz) {
          sim(); s.acc -= hz; const vx = (Q.x - Q.ox) / hz, goal = s.face + (s.held ? -s.gu * 1.3 : 0); s.yv += ((goal - s.yaw) * 46 - s.yv * 5.2 + vx * 5) * hz; s.yaw += s.yv * hz;
        }
        const e = 1 - Math.exp(-dt * 6); s.tx += (s.mx - s.tx) * e; s.ty += (s.my - s.ty) * e; paint();
        return s.held || Math.hypot(Q.x - Q.ox, Q.y - Q.oy, Q.z - Q.oz) > 0.000022 || Math.abs(Q.x) > 0.004 || Math.abs(s.yaw - s.face) + Math.abs(s.yv) > 0.008 || Math.abs(s.mx - s.tx) + Math.abs(s.my - s.ty) > 0.004;
      });
      const turn = (d: number) => { s.face = (Math.round(s.face / Math.PI) + d) * Math.PI; if (still) s.yaw = s.face; else s.yv += d * 3; snd.play('click', 0.4); tell(); t.wake(); };
      if (act) act.current = () => turn(1);
      size(); paint(); el.dataset.ready = 'true'; t.wake();
      const ro = new ResizeObserver(() => { size(); paint(); }); ro.observe(cv);
      const ac = new AbortController(), o = { signal: ac.signal }, host = live ? el : el.closest<HTMLElement>('[data-play-host]') ?? el;
      host.addEventListener('pointerleave', () => { s.mx = s.my = 0; t.wake(); }, o);
      host.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || still) return; const r = el.getBoundingClientRect(); s.mx = s.held ? 0 : ((e.clientX - r.left) / r.width) * 2 - 1; s.my = s.held ? 0 : 1 - ((e.clientY - r.top) / r.height) * 2; t.wake(); }, o);
      if (live) {
        say?.('Job accepted'); const w = setTimeout(tell, 2200); ac.signal.addEventListener('abort', () => clearTimeout(w));
        let id = -1, x0 = 0, y0 = 0, t0 = 0, lx = 0, lt = 0, vx = 0;
        const hit = (e: PointerEvent) => k.aim(e.clientX, e.clientY).intersectObject(card, true).length > 0;
        el.addEventListener('pointerdown', (e) => {
          if (id !== -1 || e.button || !hit(e)) return; id = e.pointerId; el.setPointerCapture(id); el.style.cursor = 'grabbing'; const p = k.at(e.clientX, e.clientY, 0.1), end = ch[N - 1], l = Math.hypot(end.x - Q.x, end.y - Q.y) || 1, ux = (end.x - Q.x) / l, uy = (end.y - Q.y) / l, dx = p.x - Q.x, dy = p.y - Q.y;
          s.gu = dx * uy - dy * ux; s.gv = dx * ux + dy * uy; s.px = p.x; s.py = p.y; s.held = true; x0 = lx = e.clientX; y0 = e.clientY; t0 = lt = e.timeStamp; vx = 0; snd.play('click', 0.1); t.wake();
        }, o);
        el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) { if (e.pointerType !== 'touch') el.style.cursor = hit(e) ? 'grab' : 'default'; return; } const p = k.at(e.clientX, e.clientY, 0.1), d = Math.max(4, e.timeStamp - lt); vx = vx * 0.6 + ((e.clientX - lx) / d) * 0.4; lx = e.clientX; lt = e.timeStamp; s.px = p.x; s.py = p.y; t.wake(); }, o);
        const up = (e: PointerEvent) => {
          if (e.pointerId !== id) return; id = -1; s.held = false; el.style.cursor = 'grab'; const far = Math.hypot(e.clientX - x0, e.clientY - y0);
          if (far < 7 && e.timeStamp - t0 < 400) turn(s.gu < 0 ? -1 : 1); else if (Math.abs(vx) > 1.5 && e.timeStamp - lt < 80) turn(Math.sign(vx)); t.wake();
        };
        el.addEventListener('pointerup', up, o); el.addEventListener('pointercancel', up, o);
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); turn(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); } }, o);
      } else if (!still) { Q.ox -= 0.006; s.yv = 2.2; t.wake(); } // the tile just gets a nudge
      stop = () => { ac.abort(); ro.disconnect(); t.stop(); k.free(); };
    }).catch((e) => console.error(e));
    return () => { dead = true; stop(); };
  }, [live, say, act]);
  return <div ref={root} className="piece ps" {...(live ? { role: 'button', tabIndex: 0, 'aria-label': 'Technician pass. Press Enter to turn it over.' } : {})}><canvas aria-hidden="true" /></div>;
}
