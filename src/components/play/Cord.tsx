'use client';
/* Pull cord. The lamp is this site's light mode. Pull until it clicks, let go, and the whole site follows,
   with the change spreading from the end of the cord. The cord is a string of points held together by their
   distances, so it swings, slackens and settles by itself. */
import { useEffect, useRef } from 'react';
import type { PieceProps } from './pieces';
import { quad, ticker } from './quad';
import { currentTheme, setTheme } from '@/lib/theme';
import { snd } from '@/lib/snd';

const N = 26; // beads
const FRAG = `uniform float uOn,uK;uniform vec2 uB[${N}];uniform vec2 uKn,uDir;uniform vec2 uTilt;
float ell(vec2 p,vec2 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-3);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uK;float px=1.2/uK;
  /* wall */
  vec3 day=lin(vec3(.905,.895,.875)),night=lin(vec3(.135,.148,.185));
  vec2 b=vec2(0.,.205);vec2 d=p-b;
  float below=smoothstep(.02,-.10,d.y+.0);
  float cone=smoothstep(1.35,.25,abs(d.x)/max(.12-d.y*1.0,.02));
  float fall=1./(1.+dot(d,d)*2.2);
  float pool=below*cone*fall;
  vec3 off=night*(1.02-.5*length(p-vec2(-.5,.35)))+lin(vec3(.17,.21,.30))*.22*smoothstep(.9,.0,length((p-vec2(.62,.1))*vec2(1.3,.8)));
  vec3 lamp=vec3(1.,.93,.80);
  vec3 on=day*(.52+.10*fall)+day*lamp*pool*.66;
  vec3 col=mix(off,on,uOn);
  /* soft shadow of the shade and the cord on the wall */
  col*=1.-.30*smoothstep(.16,-.05,ell(p-vec2(.05,.24),vec2(.30,.15)))*(.5+.5*uOn);
  /* flex and shade */
  float wire=smoothstep(.004+px,.004-px,abs(p.x))*step(.36,p.y);
  col=over(col,vec3(.006),wire);
  vec2 s=p-vec2(0.,.205);float W=.265,H=.165;
  float dome=max(ell(s,vec2(W,H)),-s.y);
  float neck=max(abs(s.x)-.032,abs(s.y-.172)-.022)-.006;
  /* underside, seen from just below */
  float un=ell(s,vec2(W*.985,.030));
  vec3 inner=mix(lin(vec3(.06,.07,.10)),vec3(1.55,1.36,1.02),uOn)*(1.-.45*uOn*smoothstep(.0,1.,abs(s.x)/W));
  float hx=clamp(s.x/(W*sqrt(max(1.-pow(clamp(s.y/H,0.,1.),2.),.02))),-1.,1.);
  vec3 n=normalize(vec3(hx*1.05,s.y/H*1.1+.12,sqrt(max(1.-hx*hx,.05))));
  vec3 L=normalize(vec3(-.55+uTilt.x*.2,.62,.62));float df=max(dot(n,L),0.);
  vec3 blue=lin(vec3(.185,.335,.83));
  vec3 sh=blue*(mix(.07,.24,uOn)+df*mix(.30,.80,uOn));
  float sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),70.);
  sh+=vec3(.8,.88,1.)*(sp*mix(.16,.65,uOn)+smoothstep(.55,1.,abs(hx))*mix(.012,.05,uOn));
  sh+=lin(vec3(.95,.86,.7))*uOn*.16*smoothstep(.05,.0,s.y);
  vec3 brass=lin(vec3(.80,.66,.42))*(mix(.07,.40,uOn)+mix(.12,.8,uOn)*pow(max(1.-abs(s.x+.012)/.036,0.),2.));
  col=over(col,brass,smoothstep(px,-px,neck));
  col=over(col,sh,smoothstep(px,-px,dome));
  col=over(col,inner,smoothstep(px,-px,un));
  float rim=smoothstep(.0045+px,.0045-px,abs(un))*step(s.y,.006);col=over(col,mix(blue*.16,vec3(1.1,1.02,.9),uOn*.75),rim);
  /* bulb */
  float bl=length((s-vec2(0.,-.012))*vec2(1.,1.1))-.040;
  col=over(col,mix(lin(vec3(.22,.24,.28)),vec3(2.2,2.,1.6),uOn),smoothstep(px,-px,bl)*step(-.06,s.y));
  col+=vec3(1.,.84,.58)*uOn*exp(-max(bl,0.)*13.)*.28;
  /* beads: brass balls on a string */
  vec3 key=mix(vec3(.27,.31,.42),vec3(1.25,1.15,.98),uOn);
  vec3 metal=lin(vec3(.83,.71,.49));
  for(int i=0;i<${N};i++){vec2 e=p-uB[i];float r=.0088;float l=length(e);
    if(l<.05){col*=1.-.10*smoothstep(.03,.0,length(e-vec2(.012,-.012)))*(.4+.6*uOn);}
    if(l<r+px*2.){vec2 u=e/r;vec3 bn=normalize(vec3(u,sqrt(max(1.-dot(u,u),.02))));
      vec3 lv=normalize(vec3(b+vec2(0.,-.02)-uB[i],.10));
      float dd=max(dot(bn,mix(L,lv,uOn*.7)),0.);
      vec3 c=metal*(key*.16+key*dd*.95)+key*pow(max(dot(bn,normalize(mix(L,lv,uOn*.7)+vec3(0.,0.,1.))),0.),26.)*.55;
      col=over(col,c,smoothstep(r+px,r-px,l));}}
  /* the pull: a turned wooden drop with a brass collar */
  vec2 k=p-uKn;vec2 ax=normalize(uDir);vec2 m=vec2(dot(k,vec2(-ax.y,ax.x)),dot(k,ax));   /* m.y runs down the pull */
  float t=clamp(m.y/.135,0.,1.);float w=mix(.0125,.030,pow(sin(min(t*1.12,1.)*1.5708),1.5))*sqrt(max(1.-pow(max((t-.72)/.28,0.),2.4),0.));
  float kd=max(abs(m.x)-w,max(-m.y,m.y-.135));
  vec2 ks=k-vec2(.030,-.022);vec2 ka=ax*.10;float kt=clamp(dot(ks-ax*.03,ka)/dot(ka,ka),0.,1.);
  col*=1.-.32*smoothstep(.062,.004,length(ks-ax*.03-ka*kt))*(.35+.65*uOn);
  float u=clamp(m.x/max(w,.001),-1.,1.);vec3 kn=normalize(vec3(-ax.y,ax.x,0.)*u+vec3(ax,0.)*(t-.45)*1.1+vec3(0.,0.,sqrt(max(1.-u*u,.03))));
  vec3 kl=normalize(mix(L,vec3(b-uKn,.35),uOn*.6));float kdif=max(dot(kn,kl),0.);
  float grain=n1(m.x*230.+sin(m.y*40.)*1.4)*.5+n1(m.x*610.+m.y*24.)*.5;
  vec3 wood=mix(lin(vec3(.60,.36,.20)),lin(vec3(.80,.55,.33)),grain);
  vec3 kc=wood*(key*.15+key*kdif*.9)+key*pow(max(dot(kn,normalize(kl+vec3(0.,0.,1.))),0.),34.)*.20;
  if(m.y<.017)kc=metal*(key*.14+key*kdif*.9)+key*pow(max(dot(kn,normalize(kl+vec3(0.,0.,1.))),0.),20.)*.5;
  kc*=1.-.6*smoothstep(.0022,.0,abs(m.y-.018));
  col=over(col,kc,smoothstep(px,-px,kd));
  gl_FragColor=finish(col/(1.+col*.10)*1.06,gl_FragCoord.xy);
}`;

export default function Cord({ live, say }: PieceProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, cv = el.querySelector('canvas')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = quad(cv, FRAG); if (!gl) return;
    /* units: the board is 1 tall on a wide stage */
    const TOP = { x: 0.105, y: 0.2 }, GAP = 0.0178, KNOB = 7; // the pull weighs as much as this many beads
    const b = Array.from({ length: N }, (_, i) => ({ x: TOP.x, y: TOP.y - i * GAP, ox: TOP.x, oy: TOP.y - i * GAP }));
    const CLICK = 0.085;
    const s = { on: currentTheme() === 'light' ? 1 : 0, goal: currentTheme() === 'light' ? 1 : 0, held: false, hx: 0, hy: 0, dx: 0, dy: 0, armed: false, tx: 0, mx: 0, dir: { x: 0, y: -1 }, acc: 0 };
    const K = () => Math.min(cv.height, cv.width * 1.05);
    const toBoard = (x: number, y: number) => { const r = cv.getBoundingClientRect(), k = K() / (cv.width / r.width); return { x: (x - r.left - r.width / 2) / k, y: -(y - r.top - r.height / 2) / k }; };
    const h = 1 / 240;
    const sim = () => {
      for (let i = 1; i < N; i++) { const q = b[i], vx = (q.x - q.ox) * 0.9978, vy = (q.y - q.oy) * 0.9978; q.ox = q.x; q.oy = q.y; q.x += vx; q.y += vy - 1.9 * h * h * 2; }
      const E = b[N - 1];
      for (let k = 0; k < 24; k++) {
        b[0].x = TOP.x; b[0].y = TOP.y;
        if (s.held) { E.x += (s.hx - E.x) * 0.5; E.y += (s.hy - E.y) * 0.5; }
        for (let i = 1; i < N; i++) {
          const a = b[i - 1], c = b[i], dx = c.x - a.x, dy = c.y - a.y, l = Math.hypot(dx, dy) || 1e-6, f = (l - GAP) / l;
          const wa = i === 1 ? 0 : 1, wc = i === N - 1 ? 1 / KNOB : 1, w = wa + wc; a.x += dx * f * (wa / w); a.y += dy * f * (wa / w); c.x -= dx * f * (wc / w); c.y -= dy * f * (wc / w);
        }
      }
    };
    const paint = () => { const E = b[N - 1]; gl.draw({ uOn: s.on, uK: K(), uB: b.flatMap((q) => [q.x, q.y]), uKn: [E.x, E.y - 0.006], uDir: [s.dir.x, s.dir.y], uTilt: [s.tx, 0] }); };
    const t = ticker((dt) => {
      const E = b[N - 1];
      if (s.held) { // past its length it gives a little, with a stiff spring, until the switch clicks
        const dx = s.dx - TOP.x, dy = s.dy - TOP.y, L = (N - 1) * GAP, l = Math.hypot(dx, dy), over = Math.max(0, l - L), give = over > 0 ? L + (over * 0.62) / (1 + over * 2.2) : l;
        s.hx = TOP.x + (dx / l) * give; s.hy = TOP.y + (dy / l) * give;
        const pull = give - L;
        if (!s.armed && pull > CLICK) { s.armed = true; snd.play('click', 1); navigator.vibrate?.(14); say?.('Let go'); }
        if (s.armed && pull < CLICK * 0.45) { s.armed = false; say?.('Pull the cord'); }
        /* the string itself is slack in length here: spread the stretch over the beads */
        const st = give > L ? give / L : 1; for (let i = 1; i < N; i++) if (st > 1) { const u = i / (N - 1); b[i].x = TOP.x + (s.hx - TOP.x) * u; b[i].y = TOP.y + (s.hy - TOP.y) * u; b[i].ox = b[i].x; b[i].oy = b[i].y; }
        if (st === 1) { s.acc += dt; while (s.acc > h) { sim(); s.acc -= h; } }
      } else { s.acc += dt; while (s.acc > h) { sim(); s.acc -= h; } }
      const a = b[N - 4], dx = E.x - a.x, dy = E.y - a.y, l = Math.hypot(dx, dy) || 1, e = 1 - Math.exp(-dt * 26);
      s.dir.x += (dx / l - s.dir.x) * e; s.dir.y += (dy / l - s.dir.y) * e;
      s.on += (s.goal - s.on) * (1 - Math.exp(-dt * (s.goal ? 22 : 14))); if (Math.abs(s.goal - s.on) < 0.003) s.on = s.goal;
      s.tx += (s.mx - s.tx) * (1 - Math.exp(-dt * 6));
      const v = b.reduce((m, q) => Math.max(m, Math.abs(q.x - q.ox) + Math.abs(q.y - q.oy)), 0);
      const quiet = !s.held && v < 0.000012 && Math.abs(E.x - TOP.x) < 0.0015 && s.on === s.goal && Math.abs(s.mx - s.tx) < 0.004;
      paint(); return !quiet;
    });
    paint(); el.dataset.ready = 'true';
    const mo = new MutationObserver(() => { s.goal = currentTheme() === 'light' ? 1 : 0; t.wake(); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const ro = new ResizeObserver(() => { gl.size(); paint(); }); ro.observe(cv);
    const ac = new AbortController(), o = { signal: ac.signal }, host = live ? el : el.closest<HTMLElement>('[data-play-host]') ?? el;
    const swing = (v: number) => { for (let i = 1; i < N; i++) b[i].ox -= v * (i / N); t.wake(); };
    host.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || still) return; const r = el.getBoundingClientRect(); s.mx = ((e.clientX - r.left) / r.width) * 2 - 1; t.wake(); }, o);
    host.addEventListener('pointerleave', () => { s.mx = 0; t.wake(); }, o);
    const flip = () => { const E = b[N - 1], r = cv.getBoundingClientRect(), k = K() / (cv.width / r.width); setTheme(currentTheme() === 'light' ? 'dark' : 'light', { x: r.left + r.width / 2 + E.x * k, y: r.top + r.height / 2 - (E.y - 0.1) * k }); };
    if (live) {
      say?.('Pull the cord');
      let id = -1, gx = 0, gy = 0;
      el.addEventListener('pointerdown', (e) => {
        if (id !== -1 || e.button) return; const p = toBoard(e.clientX, e.clientY), E = b[N - 1];
        if (Math.abs(p.x - E.x) > 0.11 || p.y > 0.12) return; // the lamp itself does nothing
        id = e.pointerId; el.setPointerCapture(id); gx = E.x - p.x; gy = E.y - p.y; s.held = true; s.dx = E.x; s.dy = E.y; s.hx = E.x; s.hy = E.y; el.dataset.held = 'true'; t.wake();
      }, o);
      el.addEventListener('pointermove', (e) => {
        const p = toBoard(e.clientX, e.clientY);
        if (e.pointerId === id) { s.dx = p.x + gx; s.dy = Math.min(p.y + gy, TOP.y - 0.02); t.wake(); }
        else { const E = b[N - 1]; el.style.cursor = Math.abs(p.x - E.x) < 0.11 && p.y < 0.12 ? 'grab' : 'default'; }
      }, o);
      const up = (e: PointerEvent) => {
        if (e.pointerId !== id) return; id = -1; s.held = false; delete el.dataset.held;
        for (const q of b) { q.ox = q.x; q.oy = q.y - 0.0009; }
        if (s.armed) { s.armed = false; snd.play('click', 0.5); flip(); }
        say?.('Pull the cord'); t.wake();
      };
      el.addEventListener('pointerup', up, o); el.addEventListener('pointercancel', up, o); el.addEventListener('lostpointercapture', up, o);
      el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); snd.play('click', 1); swing(0.0012); flip(); } }, o);
    } else if (!still) swing(0.0016);
    return () => { ac.abort(); ro.disconnect(); mo.disconnect(); t.stop(); gl.free(); };
  }, [live, say]);
  return <div ref={root} className="piece cord" {...(live ? { role: 'button', tabIndex: 0, 'aria-label': 'Pull cord: switch between light and dark' } : {})}><canvas aria-hidden="true" /></div>;
}
