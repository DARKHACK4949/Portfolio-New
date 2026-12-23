'use client';
/* Hold for SOS, from the Sline Services client app. A button that calls for help must be easy to press on purpose
   and hard to press by accident. So it has to be held: it sinks under the finger, a line of light runs round it,
   and only a full circle counts. Let go early and the light runs back. After that there are three seconds to
   change your mind. */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { quad, ticker } from './quad';
import { snd } from '@/lib/snd';

const HOLD = 1.5;
const FRAG = `uniform float uR,uP,uIn,uFire,uSent;uniform vec2 uTilt;uniform float uW[3];
const float PI=3.14159265;
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uR,q=(gl_FragCoord.xy-.5*uRes)/uRes.y;float r=length(p),px=1./uR;vec2 rd=p/max(r,1e-4);
  float a=fract(.25-atan(p.y,p.x)/(2.*PI));
  /* the app's own ground: near white, going violet in the far corners */
  vec3 col=mix(lin(vec3(.955,.952,.978)),lin(vec3(.70,.69,.87)),smoothstep(.35,1.25,length(q-vec2(-.18,.22))));
  vec3 glow=mix(lin(vec3(.80,.72,1.)),lin(vec3(.62,.93,.80)),uSent);
  /* waves on the ground once it has gone off */
  for(int i=0;i<3;i++){float w=uW[i];if(w>0.){float R=1.+w*1.15;float d=r-R;float k=pow(1.-w,1.6);
    col=mix(col,lin(vec3(.47,.45,.78)),exp(-d*d*9000.*(1.-w*.6))*k*.75);col+=glow*exp(-d*d*60.)*k*.10;}}
  col*=1.-.42*smoothstep(1.5,.82,length(p-vec2(.09,-.2)));col*=1.-.4*smoothstep(1.07,.97,length(p-vec2(.02,-.045)));
  /* housing */
  float hs=smoothstep(1.+px,1.-px,r);
  float bev=smoothstep(.955,1.,r)-smoothstep(.86,.835,r);
  vec3 n=normalize(vec3(rd*bev*1.1,1.));vec3 L=normalize(vec3(-.5+uTilt.x*.25,.66+uTilt.y*.25,.62));
  float df=max(dot(n,L),0.);
  vec3 h=lin(vec3(.30,.285,.64))*(.35+.95*df)+vec3(.8,.82,1.)*pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),40.)*.28;
  /* the groove the light runs in */
  float gr=smoothstep(.034+px,.034-px,abs(r-.915));
  vec3 gv=lin(vec3(.17,.155,.44))*(.75+.5*smoothstep(-.03,.03,(r-.915)*dot(rd,vec2(-.6,.8))*-1.));
  float head=smoothstep(uP,uP-.004,a)*step(.0005,uP);
  vec2 hp=vec2(sin(uP*2.*PI),cos(uP*2.*PI))*.915;float cap=smoothstep(.034+px,.034-px,length(p-hp))*step(.0005,uP);
  float cap0=smoothstep(.034+px,.034-px,length(p-vec2(0.,.915)));
  float lit=max(head*gr,max(cap,cap0*step(.0005,uP)));
  float seed=smoothstep(.016+px,.016-px,length(p-vec2(0.,.915)));
  vec3 lt=glow*(1.05-.35*smoothstep(0.,.034,abs(r-.915)));
  h=over(h,gv,gr);h=over(h,glow,seed);
  /* the light spills on what is beside it */
  float near=0.;{float da=a-uP;float inarc=step(a,uP);float dd=mix(length(p-hp),abs(r-.915),inarc);near=exp(-dd*dd*170.)*step(.0005,uP);}
  h+=glow*near*.22;h=over(h,lt,lit);
  col+=glow*near*.12*smoothstep(1.,1.05,r);
  col=over(col,h,hs);
  /* the well, then the cap that sinks into it */
  float C=.805-.012*uIn;float well=smoothstep(.835+px,.835-px,r);
  col=over(col,lin(vec3(.05,.045,.16)),well);
  col+=glow*near*.10*well;
  float cp=smoothstep(C+px,C-px,r);
  float rr=r/C;vec3 cn=normalize(vec3(rd*(mix(-.10,.0,uIn)*rr*2.+smoothstep(.9,1.,rr)*1.3),1.));
  float cd=max(dot(cn,L),0.);
  vec3 cc=lin(vec3(.105,.095,.375))*(.30+1.05*cd*(1.-.25*uIn));
  cc+=lin(vec3(.40,.40,.80))*exp(-dot(p-vec2(-.26,.32)-uTilt*.06,p-vec2(-.26,.32)-uTilt*.06)*3.4)*.16*(1.-.45*uIn);
  cc+=vec3(.75,.78,1.)*pow(max(dot(cn,normalize(L+vec3(0.,0.,1.))),0.),60.)*smoothstep(.9,.97,rr)*.38*(1.-.6*uIn);
  float sh=smoothstep(.0,.30,C-length(p-vec2(-.05,.07)*uIn*1.)+.02);
  cc*=mix(1.,.5+.5*sh,uIn);
  cc+=lin(vec3(.36,.28,.86))*smoothstep(.62,1.,rr)*(uP*.05+uFire*.07);
  col=over(col,cc,cp);
  gl_FragColor=finish(col,gl_FragCoord.xy);
}`;

export default function Sos({ live, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, cv = el.querySelector('canvas')!, btn = el.querySelector<HTMLElement>('.sos-b')!, txt = el.querySelector<HTMLElement>('.sos-t')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = quad(cv, FRAG); if (!gl) return;
    const s = { p: 0, in: 0, iv: 0, down: false, state: 'ready' as 'ready' | 'count' | 'sent', at: 0, n: 3, quiet: false, fire: 0, sent: 0, waves: [0, 0, 0], step: 0, tx: 0, ty: 0, mx: 0, my: 0 };
    const label = (t: string) => { if (txt.textContent !== t) { txt.textContent = t; if (!still) txt.animate([{ opacity: 0, transform: 'scale(.8)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' }); } };
    const wave = () => { const i = s.waves.findIndex((w) => w === 0); if (i >= 0 && !still) s.waves[i] = 0.001; };
    const reset = (msg: string) => { s.state = 'ready'; s.quiet = true; label('Press'); say?.(msg); };
    const t = ticker((dt, now) => {
      const buzz = (n: number | number[]) => { if (live) navigator.vibrate?.(n); };
      if (s.state === 'ready') {
        const was = s.p;
        s.p = s.down ? Math.min(1, s.p + dt / HOLD) : Math.max(0, s.p - dt * (1.6 + s.p * 2.4));
        const k = Math.floor(s.p * 10); if (s.down && k > s.step) { snd.play('tick', s.p); buzz(5 + k); } s.step = k;
        if (s.down && s.p === 1) { s.state = 'count'; s.n = 3; s.at = now; label('3'); wave(); snd.play('thud', 1); buzz(40); say?.('Calling in three seconds. Tap to cancel.'); }
        else if (!s.down && was > 0 && s.p === 0) { if (!s.quiet) say?.('Let go too early. Nothing was sent.'); s.quiet = false; }
      } else if (s.state === 'count') {
        const n = 3 - Math.floor((now - s.at) / 1000);
        if (n !== s.n) { s.n = n; if (n > 0) { label(String(n)); wave(); snd.play('tick', 0.2); buzz(20); } else { s.state = 'sent'; s.at = now; label('Sent'); wave(); snd.play('done'); buzz([30, 60, 30]); say?.('Help is on the way'); } }
      } else if (now - s.at > 3200) reset('Press and hold for help');
      const goal = s.down ? 1 : 0; s.iv += ((goal - s.in) * 620 - s.iv * 38) * dt; s.in += s.iv * dt; if (still) s.in = goal;
      const e = 1 - Math.exp(-dt * 7); s.fire += ((s.state === 'count' ? 1 : 0) - s.fire) * e; s.sent += ((s.state === 'sent' ? 1 : 0) - s.sent) * e;
      s.waves = s.waves.map((w) => (w > 0 ? (w + dt / 1.5 >= 1 ? 0 : w + dt / 1.5) : 0));
      s.tx += (s.mx - s.tx) * e; s.ty += (s.my - s.ty) * e;
      paint();
      return s.down || s.p > 0 || s.state !== 'ready' || Math.abs(s.in - goal) + Math.abs(s.iv) > 0.004 || s.sent > 0.004 || s.waves.some((w) => w) || Math.abs(s.mx - s.tx) + Math.abs(s.my - s.ty) > 0.004;
    });
    const paint = () => {
      const R = Math.min(cv.width * 0.4, cv.height * 0.34);
      gl.draw({ uR: R, uP: s.p, uIn: s.in, uFire: s.fire, uSent: s.sent, uTilt: [s.tx, s.ty] });
      txt.style.scale = (1 - s.in * 0.035).toFixed(4);
    };
    /* the three waves are a float array, which the small helper does not cover */
    const g2 = cv.getContext('webgl')!, pr = g2.getParameter(g2.CURRENT_PROGRAM), wl = g2.getUniformLocation(pr, 'uW');
    const draw = gl.draw; gl.draw = (u) => { g2.uniform1fv(wl, s.waves); draw(u); };
    paint(); el.dataset.ready = 'true';
    const ro = new ResizeObserver(() => { gl.size(); paint(); }); ro.observe(cv);
    const ac = new AbortController(), o = { signal: ac.signal }, host = live ? el : el.closest<HTMLElement>('[data-play-host]') ?? el;
    host.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || still) return; const r = el.getBoundingClientRect(); s.mx = ((e.clientX - r.left) / r.width) * 2 - 1; s.my = 1 - ((e.clientY - r.top) / r.height) * 2; t.wake(); }, o);
    host.addEventListener('pointerleave', () => { s.mx = s.my = 0; if (!live) s.down = false; t.wake(); }, o);
    const press = () => {
      if (s.state === 'count') { reset('Cancelled. Nothing was sent.'); snd.play('click', 0.6); s.p = Math.min(s.p, 0.999); t.wake(); return; }
      if (s.state === 'sent') return;
      s.down = true; s.quiet = false; snd.play('thud', 0.2); say?.('Keep holding'); t.wake();
    };
    const lift = () => { if (!s.down) return; s.down = false; t.wake(); };
    if (live) {
      say?.('Press and hold for help');
      btn.addEventListener('pointerdown', (e) => { if (e.button) return; btn.setPointerCapture(e.pointerId); press(); }, o);
      btn.addEventListener('pointerup', lift, o); btn.addEventListener('pointercancel', lift, o); btn.addEventListener('contextmenu', (e) => e.preventDefault(), o);
      btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }, o);
      btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') lift(); }, o); btn.addEventListener('blur', lift, o);
    } else if (!still) { // the tile shows the half of it that is safe: a short hold that lets go
      s.down = true; t.wake(); const w = setTimeout(() => { s.down = false; t.wake(); }, 760); ac.signal.addEventListener('abort', () => clearTimeout(w));
    }
    return () => { ac.abort(); ro.disconnect(); t.stop(); gl.free(); };
  }, [live, say]);
  const B = live ? 'button' : 'span';
  return <div ref={root} className="piece sos"><canvas aria-hidden="true" /><B {...(live ? { type: 'button' as const, 'aria-label': 'Hold for SOS' } : {})} className="sos-b"><span className="sos-t">Press</span></B></div>;
}
