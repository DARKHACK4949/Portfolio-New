'use client';
/* Just enough frost. Glass controls look right over the photo the designer chose and fall apart over everyone else's.
   This one measures what is behind it. Over something calm it stays clear; over something busy it frosts, and it tints
   itself only as far as the words need to reach 4.5 to 1. The small button is a second drop, joined to the
   first by a neck that stretches as it trails behind, lets go if you are quick, and flows back together. */
import { useEffect, useRef, useState } from 'react';
import type { PieceProps } from './pieces';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

const SRC = '/media/play/meadow.webp', HW = 128, HH = 36, R = 36, GAP = 4; // close enough that the two drops share a proper neck at rest
const FRAG = `#version 300 es
precision highp float;uniform sampler2D uT;uniform vec2 uRes,uImg,uBtn;uniform vec4 uBar;uniform float uR,uU,uFrost,uA,uDark;out vec4 o;
vec2 cover(vec2 p){float s=max(uRes.x/uImg.x,uRes.y/uImg.y);return (p-.5*uRes)/(uImg*s)+.5;}
float sd(vec2 p){vec2 q=abs(p-uBar.xy)-vec2(uBar.z-uBar.w,0.);float a=length(max(q,0.))-uBar.w;float b=length(p-uBtn)-uR;float k=36.*uU;float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 look(vec2 p,float lod,float rad){if(rad<.6)return textureLod(uT,cover(p),0.).rgb;vec3 c=vec3(0.);float a0=hs(p)*.9;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=float(i)*2.39996+a0;c+=textureLod(uT,cover(p+vec2(cos(a),sin(a))*sqrt(f)*rad),lod).rgb;}return c/14.;}
void main(){vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec3 c=texture(uT,cover(p)).rgb;float d=sd(p);
 float s=sd(p-vec2(0.,9.*uU));c*=1.-.30*exp(-max(s,0.)/(15.*uU))*step(0.,d+1.);
 if(d<1.5){float e=.75;vec2 n=normalize(vec2(sd(p+vec2(e,0.))-sd(p-vec2(e,0.)),sd(p+vec2(0.,e))-sd(p-vec2(0.,e)))+1e-5);
  float b=clamp(-d/(uBar.w*.86),0.,1.),k=1.-b;float bend=k*k*k*k*uBar.w*.92;float rad=uFrost*17.*uU,lod=uFrost*3.2;
  vec3 g=vec3(look(p-n*bend*1.07,lod,rad).r,look(p-n*bend,lod,rad).g,look(p-n*bend*.93,lod,rad).b);
  float y=dot(g,vec3(.3,.6,.1));g=mix(vec3(y),g,1.18);vec3 t=uDark>.5?vec3(.02,.035,.045):vec3(.97,.98,.98);
  g=pow(mix(lin(clamp(g,0.,1.)),lin(t),uA),vec3(1./2.2));
  float l=dot(n,normalize(vec2(-.55,-.83)));float rim=smoothstep(-2.6*uU,-.2*uU,d)*smoothstep(.9,0.,max(d,0.));
  g+=rim*(.62*pow(max(l,0.),2.)+.34*pow(max(-l,0.),2.)+.10);g+=.07*k*k*max(l,0.);g+=(hs(p)-.5)*.02*uFrost;
  c=mix(g,c,smoothstep(-.7,.7,d));}
 o=vec4(c,1.);}`;
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>;

export default function Glass({ live = false, say, act }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), [on, setOn] = useState(live);
  useEffect(() => {
    const el = root.current!, c = cv.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) return;
    const pr = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]] as const) { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return; } gl.attachShader(pr, o); }
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['uRes', 'uImg', 'uBar', 'uBtn', 'uR', 'uU', 'uFrost', 'uA', 'uDark'].map((n) => [n, gl.getUniformLocation(pr, n)]));
    const img = new Image(); let ready = false, dead = false, W = 1, H = 1, u = 1, D = 1, lum: Float32Array | null = null, lw = 1, lh = 1, clear = false, told = '';
    /* the bar and its button: where they are and how fast. fr, a, dk: frost, tint and which way the tint goes */
    const s = { x: 0, y: 0, vx: 0, vy: 0, bx: 0, by: 0, bvx: 0, bvy: 0, sx: 0, held: false, px: 0, py: 0, t: 0, moved: 0, fr: 0, a: 0.05, dk: 1, tdk: 1, auto: 0 };
    const lim = () => [(HW + 14) * u, W - (HW + GAP + 2 * R + 14) * u, (HH + 14) * u, H - (HH + 14) * u], rest = () => [s.x + (HW + GAP + R) * u, s.y];
    const read = () => { // light and busyness of what is right behind the bar
      if (!lum) return { f: 0, a: 0.05, dk: 1 }; const kx = lw / W, ky = lh / H, x0 = Math.max(0, Math.floor((s.x - HW * u) * kx)), x1 = Math.min(lw - 1, Math.ceil((s.x + (HW + GAP + 2 * R) * u) * kx)), y0 = Math.max(0, Math.floor((s.y - HH * u) * ky)), y1 = Math.min(lh - 1, Math.ceil((s.y + HH * u) * ky));
      let n = 0, m = 0, q = 0; const v: number[] = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const l = lum[y * lw + x]; v.push(l); m += l; q += l * l; n++; } m /= n; const sd = Math.sqrt(Math.max(0, q / n - m * m)); v.sort((a, b) => a - b);
      const f = clear ? 0 : Math.max(0, Math.min(1, (sd - 0.035) / 0.12)), sq = (x: number) => x ** 2.2, soft = 1 - 0.72 * f, hi = sq(Math.min(1, m + (v[Math.floor(n * 0.97)] - m) * soft)), lo = sq(Math.max(0, m + (v[Math.floor(n * 0.03)] - m) * soft));
      const aw = Math.max(0, (hi - 0.172) / (hi - 0.002)), ad = Math.max(0, (0.215 - lo) / (0.95 - lo)), dk = s.tdk ? (aw > ad + 0.12 ? 0 : 1) : ad > aw + 0.12 ? 1 : 0; return { f, dk, a: clear ? 0.05 : Math.min(0.86, 0.05 + (dk ? aw : ad)) };
    };
    const draw = () => {
      if (!ready || dead) return; const k = Math.min(0.14, Math.abs(s.sx) / (2600 * u)), hw = HW * u * (1 + k), hh = HH * u * (1 - k * 0.55);
      gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.uRes, c.width, c.height); gl.uniform2f(U.uImg, img.width, img.height); gl.uniform4f(U.uBar, s.x * D, s.y * D, hw * D, hh * D); gl.uniform2f(U.uBtn, s.bx * D, s.by * D); gl.uniform1f(U.uR, R * u * D); gl.uniform1f(U.uU, u * D); gl.uniform1f(U.uFrost, s.fr); gl.uniform1f(U.uA, s.a); gl.uniform1f(U.uDark, s.dk); gl.drawArrays(gl.TRIANGLES, 0, 3);
      bar.current!.style.transform = `translate(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px) translate(-50%,-50%)`; btn.current!.style.transform = `translate(${s.bx.toFixed(2)}px,${s.by.toFixed(2)}px) translate(-50%,-50%)`; el.style.setProperty('--gc', s.dk > 0.5 ? '#FFFFFF' : '#0B1216'); el.dataset.ready = '';
    };
    const loop = ticker((dt) => {
      const [x0, x1, y0, y1] = lim();
      if (s.auto) { s.auto += dt; const e = 0.5 - 0.5 * Math.cos(Math.min(1, s.auto / 3.6) * Math.PI * 2), px = s.x; s.x = x0 + (x1 - x0) * (0.42 + 0.5 * Math.sin(e * Math.PI * 0.5) * (s.auto < 1.8 ? 1 : 1)) ; s.y = y0 + (y1 - y0) * (0.5 + 0.34 * e); s.vx = (s.x - px) / Math.max(dt, 0.001); if (s.auto > 3.6) s.auto = 0; }
      else if (!s.held) { s.x += s.vx * dt; s.y += s.vy * dt; const k = Math.exp(-5 * dt); s.vx *= k; s.vy *= k; if (s.x < x0 || s.x > x1) { s.x += (Math.max(x0, Math.min(x1, s.x)) - s.x) * Math.min(1, dt * 18); s.vx *= 0.6; } if (s.y < y0 || s.y > y1) { s.y += (Math.max(y0, Math.min(y1, s.y)) - s.y) * Math.min(1, dt * 18); s.vy *= 0.6; } }
      if (s.held) { const k = Math.exp(-9 * dt); s.vx *= k; s.vy *= k; } // stop moving and the stretch goes, even with the finger still down
      const [gx, gy] = rest(); if (still) { s.bx = gx; s.by = gy; s.sx = 0; } else { for (let i = 0; i < 4; i++) { const h = dt / 4; s.bvx += ((gx - s.bx) * 240 - s.bvx * 21) * h; s.bvy += ((gy - s.by) * 240 - s.bvy * 21) * h; s.bx += s.bvx * h; s.by += s.bvy * h; } s.sx += (s.vx - s.sx) * Math.min(1, dt * 12); }
      const r = read(), k = still ? 1 : 1 - Math.exp(-dt * 9); if (r.dk !== s.tdk) s.tdk = r.dk; s.fr += (r.f - s.fr) * k; s.a += (r.a - s.a) * k; s.dk = s.tdk; draw();
      const t = clear ? 'Pretty, but try reading it over the flowers' : r.f > 0.3 ? 'Busy behind it, so it frosts over' : 'Calm behind it, so it stays clear'; if (t !== told) { told = t; say?.(t); if (s.held) snd.play('tick', r.f > 0.3 ? 0.3 : 0.7); }
      return s.held || s.auto > 0 || Math.hypot(s.vx, s.vy) > 3 || Math.hypot(gx - s.bx, gy - s.by) > 0.2 || Math.hypot(s.bvx, s.bvy) > 3 || Math.abs(r.f - s.fr) + Math.abs(r.a - s.a) > 0.004;
    });
    const size = (first = false) => {
      const w0 = W, h0 = H; W = c.clientWidth; H = c.clientHeight; D = Math.min(2, devicePixelRatio || 1); c.width = Math.max(2, Math.round(W * D)); c.height = Math.max(2, Math.round(H * D)); u = Math.min(H / (live ? 470 : 250), W / 380); el.style.setProperty('--u', u + 'px'); const [x0, x1, y0, y1] = lim();
      if (first) { s.x = x0 + (x1 - x0) * (live ? 0.16 : 0.42); s.y = y0 + (y1 - y0) * (live ? 0.24 : 0.5); } else { s.x *= W / w0; s.y *= H / h0; } [s.bx, s.by] = rest();
      if (ready) { lw = Math.max(24, Math.round(W / 5)); lh = Math.max(16, Math.round(H / 5)); const t = document.createElement('canvas'); t.width = lw; t.height = lh; const g = t.getContext('2d', { willReadFrequently: true })!, k = Math.max(lw / img.width, lh / img.height); g.drawImage(img, (lw - img.width * k) / 2, (lh - img.height * k) / 2, img.width * k, img.height * k); const px = g.getImageData(0, 0, lw, lh).data; lum = new Float32Array(lw * lh); for (let i = 0; i < lum.length; i++) lum[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255; const r = read(); s.fr = r.f; s.a = r.a; s.dk = s.tdk = r.dk; }
      draw();
    };
    let tm = 0; img.onload = () => { if (dead) return; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); ready = true; size(true); if (live) say?.('Drag it over the flowers'); else if (!still) tm = window.setTimeout(() => { s.auto = 0.001; loop.wake(); }, 300); }; img.src = SRC;
    const ro = new ResizeObserver(() => size()); ro.observe(c); const ac = new AbortController(), o = { signal: ac.signal };
    if (live) {
      if (act) act.current = () => { clear = !clear; loop.wake(); snd.play('click', 0.4); };
      const down = (e: PointerEvent) => { if (e.button) return; el.setPointerCapture(e.pointerId); el.dataset.held = ''; s.held = true; s.moved = 0; s.vx = s.vy = 0; s.px = e.clientX; s.py = e.clientY; s.t = e.timeStamp; loop.wake(); };
      bar.current!.addEventListener('pointerdown', down, o); btn.current!.addEventListener('pointerdown', down, o); let hit = false; btn.current!.addEventListener('pointerdown', () => { hit = true; }, o);
      el.addEventListener('pointermove', (e) => { if (!s.held) return; const dx = e.clientX - s.px, dy = e.clientY - s.py, dt = Math.max(1, e.timeStamp - s.t) / 1000, [x0, x1, y0, y1] = lim(), soft = (v: number, d: number, a: number, b: number) => v + ((v < a && d < 0) || (v > b && d > 0) ? d * 0.25 : d); s.x = soft(s.x, dx, x0, x1); s.y = soft(s.y, dy, y0, y1); s.vx += (dx / dt - s.vx) * 0.4; s.vy += (dy / dt - s.vy) * 0.4; s.px = e.clientX; s.py = e.clientY; s.t = e.timeStamp; s.moved += Math.hypot(dx, dy); }, o);
      const up = (e: PointerEvent) => { if (!s.held) return; s.held = false; delete el.dataset.held; if (e.timeStamp - s.t > 80 || still) s.vx = s.vy = 0; if (hit && s.moved < 6 && e.type === 'pointerup') { setOn((x) => !x); snd.play('click', 0.5); } hit = false; loop.wake(); }; el.addEventListener('pointerup', up, o); el.addEventListener('pointercancel', up, o);
      btn.current!.addEventListener('click', (e) => { if (e.detail === 0) setOn((x) => !x); }, o);
      el.addEventListener('keydown', (e) => { const a = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]; if (!a) return; e.preventDefault(); const [x0, x1, y0, y1] = lim(); s.x = Math.max(x0, Math.min(x1, s.x + a[0] * 26 * u)); s.y = Math.max(y0, Math.min(y1, s.y + a[1] * 22 * u)); s.vx = s.vy = 0; loop.wake(); }, o);
    }
    return () => { dead = true; clearTimeout(tm); ac.abort(); ro.disconnect(); loop.stop(); if (act) act.current = null; gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }, [live, say, act]);
  return (
    <div ref={root} className="piece gx" {...(live ? { role: 'group', tabIndex: 0, 'aria-label': 'A glass player over a photo of a pond and a meadow. Arrow keys move it' } : {})}>
      <canvas ref={cv} aria-hidden="true" />
      <div ref={bar} className="gx-bar"><span className="gx-eq" data-on={on} aria-hidden="true"><i /><i /><i /></span><span><b>Slow morning</b><small>Side B, 3 min left</small></span></div>
      <button ref={btn} type="button" tabIndex={live ? 0 : -1} className="gx-btn" aria-label={on ? 'Pause' : 'Play'}><Icon d={on ? 'M7 5.500h2.600v13H7zM14.400 5.500H17v13h-2.600z' : 'M8 5.500v13l10.500-6.500z'} /></button>
    </div>
  );
}
