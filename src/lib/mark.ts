/* Sanyam's mark: three layers, joined into one piece. Surface, components, tokens; read together they are an S.
   In a 100-unit box: three bars 37 apart, and the two bends that join them. */
export const BAR = 13.5, GAP = 37, R = GAP / 2, TOP = 50 - GAP, L = 32.5, RT = 67.5;
export const BARS: [number, number][] = [[L, 87], [L, RT], [13, RT]];
export const PATH = `M87 ${TOP}H${L}a${R} ${R} 0 0 0 0 ${GAP}H${RT}a${R} ${R} 0 0 1 0 ${GAP}H13`;
export const BOX = { x: L - R - BAR / 2, y: TOP - BAR / 2, w: 2 * (50 - (L - R - BAR / 2)), h: 2 * GAP + BAR };
