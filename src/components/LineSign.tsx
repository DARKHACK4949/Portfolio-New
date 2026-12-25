'use client';
/* The end of About: a patch of the hero's fine lines. When it comes into view a swell runs along the lines from left to
   right and leaves the signature standing in them. The lines then answer the cursor and a tap the way the hero does. */
import { useEffect, useRef } from 'react';

/* stand-in signature, 2733 x 1022 units from (8,-674). Swap this one path for Sanyam's own */
const INK = 'M209 80Q108 80 69 34Q48 10 48 -20Q48 -92 156 -177Q191 -205 223 -205Q231 -205 231 -202Q231 -195 206 -185Q163 -167 132 -119Q100 -70 100 -26Q100 55 228 55Q307 55 368 31Q502 -21 582 -104Q652 -175 652 -240Q652 -319 556 -319Q404 -319 330 -357Q269 -388 269 -439Q269 -527 402 -585Q510 -634 608 -634Q688 -634 734 -601Q746 -594 746 -581Q746 -562 722 -542Q699 -522 688 -524Q686 -524 695 -537Q708 -553 708 -566Q708 -578 699 -587Q672 -616 600 -616Q520 -616 436 -581Q348 -543 329 -492Q319 -466 319 -445Q319 -356 568 -356Q718 -356 718 -266Q718 -190 621 -93Q522 4 407 44Q304 80 209 80ZM945 11Q925 11 908.5 -2.0Q892 -15 889 -27Q886 -41 926 -127L903 -94Q888 -72 873.0 -55.0Q858 -38 845 -25Q807 11 781 5Q721 -9 721 -63Q721 -106 762 -173Q775 -193 795.0 -213.0Q815 -233 841 -252Q908 -301 970 -301Q1008 -301 1042 -281Q1053 -273 1053 -264Q1053 -257 1049 -257Q1048 -257 1047 -258Q1026 -281 991 -281Q950 -281 902.0 -250.0Q854 -219 816 -167Q762 -92 762 -45Q762 -18 781 -11Q805 -1 883 -100Q915 -139 936.5 -170.0Q958 -201 971 -223Q977 -234 993 -234Q1023 -234 1023 -216Q1023 -213 1022 -212Q935 -74 935 -25Q935 -13 942 -12Q963 -6 1012 -43Q1071 -87 1123 -160Q1134 -175 1143 -175Q1146 -175 1146 -173Q1146 -168 1137 -154Q1116 -121 1090.5 -92.0Q1065 -63 1034 -38Q990 -1 962 8Q955 11 945 11ZM1295 10Q1273 12 1253.0 -1.5Q1233 -15 1233 -32Q1233 -63 1292 -151Q1357 -248 1357 -263Q1357 -272 1348 -273Q1319 -271 1258 -215Q1171 -134 1095 5Q1093 7 1084 7Q1041 7 1045 -5Q1056 -34 1083.5 -92.0Q1111 -150 1155 -238Q1185 -297 1216 -297Q1226 -297 1229 -292Q1231 -289 1187 -206Q1166 -166 1154.0 -142.5Q1142 -119 1137 -112Q1154 -129 1177.5 -154.0Q1201 -179 1232 -212Q1281 -267 1340 -294Q1354 -300 1372 -300Q1413 -300 1413 -270Q1413 -251 1394 -225Q1286 -74 1286 -22Q1286 -11 1293 -8Q1309 -1 1372 -41Q1446 -89 1498 -160Q1509 -175 1518 -175Q1521 -175 1521 -173Q1521 -168 1512 -154Q1468 -85 1390 -32Q1320 14 1295 10ZM1412 308Q1374 308 1374 270Q1374 239 1401 196Q1418 169 1444.5 138.5Q1471 108 1508 74Q1574 10 1648 -37Q1665 -79 1677.5 -117.0Q1690 -155 1699 -188Q1692 -176 1622 -94Q1537 6 1505 6Q1501 6 1499 5L1469 -11Q1455 -19 1452.0 -26.5Q1449 -34 1449 -42Q1449 -69 1465.0 -119.0Q1481 -169 1515 -241Q1530 -273 1549 -273Q1563 -273 1576 -252L1532 -165Q1485 -73 1485 -37Q1485 -13 1501 -13Q1533 -13 1621 -122Q1650 -157 1674.5 -189.5Q1699 -222 1719 -253Q1726 -263 1739 -263Q1763 -263 1763 -245Q1763 -241 1760 -236Q1752 -208 1738.5 -167.5Q1725 -127 1706 -72Q1738 -91 1757 -91Q1765 -91 1765 -87Q1765 -77 1740 -68Q1730 -64 1718.5 -59.0Q1707 -54 1694 -47Q1624 127 1525 240Q1465 308 1412 308ZM1433 287Q1452 287 1479 256Q1568 156 1635 -6Q1502 93 1437 200Q1415 235 1415 262Q1415 287 1433 287ZM2031 11Q2011 11 1994.5 -2.0Q1978 -15 1975 -27Q1972 -41 2012 -127L1989 -94Q1974 -72 1959.0 -55.0Q1944 -38 1931 -25Q1893 11 1867 5Q1807 -9 1807 -63Q1807 -106 1848 -173Q1861 -193 1881.0 -213.0Q1901 -233 1927 -252Q1994 -301 2056 -301Q2094 -301 2128 -281Q2139 -273 2139 -264Q2139 -257 2135 -257Q2134 -257 2133 -258Q2112 -281 2077 -281Q2036 -281 1988.0 -250.0Q1940 -219 1902 -167Q1848 -92 1848 -45Q1848 -18 1867 -11Q1891 -1 1969 -100Q2001 -139 2022.5 -170.0Q2044 -201 2057 -223Q2063 -234 2079 -234Q2109 -234 2109 -216Q2109 -213 2108 -212Q2021 -74 2021 -25Q2021 -13 2028 -12Q2049 -6 2098 -43Q2157 -87 2209 -160Q2220 -175 2229 -175Q2232 -175 2232 -173Q2232 -168 2223 -154Q2202 -121 2176.5 -92.0Q2151 -63 2120 -38Q2076 -1 2048 8Q2041 11 2031 11ZM2532 10Q2510 12 2490.0 -1.5Q2470 -15 2470 -32Q2470 -63 2529 -151Q2594 -248 2594 -263Q2594 -272 2585 -273Q2556 -271 2507 -227Q2432 -158 2356 -19Q2353 -14 2333 -14Q2311 -14 2311 -32Q2311 -63 2370 -151Q2435 -248 2435 -263Q2435 -272 2426 -273Q2397 -271 2336 -215Q2248 -133 2174 3Q2173 5 2169.5 6.0Q2166 7 2157 7Q2119 7 2123 -5Q2134 -34 2161.5 -92.0Q2189 -150 2233 -238Q2263 -297 2294 -297Q2304 -297 2307 -292Q2309 -289 2265 -206Q2244 -166 2232.0 -142.5Q2220 -119 2215 -112Q2232 -129 2255.5 -154.0Q2279 -179 2310 -212Q2359 -267 2418 -294Q2430 -299 2443 -299Q2486 -299 2486 -262Q2486 -241 2469 -212Q2515 -266 2577 -294Q2591 -300 2609 -300Q2650 -300 2650 -270Q2650 -251 2631 -225Q2523 -74 2523 -22Q2523 -11 2530 -8Q2545 -2 2587 -26Q2640 -57 2685 -113Q2691 -120 2697 -120Q2701 -120 2701 -117Q2701 -113 2695 -105Q2645 -41 2596 -11Q2556 14 2532 10Z';
const VB = { x: 8, y: -674, w: 2733, h: 1022 }, BOLD = 34; // a little extra weight so thin strokes still catch a line

export default function LineSign() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, cx = cv.getContext('2d')!, root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1, pitch = 4, raf = 0, t0 = reduce ? -1e9 : 0, now = 0;
    let rows: { y: number; segs: [number, number][] }[] = [];
    const ptr = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, amp: 0, tamp: 0 }, rip: { x: number; y: number; t: number }[] = [];
    const DUR = 2400, SW = 70, RT = 1400, RV = 0.45, RW = 22;

    const build = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; pitch = W < 600 ? 3 : 4;
      const o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d', { willReadFrequently: true })!;
      const k = Math.min((W * (W < 600 ? 0.92 : 0.56)) / VB.w, (H * 0.8) / VB.h);
      g.translate((W - VB.w * k) / 2, (H - VB.h * k) / 2); g.scale(k, k); g.translate(-VB.x, -VB.y);
      const p = new Path2D(INK); g.fill(p); g.lineWidth = BOLD; g.lineJoin = 'round'; g.stroke(p);
      const d = g.getImageData(0, 0, W, H).data; rows = [];
      for (let y = pitch; y < H; y += pitch) {
        const segs: [number, number][] = []; let s = -1;
        for (let x = 0; x <= W; x++) { const on = x < W && d[(y * W + x) * 4 + 3] > 110; if (on && s < 0) s = x; if (!on && s >= 0) { if (x - s > 1) segs.push([s, x]); s = -1; } }
        rows.push({ y, segs });
      }
    };
    const front = () => { const u = Math.min(1, Math.max(0, (now - t0) / DUR)), e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; return t0 ? -3 * SW + e * (W + 6 * SW) : -1e4; };
    const lift = (x: number, y: number, f: number) => {
      let o = 0; const u = (x - f) / SW;
      if (u > -3 && u < 3) o -= Math.exp(-u * u) * pitch * 3.4 * Math.sin((Math.PI * y) / H); // the swell, pinned at the top and bottom of the patch
      if (ptr.amp > 0.002) { const dx = x - ptr.x, dy = y - ptr.y, q = (dx * dx + dy * dy) / 5200; if (q < 4) o += Math.sign(dy || 1) * Math.exp(-q) * pitch * 2.4 * ptr.amp; }
      for (const r of rip) { const t = now - r.t; if (t < 0 || t > RT) continue; const dx = x - r.x, dy = y - r.y, v = Math.sqrt(dx * dx + dy * dy) - t * RV; if (v > -3 * RW && v < 3 * RW) { const e = 1 - t / RT; o += Math.sign(dy || 1) * Math.exp((-v * v) / (2 * RW * RW)) * pitch * 2.6 * e * e; } }
      return o;
    };
    const draw = () => {
      const f = front(), dark = root.dataset.theme === 'dark', live = (f > -3 * SW && f < W + 3 * SW) || ptr.amp > 0.002 || rip.length > 0;
      const line = (a: number, b: number, y: number) => { cx.moveTo(a, y + lift(a, y, f)); if (live) for (let x = a + 6; x < b; x += 6) cx.lineTo(x, y + lift(x, y, f)); cx.lineTo(b, y + lift(b, y, f)); };
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      cx.strokeStyle = dark ? 'rgba(232,234,236,.09)' : 'rgba(21,24,27,.095)'; cx.lineWidth = 1; cx.beginPath(); rows.forEach((r) => line(0, W, r.y + 0.5)); cx.stroke();
      cx.strokeStyle = dark ? '#E8EAEC' : '#15181B'; cx.lineWidth = pitch > 3 ? 1.7 : 1.5; cx.beginPath();
      rows.forEach((r) => r.segs.forEach(([a, b]) => { const e = Math.min(b, f + (H / 2 - r.y) * 0.45); if (e > a + 1) line(a, e, r.y + 0.5); })); cx.stroke();
    };
    const loop = (t: number) => {
      now = t; ptr.x += (ptr.tx - ptr.x) * 0.16; ptr.y += (ptr.ty - ptr.y) * 0.16; ptr.amp += (ptr.tamp - ptr.amp) * 0.08;
      while (rip.length && now - rip[0].t > RT) rip.shift();
      draw();
      raf = (t0 && now - t0 < DUR + 50) || rip.length || Math.abs(ptr.tamp - ptr.amp) > 0.002 || Math.abs(ptr.tx - ptr.x) > 0.3 || Math.abs(ptr.ty - ptr.y) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const at = (e: PointerEvent | MouseEvent) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };

    build(); now = performance.now(); draw();
    const ac = new AbortController(), o = { signal: ac.signal };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !t0) { t0 = performance.now() + 200; io.disconnect(); kick(); } }, { threshold: 0.6 }); io.observe(cv);
    if (!reduce) {
      cv.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const [x, y] = at(e); if (ptr.amp < 0.01) { ptr.x = x; ptr.y = y; } ptr.tx = x; ptr.ty = y; ptr.tamp = 1; kick(); }, o);
      cv.addEventListener('pointerleave', () => { ptr.tamp = 0; kick(); }, o);
      cv.addEventListener('click', (e) => { const [x, y] = at(e); rip.push({ x, y, t: performance.now() }); if (rip.length > 3) rip.shift(); kick(); }, o);
    }
    const ro = new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) { build(); kick(); } }); ro.observe(cv);
    const mo = new MutationObserver(kick); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { ac.abort(); io.disconnect(); ro.disconnect(); mo.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} className="ab-sign" role="img" aria-label="Sanyam’s signature" />;
}
