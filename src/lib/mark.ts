/* Sanyam's mark: the S of the site's own typeface, cut by one line. Above it the letter is solid, the surface; below it the
   letter is drawn in the hero's lines, what is underneath. Font units, y up, 1000 to the em. */
export const GLYPH = 'M524 696 469 588H466Q459 616 438.5 644.0Q418 672 384.5 690.5Q351 709 302 709Q239 709 198.5 677.0Q158 645 158 592Q158 551 185.0 524.5Q212 498 255.0 477.5Q298 457 346 434Q397 410 443.0 378.5Q489 347 518.0 303.5Q547 260 547 199Q547 136 516.5 88.0Q486 40 429.5 13.0Q373 -14 294 -14Q232 -14 186.0 0.0Q140 14 108.5 33.5Q77 53 59.0 71.0Q41 89 35 97L102 206H105Q118 173 142.5 141.0Q167 109 204.5 87.5Q242 66 294 66Q359 66 400.5 103.5Q442 141 442 199Q442 258 402.0 293.5Q362 329 304 357Q262 378 218.5 398.5Q175 419 138.0 445.5Q101 472 78.0 508.0Q55 544 54 595Q53 651 84.0 694.5Q115 738 172.0 763.5Q229 789 304 789Q361 789 401.5 776.5Q442 764 468.0 746.5Q494 729 507.5 714.5Q521 700 524 696Z';
export const MID = 387.5, BOLD = 40; // where the line cuts, and the weight added so the mark holds at small sizes
export const CUT = { gap: 56, pitch: 107, thick: .6 }; // the finished mark
export const NAME = { gap: 30, pitch: 50, thick: .46 }; // the same cut across the whole name, finer
export const SPECK = 250; // the second strip starts here, so the tip of the lower stroke does not leave a stray dot
export const BOX = { x: 14, y: -36, w: 554, h: 846 };
/* the strips of letter that are kept: one tall one above the line, then thinner and thinner company below. [top, height], y up */
export const strips = (c: typeof CUT, to = -260) => { const o: [number, number][] = []; for (let y = MID - c.gap / 2; y > to; y -= c.pitch) o.push([y, c.pitch * c.thick]); return o; };
