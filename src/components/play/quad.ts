/* A canvas painted by one fragment shader, drawn only when asked. Used by the pieces that are a single lit object. */
export type Quad = { draw: (u: Record<string, number | number[]>) => void; size: () => void; free: () => void };
export const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h21(vec2(i,7.)),h21(vec2(i+1.,7.)),f);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 over(vec3 a,vec3 b,float k){return mix(a,b,clamp(k,0.,1.));}
vec4 finish(vec3 c,vec2 f){c=pow(max(c,0.),vec3(1./2.2));c+=(h21(f)-.5)/255.*1.6;return vec4(c,1.);}
`;
export function quad(cv: HTMLCanvasElement, frag: string): Quad | null {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const pr = gl.createProgram()!;
  for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, 'precision highp float;uniform vec2 uRes;\n' + NOISE + frag]] as const) {
    const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; }
  }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const at: Record<string, WebGLUniformLocation | null> = {};
  const lost = gl.getExtension('WEBGL_lose_context');
  const q: Quad = {
    size() { const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(2, Math.round(cv.clientWidth * d)); cv.height = Math.max(2, Math.round(cv.clientHeight * d)); gl.viewport(0, 0, cv.width, cv.height); },
    draw(u) {
      gl.uniform2f((at.uRes ??= gl.getUniformLocation(pr, 'uRes')), cv.width, cv.height);
      for (const k in u) {
        const v = u[k], loc = (at[k] ??= gl.getUniformLocation(pr, k)); if (!loc) continue;
        if (typeof v === 'number') gl.uniform1f(loc, v); else if (v.length === 2) gl.uniform2fv(loc, v); else if (v.length === 3) gl.uniform3fv(loc, v); else gl.uniform2fv(loc, v);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() { lost?.loseContext(); },
  };
  q.size(); return q;
}
/* a loop that sleeps as soon as the step says nothing is moving */
export function ticker(step: (dt: number, now: number) => boolean) {
  let raf = 0, prev = 0, dead = false;
  const f = (now: number) => { const dt = Math.min(0.034, prev ? (now - prev) / 1000 : 0.016); prev = now; raf = step(dt, now) ? requestAnimationFrame(f) : 0; };
  return { wake() { if (!raf && !dead) { prev = 0; raf = requestAnimationFrame(f); } }, stop() { dead = true; cancelAnimationFrame(raf); raf = 0; } };
}
