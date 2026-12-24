// A linocut that is printed backwards: u is the real time of the fire (1 = field burnt, 0 = match not lit yet) and it runs down.
// Words arrive mirrored, as they are carved on a block, and flip over. Then the film stops and is printed forwards. frame(t) -> SVG.
const L = LINES, K = '#1c1712', C = '#b8462b', G = '#2f6d3c', P = '#f3e9d4';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const f1 = x => (+x).toFixed(1), h = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const W = (i, w) => { const q = L[i].words.find(x => x[1].includes(w)); return q ? q[0] : L[i].s; };
const T = (s, x, y, z, c = K, a = 'middle') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${z}" text-anchor="${a}" fill="${c}">${s}</text>`;
const A = (s, x, y, z, c = K, e = '') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${z}" font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" font-weight="700" text-anchor="middle" fill="${c}" ${e}>${s}</text>`;
const g = (x, y, k, r, b, e = '') => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${(+r).toFixed(2)}) scale(${k})" ${e}>${b}</g>`;
const S = (d, w = 8, c = K, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const F = (d, c = K) => `<path d="${d}" fill="${c}"/>`;
// a block with hand-cut edges
const rough = (x, y, w, hh, c, n = 1, j = 7) => { let a = []; const q = (X, Y, i) => a.push(f1(X + (h(n + i) - .5) * j) + ' ' + f1(Y + (h(n + i + 50) - .5) * j)); const N = 9;
  for (let i = 0; i < N; i++) q(x + w * i / N, y, i); for (let i = 0; i < 4; i++) q(x + w, y + hh * i / 4, i + 20); for (let i = 0; i < N; i++) q(x + w - w * i / N, y + hh, i + 30); for (let i = 0; i < 4; i++) q(x, y + hh - hh * i / 4, i + 40); return F('M' + a.join('L') + 'Z', c); };
// gouge marks: short wedges left by the knife
const gouge = (x0, y0, w, hh, n, c, seed, ang, len = 46, wd = 7, test) => { let d = ''; for (let i = 0; i < n; i++) { const x = x0 + h(seed + i) * w, y = y0 + h(seed + i + 400) * hh; if (test && !test(x, y)) continue; const a = ang(x, y), l = len * (.5 + h(seed + i + 800)), dx = Math.cos(a) * l, dy = Math.sin(a) * l; d += `M${f1(x)} ${f1(y)}L${f1(x + dx * .5 - dy / l * wd * .5)} ${f1(y + dy * .5 + dx / l * wd * .5)}L${f1(x + dx)} ${f1(y + dy)}L${f1(x + dx * .5 + dy / l * wd * .5)} ${f1(y + dy * .5 - dx / l * wd * .5)}Z`; } return F(d, c); };

// ---- times
const FLIP = L[0].s, SOIL = L[2].s - .2, UP = L[3].s - .1, STOP = W(3, 'यहीं') + .1, FWD = L[4].s - .1, BALE = W(4, 'या') - .3, COST = L[5].s - .3, SHARE = W(5, 'मिलकर') - .15, AID = W(5, 'पाँच') - .3, TOOL = L[6].s - .3, ADR = W(6, 'यहाँ') - .1;
const U = t => t < 2.2 ? mix(.89, .85, t / 2.2) : t < SOIL ? mix(.85, .42, p(t, 2.2, SOIL - 2.2)) : t < UP ? mix(.42, .27, p(t, SOIL, UP - SOIL)) : mix(.27, 0, p(t, UP, STOP - UP));
const fx = u => mix(-160, 1240, (u - .16) / .8); // where the fire stands

// ---- ground: rows of straw, each tuft burns when the fire passes
const ROW = [[812, .5, 15], [872, .68, 12], [956, .92, 9], [1068, 1.2, 7]];
const TUFT = ROW.flatMap(([y, k, n], r) => [...Array(n)].map((_, i) => ({ x: 40 + (i + .5 * (r % 2)) * 1040 / n + (h(r * 20 + i) - .5) * 30, y, k, s: r * 20 + i })));
const straw = (s, H = 1) => { let a = '', b = ''; for (let i = 0; i < 7; i++) { const x = (i - 3) * 9, tx = x * 1.9 + (h(s + i * 3) - .5) * 26, ty = -(50 + 46 * h(s + i * 7)) * H; const d = `M${f1(x)} 0L${f1(tx)} ${f1(ty)}`; a += d; b += d; }
  for (let i = 0; i < 3; i++) { const x = -66 + 60 * h(s + i * 11), y = 8 - 14 * h(s + i * 17) * H, q = (h(s + i * 13) - .5) * 1.1; const d = `M${f1(x)} ${f1(y)}L${f1(x + 66 * Math.cos(q))} ${f1(y + 40 * Math.sin(q))}`; a += d; b += d; } return S(a, 13, K) + S(b, 6, P); };
const ash = s => F('M-58 6Q-30 -16 0 -12T58 6Z', '#4a4038') + S(`M-30 -2l16 -5M6 -4l18 2M-6 3l12 0`, 4, P);
const flame = (t, s, k) => { const q = Math.sin(t * 11 + s * 2.1) * 16, H = 170 + 40 * Math.sin(t * 8 + s); const d = (m, o) => `M${-62 * m} ${o}C${-84 * m} ${-60 * m} ${-34 * m} ${-78 * m} ${-38 * m + q * .4} ${-H * .72 * m}C${-10 * m} ${-H * .55 * m} ${-14 * m + q} ${-H * .8 * m} ${10 * m + q} ${-H * m}C${20 * m} ${-H * .62 * m} ${74 * m} ${-H * .5 * m} ${60 * m} ${o}Z`; return g(0, 0, k, 0, F(d(1.12, 8), K) + F(d(1, 0), C) + F(d(.55, 0), P)); };
const field = (t, u) => { const X = fx(u); let s = F(`M0 770H1080V1160H0Z`, C) + gouge(0, 780, 1080, 370, 110, '#8f2f1a', 5, () => .05, 70, 8);
  if (X > -100) s += `<clipPath id="bn"><path d="M-10 760${[...Array(11)].map((_, i) => `L${f1(X + 60 * (h(i + 3) - .5) + (i % 2 ? 34 : -20))} ${760 + i * 41}`).join('')}V1170H-10Z"/></clipPath><g clip-path="url(#bn)"><rect y="766" width="1080" height="400" fill="${K}"/>${gouge(0, 780, 1080, 370, 120, '#5b4d40', 90, () => .1, 60, 7)}</g>`;
  for (const q of TUFT) { const a = (X - q.x) / 170; // <0 straw, 0..1 burning, >1 ash
    if (a <= 0) s += g(q.x, q.y, q.k, 0, straw(q.s));
    else if (a >= 1) s += g(q.x, q.y, q.k, 0, ash(q.s));
    else { s += g(q.x, q.y, q.k, 0, ash(q.s) + (a < .6 ? straw(q.s, 1 - a) : '')) + g(q.x, q.y, 1, 0, flame(t, q.s, q.k * 1.15 * Math.sin(Math.PI * cl(a * .85 + .12))));
      for (let i = 0; i < 5; i++) { const r = a * (1.4 + h(q.s + i)); s += g(q.x + (h(q.s + i * 5) - .5) * 150 * r + 20 * Math.sin(r * 5 + i), q.y - 210 * r * q.k - 20, q.k, r * 200 + i * 60, F('M-11 0L0 -7L12 2L1 8Z', i % 2 ? K : P)); } } }
  return s; };
// smoke: every curl was born at the fire and rises as u grows, so it sinks as u falls
const puff = (r, s, t) => { let d = '', N = 11; for (let i = 0; i < N; i++) { const a = i / N * 6.283 + s, b = a + 6.283 / N, R = r * (.9 + .16 * h(s * 9 + i)); if (!i) d = `M${f1(R * Math.cos(a))} ${f1(R * Math.sin(a))}`; const R2 = r * (.9 + .16 * h(s * 9 + (i + 1) % N)), m = r * 1.3; d += `Q${f1(m * Math.cos((a + b) / 2))} ${f1(m * Math.sin((a + b) / 2))} ${f1(R2 * Math.cos(b))} ${f1(R2 * Math.sin(b))}`; }
  let c = ''; for (let j = 0; j < 4; j++) { const q = r * (.86 - j * .21), a0 = 2.6 + s + j * .5 + .12 * Math.sin(t * 1.4 + s); c += `M${f1(q * Math.cos(a0))} ${f1(q * Math.sin(a0))}A${f1(q)} ${f1(q)} 0 ${j % 2} 1 ${f1(q * Math.cos(a0 + 2.6 + j * .55))} ${f1(q * Math.sin(a0 + 2.6 + j * .55))}`; } return F(d, P) + g(0, 0, .955, 0, F(d, s % 2 > 1 ? '#3a332c' : '#5a5148')) + S(c, Math.max(4, r * .05), P); };
const smoke = (t, u) => { let s = ''; for (let i = 0; i < 46; i++) { const b = .17 + i * .0175, a = u - b; if (a <= 0) continue; const e = a / .5, x = fx(b) - 40 + 170 * Math.sin(i * 2.4) * Math.min(1, e * 1.4) - 90 * e, y = 800 - 900 * Math.pow(e, .8), r = 40 + 150 * Math.min(1, e * 1.3); if (y < -260) continue; s += g(x, y, 1, 0, puff(r, i * 1.37, t)); } return s; };
const sky = (dark, t) => F('M0 0H1080V790H0Z', P) + g(820, 610, 1, t * 4, [...Array(18)].map((_, i) => F('M-9 -190L0 -520L9 -190Z', C)).map((q, i) => g(0, 0, 1, i * 20, q)).join('') + `<circle r="150" fill="${C}"/>`) + g(820, 610, 1, 0, `<circle r="122" fill="none" stroke="${P}" stroke-width="7" stroke-dasharray="34 13"/>` + gouge(-80, -80, 160, 160, 26, P, 640, (x, y) => Math.atan2(y, x), 34, 8, (x, y) => x * x + y * y < 7500)) + F('M0 790V715Q90 690 170 722T350 712T560 730T760 708T960 726L1080 712V790Z', G) + gouge(0, 722, 1080, 50, 60, P, 60, () => -1.3, 22, 5) +
  (dark > 0 ? `<path d="M0 0H1080V790H0Z" fill="${K}" opacity="${dark.toFixed(2)}"/>` : '');

// ---- under the ground
const beetle = (t, s) => S(`M-30 -8l-22 -14M-34 8h-24M-28 22l-20 16M30 -8l22 -14M34 8h24M28 22l20 16`, 8, K) + `<ellipse cy="8" rx="38" ry="48" fill="${K}"/><circle cy="-44" r="21" fill="${K}"/>` + S('M0 -30V52M-22 -6l10 8M-22 20l10 8M22 -6l-10 8M22 20l-10 8', 6, P) + S('M-8 -62q-6 -20 -22 -22M8 -62q6 -20 22 -22', 6, K);
const soil = (t, u) => { const back = 1 - io(cl((u - .29) / .11)); // life that has come back
  let s = F('M0 1150H1080V2700H0Z', C) + gouge(0, 1190, 1080, 1460, 190, '#8f2f1a', 200, (x, y) => .3 * Math.sin(x * .006 + y * .01), 80, 10);
  s += `<path d="M0 1140H1080V${f1(mix(1980, 1180, back))}${[...Array(12)].map((_, i) => `L${1080 - i * 98} ${f1(mix(1980, 1180, back) + (i % 2 ? 26 : -18))}`).join('')}V1140Z" fill="${K}"/>`;
  if (back < 1) s += `<g opacity="${(1 - back).toFixed(2)}">` + [0, 1, 2, 3, 4, 5].map(i => S(`M${100 + i * 175} ${1230}q${f1(26 * Math.sin(t * 4 + i))} 44 0 88t0 88t0 88`, 12, C)).join('') + '</g>';
  for (let i = 0; i < 44; i++) { const x = 40 + h(i + 31) * 1000, y = 1230 + h(i + 77) * 760, k = io(cl(back * 1.7 - h(i + 5) * .7)); if (k > .01) s += g(mix(x + 80 * (h(i) - .5), x, k), mix(1040, y, k), 1, i * 40 + (1 - k) * 200, i % 3 ? `<circle r="13" fill="${P}" stroke="${K}" stroke-width="5"/>` : F('M-17 0L0 -17L17 0L0 17Z', G) + S('M-17 0L0 -17L17 0L0 17Z', 5, K)); }
  [[235, 1590, 1.35, 1], [800, 1640, 1.2, -1], [560, 1790, 1, 1]].forEach(([x, y, k, d], i) => { const b = io(cl(back * 1.5 - i * .22)); if (b > 0) s += g(x + d * (1 - b) * 620, y, k, 90 * d + 5 * Math.sin(t * 16 + i) * (b < 1 ? 1 : .3), beetle(t, i)); });
  return s; };

// ---- the match
const match = (t, u) => { const lit = u > .045, k = io(cl((u - .05) / .1)), x = mix(560, 210, k), y = mix(610, 830, k), out = io(cl((u - .17) / .06)); if (out >= 1) return '';
  return g(x + out * 700, y - out * 260, 1, 0, S('M0 0L190 -62', 22, K) + S('M4 -1L186 -60', 11, P) + `<circle r="${lit ? 15 : 21}" fill="${K}"/>` + (lit ? '' : `<circle r="13" fill="${C}"/>`) + (lit ? g(0, 8, .62, 0, flame(t, 3, 1)) : '') +
    g(196, -64, 1, 0, F('M330 -150L640 -260V120L370 60Z', G) + S('M360 -120L640 -215M372 -60L640 -140M380 0L640 -60', 7, P) + [[230, 96, 92, 100, 58], [220, 60, 48, 66, 64], [210, 20, 6, 22, 60]].map(([x1, y1, x2, y2, w]) => S(`M${x1} ${y1}Q${(x1 + x2) / 2} ${y1 - 34} ${x2} ${y2}`, w + 14, K) + S(`M${x1} ${y1}Q${(x1 + x2) / 2} ${y1 - 34} ${x2} ${y2}`, w - 10, C)).join('') + F('M150 -70Q230 -140 340 -132L374 74Q300 130 214 128Q150 60 150 -70Z', K) + F('M168 -62Q236 -124 330 -118L360 64Q290 110 226 112Q176 50 168 -62Z', C) + S('M210 -50Q100 -76 0 -28', 70, K) + S('M214 -52Q100 -76 0 -28', 46, C) + S('M-10 -36l24 -8M250 -90Q296 -60 306 0M240 84Q280 80 316 50', 6, P))); };

// ---- machines
const wheel = (x, y, r, a) => g(x, y, 1, a, `<circle r="${r}" fill="${K}"/>` + [...Array(12)].map((_, i) => `<path d="M0 ${-r + 5}V${-r + 20}" stroke="${P}" stroke-width="7" transform="rotate(${i * 30})"/>`).join('') + `<circle r="${r * .58}" fill="${P}"/><circle r="${r * .46}" fill="${C}"/>` + S(`M0 ${-r * .4}V${r * .4}M${-r * .4} 0H${r * .4}`, 9, K) + `<circle r="${r * .14}" fill="${K}"/>`);
const tractor = (t, sp) => { const j = Math.sin(t * 22) * 3; return g(0, j, 1, 0, F('M-150 -300H50V-282H-150Z', K) + S('M-128 -290L-112 -150M36 -290L46 -150', 14, K) + F('M-150 -170H70L96 -150L300 -140V-52H-150Z', K) + F('M-136 -156H60L90 -136L286 -127V-66H-136Z', C) + S('M120 -112H270M120 -92H270M-110 -130H20', 7, P) + S('M210 -138V-236', 14, K) + g(210, -250, 1, 0, [0, 1].map(i => { const q = (t * 1.6 + i * .5) % 1; return `<circle cx="${f1(-60 * q)}" cy="${f1(-70 * q)}" r="${f1(8 + 16 * q)}" fill="none" stroke="${K}" stroke-width="6" opacity="${f1(1 - q)}"/>`; }).join('')) +
    `<circle cx="-42" cy="-216" r="27" fill="${C}" stroke="${K}" stroke-width="8"/><path d="M-78 -228Q-42 -274 -6 -228Z" fill="${G}"/><path d="M-80 -160Q-80 -190 -42 -190T-4 -160Z" fill="${G}"/>` + S('M-16 -174L34 -196', 10, K)) + wheel(-90, -52, 88, t * sp) + wheel(236, -30, 56, t * sp * 1.55); };
const seeder = t => g(0, 0, 1, 0, S('M0 -70H-70', 16, K) + F('M-330 -190H-70L-100 -92H-300Z', K) + F('M-312 -178H-88L-110 -104H-290Z', G) + S('M-280 -160V-120M-230 -160V-120M-180 -160V-120M-130 -160V-120', 9, P) + [0, 1, 2, 3].map(i => S(`M${-290 + i * 58} -92L${-306 + i * 58} -4`, 13, K) + F(`M${-318 + i * 58} -14l26 0l-18 32Z`, K)).join(''));
const baler = t => g(0, 0, 1, 0, S('M0 -70H-70', 16, K) + F('M-70 -60L-90 -210Q-200 -300 -330 -210L-352 -50Z', K) + F('M-88 -72L-104 -200Q-200 -276 -314 -200L-332 -64Z', G) + g(-212, -146, 1, t * 200, `<circle r="68" fill="${P}"/>` + S('M0 0m-10 0a10 10 0 1 1 20 4a26 26 0 1 1 -46 -4a42 42 0 1 1 80 6', 8, K)) + wheel(-214, -26, 40, t * 300));
const bale = (k, r = 0) => g(0, -92 * k, k, r, `<circle r="96" fill="${K}"/><circle r="84" fill="${P}"/>` + S('M0 0m-12 0a12 12 0 1 1 24 5a30 30 0 1 1 -54 -5a50 50 0 1 1 96 8a68 68 0 0 1 -66 60', 8, C) + S('M-84 0h26M84 0h-20M0 -84v22M0 84v-18', 7, K));
const BL = [[-34, -78, -30], [-16, -104, -10], [2, -122, 6], [18, -98, 22], [36, -74, 40]].map(([x, y, m]) => `M${m * .25 - 6} 4Q${m * .5 - 9} ${y * .5} ${x * 1.25} ${y}Q${m * .5 + 11} ${y * .45} ${m * .25 + 6} 4Z`).join('');
const shoot = (k, s) => k <= 0 ? '' : g(0, 0, k, 6 * Math.sin(s), S(BL, 9, P) + F(BL, G));
const mulch = s => { let d = ''; for (let i = 0; i < 6; i++) { const x = -70 + 40 * h(s + i * 3), y = 6 - i * 5; d += `M${f1(x)} ${y}L${f1(x + 110)} ${f1(y - 10 + 20 * h(s + i * 5))}`; } return S(d, 12, K) + S(d, 6, P); };
const good = (t, t0, kind) => { const X = mix(-420, 1560, p(t, t0, kind ? 2.7 : 4.9)); let s = sky(0, t) + soil(t, 0) + F('M0 770H1080V1160H0Z', C) + gouge(0, 780, 1080, 370, 110, '#8f2f1a', 5, () => .05, 70, 8), front = '';
  for (const q of TUFT) { const d = X - 190 - q.x, near = q.y > 1000; let b = d < 0 ? straw(q.s) : kind ? S('M-24 0V-16M0 2V-20M24 0V-14', 9, K) : mulch(q.s) + shoot(io(cl(d / 420 - .1)) * 1.05, q.s); const o = g(q.x, q.y, q.k, 0, b); near ? front += o : s += o; }
  if (kind) [[150, 880, .55], [520, 900, .6], [880, 880, .55]].forEach(([x, y, k]) => { const d = X - 420 - x; if (d > 0) s += g(x + Math.max(0, 60 - d * .5), y, 1, 0, bale(k, Math.max(0, 60 - d * .5))); });
  s += g(X, 1010, 1.05, 0, tractor(t, 260) + g(-150, 0, 1, 0, kind ? baler(t) : seeder(t)));
  if (kind) [[260, 1105, .95], [760, 1110, 1]].forEach(([x, y, k]) => { const d = X - 420 - x; if (d > 0) front += g(x + Math.max(0, 60 - d * .5), y, 1, 0, bale(k, Math.max(0, 60 - d * .5))); });
  return s + front; };

// ---- people and money
const hut = (k, c) => g(0, 0, k, 0, F('M-96 0V-84L-122 -80L0 -178L122 -80L96 -84V0Z', K) + F('M-80 -10V-88L0 -152L80 -88V-10Z', c) + F('M-24 -8V-66H24V-8Z', K) + S('M-60 -96L0 -142L60 -96', 6, P));
const cost = t => { const k = io(p(t, SHARE, .6)), N = [[190, 660], [540, 590], [890, 660], [190, 1330], [890, 1330]]; let s = F('M0 0H1080V1920H0Z', P) + gouge(0, 430, 1080, 1180, 190, '#dccdae', 300, (x, y) => Math.atan2(y - 880, x - 540) + 1.57, 90, 9);
  N.forEach(([x, y], i) => { const a = i ? io(p(t, SHARE + .1 + i * .13, .35)) : 1; if (a > 0) { if (k > 0) s += S(`M${x} ${y}L${f1(mix(x, 540, a))} ${f1(mix(y - 40, 960, a))}`, 16, K, 'stroke-dasharray="4 30"'); s += g(x, y + 50, a * 1.05, 0, hut(1, i % 2 ? G : C)); } });
  const big = mix(1.36, .98, k), sh = k < 1 && t < SHARE ? 3 * Math.sin(t * 24) : 0;
  s += g(mix(625, 575, k) + sh, mix(1290, 1080, k), big, 0, (k > 0 ? `<ellipse cx="-60" cy="-90" rx="${f1(330 * k)}" ry="${f1(215 * k)}" fill="${P}"/>` : '') + tractor(t, 0) + g(-150, 0, .9, 0, seeder(t)));
  if (k < 1) s += g(760, 560, 1 - k, 9 * Math.sin(t * 3.2), S('M0 0V70', 10, K) + F('M-150 130L-90 66H150V250H-90L-150 190Z', K) + F('M-134 134L-84 82H134V234H-84L-134 184Z', G) + `<circle cx="-92" cy="158" r="14" fill="${P}"/>` + A('₹₹₹', 32, 192, 96, P));
  return s; };
const STATES = ['पंजाब', 'हरियाणा', 'उत्तर प्रदेश', 'दिल्ली', 'मध्य प्रदेश'];
const aid = t => { let s = F('M0 0H1080V1920H0Z', P) + gouge(0, 180, 1080, 1400, 160, '#dccdae', 500, () => .2, 90, 9); const pop = a => io(p(t, a, .28)), A1 = W(5, 'आधी') - .3, A2 = W(5, 'किराया') - .15;
  s += T('5 राज्यों की पराली योजना', 530, 262, 80, K); let x = 0; [[0, 1, 2], [3, 4]].forEach((r, j) => r.forEach((i, m) => { const X = j ? 330 + m * 420 : 215 + m * 325, w = j ? 380 : 296, a = pop(AID + .15 + i * .14); if (a > 0) s += g(X, 366 + j * 124, a, 0, rough(-w / 2, -50, w, 100, G, i * 7) + T(STATES[i], 0, 20, 64, P)); }));
  const a = pop(A1), b = pop(A2);
  if (a > 0) s += g(285, 890, mix(.6, 1, a), 0, rough(-215, -260, 430, 560, C, 90, 12) + T('किसान को', 0, -160, 78, P) + A('50%', 0, 25, 168, P) + T('मशीन की', 0, 135, 68, P) + T('क़ीमत पर', 0, 215, 68, P), `opacity="${a.toFixed(2)}"`);
  if (b > 0) s += g(765, 890, mix(.6, 1, b), 0, rough(-235, -260, 470, 560, K, 130, 12) + T('किराया केंद्र को', 0, -160, 64, P) + A('80%', 0, 25, 168, P) + T('समिति, FPO,', 0, 135, 68, P) + T('पंचायत वग़ैरह', 0, 215, 68, P), `opacity="${b.toFixed(2)}"`);
  const c = pop(AID + 1.1); if (c > 0) s += `<g opacity="${c.toFixed(2)}">${rough(60, 1255, 930, 220, P, 160)}${S('M80 1262H980M80 1470H980', 8, K)}${T('फ़ॉर्म अभी खुला है या नहीं,', 530, 1344, 70)}${T('अपने कृषि विभाग से पूछें', 530, 1436, 70, '#96301a')}</g>`;
  return s; };
const tool = t => { const a = io(p(t, ADR, .35)); let s = F('M0 0H1080V1920H0Z', G) + gouge(0, 40, 1080, 1840, 260, '#245730', 700, (x, y) => Math.atan2(y - 760, x - 540), 100, 10);
  s += rough(60, 190, 940, 800, P, 210, 12) + T('किस मशीन पर', 530, 330, 116) + T('कितनी मदद?', 530, 460, 116, '#96301a');
  [[tractor, 'M', 0]].forEach(() => 0); const q = Math.floor((t - TOOL) * 1.4) % 3, nm = ['सीडर', 'मल्चर', 'बेलर'];
  nm.forEach((n, i) => { const x = 220 + i * 310, on = i === q; s += g(x, 740 - (on ? 14 : 0), on ? 1.08 : 1, 0, rough(-138, -200, 276, 390, on ? C : K, 230 + i * 9) + g(i === 2 ? 122 : 112, 45, .62, 0, i === 0 ? seeder(t) : i === 2 ? baler(t) : S('M0 -70H-70', 16, P) + F('M-70 -40V-170Q-200 -230 -330 -170V-40Z', G) + S('M-300 -150Q-200 -200 -100 -150', 9, P) + [0, 1, 2, 3, 4].map(j => g(-300 + j * 50, -18, 1, t * 400, S('M-20 0H20M0 -20V20', 9, P))).join('')) + T(n, 0, 140, 76, P)); });
  if (a > 0) s += g(530, 1240, mix(.92, 1, a), 0, rough(-470, -165, 940, 330, P, 260, 12) + T('यहाँ देखो, मुफ़्त', 0, -60, 84) + A('taazabhav.com/58', 0, 78, 104, '#a5381f', 'textLength="870" lengthAdjust="spacingAndGlyphs"'), `opacity="${a.toFixed(2)}"`);
  return s; };

// ---- words: carved mirrored, then turned over
const say = (t, a, e, l1, l2, back, z = 100) => { if (t < a || t >= e) return ''; const k = back ? Math.cos(Math.PI * (1 - io(p(t, a + back, .32)))) : 1, up = back ? 1 : io(p(t, a, .18)); const w = 900, H = l2 ? 300 : 165;
  return `<g transform="translate(530 ${f1(180 + H / 2 + (1 - up) * 30)}) scale(${(Math.abs(k) < .04 ? .04 : k).toFixed(3)} 1)" opacity="${up.toFixed(2)}">${rough(-w / 2 + 9, -H / 2 + 12, w, H, K, Math.round(a * 3), 14)}${rough(-w / 2, -H / 2, w, H, k < 0 ? K : P, Math.round(a * 3), 14)}${l2 ? T(l1, 0, -30, z, k < 0 ? P : K) + T(l2, 0, 102, z, k < 0 ? P : '#96301a') : T(l1, 0, 32, z, k < 0 ? P : K)}</g>`; };
const badge = (t, m) => { const b = Math.floor(t * 2.5) % 2; return g(540, 1490, 1, 0, rough(-190, -58, 380, 116, m === 2 ? G : K, 44, 10) + (m === 0 ? F(`M${-96 - b * 8} 0l54 -34v68ZM${-44 - b * 8} 0l54 -34v68Z`, P) + T('उल्टा', 88, 24, 74, P) : m === 1 ? F('M-104 -34h22v68h-22ZM-64 -34h22v68h-22Z', P) + T('रुका', 64, 24, 74, P) : F(`M${-100 + b * 8} -36l60 36l-60 36Z`, P) + T('सीधा', 64, 24, 74, P))); };
// the inked roller that prints the next picture
const roll = (t, a, s0, s1) => { const k = io(p(t, a, .55)); if (k <= 0) return s0(); if (k >= 1) return s1(); const y = mix(-120, 2040, k); return s0() + `<clipPath id="rl"><path d="M0 0H1080V${f1(y)}H0Z"/></clipPath><g clip-path="url(#rl)">${s1()}</g>` + g(540, y, 1, 0, F('M-560 -64H560V64H-560Z', K) + S([0, 1, 2, 3, 4].map(i => { const q = ((i * 26 + y * .5) % 128) - 64; return `M-540 ${f1(q)}H540`; }).join(''), 5, '#5a5148')); };

function frame(t) { let s;
  const u = U(t);
  const rev = () => { const c = 640 * io(p(t, SOIL, .7)) * (1 - io(p(t, UP, .7))); // the camera looks under the ground
    return `<g transform="translate(0 ${f1(-c)})">` + sky(cl((u - .3) * 1.6) * .8, t) + smoke(t, u) + F('M0 1140H1080V1200H0Z', C) + field(t, u) + soil(t, u) + match(t, u) + '</g>' +
      (c > 300 ? [[W(2, 'मित्र') - .2, 'मित्र कीट', 300, 1040], [W(2, 'पोषक') - .2, 'पोषक तत्व', 760, 1240]].map(([a, w, x, y]) => t < a ? '' : g(x, y + 60, mix(1.3, 1, io(p(t, a, .2))), -3, rough(-185, -62, 370, 118, P, x) + T(w, 0, 24, 76, K))).join('') : ''); };
  if (t < BALE + .6) s = t < FWD ? rev() : roll(t, BALE, () => good(t, FWD + .3, 0), () => good(t, BALE + .15, 1));
  else if (t < COST + .6) s = roll(t, COST, () => good(t, BALE + .15, 1), () => cost(t));
  else if (t < AID + .6) s = roll(t, AID, () => cost(t), () => aid(t));
  else s = roll(t, TOOL, () => aid(t), () => tool(t));
  if (t >= STOP && t < FWD) s += `<rect width="1080" height="1920" fill="${P}" opacity="${(.75 * (1 - p(t, STOP, .25))).toFixed(2)}"/>` + g(540, 960, 1 + .04 * Math.sin(t * 8), 0, rough(-150, -150, 300, 300, K, 77, 16) + F('M-74 -84h52v168h-52ZM22 -84h52v168h-52Z', P));
  s += say(t, -1, L[1].s - .05, 'यह वीडियो', 'उल्टा चल रहा है', FLIP + 1, 112) + say(t, L[1].s - .05, W(1, 'राख') - .2, 'धुआँ वापस आग में', '', .3, 104) + say(t, W(1, 'राख') - .2, L[2].s - .1, 'राख फिर से पुआल', '', .3, 104) + say(t, L[2].s - .1, L[3].s - .05, 'मिट्टी की जान लौटी', '', .3, 104) +
    say(t, L[3].s - .05, W(3, 'तो') - .1, 'असली खेत में उल्टा', 'बटन नहीं होता', .3, 100) + say(t, W(3, 'तो') - .1, FWD, 'तो यहीं रोको!', '', 0, 116) + say(t, FWD, W(4, 'पुआल') - .1, 'अब सीधा चलाओ', '', 0, 116) + say(t, W(4, 'पुआल') - .1, BALE + .2, 'पुआल बिछा रहे,', 'गेहूँ उसी में उगे', 0, 104) + say(t, BALE + .2, COST + .15, 'या मशीन', 'गाँठ बाँध ले', 0, 110) + say(t, COST + .15, SHARE, 'मशीन अकेले महँगी?', '', 0, 98) + say(t, SHARE, AID + .05, 'तो मिलकर लो', '', 0, 116);
  if (t < COST) s += badge(t, t < STOP ? 0 : t < FWD ? 1 : 2);
  // print: small gaps in the ink, and the bare edge of the sheet
  return `<defs><pattern id="fl" width="210" height="190" patternUnits="userSpaceOnUse">${[...Array(26)].map((_, i) => `<circle cx="${f1(h(i) * 210)}" cy="${f1(h(i + 60) * 190)}" r="${f1(.8 + 1.8 * h(i + 9))}" fill="${P}"/>`).join('')}</pattern></defs>` + s +
    `<rect width="1080" height="1920" fill="url(#fl)" opacity=".5"/><path fill-rule="evenodd" fill="${P}" d="M0 0H1080V1920H0ZM${[...Array(20)].map((_, i) => `${f1(22 + 6 * h(i))} ${f1(24 + i * 98.5)}`).join('L')}L${[...Array(20)].map((_, i) => `${f1(1052 + 6 * h(i + 30))} ${f1(1896 - i * 98.5)}`).join('L')}Z"/>`; }
