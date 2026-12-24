'use client';
/* Always readable. Text over a photo or a gradient is usually one colour and a hope. Here every point of every
   letter asks what is behind it and takes white or black, whichever passes, worked out with the same contrast
   formula the accessibility guidelines use. One of the two always reaches 4.5 to 1, so there is nowhere to fail. */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { ticker } from './quad';
import { snd } from '@/lib/snd';

const WORDS = ['Readable', 'Monsoon', 'Hello', 'Chandigarh'], SMALL = 'Small text too, anywhere';
const FRAG = `precision highp float;uniform vec2 uRes,uPos,uTex;uniform float uFlow;uniform sampler2D uT;
vec3 ok(float L,float a,float b){float l=L+.3963377774*a+.2158037573*b,m=L-.1055613458*a-.0638541728*b,s=L-.0894841775*a-1.2914855480*b;l=l*l*l;m=m*m*m;s=s*s*s;
return clamp(vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s),0.,1.);}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 f=gl_FragCoord.xy;vec2 p=f/uRes;p.y=1.-p.y;float asp=uRes.x/uRes.y;vec2 q=vec2((p.x-.5)*asp,p.y-.5);
 q+=.11*vec2(sin(q.y*4.1+uFlow),cos(q.x*3.3-uFlow*.8));q+=.045*vec2(cos(q.y*7.-uFlow*.6),sin(q.x*6.+uFlow));
 float d=q.x*.40+q.y*.72+.13*sin(q.x*4.2-q.y*1.6+uFlow*.5);d+=.02;
 vec3 k=mix(vec3(.945,.012,.032),vec3(.825,.062,.088),smoothstep(-.62,-.20,d));k=mix(k,vec3(.690,.010,-.022),smoothstep(-.24,.0,d));k=mix(k,vec3(.500,-.034,-.118),smoothstep(-.05,.20,d));k=mix(k,vec3(.235,-.012,-.056),smoothstep(.14,.60,d));vec3 c=ok(k.x,k.y,k.z);
 float Y=dot(c,vec3(.2126,.7152,.0722));float w=1.05/(Y+.05);
 vec2 t=(f-vec2(uPos.x,uRes.y-uPos.y))/uTex+.5;t.y=1.-t.y;float a=0.;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)a=texture2D(uT,t).a;
 vec3 ink=vec3(smoothstep(4.485,4.515,w));vec3 o=enc(c)+(hs(f)-.5)/160.;gl_FragColor=vec4(mix(o,ink,a),1.);}`;

export default function Shade({ live = false, say, act }: PieceProps) {
  const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = root.current!, c = cv.current!, gl = c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, pr = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]] as const) { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return; } gl.attachShader(pr, o); }
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n), u = { r: U('uRes'), p: U('uPos'), t: U('uTex'), f: U('uFlow') };
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const tx = document.createElement('canvas'), g = tx.getContext('2d')!; let word = WORDS[0], wi = 0, D = 1, dead = false;
    const m = { x: 0.5, y: 0.5, vx: 0, vy: 0, held: false, flow: 0.6, px: 0, py: 0, t: 0, side: 0 };
    const text = () => { // the word, as large as it can be and still have somewhere to go
      const W = c.width, H = c.height, fam = getComputedStyle(el).fontFamily; let fs = Math.min(H * 0.26, W * 0.2); const set = (s: number, w: number) => { g.font = `${w} ${s}px ${fam}`; (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${-0.04 * s * (w > 450 ? 1 : 0)}px`; };
      set(fs, 500); const mw = g.measureText(word || ' ').width; if (mw > W * 0.6) fs *= (W * 0.6) / mw; const sm = Math.max(15 * D, Math.min(H * 0.032, 22 * D)); set(sm, 400); const sw = g.measureText(SMALL).width; set(fs, 500);
      tx.width = Math.ceil(Math.max(g.measureText(word || ' ').width, sw) + 24 * D); tx.height = Math.ceil(fs * 1.25 + sm * 2.2); set(fs, 500); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(word, tx.width / 2, fs * 0.98); set(sm, 400); g.fillText(SMALL, tx.width / 2, fs * 1.25 + sm * 1.3);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tx);
    };
    const lim = () => { const a = Math.min(0.5, tx.width / c.width / 2), b = Math.min(0.5, tx.height / c.height / 2); const p = 0.025; return [Math.min(0.5, a + p), Math.max(0.5, 1 - a - p), Math.min(0.5, b + p), Math.max(0.5, 1 - b - p)]; };
    const draw = () => { if (dead) return; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u.r, c.width, c.height); gl.uniform2f(u.p, Math.round(m.x * c.width), Math.round(m.y * c.height)); gl.uniform2f(u.t, tx.width, tx.height); gl.uniform1f(u.f, m.flow); gl.drawArrays(gl.TRIANGLES, 0, 3); el.dataset.ready = ''; };
    let auto = 0;
    const loop = ticker((dt) => {
      const [x0, x1, y0, y1] = lim();
      if (auto) { auto += dt; m.x = 0.5 + 0.13 * Math.sin(auto * 1.1); m.y = 0.5 + 0.12 * Math.sin(auto * 1.7); m.flow = 0.6 + auto * 0.12; draw(); return auto < 14; }
      if (!m.held) { m.x += m.vx * dt; m.y += m.vy * dt; const k = Math.exp(-3.4 * dt); m.vx *= k; m.vy *= k; if (m.x < x0 || m.x > x1) { m.x = Math.max(x0, Math.min(x1, m.x)); m.vx *= -0.35; } if (m.y < y0 || m.y > y1) { m.y = Math.max(y0, Math.min(y1, m.y)); m.vy *= -0.35; } }
      if (!still) m.flow += Math.min(0.03, Math.hypot(m.vx, m.vy) * dt * 0.5); draw(); return m.held || Math.hypot(m.vx, m.vy) > 0.004;
    });
    const size = () => { D = Math.min(2, devicePixelRatio || 1); c.width = Math.max(2, Math.round(c.clientWidth * D)); c.height = Math.max(2, Math.round(c.clientHeight * D)); text(); draw(); };
    size(); document.fonts?.load(`500 40px Geist`).then(() => { if (!dead) { text(); draw(); } }); const ro = new ResizeObserver(size); ro.observe(c);
    if (!live) { const t = still ? 0 : window.setTimeout(() => { auto = 0.001; loop.wake(); }, 350); return () => { dead = true; clearTimeout(t); loop.stop(); ro.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }; }
    const hello = matchMedia('(hover: hover)').matches ? 'Drag the word. Type to change it' : 'Drag the word anywhere'; say?.(hello);
    const put = (w: string) => { word = w; text(); draw(); snd.play('click', 0.2); };
    if (act) act.current = () => { wi = (wi + 1) % WORDS.length; put(WORDS[wi]); };
    const down = (e: PointerEvent) => { if (e.button) return; el.setPointerCapture(e.pointerId); el.dataset.held = ''; m.held = true; m.vx = m.vy = 0; m.px = e.clientX; m.py = e.clientY; m.t = e.timeStamp; snd.play('click', 0.3); loop.wake(); };
    const move = (e: PointerEvent) => { if (!m.held) return; const r = el.getBoundingClientRect(), dx = (e.clientX - m.px) / r.width, dy = (e.clientY - m.py) / r.height, dt = Math.max(1, e.timeStamp - m.t) / 1000, [x0, x1, y0, y1] = lim(); m.x = Math.max(x0 - 0.05, Math.min(x1 + 0.05, m.x + dx)); m.y = Math.max(y0 - 0.05, Math.min(y1 + 0.05, m.y + dy)); m.vx += (dx / dt - m.vx) * 0.4; m.vy += (dy / dt - m.vy) * 0.4; m.px = e.clientX; m.py = e.clientY; m.t = e.timeStamp; };
    const up = (e: PointerEvent) => { if (!m.held) return; m.held = false; delete el.dataset.held; if (e.timeStamp - m.t > 80 || still) m.vx = m.vy = 0; say?.('4.5 to 1 or better, at every point'); loop.wake(); };
    const key = (e: KeyboardEvent) => { if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.('button')) return; const a = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key], [x0, x1, y0, y1] = lim();
      if (a) { e.preventDefault(); m.x = Math.max(x0, Math.min(x1, m.x + a[0] * 0.03)); m.y = Math.max(y0, Math.min(y1, m.y + a[1] * 0.04)); draw(); } else if (e.key === 'Backspace') { e.preventDefault(); put([...word].slice(0, -1).join('')); } else if (e.key.length === 1 && (e.key !== ' ' || word) && word.length < 16) { e.preventDefault(); put(word + e.key); } };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); addEventListener('keydown', key);
    return () => { dead = true; loop.stop(); ro.disconnect(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); removeEventListener('keydown', key); if (act) act.current = null; gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }, [live, say, act]);
  return <div ref={root} className="piece sh" data-live={live} role={live ? 'img' : undefined} tabIndex={live ? 0 : undefined} aria-label={live ? 'A word on a coloured field. Each part of each letter is black or white, whichever is readable there' : undefined}><canvas ref={cv} /></div>;
}
