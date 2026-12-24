// "एमएसपी का दरवाज़ा": a 1970s quiz-show set in tomato, mustard and teal. Two revolving doors turn on a middle pole with
// real perspective, bulbs chase each other around everything, and a goat lives behind the wrong answer. frame(t) -> SVG.
const TOM = '#e0452c', TOM2 = '#ee6a3a', MAR = '#470f22', CRE = '#fff2d2', MUS = '#f7b51f', TEA = '#0d7f7c', DTE = '#075553', PIN = '#ff9aa2', SK1 = '#c98350', SK2 = '#b8713f';
const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ramp = (t, a, d) => lim((t - a) / d), soft = v => v * v * (3 - 2 * v), n1 = v => (+v).toFixed(1);
const spring = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.cos(v * 9) * Math.exp(-v * 5.5);
const S = i => LINES[i].s, E = i => LINES[i].e, on = (t, i) => t >= S(i) - .05 && t < (LINES[i + 1] ? S(i + 1) - .05 : 99);
const said = (i, k) => LINES[i].words[k][0];
const loud = (t, who) => LINES.some(l => l.who === who && t >= l.s && t < l.e) ? VOICE[Math.min(VOICE.length - 1, t * 24 | 0)] : 0;
const at = (x, y, s, b, r = 0, sy = s) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${(+s).toFixed(3)} ${(+sy).toFixed(3)})">${b}</g>`;
const pa = (d, f, st = '', w = 0) => `<path d="${d}" fill="${f}"${w ? ` stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
const ci = (x, y, r, f, e = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${f}" ${e}/>`, el = (x, y, a, b, f, e = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}" ${e}/>`;
const re = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const tx = (s, x, y, z, f, w = 800, e = '') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${f}" text-anchor="middle" ${e}>${s}</text>`;
const web = (s, x, y, z, f) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${f}" text-anchor="middle" font-family="Arial,Liberation Sans,sans-serif">${s}</text>`;

// bulbs along a rectangle, lit in a running pattern
const bulb = (x, y, r, lit) => (lit ? ci(x, y, r * 2.1, '#ffe27a', 'opacity=".32"') : '') + ci(x, y, r, lit ? '#fff7c9' : '#a8641c') + (lit ? ci(x - r * .3, y - r * .3, r * .35, '#fff') : '');
const ring = (x, y, w, h, n, r, t, sp = 7, k = 3) => { let o = ''; const P = 2 * (w + h); for (let i = 0; i < n; i++) { let d = i / n * P, X, Y; if (d < w) [X, Y] = [x + d, y]; else if ((d -= w) < h) [X, Y] = [x + w, y + d]; else if ((d -= h) < w) [X, Y] = [x + w - d, y + h]; else [X, Y] = [x, y + h - (d - w)]; o += bulb(X, Y, r, ((i - Math.floor(t * sp)) % k + k) % k === 0 || sp === 0); } return o; };

const stage = (t, hot) => { let o = re(0, 0, 1080, 1920, 0, TOM); const cx = 540, cy = 800;
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832 + t * .1, b = a + .1745, R = 1500; o += pa(`M${cx} ${cy}L${n1(cx + R * Math.cos(a))} ${n1(cy + R * Math.sin(a))}L${n1(cx + R * Math.cos(b))} ${n1(cy + R * Math.sin(b))}Z`, i % 3 ? TOM2 : MUS); }
  [560, 470].forEach((r, i) => o += `<circle cx="540" cy="800" r="${r + 14 * Math.sin(t * 3 + i)}" fill="none" stroke="${i ? CRE : MAR}" stroke-width="26" opacity=".5"/>`);
  // floor
  o += pa('M0 1262H1080V1920H0Z', MAR); for (let r = 0; r < 7; r++) { const y0 = 1262 + 658 * (r / 7) ** 1.6, y1 = 1262 + 658 * ((r + 1) / 7) ** 1.6; for (let c = -7; c < 7; c++) if ((c + r) % 2) { const f = (q, y) => 540 + q * (90 + (y - 1262) * .32); o += pa(`M${n1(f(c, y0))} ${n1(y0)}L${n1(f(c + 1, y0))} ${n1(y0)}L${n1(f(c + 1, y1))} ${n1(y1)}L${n1(f(c, y1))} ${n1(y1)}Z`, '#6b1a34'); } }
  o += re(0, 1250, 1080, 20, 0, MUS); for (let i = 0; i < 18; i++) o += bulb(30 + i * 60, 1260, 9, (i + Math.floor(t * 6)) % 2);
  // curtains
  [0, 1].forEach(k => { for (let i = 0; i < 3; i++) { const w = 34 - i * 6, x = i * 26 + 4 * Math.sin(t * 1.4 + i); o += `<g transform="${k ? 'translate(1080 0) scale(-1 1)' : ''}">` + pa(`M${n1(x - 6)} 0H${n1(x + w)}Q${n1(x + w - 14)} 640 ${n1(x + w - 4)} 1250H${n1(x - 6)}Z`, i % 2 ? '#7d1b33' : '#5c1229') + '</g>'; } });
  return o; };

// the talking board on top
const board = (t, a, b, z = 84, c1 = CRE, c2 = MUS, small = '') => re(64, 152, 952, 346, 46, MUS) + re(88, 176, 904, 298, 30, MAR) + ring(76, 164, 928, 322, 58, 9, t) + (b ? tx(a, 540, small ? 280 : 300, z, c1) + tx(b, 540, small ? 390 : 426, z, c2) + (small ? tx(small, 540, 453, 38, CRE, 500) : '') : tx(a, 540, small ? 344 : 368, z, c1) + (small ? tx(small, 540, 448, 40, CRE, 500) : ''));

// ---------- doors: centre pole at 0, w half width, turned by angle a
const HW = 190, HH = 318;
const panel = (a, front, back, col) => { const c = Math.cos(a), s = Math.sin(a), pr = q => 1 / (1 + q * s * .3), x1 = -HW * c * pr(-1), x2 = HW * c * pr(1), h1 = HH * pr(-1), h2 = HH * pr(1); if (Math.abs(c) < .03) return re(-7, -HH, 14, HH * 2, 4, MAR);
  const f = c > 0 ? front : back, k = Math.abs(c), sh = (1 - k) * .55, P = `M${n1(x1)} ${n1(-h1)}L${n1(x2)} ${n1(-h2)}L${n1(x2)} ${n1(h2)}L${n1(x1)} ${n1(h1)}Z`, q = .86, Q = `M${n1(x1 * q)} ${n1(-h1 * .92)}L${n1(x2 * q)} ${n1(-h2 * .92)}L${n1(x2 * q)} ${n1(h2 * .92)}L${n1(x1 * q)} ${n1(h1 * .92)}Z`;
  return pa(P, col, MAR, 9) + pa(Q, 'none', CRE, 6) + `<g transform="scale(${k.toFixed(3)} 1)">${f}</g>` + pa(P, `rgba(40,0,15,${sh.toFixed(2)})`); };
const door = (t, x, a, front, back, col, inside, glow) => at(x, 872, 1, re(-HW - 28, -HH - 30, HW * 2 + 56, HH * 2 + 60, 26, MUS) + re(-HW - 4, -HH - 6, HW * 2 + 8, HH * 2 + 12, 8, '#2b0714') + (inside || '') + (inside ? at(-HW * Math.abs(Math.sin(a)), 0, 1, panel(a, front, back, col)) : panel(a, front, back, col)) + ring(-HW - 16, -HH - 18, HW * 2 + 32, HH * 2 + 36, 42, 8, t, glow ? 16 : 5, glow ? 2 : 3) + ci(0, HH + 30, 15, MAR));
const qm = tx('?', 0, 130, 380, CRE);
const price = (v, note) => tx('गेहूँ', 0, -150, 74, CRE) + re(-172, -100, 344, 146, 20, CRE) + tx('₹' + v, 0, 4, 90, MAR) + tx('क्विंटल', 0, 128, 54, CRE, 500) + (note || '');
// wheat in the winning door
const ear = (x, y, r, s = 1) => at(x, y, s, pa('M0 0V230', 'none', '#b9780f', 9) + [0, 1, 2, 3, 4].map(i => el(-17, i * 30, 13, 23, MUS, `transform="rotate(-28 -17 ${i * 30})"`) + el(17, i * 30, 13, 23, '#ffd257', `transform="rotate(28 17 ${i * 30})"`)).join('') + el(0, -22, 12, 24, '#ffd257'), r);
const gold = (t, k) => { let o = pa(`M${-HW} ${-HH}H${HW}V${HH}H${-HW}Z`, '#fff0a8'); for (let i = 0; i < 12; i++) { const a = i / 6 * 3.1416 + t * .5; o += pa(`M0 -40L${n1(700 * Math.cos(a))} ${n1(700 * Math.sin(a) - 40)}L${n1(700 * Math.cos(a + .26))} ${n1(700 * Math.sin(a + .26) - 40)}Z`, '#ffdc5e'); }
  o = `<clipPath id="gc"><rect x="${-HW}" y="${-HH}" width="${HW * 2}" height="${HH * 2}"/></clipPath><g clip-path="url(#gc)">` + o + [-150, -90, -30, 30, 90, 150].map((x, i) => ear(x, 90 + (i % 2) * 34, 5 * Math.sin(t * 2 + i) + x * .07, 1.1)).join('') + '</g>';
  return o + tx('नया MSP', 0, -210, 70, MAR) + at(0, -88, .4 + .6 * spring(k), re(-180, -76, 360, 152, 24, TEA) + tx('₹2,610', 0, 30, 92, CRE)); };

// ---------- goat, feet at 0,0, looks right; chew = eating
const goat = (t, talk, chew = 1, tag = '') => { const j = chew * 7 * Math.sin(t * 17), bob = 4 * Math.sin(t * 5), W1 = '#fff8ea', B = '#8a4b2a', K = '#2c1420';
  return at(0, 0, 1, [-78, -46, 40, 72].map((x, i) => pa(`M${x} -120L${x + (i % 2 ? 5 : -3)} -10`, 'none', i % 2 ? '#e6d5bd' : W1, 24) + re(x - 14 + (i % 2 ? 5 : -3), -18, 30, 18, 5, K)).join('') +
    pa('M-112 -190q-40 -36 -30 -64', 'none', W1, 20) + pa('M-122 -190Q-126 -262 -40 -262Q60 -270 104 -240Q124 -160 86 -118Q0 -92 -86 -118Q-122 -140 -122 -190Z', W1) + pa('M-60 -262Q10 -274 30 -258Q24 -196 -26 -194Q-70 -200 -60 -262Z', B) + pa('M50 -230Q70 -330 108 -350L158 -300Q130 -230 104 -196Z', W1)) +
    at(128, -352 + bob, 1, pa('M-22 -52Q-60 -130 -112 -110', 'none', '#6d5b45', 20) + pa('M14 -58Q-2 -140 -54 -146', 'none', '#8d775a', 20) + pa('M-42 -30Q-108 -34 -116 8Q-70 22 -34 -4Z', B) + pa('M-48 -50Q0 -86 48 -50Q66 8 58 44Q20 66 -18 44Q-58 4 -48 -50Z', W1) + pa('M-6 -70Q22 -74 48 -50L52 -6Q14 -10 -6 -70Z', B) +
      ci(4, -16, 20, '#fff') + re(-6, -21, 22, 11, 5, K) + ci(44, -20, 15, '#fff') + re(36, -25, 17, 10, 5, K) + pa(`M6 ${n1(48 + Math.max(0, j) + talk * 34)}Q34 ${n1(78 + Math.max(0, j) + talk * 34)} 62 ${n1(44 + Math.max(0, j) + talk * 28)}L58 30L4 34Z`, talk > .1 ? '#8f1d35' : '#e6d5bd') + pa('M-6 14Q30 -2 68 14Q80 38 58 44Q22 52 -4 42Q-16 30 -6 14Z', '#ffe9dc') + el(56, 20, 6, 4, K) + el(32, 20, 6, 4, K) + pa(`M16 ${n1(62 + j)}q8 44 22 52q6 -26 8 -54Z`, W1) + (tag ? at(66, 46 + j * .6, 1, tag, 8) : '')); };
const scrap = re(-4, -20, 168, 82, 6, '#fff') + pa('M-4 -20l14 14l-14 14l14 14l-14 14l14 14l-14 12Z', MAR) + tx('₹2,585', 90, 36, 42, MAR);
const barn = pa(`M${-HW} ${-HH}H${HW}V${HH}H${-HW}Z`, '#2a6f8e') + [0, 1, 2, 3, 4].map(i => pa(`M${-HW + i * 95} ${-HH}V${HH}`, 'none', '#205a75', 8)).join('') + pa(`M${-HW} ${HH}V230Q-120 190 -60 226T60 220T${HW} 226V${HH}Z`, MUS);

// ---------- people, waist up; 0,0 = chin
const eyes = (t, dx, y, r, look, wide = 1, ph = 0) => { const b = (t + ph) % 3.1 < .12 ? .12 : 1; return [-1, 1].map(k => el(k * dx, y, r, r * 1.15 * b * wide, '#fff') + ci(k * dx + look * r * .4, y + 1, r * .5 * Math.max(b, .5), '#2a0d18')).join(''); };
const lips = (y, w, v, f = '#7a1226') => pa(`M${-w} ${y}Q0 ${n1(y + 8 - v * 6)} ${w} ${y}Q${n1(w * .8)} ${n1(y + 12 + v * 44)} 0 ${n1(y + 14 + v * 48)}Q${n1(-w * .8)} ${n1(y + 12 + v * 44)} ${-w} ${y}Z`, f) + (v > .25 ? pa(`M${n1(-w * .62)} ${n1(y + 5)}Q0 ${n1(y + 12)} ${n1(w * .62)} ${n1(y + 5)}L${n1(w * .5)} ${n1(y + 14)}Q0 ${n1(y + 20)} ${n1(-w * .5)} ${n1(y + 14)}Z`, '#fff') : '');
const arm = (x0, y0, x1, y1, bend, c, w, hand, sk) => { const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2 + Math.abs(bend) * .5; return pa(`M${x0} ${y0}Q${n1(mx)} ${n1(my)} ${n1(x1)} ${n1(y1)}`, 'none', c, w) + ci(x1, y1, w * .5, sk) + (hand || ''); };
const host = (t, o) => { const v = loud(t, 'host'), h = Math.sin(t * 5) * 5 - v * 8, tilt = 5 * Math.sin(t * 2.3) + (o.tilt || 0);
  return pa('M-150 330Q-160 70 -70 44L70 44Q160 70 150 330Z', MUS) + [-110, -60, 60, 110].map(x => pa(`M${x} 96V330`, 'none', '#e29a08', 9)).join('') + pa('M-46 40L0 170L46 40Z', CRE) + pa('M-46 40L-104 96L-56 128L0 172Z', '#d98a00') + pa('M46 40L104 96L56 128L0 172Z', '#d98a00') + pa('M0 74L-50 48V102ZM0 74L50 48V102Z', TEA) + ci(0, 75, 13, DTE) + re(-30, -8, 60, 58, 14, SK2) +
    at(0, h * .5, 1, el(0, -86, 92, 102, SK1) + el(-92, -78, 15, 24, SK2) + el(92, -78, 15, 24, SK2) + pa('M-98 -84Q-112 -206 -20 -226Q96 -252 118 -170Q104 -186 96 -84Q84 -140 40 -150Q-30 -132 -72 -148Q-90 -124 -98 -84Z', '#1d0a14') + pa('M-60 -190Q0 -226 70 -204', 'none', '#53303f', 10) +
      re(-80, -112, 70, 48, 20, '#2a0d18') + re(10, -112, 70, 48, 20, '#2a0d18') + pa('M-14 -96H14', 'none', '#2a0d18', 9) + pa('M-66 -102l22 0M24 -102l22 0', 'none', '#f7b51f', 7) + pa('M-6 -74Q-16 -40 8 -42', 'none', '#8d4b25', 7) + lips(-22, 32, v) + pa('M0 -36Q-30 -52 -66 -20Q-32 -18 0 -28Q32 -18 66 -20Q30 -52 0 -36Z', '#1d0a14'), tilt) +
    arm(-126, 130, -58, 26 + h, -90, MUS, 54, at(-54, 8 + h, 1, re(-13, -8, 26, 74, 10, '#2a0d18') + ci(0, -22, 28, '#c9c4bb') + ci(-8, -30, 9, '#fff'), 14), SK1) + arm(126, 130, o.hx || 190, (o.hy || 60) + 8 * Math.sin(t * 6), 46, MUS, 54, '', SK1); };
const kaki = (t, o) => { const v = loud(t, 'kaki'), h = 3 * Math.sin(t * 3.1) - v * 9, G = '#178a55', G2 = '#0d6a40', st = o.shock || 0;
  return arm(-118, 140, o.lx || -150, o.ly || 250, -40, G, 50, '', SK2) + pa('M-150 330Q-150 70 -60 46L60 46Q150 70 150 330Z', G) + pa('M-110 330Q-30 200 90 58L140 110Q60 230 10 330Z', G2) + pa('M-94 330Q-20 206 104 74', 'none', MUS, 9) +
    at(0, h * .5, 1, pa('M-100 -40H100L128 90H-128Z', G2) + pa('M-122 60Q-150 -204 0 -212Q150 -204 122 60Q100 96 82 20L-82 20Q-100 96 -122 60Z', G) + pa('M-122 60Q-150 -204 0 -212Q150 -204 122 60', 'none', MUS, 11) + el(0, -76, 82, 94, SK2) + pa('M-82 -84Q-80 -172 0 -174Q80 -172 82 -84Q56 -138 0 -146Q-56 -138 -82 -84Z', '#cfc8c4') + pa('M-3 -170V-146', 'none', SK2, 6) + ci(0, -124, 11, '#c1121f') +
      eyes(t, 34, -86, 18, o.look || 0, 1 + st * .35, 1.3) + [-1, 1].map(k => `<circle cx="${k * 34}" cy="-86" r="30" fill="none" stroke="${MAR}" stroke-width="7"/>` + pa(`M${k * 14} ${n1(-126 - st * 14)}Q${k * 36} ${n1(-138 - st * 16)} ${k * 60} ${n1(-122 - st * 6)}`, 'none', '#8f8784', 8)).join('') + pa('M-6 -86H6', 'none', MAR, 7) + pa('M2 -72Q-14 -40 8 -42', 'none', '#7f4320', 7) + `<circle cx="-14" cy="-38" r="9" fill="none" stroke="${MUS}" stroke-width="5"/>` + lips(-18, 24, Math.max(v, st * .7)) + [-1, 1].map(k => pa(`M${k * 50} -40q${k * 14} 14 ${k * 4} 30`, 'none', '#99582e', 5)).join(''), 4 * Math.sin(t * 1.7) + (o.tilt || 0)) +
    arm(118, 140, o.hx || 60, o.hy || 250, 40, G, 50, o.hand || '', SK2); };
const desk = (x, name, lit, t) => at(x, 1640, 1, pa('M-226 -80H226L200 330H-200Z', TEA) + pa('M-200 -40H200L188 60H-188Z', DTE) + re(-244, -104, 488, 44, 20, CRE) + tx(name, 0, 34, 66, CRE) + [-180, -108, -36, 36, 108, 180].map((X, i) => bulb(X, 100, 11, lit ? (Math.floor(t * 10) + i) % 2 : (Math.floor(t * 3) + i) % 3 === 0)).join(''));
const lock = (k, sw) => at(0, 0, 1, pa('M-62 -10V-78Q-62 -150 0 -150Q62 -150 62 -78V' + n1(-10 - 60 * (1 - k)), 'none', '#d8dbe0', 28) + re(-104, -20, 208, 164, 30, '#c98a10') + re(-92, -8, 184, 140, 22, MUS) + ci(0, 46, 24, MAR) + pa('M-10 52H10L18 104H-18Z', MAR), sw);
const confetti = (t, t0) => { const q = t - t0; if (q < 0 || q > 5) return ''; let o = ''; for (let i = 0; i < 44; i++) { const a = -1.57 + ((i * 37) % 100 / 100 - .5) * 2.4, v = 560 + (i * 53) % 420, x = 772 + Math.cos(a) * v * q * .8, y = 760 + Math.sin(a) * v * q + 420 * q * q; if (y < 1900) o += at(x, y, 1, re(-13, -8, 26, 16, 3, [MUS, CRE, TEA, PIN, '#fff'][i % 5]), i * 40 + t * 400, Math.cos(t * 9 + i)); } return o; };
const truck = (t, x) => at(x, 1236, 1, re(-190, -210, 250, 150, 14, DTE) + tx('भाड़ा ?', -65, -112, 72, CRE) + pa('M66 -178H138Q176 -170 184 -96V-60H66Z', TEA) + pa('M86 -160H130Q152 -154 158 -108H86Z', '#c9f0ee') + re(-200, -66, 396, 26, 8, MAR) + [-126, 122].map(X => at(X, -34, 1, ci(0, 0, 38, '#22060f') + ci(0, 0, 18, CRE) + pa('M-16 0H16M0 -16V16', 'none', MAR, 5), t * 260)).join(''));
const spot = (x, k) => k > 0 ? `<path d="M${x - 40} 480L${x - 260} 1250H${x + 260}L${x + 40} 480Z" fill="#fff6c0" opacity="${n1(k * .3)}"/>` : '';

function frame(t) {
  const L = 308, R = 772, bell = 16.95, open1 = soft(ramp(t, bell - .15, .6)), open2 = soft(ramp(t, said(6, 5) - .15, .6)), sw = soft(ramp(t, S(8) - .1, .9)), fin = t >= S(10) - .1, truckK = t - said(9, 2);
  const w = (i, k) => t >= said(i, k) - .05;
  let aL = 0, aR = 0, fL = qm, fR = qm, inL = '', inR = '';
  // revolving in the opening, slowing to a stop on the price faces
  const spin = t < S(1) + .1 ? 0 : 1, turn = 12.566 * (1 - (1 - ramp(t, -.6, 5.6)) ** 2);
  const old = price('2,585'), neu = price('2,610');
  let A = '', B = '';
  if (t < bell - .2) { aL = turn; aR = -turn; const set = t > 3.2; A = set ? old : qm; B = set ? neu : qm; if (!spin && t < 3.2) { A = qm; B = qm; } fL = A; fR = B; }
  else if (t < S(8)) { fL = old; fR = neu; aL = open1 * 1.5708; aR = open2 * 1.5708; inL = barn; inR = open2 > 0 ? gold(t, ramp(t, said(6, 5) + .1, .9)) : ''; }
  else { const gov = tx('सरकारी', 0, -186, 70, CRE) + tx('काँटा', 0, -86, 70, CRE) + re(-172, -52, 344, 134, 20, CRE) + tx('₹2,610', 0, 46, 88, MAR) + pa('M-90 236H90M0 236V150M-104 150H104', 'none', CRE, 12) + pa('M-104 150L-142 204M-104 150L-66 204M104 150L142 204M104 150L66 204', 'none', CRE, 5) + pa('M-146 202Q-104 244 -62 202ZM62 202Q104 244 146 202Z', MUS), man = tx('मंडी', 0, -128, 92, CRE) + re(-172, -52, 344, 134, 20, CRE) + tx('₹2,650', 0, 46, 88, MAR) + [0, 1, 2, 3].map(i => pa(`M${-150 + i * 75} 140H${-75 + i * 75}V188Q${-112 + i * 75} 222 ${-150 + i * 75} 188Z`, i % 2 ? CRE : MUS)).join('') + tx('मिसाल', 0, 276, 50, CRE, 500);
    aL = sw * 6.2832; aR = -sw * 6.2832; fL = sw < .5 ? old : gov; fR = sw < .5 ? neu : man; if (fin) { const s = Math.sin((t - S(10)) * 1.5) * .42; aL = s; aR = -s; } }
  let o = stage(t);
  if (t > S(2) && t < bell + 3) o += spot(L, ramp(t, S(2) + .6, .4)); if (t > said(6, 5)) o += spot(R, ramp(t, said(6, 5), .4) * (1 - ramp(t, E(7), .4)));
  o += door(t, L, aL, fL, fL, TEA, inL, t > S(2) && t < bell + 1) + door(t, R, aR, fR, fR, '#b3203f', inR, t > said(6, 5) && t < S(8));
  // goat pops up between the doors in the opening
  if (t < 5.4) { const k = spring(ramp(t, said(0, 9) - .25, .6)) * (1 - ramp(t, 4.95, .3)); if (k > 0) o += at(505, 1720 - k * 440, 1.05, goat(t, t > said(0, 9) + .1 && t < said(0, 9) + .6 ? .8 : 0, 1), 0); }
  // goat inside / stepping out of the left door
  if (t > bell && t < S(8) + .4) { const k = ramp(t, bell + .15, .5), out = soft(ramp(t, S(7), .8)), gone = ramp(t, S(8) - .1, .5), bl = t > bell + .25 && t < bell + 1.05 ? .6 + .4 * Math.sin(t * 60) : 0; if (gone < 1) o += at(L - 22 + out * 100, 1186 + out * 60 + gone * 500, (.92 + out * .06) * (.5 + .5 * spring(k)), goat(t, bl, bl ? 0 : 1, bl ? '' : scrap)); }
  if (t > said(3, 1) - .2 && t < bell - .1) { const k = spring(ramp(t, said(3, 1) - .2, .7)), off = ramp(t, bell - .35, .25); o += at(L, 900 - (1 - k) * 260, k * (1 - off), lock(ramp(t, said(3, 3), .15), 9 * Math.sin(t * 5))); }
  o += confetti(t, said(6, 5));
  if (truckK > -.2 && t < S(10) + .2) o += truck(t, 1300 - 760 * soft(lim((truckK + .2) / .75)) - Math.max(0, t - S(10) + .25) * 2600);
  // people
  const key = at(0, 0, 1, `<circle r="26" cy="26" fill="none" stroke="${MUS}" stroke-width="9"/>` + [-24, 0, 24].map((r, i) => at(0, 50, 1, pa('M0 0V66M0 46H18M0 64H18', 'none', i % 2 ? CRE : MUS, 10), r + 14 * Math.sin(t * 9 + i))).join(''));
  let H = {}, K = { look: -.6 };
  if (t < S(1)) H = { hx: 200, hy: -60 }; else if (t < S(2)) H = { hx: 230, hy: 60 }; else if (on(t, 6)) H = { hx: 215, hy: -120 };
  if (on(t, 2)) K = { look: -1, lx: -210, ly: -60 }; if (on(t, 4) && t < bell) K = { look: 0, hx: 150, hy: -20, hand: at(150, -20, 1.1, key), tilt: -5 }; if (t >= bell && t < S(6)) K = { look: -1, shock: 1 }; if (on(t, 6)) K = { look: -.8, hx: 170, hy: 30, lx: -170, ly: 30 };
  if (on(t, 8)) K = { look: Math.sin(t * 5), hx: 70, hy: 24, tilt: 5 }; if (on(t, 9)) K = w(9, 1) ? { look: .2, lx: -205, ly: 20, shock: .5 } : { look: -.6, lx: -200, ly: -80 };
  if (t < S(1)) K = { look: Math.sin(t * 6), shock: t > said(0, 9) - .1 ? 1 : 0 };
  const jump = on(t, 6) && t > said(6, 5) ? -Math.abs(Math.sin(t * 7)) * 26 : 0;
  o += at(286, 1402 + jump * .6, 1.02, host(t, H)) + at(794, 1406 + jump, 1.02, kaki(t, K)) + desk(286, 'होस्ट', loud(t, 'host') > .1, t) + desk(794, 'काकी', loud(t, 'kaki') > .1, t);
  // board text follows the talk
  let b; const ex = 'मंडी का ₹2,650 सिर्फ़ मिसाल है, आज का भाव नहीं';
  if (t < S(1) - .1) b = !w(0, 2) ? board(t, 'गेहूँ का सही', 'MSP कौन सा?', 100) : !w(0, 7) ? board(t, 'एक दरवाज़े में', 'सही MSP', 96) : board(t, 'दूसरे में', w(0, 9) ? 'बकरी!' : '...', 100);
  else if (on(t, 1)) b = board(t, 'खेत में खड़े गेहूँ', 'का MSP कितना?', 92);
  else if (on(t, 2)) b = board(t, 'पिछली बार वाला:', '₹2,585', 90, PIN);
  else if (on(t, 3)) b = board(t, 'पक्का?', w(3, 1) ? 'ताला लगा दूँ?' : '', 98);
  else if (on(t, 4) && t < bell - .4) b = board(t, w(4, 1) ? 'वो तो घर पे' : 'ताला?', w(4, 1) ? 'लगा के आई हूँ!' : '', 92, PIN, PIN);
  else if (t < S(5) - .05) b = board(t, t < bell + .15 ? '...' : 'में ऽऽऽ!', '', 130, MUS);
  else if (on(t, 5)) b = board(t, 'पिछले सीज़न का', 'दाम निकला!', 90, CRE, MUS, '₹2,585 = 2026-27 का MSP');
  else if (on(t, 6)) b = !w(6, 5) ? board(t, 'नई फ़सल का', 'MSP है...', 100) : board(t, '₹2,610 क्विंटल', '₹25 ज़्यादा', 88, MUS, CRE, 'रबी मार्केटिंग सीज़न 2027-28');
  else if (on(t, 7)) b = board(t, 'पुराना दाम बोले,', 'उसे बकरी दे दूँ?', 94, PIN, PIN);
  else if (on(t, 8)) b = w(8, 11) ? board(t, 'कहाँ बेचोगी?', '', 120, MUS, MUS, ex) : board(t, 'आख़िरी सवाल!', 'काँटा या मंडी?', 92, CRE, MUS, ex);
  else if (on(t, 9)) b = !w(9, 1) ? board(t, 'मंडी!', '', 140, PIN, PIN, ex) : board(t, 'रुको! भाड़ा', 'कौन देगा?', 92, PIN, PIN, ex);
  else b = board(t, 'सही दरवाज़ा', 'कौन सा?', 100);
  o += b;
  if (fin) { const k = spring(ramp(t, S(10) + .7, .7)); if (k > 0) o += at(540, 1090, k, re(-476, -96, 952, 192, 40, MAR) + re(-462, -82, 924, 164, 30, CRE) + ring(-469, -89, 938, 178, 52, 8, t, 12) + web('taazabhav.com/13', 0, 36, 104, MAR)); }
  return o;
}
