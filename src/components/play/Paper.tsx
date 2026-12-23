'use client';
/* Crumple to delete. Carry the note toward the bin and it crushes in your hand on the way; bring it back and it
   opens again. Let go near the bin and it is gone, and one tap on the bin undoes it.
   The crush is real: a sheet was simulated being squeezed into a ball, and 13 moments of it are kept in
   crumple.bin. The hand only decides how far through it we are. */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { kit, canvasTex, pool, T } from './three-kit';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

const NX = 45, NY = 59, NV = NX * NY, K = 13;
const NOTES = ['Make the logo bigger', 'Can it pop more?', 'final_v7 final FINAL', 'Add one more banner', 'Same, but different'];
const BIN_H = 0.54, BIN_R = 0.25, G = 9;
let baked: Promise<Int16Array> | null = null;

export default function Paper({ live, say, act }: PieceProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, cv = el.querySelector('canvas')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false, stop = () => {};
    baked ??= fetch('/media/play/crumple.bin').then((r) => r.arrayBuffer()).then((b) => new Int16Array(b));
    Promise.all([baked, document.fonts.load('400 80px "Faculty Glyphic"').catch(() => null)]).then(([data]) => {
      if (dead) return;
      const k = kit(cv, 27, '#7F9586', { sky: 0.36, key: 2.5, pos: [-1.8, 2.7, 3.3], exp: 0.92, soft: 7 }), { scene } = k;
      const FLOOR = -0.82;
      /* wall and floor in one sweep, so there is no corner */
      const sweep = new T.PlaneGeometry(6, 6, 1, 60), sp = sweep.attributes.position;
      for (let i = 0; i < sp.count; i++) { const s = 3 - sp.getY(i), wall = 2.6, R = 0.9, arc = (R * Math.PI) / 2; let y, z; if (s < wall) { y = FLOOR + R + wall - s; z = -0.55; } else if (s < wall + arc) { const a = (s - wall) / R; y = FLOOR + R - Math.sin(a) * R; z = -0.55 + R - Math.cos(a) * R; } else { y = FLOOR; z = -0.55 + R + (s - wall - arc); } sp.setY(i, y); sp.setZ(i, z); }
      sweep.computeVertexNormals(); const room = new T.Mesh(sweep, new T.MeshStandardMaterial({ map: pool('#AFC2B2', '#6E8877', 0.44, 0.5), roughness: 1, envMapIntensity: 0.7 })); room.receiveShadow = true; scene.add(room);
      /* bin: punched sheet metal */
      const bin = new T.Group(), holes = canvasTex(1024, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#000'; for (let r = 0; r < 9; r++) for (let c = 0; c < 64; c++) { g.beginPath(); g.arc((c + (r % 2) / 2 + 0.25) * 16, 34 + r * 23, 4.6, 0, 7); g.fill(); } }); holes.wrapS = T.RepeatWrapping;
      const steel = { color: '#23483A', roughness: 0.36, metalness: 0.5, envMapIntensity: 1.6 };
      const wall = new T.Mesh(new T.CylinderGeometry(BIN_R, BIN_R * 0.8, BIN_H, 72, 1, true), new T.MeshStandardMaterial({ ...steel, side: T.DoubleSide, alphaMap: holes, alphaTest: 0.5, alphaToCoverage: true }));
      wall.position.y = BIN_H / 2; const lip = new T.Mesh(new T.TorusGeometry(BIN_R, 0.0105, 14, 90), new T.MeshStandardMaterial(steel)); lip.rotation.x = Math.PI / 2; lip.position.y = BIN_H;
      const foot = new T.Mesh(new T.CylinderGeometry(BIN_R * 0.81, BIN_R * 0.81, 0.03, 72), new T.MeshStandardMaterial(steel)); foot.position.y = 0.015; for (const m of [wall, lip, foot]) { m.castShadow = m.receiveShadow = true; bin.add(m); } scene.add(bin);
      /* the note */
      let which = 0;
      const page = (i: number) => canvasTex(768, 1024, (g) => {
        g.fillStyle = '#FCFBF8'; g.fillRect(0, 0, 768, 1024); g.fillStyle = '#1C2333'; g.font = '400 104px "Faculty Glyphic", Georgia, serif'; g.textBaseline = 'alphabetic';
        const words = NOTES[i % NOTES.length].split(' '), lines: string[] = []; let l = ''; for (const w of words) { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > 600 && l) { lines.push(l); l = w; } else l = t; } lines.push(l);
        lines.forEach((t, j) => g.fillText(t, 80, 186 + j * 124));
      });
      const shape = (geo: T.BufferGeometry, c: number) => { const f = Math.max(0, Math.min(K - 1.0001, c * (K - 1))), a = Math.floor(f), u = f - a, P = geo.attributes.position.array as Float32Array, A = a * NV * 3, B = (a + 1) * NV * 3, s = 0.75 / 32767; for (let i = 0; i < NV * 3; i++) P[i] = (data[A + i] * (1 - u) + data[B + i] * u) * s; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
      const sheet = () => { const g = new T.PlaneGeometry(0.75, 1, NX - 1, NY - 1); shape(g, 0); g.boundingSphere = new T.Sphere(new T.Vector3(), 1); return g; };
      const mat = (i: number) => { const m = new T.MeshStandardMaterial({ map: page(i), roughness: 0.95, side: T.DoubleSide, envMapIntensity: 1.1 }); m.shadowSide = T.DoubleSide; return m; };
      const note = new T.Mesh(sheet(), mat(0)); note.castShadow = note.receiveShadow = true; scene.add(note);
      const ballGeo = sheet(); shape(ballGeo, 1);
      const SLOT = [[-0.03, 0.2, 0.04], [0.05, 0.27, -0.05], [-0.06, 0.45, -0.02], [0.06, 0.52, 0.04], [-0.01, 0.66, -0.02]];
      const pile: T.Mesh[] = [];

      const home = new T.Vector3(), mouth = new T.Vector3();
      const s = { x: 0, y: 0, z: 0, vx: 0, vy: 0, c: 0, cv: 0, crease: 0, shown: -1, a: 0, b: 0, av: 0, bv: 0, mode: 'rest' as 'rest' | 'held' | 'fly' | 'gone' | 'out', px: 0, py: 0, gx: 0, gy: 0, hvx: 0, hvy: 0, t: 0, wob: 0, wv: 0, hits: 0, enter: 0, land: [0, 0, 0] as number[], mx: 0, my: 0, tx: 0, ty: 0, auto: 0 };
      const size = () => {
        const tall = cv.clientWidth < cv.clientHeight; k.size(tall ? 1.36 : 2.2, tall ? 1.9 : 2.02); k.cam.position.y = 0.16; k.cam.lookAt(0, tall ? 0.02 : -0.02, 0);
        home.set(tall ? -0.12 : -0.36, tall ? 0.36 : 0.16, 0.1); bin.position.set(tall ? 0.3 : 0.62, FLOOR, 0.12); mouth.set(bin.position.x, FLOOR + BIN_H, 0.12);
        if (s.mode === 'rest') { s.x = home.x; s.y = home.y; } pile.forEach((b, i) => b.position.set(bin.position.x + SLOT[i][0], FLOOR + SLOT[i][1], 0.12 + SLOT[i][2]));
      };
      size(); s.x = home.x; s.y = home.y; s.z = home.z;
      const near = (x: number, y: number) => 1 - Math.min(1, Math.hypot(x - mouth.x, (y - mouth.y - 0.16) * 0.9) / Math.hypot(home.x - mouth.x, (home.y - mouth.y - 0.16) * 0.9));
      const ease = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
      const paint = () => {
        const c = Math.max(0, Math.min(1, s.c)); if (Math.abs(c - s.shown) > 0.0004) { shape(note.geometry, c); s.shown = c; }
        note.position.set(s.x, s.y, s.z + c * 0.06); note.rotation.set(s.a - s.ty * 0.10 * (1 - c), s.tx * 0.16 * (1 - c), s.b); note.visible = s.mode !== 'gone';
        bin.rotation.z = s.wob; k.r.render(scene, k.cam);
      };
      const drop = () => {
        s.mode = 'fly'; s.hits = 0; const T0 = 0.42, slot = SLOT[Math.min(pile.length, SLOT.length - 1)]; s.land = slot;
        s.vx = (mouth.x + slot[0] * 0.5 - s.x) / T0; s.vy = (mouth.y + 0.1 - s.y + 0.5 * G * T0 * T0) / T0; s.av = -5; s.bv = -s.vx * 5; say?.('');
      };
      const bring = () => { // out of the bin again
        const b = pile.pop(); if (!b) return; which = b.userData.n; (note.material as T.MeshStandardMaterial).map?.dispose(); (note.material as T.MeshStandardMaterial).map = page(which); (note.material as T.MeshStandardMaterial).needsUpdate = true;
        s.x = b.position.x; s.y = b.position.y; s.z = b.position.z; s.a = b.rotation.x; s.b = b.rotation.z; scene.remove(b); s.c = 1; s.cv = 0; s.mode = 'out'; s.vx = 0; s.vy = 4.1; s.crease = 0.05; s.wv = 1.4; snd.play('paper', 1); say?.('Back again, a little creased'); t.wake();
      };
      const fresh = () => {
        if (s.mode !== 'gone') { say?.('Throw this one away first'); return; }
        which++; const m = note.material as T.MeshStandardMaterial; m.map?.dispose(); m.map = page(which); m.needsUpdate = true;
        Object.assign(s, { mode: 'rest', c: 0, cv: 0, crease: 0, a: 0, b: 0.06, av: 0, bv: 0, x: home.x, y: home.y + 1.5, vx: 0, vy: 0, z: home.z }); say?.('Carry the note to the bin'); t.wake();
      };
      if (act) act.current = fresh;
      const t = ticker((dt, now) => {
        const n = 4, h = dt / n; let goal = s.crease, busy = true;
        for (let i = 0; i < n; i++) {
          if (s.mode === 'held') {
            goal = Math.max(s.crease, ease(0.1, 0.8, near(s.px, s.py))); const g = 1 - Math.min(1, s.c * 1.15), tx = s.px - s.gx * g, ty = Math.max(FLOOR + 0.2, s.py - s.gy * g);
            const q = 1 - Math.exp(-h * 34); s.x += (tx - s.x) * q; s.y += (ty - s.y) * q; s.z += (0.34 - s.z) * (1 - Math.exp(-h * 9));
            s.b += (Math.max(-0.5, Math.min(0.5, -s.hvx * 0.07)) * (1 - s.c * 0.4) - s.b) * (1 - Math.exp(-h * 9)); s.a += (s.c * 0.9 - s.a) * (1 - Math.exp(-h * 7));
          } else if (s.mode === 'fly' || s.mode === 'out') {
            s.vy -= G * h; s.x += s.vx * h; s.y += s.vy * h; s.a += s.av * h; s.b += s.bv * h; goal = s.mode === 'fly' ? 1 : s.crease;
            if (s.mode === 'fly') {
              s.z += (mouth.z + s.land[2] - s.z) * (1 - Math.exp(-h * 9)); const fl = FLOOR + s.land[1], inside = s.y < mouth.y + 0.02;
              if (inside) { const lim = BIN_R * 0.42, d = s.x - bin.position.x; if (Math.abs(d) > lim) { s.x = bin.position.x + Math.sign(d) * lim; s.vx *= -0.35; s.wv += Math.sign(d) * 1.1; snd.play('thud', 0.15); } }
              if (s.y < fl && s.vy < 0) { s.y = fl; const hit = -s.vy; s.vy = hit * 0.24; s.vx *= 0.3; s.av *= 0.3; s.bv *= 0.3; s.wv += (s.x - bin.position.x >= 0 ? -1 : 1) * Math.min(0.5, hit * 0.1); snd.play('thud', Math.min(1, hit / 5)); if (live && s.hits === 0) navigator.vibrate?.(14);
                if (++s.hits > 2 || hit < 0.5) { // it stays there as itself, and the sheet is free for the next one
                  const b = new T.Mesh(ballGeo, (note.material as T.Material).clone()); (b.material as T.MeshStandardMaterial).map = page(which); b.castShadow = b.receiveShadow = true; b.userData.n = which; b.position.set(s.x, fl, s.z); b.rotation.set(s.a, 0, s.b);
                  if (pile.length >= SLOT.length) { const o = pile.shift()!; scene.remove(o); (o.material as T.MeshStandardMaterial).map?.dispose(); } pile.push(b); scene.add(b); s.mode = 'gone'; s.vx = s.vy = 0; say?.('Deleted. Tap the bin to undo.'); break; } }
            } else if (s.y > mouth.y + 0.34 || s.vy < 0) { s.mode = 'rest'; }
          } else if (s.mode === 'rest') {
            s.vx += ((home.x - s.x) * 90 - s.vx * 15) * h; s.vy += ((home.y - s.y) * 90 - s.vy * 15) * h; s.x += s.vx * h; s.y += s.vy * h; s.z += (home.z - s.z) * (1 - Math.exp(-h * 7));
            s.av += ((0 - s.a) * 70 - s.av * 13) * h; s.bv += ((-0.035 - s.b) * 70 - s.bv * 13) * h; s.a += s.av * h; s.b += s.bv * h;
          }
          const kc = s.mode === 'fly' ? 500 : s.mode === 'held' ? 260 : 60, dc = s.mode === 'fly' ? 40 : s.mode === 'held' ? 30 : 15; s.cv += ((goal - s.c) * kc - s.cv * dc) * h; s.c += s.cv * h;
          s.wv += (-s.wob * 420 - s.wv * 11) * h; s.wob += s.wv * h; s.hvx *= Math.exp(-h * 8); s.hvy *= Math.exp(-h * 8);
        }
        if (Math.abs(s.cv) > 0.5 && Math.random() < Math.min(0.9, Math.abs(s.cv) * 0.35)) snd.play('paper', Math.min(1, Math.abs(s.cv) * 0.35));
        if (still && (s.mode === 'rest' || s.mode === 'fly')) { if (s.mode === 'rest') { s.x = home.x; s.y = home.y; s.c = s.crease; s.a = 0; s.b = -0.035; s.vx = s.vy = s.cv = 0; } }
        const e = 1 - Math.exp(-dt * 6); s.tx += (s.mx - s.tx) * e; s.ty += (s.my - s.ty) * e;
        const calm = Math.abs(s.wob) + Math.abs(s.wv) * 0.05 < 0.0008 && Math.abs(s.mx - s.tx) + Math.abs(s.my - s.ty) < 0.004; if (calm) s.wob = s.wv = 0;
        if (s.mode === 'gone') busy = !calm; else if (s.mode === 'rest') busy = !calm || Math.hypot(home.x - s.x, home.y - s.y) + Math.abs(home.z - s.z) + Math.abs(s.c - goal) + Math.abs(s.b + 0.035) + Math.abs(s.a) > 0.004 || Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.cv) > 0.01;
        void now; paint(); return busy;
      });
      s.b = -0.035; paint(); el.dataset.ready = 'true';
      const ro = new ResizeObserver(() => { size(); paint(); t.wake(); }); ro.observe(cv);
      const ac = new AbortController(), o = { signal: ac.signal }, host = live ? el : el.closest<HTMLElement>('[data-play-host]') ?? el;
      host.addEventListener('pointerleave', () => { s.mx = s.my = 0; t.wake(); }, o);
      host.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || still) return; const r = el.getBoundingClientRect(); s.mx = ((e.clientX - r.left) / r.width) * 2 - 1; s.my = 1 - ((e.clientY - r.top) / r.height) * 2; t.wake(); }, o);
      const over = (e: PointerEvent) => { const r = k.aim(e.clientX, e.clientY); return s.mode !== 'gone' && r.intersectObject(note, false).length ? 'note' : r.intersectObjects([foot, lip, wall, ...pile], false).length ? 'bin' : ''; };
      if (live) {
        say?.('Carry the note to the bin'); let id = -1, lx = 0, ly = 0, lt = 0;
        el.addEventListener('pointerdown', (e) => {
          if (id !== -1 || e.button) return; const w = over(e);
          if (w === 'bin') { if (s.mode === 'gone') bring(); else { s.wv += 2.2; snd.play('thud', 0.3); t.wake(); } return; }
          if (w !== 'note' || s.mode === 'fly') return; id = e.pointerId; el.setPointerCapture(id); el.dataset.held = 'true'; el.style.cursor = 'grabbing';
          const p = k.at(e.clientX, e.clientY, 0.3); Object.assign(s, { mode: 'held', px: p.x, py: p.y, gx: p.x - s.x, gy: p.y - s.y, hvx: 0, hvy: 0 }); lx = p.x; ly = p.y; lt = e.timeStamp; snd.play('paper', 0.3); t.wake();
        }, o);
        el.addEventListener('pointermove', (e) => {
          if (e.pointerId !== id) { if (e.pointerType !== 'touch') el.style.cursor = over(e) === 'note' ? 'grab' : over(e) ? 'pointer' : 'default'; return; }
          const p = k.at(e.clientX, e.clientY, 0.3), d = Math.max(4, e.timeStamp - lt); s.hvx = s.hvx * 0.6 + ((p.x - lx) / d) * 1000 * 0.4; s.hvy = s.hvy * 0.6 + ((p.y - ly) / d) * 1000 * 0.4; lx = s.px = p.x; ly = s.py = p.y; lt = e.timeStamp; t.wake();
        }, o);
        const up = (e: PointerEvent) => {
          if (e.pointerId !== id) return; id = -1; delete el.dataset.held; el.style.cursor = 'grab'; if (e.timeStamp - lt > 90) s.hvx = s.hvy = 0;
          const fx = s.px + s.hvx * 0.14, fy = s.py + s.hvy * 0.14, c = Math.max(near(s.px, s.py), near(fx, fy));
          if (c > 0.52) drop(); else { s.mode = 'rest'; s.vx = s.hvx; s.vy = s.hvy; if (s.c > 0.25) s.crease = 0.05; say?.('Carry the note to the bin'); } t.wake();
        };
        el.addEventListener('pointerup', up, o); el.addEventListener('pointercancel', up, o);
        el.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (s.mode === 'gone') bring(); else if (s.mode === 'rest') { drop(); t.wake(); } }, o);
      } else if (!still) { // the tile picks the note up, squeezes it a little and thinks better of it
        const w = setTimeout(() => { s.mode = 'held'; s.gx = s.gy = 0; s.px = home.x; s.py = home.y; const a = performance.now(); const i = setInterval(() => { const u = Math.min(1, (performance.now() - a) / 620), v = u * u * (3 - 2 * u); s.px = home.x + (mouth.x - home.x) * 0.55 * v; s.py = home.y + (mouth.y + 0.25 - home.y) * 0.5 * v; if (performance.now() - a > 820) { clearInterval(i); s.mode = 'rest'; } }, 16); ac.signal.addEventListener('abort', () => clearInterval(i)); t.wake(); }, 120);
        ac.signal.addEventListener('abort', () => clearTimeout(w));
      }
      stop = () => { ac.abort(); ro.disconnect(); t.stop(); k.free(); };
    }).catch((e) => console.error(e));
    return () => { dead = true; stop(); };
  }, [live, say, act]);
  return <div ref={root} className="piece pp" {...(live ? { role: 'button', tabIndex: 0, 'aria-label': 'A note and a bin. Press Enter to throw it away, and again to undo.' } : {})}><canvas aria-hidden="true" /></div>;
}
