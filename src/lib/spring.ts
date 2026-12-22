/* One spring for every layout move in the Playground: 0.5s, settles with a tiny (0.5%) overshoot,
   the same feel as David's morphs. Damping 0.86, written out as a CSS linear() curve. */
export const SPRING_MS = 500;
export const SPRING = 'linear(0, 0.02, 0.0708, 0.141, 0.2222, 0.3078, 0.3932, 0.4754, 0.5522, 0.6223, 0.6852, 0.7407, 0.789, 0.8305, 0.8656, 0.8951, 0.9195, 0.9394, 0.9556, 0.9684, 0.9785, 0.9864, 0.9923, 0.9967, 0.9999, 1.0021, 1.0036, 1.0045, 1.0049, 1.005, 1.0049, 1.0047, 1.0043, 1.0039, 1.0035, 1.003, 1.0026, 1.0022, 1.0019, 1.0016, 1)';
export const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
