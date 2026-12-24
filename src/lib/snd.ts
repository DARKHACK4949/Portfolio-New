/* The Playground's sounds, all made on the spot and all off until someone asks for them. */
type Kind = 'click' | 'thud' | 'tick' | 'ding' | 'paper' | 'done';
let ctx: AudioContext | null = null, noise: AudioBuffer | null = null, on = false, last = 0;
const subs = new Set<(v: boolean) => void>();

export const snd = {
  get on() { return on; },
  sub(f: (v: boolean) => void) { subs.add(f); return () => { subs.delete(f); }; },
  set(v: boolean) {
    on = v; subs.forEach((f) => f(v)); if (!v) return;
    ctx ??= new AudioContext(); ctx.resume();
    if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    this.play('click', 0.5);
  },
  /* a phone only buzzes for someone who has asked for sound */
  buzz(ms: number | number[]) { if (on) navigator.vibrate?.(ms); },
  /* k runs 0 to 1: how hard, or how high */
  play(kind: Kind, k = 0.5) {
    if (!on || !ctx || !noise) return;
    const now = performance.now(); if ((kind === 'click' || kind === 'paper') && now - last < 22) return; last = now;
    const c = ctx, t = c.currentTime;
    const hiss = (f: number, q: number, g: number, len: number, type: BiquadFilterType = 'bandpass') => {
      const n = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); n.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q;
      a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(b).connect(a).connect(c.destination); n.start(t, Math.random() * 0.9, len + 0.02);
    };
    const tone = (f: number, g: number, len: number, at = 0, to = f) => {
      const o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + len);
      a.gain.setValueAtTime(0.0001, t + at); a.gain.linearRampToValueAtTime(g, t + at + 0.005); a.gain.exponentialRampToValueAtTime(0.0001, t + at + len); o.connect(a).connect(c.destination); o.start(t + at); o.stop(t + at + len + 0.02);
    };
    if (kind === 'click') { hiss(2600 * (0.94 + Math.random() * 0.12), 0.9, 0.12 + 0.16 * k, 0.012); tone(1900, 0.03, 0.012); }
    if (kind === 'thud') { hiss(420, 0.7, 0.3 * (0.4 + k), 0.05, 'lowpass'); tone(150, 0.22 * (0.4 + k), 0.09, 0, 70); hiss(3000, 0.8, 0.07, 0.012); }
    if (kind === 'tick') tone(520 + 520 * k, 0.05, 0.05);
    if (kind === 'ding') [[784, 0.1], [1568, 0.03], [2352, 0.012]].forEach(([f, g]) => { tone(f, g, 1.1); if (k > 0.5) tone(f * 0.84, g, 1.1, 0.34); });
    if (kind === 'done') { tone(587, 0.08, 0.5); tone(880, 0.08, 0.8, 0.12); }
    if (kind === 'paper') hiss(1800 + Math.random() * 3200, 1.4, 0.05 + 0.14 * k, 0.02 + Math.random() * 0.03);
  },
};
