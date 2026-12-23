/* The Day dial, drawn. One fragment shader paints the whole object: a ribbed metal ring, a black scale ring with
   the 24 hours painted on, and a glass with a photo from home in it, relit for whatever time the ring is at.
   Nothing here loops: it draws once each time it is asked to. */

type RGB = [number, number, number];
const c = (h: string): RGB => [0, 2, 4].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)) as RGB;

/* the day, as a handful of looks to move between. top/low: sky overhead and at the ridge. land: the light on the
   ground. snow: how much low sun catches the peaks. room: the surface the dial sits on. */
type Look = { h: number; top: RGB; low: RGB; land: RGB; cloud: RGB; snow: number; star: number; room: RGB; key: number };
const DAY: Look[] = [
  { h: 0, top: c('060A18'), low: c('16203A'), land: c('1E2A47'), cloud: c('232E4C'), snow: 0, star: 1, room: c('23262D'), key: 0.42 },
  { h: 4.3, top: c('080E20'), low: c('24304F'), land: c('222F4E'), cloud: c('2C3858'), snow: 0, star: 0.9, room: c('272A32'), key: 0.44 },
  { h: 5.4, top: c('223457'), low: c('B08A94'), land: c('46536F'), cloud: c('9A7C8C'), snow: 0.06, star: 0.25, room: c('6A6C78'), key: 0.6 },
  { h: 6.3, top: c('5279AE'), low: c('F5C7A2'), land: c('8C8E9C'), cloud: c('FFD2B4'), snow: 1, star: 0, room: c('BDB5B4'), key: 0.82 },
  { h: 8, top: c('4F8CD2'), low: c('C9E0F2'), land: c('D2D4D2'), cloud: c('FFF6EA'), snow: 0.4, star: 0, room: c('DEDFE1'), key: 0.96 },
  { h: 12, top: c('3C7FD0'), low: c('B4D6F2'), land: c('FFFDF6'), cloud: c('FFFFFF'), snow: 0, star: 0, room: c('E9EAEC'), key: 1.05 },
  { h: 15.6, top: c('4486D2'), low: c('C4DCEE'), land: c('F4ECDC'), cloud: c('FFFAF0'), snow: 0.22, star: 0, room: c('E5E4E3'), key: 1 },
  { h: 17.5, top: c('4B78B4'), low: c('F7D3A0'), land: c('BCA38E'), cloud: c('FFD9A4'), snow: 0.9, star: 0, room: c('CFC5BB'), key: 0.9 },
  { h: 18.4, top: c('3A5688'), low: c('F0A57C'), land: c('7C7488'), cloud: c('F49E86'), snow: 1.05, star: 0, room: c('A49A9C'), key: 0.76 },
  { h: 19.3, top: c('1D2C54'), low: c('9C6E86'), land: c('3E4766'), cloud: c('7A6380'), snow: 0.05, star: 0.25, room: c('565762'), key: 0.56 },
  { h: 20.6, top: c('0B1329'), low: c('2B3657'), land: c('263452'), cloud: c('313D5E'), snow: 0, star: 0.85, room: c('2C2F37'), key: 0.45 },
  { h: 24, top: c('060A18'), low: c('16203A'), land: c('1E2A47'), cloud: c('232E4C'), snow: 0, star: 1, room: c('23262D'), key: 0.42 },
];
function lookAt(h: number): Look {
  let i = 0; while (i < DAY.length - 2 && h >= DAY[i + 1].h) i++;
  const a = DAY[i], b = DAY[i + 1]; let k = (h - a.h) / (b.h - a.h); k = k * k * (3 - 2 * k);
  const n = (x: number, y: number) => x + (y - x) * k, v = (x: RGB, y: RGB) => x.map((q, j) => n(q, y[j])) as RGB;
  return { h, top: v(a.top, b.top), low: v(a.low, b.low), land: v(a.land, b.land), cloud: v(a.cloud, b.cloud), snow: n(a.snow, b.snow), star: n(a.star, b.star), room: v(a.room, b.room), key: n(a.key, b.key) };
}

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 uRes;uniform float uR,uAng,uSnow,uStar,uKey,uHour;uniform vec2 uTilt;
uniform vec3 uTop,uLow,uLand,uCloud,uRoom;
uniform sampler2D uPhoto,uSky,uMarks;
const float PI=3.14159265;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h21(vec2(i,7.)),h21(vec2(i+1.,7.)),f);}
/* a small studio around the object: one big soft box up and to the left, a strip on the right, the sky everywhere else */
vec3 studio(vec3 d){
  vec3 sky=mix(uRoom*.55,mix(uLow,uTop,.35)*.5+uRoom*.5,smoothstep(-.3,1.,d.y*.6+d.z*.5));
  vec2 k=vec2(-.46,.55)-uTilt*.16;
  float box=smoothstep(.52,.2,length((d.xy-k)*vec2(.85,1.15)));
  float strip=smoothstep(.2,.05,abs(d.x-.78+uTilt.x*.1))*smoothstep(.75,.2,abs(d.y+.05));
  vec3 lamp=mix(vec3(1.),uLow/max(max(uLow.r,uLow.g),max(uLow.b,.05)),.35);
  return sky*.75+lamp*(box*1.5+strip*.55)*uKey;
}
/* turned metal: tool marks run in circles, so light smears into rays from the centre */
float rays(float a){float k=0.;
  float a1=a-2.27+uTilt.x*.25,a2=a+.72+uTilt.x*.2;
  k+=pow(abs(cos(a1)),26.)*(cos(a1)>0.?1.:.55);k+=pow(abs(cos(a2)),60.)*(cos(a2)>0.?.5:.2);return k;}
vec3 valley(vec2 g){
  vec2 uv=g*(.47+.022*dot(g,g))+.5-uTilt*.012;uv.y=1.-uv.y;
  vec3 ph=pow(texture2D(uPhoto,uv).rgb,vec3(2.2));float sk=texture2D(uSky,uv).r;
  float lum=dot(ph,vec3(.25,.65,.1)),y=clamp((.52-uv.y)/.5,0.,1.);
  float sat=1.-min(ph.r,min(ph.g,ph.b))/max(max(ph.r,max(ph.g,ph.b)),.001);
  /* sky */
  vec3 sky=mix(uLow,uTop,pow(y,.62));
  float az=(uHour-12.)/6.;                                   /* the sun crosses from left to right */
  float dawn=smoothstep(.55,.95,abs(az))*smoothstep(1.4,1.05,abs(az));
  vec2 sp=vec2(.5+az*.42,.5);float gl=exp(-dot((uv-sp)*vec2(1.,1.7),(uv-sp)*vec2(1.,1.7))*9.);
  sky+=uCloud*gl*dawn*.55;
  float cl=smoothstep(.72,.12,sat)*smoothstep(.1,.5,lum);
  sky=mix(sky,uCloud*(.42+.62*smoothstep(.3,.95,lum)),cl*.92);
  /* stars turn about the pole as the hours pass, fifteen degrees each */
  if(uStar>.01){float r=-uHour*PI/12.;vec2 q=uv-vec2(.62,.16);q=mat2(cos(r),-sin(r),sin(r),cos(r))*q*46.;
    vec2 c=floor(q),f=fract(q)-.5;float s=h21(c);vec2 o=(vec2(h21(c+3.1),h21(c+9.7))-.5)*.6;
    float m=step(.8,s);float b=pow(fract(s*57.),3.)*1.5+.22;
    float px=46.*.94/uR;float st=smoothstep(.05+px*.9,.0,length(f-o))*m*b;
    sky+=vec3(.86,.92,1.)*st*uStar*smoothstep(.0,.34,y)*(1.-cl);}
  /* land */
  float lit=smoothstep(.2,.55,lum)*smoothstep(1.06,.7,uv.y*1.25);
  vec3 land=ph*uLand*1.12;
  land=mix(land,vec3(dot(land,vec3(.3,.6,.1)))*uLand/max(dot(uLand,vec3(.3,.6,.1)),.02),smoothstep(.5,.05,dot(uLand,vec3(.333)))*.7);
  land+=ph*lit*uSnow*vec3(1.35,.62,.3)*.95;
  land*=mix(1.,.62,lit*(1.-min(uSnow+.45,1.)));
  float far=smoothstep(.78,.5,uv.y);
  land=mix(land,mix(uLow,uTop,.4)*.6,far*.2);
  return mix(land,sky,sk);
}
vec3 over(vec3 a,vec3 b,float k){return mix(a,b,clamp(k,0.,1.));}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uR;float r=length(p),a=atan(p.y,p.x),px=1./uR;vec2 rd=p/max(r,1e-4),tn=vec2(-rd.y,rd.x);
  /* the surface it lies on, with a pool of light and the dial's own shadow */
  vec2 q=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  vec3 col=uRoom*(1.06-.34*dot(q-vec2(-.22,.26),q-vec2(-.22,.26)));
  float s1=length(p-vec2(.10,-.16)+uTilt*vec2(.05,.05)),s2=length(p-vec2(.03,-.045));
  col*=1.-.5*smoothstep(1.42,.72,s1)*.9;col*=1.-.55*smoothstep(1.075,.97,s2);
  /* grip: 96 ribs, one for each quarter of an hour, so a rib is a click */
  float ga=a-uAng;float u=fract(ga*96./(2.*PI)+.5)-.5;
  float notch=smoothstep(.052,.045,abs(mod(ga-PI*.5+PI,2.*PI)-PI));    /* a smooth pad for the sun mark */
  float w=px*96./(2.*PI);
  float side=clamp((r-.885)/.115,0.,1.);
  float rib=smoothstep(.36+w,.36-w,abs(u))*(1.-notch);
  float slope=smoothstep(.14,.42,abs(u))*sign(u)*(1.-notch);
  vec3 n=normalize(vec3(rd*mix(.12,1.15,side*side)+tn*slope*.85,1.));
  vec3 grip=studio(reflect(vec3(0.,0.,-1.),n))*vec3(.80,.81,.83);
  grip=mix(grip,vec3(dot(grip,vec3(.3,.6,.1))),.55);
  grip*=mix(mix(.34,1.,rib),1.,notch*.999);
  grip*=.94+.12*n1(r*520.);
  grip*=1.-.45*smoothstep(.93,1.,side);
  grip=mix(grip,studio(vec3(rd*.75,.6))*.95,smoothstep(px*2.2,0.,abs(r-.893))*.8);
  /* the sun mark */
  float sa=PI*.5+uAng;vec2 sm=vec2(cos(sa),sin(sa))*.945;float sd=length(p-sm);
  grip*=1.-.55*smoothstep(.034,.024,length(p-sm-vec2(-.002,.003)));
  vec3 dot_=vec3(1.,.27,.05)*(.62+.42*uKey);dot_+=.25*smoothstep(.02,.0,length(p-sm-vec2(-.007,.008)))*uKey;
  dot_=max(dot_,vec3(.55,.13,.03));
  grip=over(grip,dot_,smoothstep(.0245+px,.0245-px,sd));
  col=over(col,grip,smoothstep(1.+px,1.-px,r));
  /* step down to the scale ring */
  float e1=smoothstep(.882+px,.882-px,r);
  vec3 black=vec3(.0085,.009,.0105)*(.5+uKey);
  black+=studio(normalize(vec3(rd*.25,1.)))*.007+vec3(1.,.985,.96)*rays(a)*(.055+.075*n1(r*700.))*uKey;
  black*=1.-.75*smoothstep(.862,.882,r);
  vec2 mu=p*.5+.5;mu.y=1.-mu.y;vec4 mk=texture2D(uMarks,mu);
  black=mix(black,mix(vec3(.86,.87,.88),vec3(1.,.34,.1),mk.g)*(.34+.52*uKey),mk.r);
  col=over(col,black,e1);
  /* bright polished lip */
  float lip=smoothstep(.704+px,.704-px,r);
  float lt=clamp((r-.684)/.02,0.,1.);
  vec3 lm=studio(reflect(vec3(0.,0.,-1.),normalize(vec3(rd*mix(-1.25,1.1,lt),1.))))*.95;
  lm=mix(lm,vec3(dot(lm,vec3(.3,.6,.1))),.5);
  col=over(col,lm,lip);
  /* barrel, then the glass */
  float bar=smoothstep(.684+px,.684-px,r);
  float th=.5+.5*sin(r*620.);
  vec3 bc=vec3(.012)+vec3(.05)*th*smoothstep(.2,1.,-dot(rd,normalize(vec2(-.6,.8))))*uKey;
  col=over(col,bc,bar);
  float gls=smoothstep(.655+px,.655-px,r);
  if(gls>0.){
    vec2 g=p/.655;vec3 v=valley(g);float d=length(g);
    v*=1.-.62*smoothstep(.72,1.02,length(g-vec2(.035,-.05)-uTilt*.03));
    /* coating: a cool arc at the top left, a warm one answering it at the bottom right */
    float arc=smoothstep(.16,.0,abs(length(g-vec2(.16,-.2)-uTilt*.05)-.98))*smoothstep(.15,1.,dot(g,normalize(vec2(-.64,.77))));
    float arc2=smoothstep(.06,.0,abs(length(g+vec2(.12,-.14)+uTilt*.05)-.99))*smoothstep(.35,1.,dot(g,normalize(vec2(.64,-.77))));
    v+=vec3(.62,.78,1.)*arc*.085*(.15+uKey)+vec3(1.,.7,.62)*arc2*.035*(.15+uKey);
    v+=smoothstep(.985,1.,d)*studio(vec3(rd*.7,.5))*.35;
    col=over(col,v,gls);
  }
  col=col*(1.+col*.12)/(1.+col*.12);
  col=pow(max(col,0.),vec3(1./2.2));
  col+=(h21(gl_FragCoord.xy)-.5)/255.*1.6;
  gl_FragColor=vec4(col,1.);
}`;

/* the painted hours: noon at the top, midnight at the bottom, a tick for every quarter */
function marks(size: number, font: string) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d')!, R = size / 2;
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size); g.translate(R, R); g.strokeStyle = g.fillStyle = '#f00';
  for (let i = 0; i < 96; i++) {
    const big = i % 12 === 0, hour = i % 4 === 0;
    g.save(); g.rotate((i / 96) * Math.PI * 2);
    g.globalAlpha = hour ? 1 : 0.5; g.fillRect(-R * (big ? 0.0034 : 0.0022), -R * 0.862, R * (big ? 0.0068 : 0.0044), R * (big ? 0.034 : hour ? 0.026 : 0.014)); g.restore();
  }
  g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `500 ${R * 0.078}px ${font}`;
  for (let h = 0; h < 24; h += 3) {
    const a = ((h - 12) / 24) * Math.PI * 2;
    const m = g.measureText(String(h));
    g.fillText(String(h), Math.sin(a) * R * 0.768, -Math.cos(a) * R * 0.768 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }
  return cv;
}

export type DialGL = { draw: (hours: number, tx: number, ty: number) => void; size: () => void; free: () => void };

const img = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export async function dialGL(cv: HTMLCanvasElement): Promise<DialGL | null> {
  const [photo, sky] = await Promise.all([img('/media/dial/hills.webp'), img('/media/dial/sky.webp'), document.fonts.load('500 40px Geist').catch(() => null)]);
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U: Record<string, WebGLUniformLocation | null> = {};
  const u = (n: string) => (U[n] ??= gl.getUniformLocation(pr, n));
  const tex = (i: number, src: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    const pot = (src as HTMLCanvasElement).width === 1024;
    if (pot) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  /* everything goes in at 1024 so it can have mipmaps and stay clean on small tiles */
  const sq = (i: HTMLImageElement) => { const k = document.createElement('canvas'); k.width = k.height = 1024; k.getContext('2d')!.drawImage(i, 0, 0, 1024, 1024); return k; };
  tex(0, sq(photo)); tex(1, sq(sky));
  gl.uniform1i(u('uPhoto'), 0); gl.uniform1i(u('uSky'), 1); gl.uniform1i(u('uMarks'), 2);
  let R = 1, last = 0;
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(2, Math.round(w * d)); cv.height = Math.max(2, Math.round(h * d)); gl.viewport(0, 0, cv.width, cv.height);
    R = Math.min(cv.width * 0.43, cv.height * 0.41);
    const need = 2 * R; if (Math.abs(need - last) > 1) { last = need; const m = marks(Math.ceil(need), 'Geist, system-ui, sans-serif'); tex(2, m); }
  };
  const lost = gl.getExtension('WEBGL_lose_context');
  size();
  return {
    size,
    draw(hours, tx, ty) {
      const h = ((hours % 24) + 24) % 24, k = lookAt(h);
      gl.uniform2f(u('uRes'), cv.width, cv.height); gl.uniform1f(u('uR'), R); gl.uniform2f(u('uTilt'), tx, ty);
      gl.uniform1f(u('uAng'), -((h - 12) / 24) * Math.PI * 2); gl.uniform1f(u('uHour'), h);
      gl.uniform1f(u('uSnow'), k.snow); gl.uniform1f(u('uStar'), k.star); gl.uniform1f(u('uKey'), k.key);
      gl.uniform3fv(u('uTop'), k.top); gl.uniform3fv(u('uLow'), k.low); gl.uniform3fv(u('uLand'), k.land); gl.uniform3fv(u('uCloud'), k.cloud); gl.uniform3fv(u('uRoom'), k.room);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() { lost?.loseContext(); },
  };
}
