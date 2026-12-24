// "एक रुपया कहाँ गया?": one chart that never stops moving. A silver coin with 100 beads on its rim (one bead = one paisa)
// is cut, carried into rows, then rolled out into a ribbon. Every angle and every length is the study's figure, to scale.
const L = LINES, INK = '#15171c', PAPER = '#fcfbf7', GREY = '#6d7078', CUT = '#d6301f';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const out = x => 1 - (1 - cl(x)) ** 3, W = (i, w, n = 0) => { const h = L[i].words.filter(x => x[1].includes(w)); return h[n] ? h[n][0] : L[i].s; }, f1 = x => (+x).toFixed(2), rad = a => a * Math.PI / 180;
const NAME = ['किसान', 'व्यापारी', 'थोक वाला', 'दुकानदार'], COL = ['#1c7c4c', '#d08a1c', '#4f6d9c', '#7d5a8e'];
const TOM = [33.5, 21.3, 16.1, 29.1], ONI = [36.2, 17.6, 15, 31.3];
const norm = a => { const s = a.reduce((x, y) => x + y); let c = 0; return a.map(v => { const r = [c / s, (c + v) / s]; c += v; return r; }); }, NT = norm(TOM), NO = norm(ONI);
const g = (x, y, r, s, b, e = '') => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${typeof s === 'number' ? s.toFixed(4) : s})" ${e}>${b}</g>`;
const op = (o, b) => o <= .005 ? '' : `<g opacity="${cl(o).toFixed(3)}">${b}</g>`;
const T = (s, x, y, z, c = INK, e = '') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${z}" font-weight="700" fill="${c}" ${e}>${s}</text>`, M = 'text-anchor="middle"', E = 'text-anchor="end"', N4 = 'font-weight="400"';
const T4 = (s, x, y, z, c = INK, e = '') => T(s, x, y, z, c, e).replace('font-weight="700"', N4);
const R = (x, y, w, h, f, e = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(h)}" fill="${f}" ${e}/>`;
const ln = (d, w, c, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${e}/>`;
const pt = (r, a) => f1(r * Math.cos(rad(a))) + ' ' + f1(r * Math.sin(rad(a)));
// share a..b of the coin, clockwise from the top
const sector = (a, b, r) => `M0 0L${pt(r, a * 360 - 90)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${pt(r, b * 360 - 90)}Z`;
const RC = 360;

// ---------- the coin, engraved, radius 360
const FACE = (() => { let beads = '', rays = '', ring = '';
  for (let i = 0; i < 100; i++) { const a = (i + .5) * 3.6 - 90; beads += `<circle cx="${pt(336, a).split(' ')[0]}" cy="${pt(336, a).split(' ')[1]}" r="7.6" fill="url(#bead)"/>`; }
  for (let i = 0; i < 200; i++) { const a = i * 1.8, k = i % 2 ? 214 : 196; rays += `M${pt(k, a)}L${pt(300, a)}`; }
  for (let i = 0; i < 40; i++) ring += `M${pt(204, i * 9)}Q${pt(188, i * 9 + 4.5)} ${pt(204, i * 9 + 9)}`;
  return `<circle r="360" fill="url(#rim)"/><circle r="352" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><circle r="316" fill="url(#face)" stroke="#8a8e96" stroke-width="3"/>${beads}<circle r="310" fill="none" stroke="#fff" stroke-width="2.5" opacity=".9"/>
   <path d="${rays}" stroke="#868b94" stroke-width="1.7" opacity=".55"/><circle r="205" fill="url(#mid)"/><path d="${ring}" fill="none" stroke="#7c818a" stroke-width="3"/><circle r="178" fill="none" stroke="#9a9ea6" stroke-width="2"/>`; })();
const LEGEND = `<g font-weight="700" text-anchor="middle"><text x="3" y="51" font-size="235" fill="#fff">1</text><text x="-3" y="46" font-size="235" fill="#5f646d">1</text><text x="2" y="130" font-size="66" fill="#fff">रुपया</text><text x="0" y="127" font-size="66" fill="#5f646d">रुपया</text></g>`;
const DEFS = `<defs><linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f8fa"/><stop offset=".3" stop-color="#b3b7be"/><stop offset=".52" stop-color="#eceef1"/><stop offset=".78" stop-color="#9a9ea7"/><stop offset="1" stop-color="#d5d8dd"/></linearGradient>
 <linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9dce1"/><stop offset=".45" stop-color="#f4f5f7"/><stop offset="1" stop-color="#b9bdc5"/></linearGradient>
 <radialGradient id="mid" cx=".36" cy=".3" r=".9"><stop offset="0" stop-color="#fdfdfe"/><stop offset=".6" stop-color="#dcdfe4"/><stop offset="1" stop-color="#aeb2bb"/></radialGradient>
 <radialGradient id="bead" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#81868f"/></radialGradient>
 <linearGradient id="sheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <radialGradient id="sh"><stop offset="0" stop-color="#15171c" stop-opacity=".34"/><stop offset="1" stop-color="#15171c" stop-opacity="0"/></radialGradient>
 <clipPath id="all"><circle r="360"/></clipPath>${[...NT].map(([a, b], i) => `<clipPath id="w${i}"><path d="${sector(a, b, 361)}"/></clipPath>`).join('')}
 <g id="coin">${FACE}${LEGEND}</g></defs>`;
const sheen = x => `<g clip-path="url(#all)"><g transform="rotate(24)">${R(-90 + x, -420, 180, 840, 'url(#sheen)')}</g></g>`;
const coin = (t, sh = 1) => `<use href="#coin"/>` + (sh ? sheen(((t * 330) % 1500) - 750) : '');
const shadow = (x, y, w, o = 1) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(w * .11)}" fill="url(#sh)" opacity="${o}"/>`;
// one cut piece, with the thickness of the metal under it; tint 0..1
const piece = (i, x, y, s, tint, t, rot = 0) => { const [a, b] = NT[i], d = sector(a, b, 360); return g(x, y, rot, s, `<path d="${d}" fill="#4d5159" transform="translate(0 26)"/><path d="${d}" fill="#7f848d" transform="translate(0 13)"/>
  <g clip-path="url(#w${i})"><use href="#coin"/></g><path d="${d}" fill="${COL[i]}" opacity="${f1(tint * .62)}" style="mix-blend-mode:multiply"/><path d="${d}" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/>`); };

// ---------- the three vegetables as small engravings
const VEG = [
  `<path d="M0 -40C34 -62 74 -40 74 6C74 48 40 68 0 66C-40 68 -74 48 -74 6C-74 -40 -34 -62 0 -40Z" fill="#d6402c" stroke="${INK}" stroke-width="5"/><path d="M-50 -14Q-62 14 -40 42M-34 -26Q-44 -10 -44 2" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/><path d="M52 -14Q62 18 38 46M36 -20Q48 16 24 50" stroke="${INK}" stroke-width="3" fill="none" opacity=".5"/><path d="M0 -38L-34 -50L-14 -34L-24 -14L0 -28L24 -14L14 -34L34 -50L4 -42L10 -68L-2 -68Z" fill="#2f7d3c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="M0 -76Q-6 -52 -30 -38C-66 -20 -76 4 -66 30C-56 56 -24 64 0 64C24 64 56 56 66 30C76 4 66 -20 30 -38Q8 -50 10 -78Z" fill="#b2567a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-4 -44C-50 -14 -48 40 -8 62M4 -44C50 -14 48 40 8 62M0 -44V62M-14 -44C-78 0 -58 44 -34 56" stroke="${INK}" stroke-width="3" fill="none" opacity=".55"/><path d="M-16 66L-20 78M0 66V80M16 66L20 78" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  `<path d="M-70 14C-78 -28 -40 -54 2 -50C50 -48 78 -20 72 18C66 52 26 58 -10 56C-42 56 -64 44 -70 14Z" fill="#c69a5b" stroke="${INK}" stroke-width="5"/><g stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"><path d="M-36 -10q8 6 14 0M10 -26q8 6 14 0M30 14q8 6 14 0M-14 24q8 6 14 0"/></g><path d="M-52 -8Q-44 -34 -16 -38" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>`];

// ---------- beats
const S = i => L[i].s, X = i => L[i].e;
const SW0 = X(1) + .1, SW1 = SW0 + 2.75, CUTT = S(2) - .12, ROWS = S(4) - .25, RIB = X(4) + .05, ROLL = S(5) - .15, POT = S(7) - .5, ADR = S(8) - .15, END = 42;
const X0 = 108, WD = 864, r2 = WD / (2 * Math.PI), YT = 452, YO = 812, YP = 1136, H = 78;
const rowY = i => 520 + i * 282, rowX = 235, RS = .52;
const cen = i => { const m = (NT[i][0] + NT[i][1]) / 2 * 360 - 90, k = 205; return [k * Math.cos(rad(m)), k * Math.sin(rad(m)), m]; };

function head(t) { const o = 1, src = p(t, CUTT + .5, .4);
  return op(o, R(60, 158, 960, 7, INK) + R(60, 171, 960, 2, INK) + T('एक रुपया कहाँ गया?', 540, 262, 60, INK, M)) +
    op(src, T4('RBI वर्किंग पेपर 08/2024, अध्ययन का औसत', 540, 318, 34, GREY, M)) + R(60, 346, 960, 2, INK, `opacity="${src}"`); }

function open(t) { if (t > ROWS + .02) return '';
  const cx = 540, cy = 850, fall = p(t, 0, .5), land = .5, b = t > land ? Math.abs(Math.sin((t - land) * 7.2)) * Math.exp(-(t - land) * 3.6) * 170 : 0, y = mix(-160, cy, fall * fall) - b;
  const flip = t < 1.55 ? Math.cos(p(t, 0, 1.55) * Math.PI * 4) : 1, cut = out(p(t, CUTT, .55));
  let s = shadow(cx, cy + 418, 330 + 40 * fall, .4 + .6 * fall);
  if (cut <= 0) { const w = Math.abs(flip) < .06 ? .06 : flip; s += g(cx + (1 - Math.abs(w)) * 16, y, 0, `${f1(w)} 1`, `<circle r="360" fill="#6d727b"/>`) + g(cx, y, 0, `${f1(Math.abs(w))} 1`, coin(t)); }
  else for (const i of [1, 2, 3, 0]) { const [dx, dy] = cen(i), k = i ? 10 : 78; s += piece(i, cx - 26 * cut + dx / 205 * k * cut, cy + dy / 205 * k * cut, 1, i ? 0 : cut, t); }
  // caption lines
  const q = p(t, -.4, .3) * (1 - p(t, S(1) - .05, .2));
  s += op(q, g(236, 380, 0, .8, VEG[0]) + T('₹1 का टमाटर ख़रीदा', 312, 404, 54));
  s += op(p(t, W(0, 'किसान') - .1, .25) * (1 - p(t, S(1) - .05, .2)), T('किसान को कितना मिला?', 540, 1400, 68, CUT, M));
  s += op(p(t, S(1), .25) * (1 - p(t, CUTT - .1, .1)), T('अपने अंदाज़े पर ज़ोर से बोलिए:', 540, 1384, 50, INK, M));
  const beat = 1 + .07 * Math.sin(t * 12) * (t > W(1, 'बस') ? 1 : 0); s += op(p(t, W(1, 'बस') - .05, .12) * (1 - p(t, CUTT - .1, .1)), g(540, 1500, 0, beat, T('“बस!”', 0, 0, 92, CUT, M)));
  // the needle: a slow, exact sweep of 100 paise, then it swings to the answer
  if (t > S(1) && t < CUTT + .6) { const v = t < SW0 ? 0 : t < SW1 ? 100 * p(t, SW0, SW1 - SW0) : mix(100, 33.5, io(p(t, SW1, CUTT - SW1))), a = v * 3.6 - 90, o = p(t, S(1), .3) * (1 - p(t, CUTT + .1, .3));
    s += op(o, `<path d="${sector(0, Math.max(.0001, Math.min(.9999, v / 100)), 372)}" fill="${CUT}" opacity="${t < CUTT ? .16 : 0}" transform="translate(540 850)"/>` + g(540, 850, 0, 1, ln(`M0 0L${pt(396, a)}`, 9, CUT) + `<circle r="17" fill="${CUT}"/>` + ln(`M0 -300V-392`, 5, INK)) +
      (t < CUTT - .05 ? T4(`${Math.round(v)} पैसे`, 540, 412, 60, INK, M) : '')); }
  s += op(p(t, CUTT, .12) * (1 - p(t, CUTT + .12, .25)), g(540, 850, 0, 1, ln(`M0 0V-440M0 0L${pt(440, 120.6 - 90)}`, 16, '#fff') + ln(`M0 0V-440M0 0L${pt(440, 120.6 - 90)}`, 6, CUT)));
  const n = p(t, S(2), .22) * (1 - p(t, ROWS - .2, .18)), z = 1 + .14 * (1 - out(p(t, S(2), .3)));
  s += op(n, g(540, 1445, 0, z, T('33.5 पैसे', 0, 0, 132, COL[0], M)) + T4('किसान का हिस्सा', 540, 410, 56, COL[0], M));
  s += op(p(t, S(3), .25) * (1 - p(t, ROWS - .2, .18)), T4('लागत और मज़दूरी भी इसी में', 540, 1535, 44, INK, M));
  return s; }

const COST = [['लागत, मज़दूरी,', 'मंडी तक भाड़ा'], ['भाड़ा, मंडी शुल्क,', 'आढ़त, लदाई'], ['दूसरी मंडी का', 'भाड़ा और शुल्क'], ['दुकान का किराया, भाड़ा,', 'ख़राब माल का जोखिम']];
// [row, line, second it is said, the words]: a yellow marker is drawn over them
const MARK = () => { const a = W(4, 'भाड़ा'), b = W(4, 'शुल्क') - .35, c = W(4, 'दुकान'), d = W(4, 'सब'); return [[0, 1, a + .1, 'मंडी तक भाड़ा'], [1, 0, a, 'भाड़ा,'], [2, 1, a + .2, 'भाड़ा'], [1, 0, b, 'मंडी शुल्क,'], [2, 1, b + .1, 'शुल्क'], [3, 0, c, 'दुकान का किराया,'], [0, 0, d, 'लागत, मज़दूरी,'], [1, 1, d + .15, 'आढ़त, लदाई'], [3, 1, d + .3, 'ख़राब माल का जोखिम']]; };
const mk = document.createElement('canvas').getContext('2d'), wd = x => { mk.font = '400 36px "Inknut Antiqua"'; return mk.measureText(x).width; };
function rows(t) { if (t < ROWS || t > RIB + .75) return '';
  const at = [ROWS, ROWS + .35, ROWS + .7, ROWS + 1.05], gone = p(t, RIB - .05, .2); let s = '';
  s += op((1 - gone) * p(t, ROWS + .3, .5), ln(`M${rowX} ${rowY(0)}V${mix(rowY(0), rowY(3), out(p(t, ROWS + .4, 1.4)))}`, 4, '#b9bbc0', 'stroke-dasharray="2 16"'));
  for (const [i, l, a, w] of MARK()) { const k = out(p(t, a, .4)), o = wd(COST[i][l].slice(0, COST[i][l].indexOf(w))); if (k > 0) s += op(1 - gone, R(419 + o, rowY(i) - 24 + l * 52, (wd(w) + (l && i > 2 ? 32 : 12)) * k, 46, '#ffe27a')); }
  for (let i = 3; i >= 0; i--) { const k = io(p(t, at[i], .7)), [dx, dy] = cen(i), d0 = i ? 10 : 78, x0 = 514 + dx / 205 * d0, y0 = 850 + dy / 205 * d0, x1 = rowX - dx * RS, y1 = rowY(i) - dy * RS;
    const m = io(p(t, RIB, .6)), [a, b] = NT[i], rx = X0 + (a + b) / 2 * WD, sc = mix(mix(1, RS, k), .16, m), bob = Math.sin(t * 2 + i) * 3 * k * (1 - m);
    const hot = i && t > S(4) ? 1 + .06 * Math.max(0, Math.sin(p(t, [0, W(4, 'भाड़ा'), W(4, 'मंडी'), W(4, 'दुकान')][i], .5) * Math.PI)) : 1;
    s += op(1 - p(t, RIB + .5, .22), piece(i, mix(mix(x0, x1, k), rx, m), mix(mix(y0, y1, k) - Math.sin(k * Math.PI) * 60, YT + H / 2, m) + bob, sc * hot, i ? k : 1, t));
    s += op(p(t, ROWS + 1.3 + i * .16, .25) * (1 - gone), T(NAME[i], 425, rowY(i) - 48, 50, COL[i]) + T(TOM[i].toFixed(1), 985, rowY(i) - 38, 76, COL[i], E) + T4('पैसे', 985, rowY(i) + 14, 36, COL[i], E) + T4(COST[i][0], 425, rowY(i) + 14, 36) + T4(COST[i][1], 425, rowY(i) + 66, 36) + (i ? R(425, rowY(i) - 134, 560, 2, '#d3d3cf') : ''));
  }
  return s; }

const ribbon = (t, D, N, y, grow) => N.map(([a, b], i) => { const w = cl((grow - a) / (b - a)); return w <= 0 ? '' : R(X0 + a * WD, y, (b - a) * WD * w - (w >= 1 && i < 3 ? 3 : 0), H, COL[i]) + op(p(w, .85, .15), T(D[i].toFixed(1), X0 + (a + b) / 2 * WD, y + 53, i ? 38 : 46, '#fff', M)); }).join('');
const ticks = y => [...Array(11)].map((_, i) => R(X0 + i * WD / 10 - 1, y, 2, i % 5 ? 10 : 18, GREY)).join('');
function chart(t) { if (t < RIB + .3) return ''; let s = '';
  const o = p(t, RIB + .3, .3);
  s += op(o, g(142, 402, 0, .46, VEG[0]) + T('टमाटर', 192, 422, 44) + T4('₹1 = 100 पैसे', 972, 422, 38, GREY, E)) + op(p(t, RIB + .45, .25), ribbon(t, TOM, NT, YT, 1) + ticks(YT + H + 6));
  // the coin rolls one full turn: its rim is exactly as long as the ribbon
  if (t > ROLL - .4) { const farmer = NO[0][1], T1 = 1.35, e1 = p(t, ROLL, T1), e2 = io(p(t, ROLL + T1, 1.45)), k = t < ROLL + T1 ? farmer * io(e1) : mix(farmer, 1, e2), after = p(t, ROLL + T1 + 1.45, .7), x = X0 + k * WD + after * after * 330, th = (k + after * after * 330 / WD) * 360;
    const sc = r2 / RC, drop = out(p(t, ROLL - .4, .38)), cy = YO - r2 - (1 - drop) * 0;
    s += ribbon(t, ONI, NO, YO, k) + op(p(t, ROLL - .3, .3), ticks(YO + H + 6) + R(X0, YO + H - 1, WD, 2, INK));
    if (after < 1) { let arcs = ''; NO.forEach(([a, b], i) => { const a2 = Math.max(a, k); if (a2 < b) arcs += `<path d="M${pt(r2 - 8, 90 - a2 * 360)}A${r2 - 8} ${r2 - 8} 0 ${b - a2 > .5 ? 1 : 0} 0 ${pt(r2 - 8, 90 - b * 360)}" fill="none" stroke="${COL[i]}" stroke-width="17"/>`; });
      s += op(drop, g(x, cy, th, 1, g(0, 0, 0, sc, '<use href="#coin"/>') + arcs)); }
    const lab = p(t, ROLL + T1 + .62, .25), pop = 1 + .15 * (1 - out(p(t, ROLL + T1 + .62, .35)));
    s += op(lab, g(150, 640, 0, .58, VEG[1]) + T('प्याज़', 212, 662, 50)) + op(lab, g(108, 768, 0, pop, T('36.2 पैसे', 0, 0, 72, COL[0])));
    s += op(p(t, ROLL + T1 + 1, .3), NO.map(([a, b], i) => T(['किसान', 'व्यापारी', 'थोक', 'दुकान'][i], X0 + (a + b) / 2 * WD, YO + H + 62, 34, COL[i], M)).join(''));
    s += op(p(t, S(6), .3) * (1 - p(t, POT - .26, .2)), T4('हर किसान का नहीं,', 540, 1090, 62, INK, M) + T4('यह अध्ययन का औसत है', 540, 1190, 62, INK, M) + ln(`M170 1232H${mix(170, 910, out(p(t, S(6) + .4, 1.4)))}`, 6, CUT)); }
  // potato: the empty row
  if (t > POT) { const o2 = p(t, POT, .35), mk = X0 + NO[0][1] * WD, sw = Math.sin((t - POT) * 3.1), nx = mk + sw * 118, rp = 72, w = Math.cos((t - POT) * 6.5), ww = Math.max(.07, Math.abs(w)), cs = rp / RC;
    s += op(o2, g(150, 1070, 0, .58, VEG[2]) + T('आलू', 212, 1092, 50) + R(X0, YP, WD, H, '#fff', `stroke="${INK}" stroke-width="4" stroke-dasharray="14 11" stroke-dashoffset="${f1(-t * 30)}"`) + ticks(YP + H + 6) +
      R(X0 + 3, YP + 3, nx - X0 - 3, H - 6, COL[0], 'opacity=".28"') + ln(`M${f1(nx)} ${YP + 1}V${YP + H + 14}`, 8, COL[0]) + ln(`M${f1(mk)} ${YO + H + 78}V${YP + H + 6}`, 4, INK, 'stroke-dasharray="3 12"') + T('?', nx + 58, YP + 60, 62, COL[0], M) +
      shadow(800, YP - 6, 100) + g(800 + 7 * (1 - ww), YP - 6 - rp, 0, `${f1(ww * cs)} ${f1(cs)}`, '<circle r="360" fill="#6d727b"/>') + g(800, YP - 6 - rp, 0, `${(ww * cs).toFixed(3)} ${cs.toFixed(3)}`, coin(t)));
    s += op(p(t, W(7, 'प्याज़') - .1, .25), T('प्याज़ से ज़्यादा या कम?', 540, 1330, 60, CUT, M));
    const a = p(t, ADR, .3); s += op(a, R(90, 1376, 900, 150, INK, 'rx="14"') + `<text x="540" y="1478" font-size="92" font-weight="700" font-family="Arial,sans-serif" text-anchor="middle" fill="#fff">taazabhav.com/<tspan fill="#ffd35c">55</tspan></text>` + R(90 + ((t - ADR) * 420 % 1300) - 200, 1376, 0, 150, '#fff')); }
  return s; }
function frame(t) { return DEFS + R(0, 0, 1080, 1920, PAPER) + ln([...Array(23)].map((_, i) => `M0 ${40 + i * 84}H1080`).join(''), 1, '#e9e7df') + head(t) + open(t) + rows(t) + chart(t); }
