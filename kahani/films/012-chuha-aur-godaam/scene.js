// "चूहा और गोदाम": a heist told on one blueprint. The whole film is a single technical drawing of a grain store;
// the camera flies into its corners, first over the thief's plan, then over the store as it really is.
const L = LINES, BG = '#0c3c82', DK = '#082c63', LN = '#e4f3ff', MID = '#7db4ea', FL = '#1b58a8', AMB = '#ffc83f', RD = '#ff7a62', AQ = '#7fe0ff';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2, mix = (a, b, k) => a + (b - a) * k, S = Math.sin, C = Math.cos;
const bk = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const W = (i, w) => { const q = L[i].words.find(x => x[1].includes(w)); return q ? q[0] : L[i].s; };
const amp = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const f = x => (+x).toFixed(1), rn = n => { const s = S(n * 78.2 + 5.3) * 15731.743; return s - Math.floor(s); };
const G = (x, y, r, s, b, o = 1) => o <= .01 || !s ? '' : `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${typeof s === 'number' ? s.toFixed(3) : s})"${o < 1 ? ` opacity="${o.toFixed(2)}"` : ''}>${b}</g>`;
const ln = (d, w = 5, c = LN, k = 1, e = '') => k <= 0 ? '' : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${k < 1 ? ` pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - k).toFixed(3)}"` : ''} ${e}/>`;
const sh = (d, c = FL, w = 5, s = LN) => `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const el = (x, y, a, b, c = FL, w = 5, s = LN, r = 0) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" stroke="${s}" stroke-width="${w}" transform="rotate(${r} ${f(x)} ${f(y)})"/>`;
const Tx = (s, x, y, z, c = LN, a = 'middle', w = 700) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${c}">${s}</text>`;

// ---------- the gang
function rat(t, x, y, s, o = {}) {
  const { flip = 1, arm = 0, run = 0, scared = 0, look = 0, r = 0 } = o, m = amp(t, 'chuha'), b = run ? Math.abs(S(t * 16)) * 22 : Math.abs(S(t * 4.2)) * 6, sw = S(t * 5) * 16, st = S(t * 16) * 34 * run, blink = t % 2.9 < .1;
  let q = ln(`M-50 -46C-120 -20 -128 ${f(-90 + sw)} -190 ${f(-86 - sw)}S-250 ${f(-150 + sw)} -214 ${f(-184 + sw)}`, 13);
  q += el(-32 + st, -8, 38, 14) + el(36 - st, -8, 38, 14);
  const body = 'M-66 -28C-92 -110 -60 -196 6 -196C64 -196 86 -110 66 -28C40 -8 -40 -8 -66 -28Z', u = 'rb' + Math.round(x) + Math.round(s * 100);
  q += sh(body) + `<clipPath id="${u}"><path d="${body}"/></clipPath><g clip-path="url(#${u})">` + [0, 1, 2, 3].map(i => ln(`M-100 ${-164 + i * 38}Q0 ${-144 + i * 38} 100 ${-168 + i * 38}`, 15, LN, 1, 'opacity=".9"')).join('') + '</g>' + ln(body, 6);
  const ax = 96 + arm * 40, ay = -96 - arm * 90 + (run ? S(t * 16) * 20 : S(t * 3) * 6);
  q += ln(`M40 -150Q86 -128 ${f(ax)} ${f(ay)}`, 13) + el(ax, ay, 13, 13, LN, 0) + (scared ? ln(`M-44 -150Q-96 -190 -84 ${f(-240 + S(t * 20) * 9)}`, 13) : ln('M-44 -150Q-84 -120 -50 -92', 13));
  let h = el(-48, -76, 47, 50) + el(-48, -74, 27, 30, '#3f86d8', 0) + el(24, -92, 40, 44) + el(24, -90, 22, 25, '#3f86d8', 0);
  h += sh('M-72 -14C-76 -84 6 -104 56 -64L130 -18C144 -8 138 12 120 14L44 38C-20 50 -70 34 -72 -14Z');
  h += m > .05 ? sh(`M40 34L108 16C112 ${f(30 + m * 44)} 60 ${f(48 + m * 50)} 40 34Z`, DK, 5) : ln('M44 40Q82 40 106 20', 5);
  h += `<path d="M84 21l24 -7l1 22l-20 4z" fill="#fff"/>` + sh('M-73 -34C-20 -62 40 -70 74 -52L84 -30C60 -8 8 6 -24 -2C-46 -8 -60 -12 -72 -8Z', AMB, 4) + ln('M-72 -26l-34 -16M-72 -18l-38 8', 10, AMB);
  h += blink ? ln('M2 -30h26M50 -34h22', 6, DK) : el(15, -30, 17, 19, '#fff', 0) + el(60, -34, 13, 16, '#fff', 0) + el(20 + look * 6, -29, scared ? 5 : 8, scared ? 6 : 10, DK, 0) + el(63 + look * 5, -33, scared ? 4 : 7, scared ? 5 : 9, DK, 0);
  h += el(131, -4, 14, 12, RD, 4) + ln(`M100 -2l${f(54 + S(t * 13) * 5)} -26M104 6h62M98 12l${f(52 + S(t * 13) * 5)} 22`, 3.5) + (scared ? ln('M-96 -120l-18 -22M-66 -138l-8 -28M80 -110l18 -24', 7, AMB) : '');
  return G(x, y - b, r, `${s * flip} ${s}`, q + G(8, -226, S(t * 3.1) * 3 - m * 5, 1, h));
}
function nami(t, x, y, s, o = {}) {
  const { sad = 0, up = 0 } = o, m = amp(t, 'nami'), w = S(t * 5) * 5, blink = t % 3.4 < .1;
  let q = sh(`M0 -190C${f(24 + w)} -140 78 -96 78 -44C78 6 42 30 0 30C-42 30 -78 6 -78 -44C-78 -96 ${f(-24 + w)} -140 0 -190Z`, '#2f9fd8', 6, LN) + ln('M-50 -40C-50 -70 -36 -90 -24 -106', 9, LN, 1, 'opacity=".8"');
  for (const e of [-1, 1]) { const hy = up ? -150 - Math.abs(S(t * 7 + e)) * 30 : -20 + S(t * 4) * 8; q += ln(`M${e * 72} -40Q${e * 108} ${f((hy - 40) / 2)} ${e * 104} ${f(hy)}`, 11) + el(e * 104, hy, 11, 11, LN, 0) + (blink ? ln(`M${e * 26 - 12} -44h24`, 6, DK) : el(e * 26, -44, 15, 18, '#fff', 0) + el(e * 26 + 3, -42 - up * 7, 7, 10, DK, 0)) + ln(sad ? `M${e * 14} -76L${e * 44} -68` : `M${e * 12} -68L${e * 42} -78`, 7, DK); }
  q += m > .05 ? el(0, -4, 11 + m * 9, 4 + m * 17, DK, 4) : ln(sad ? 'M-16 4Q0 -10 16 4' : 'M-18 -6Q0 10 18 -6', 6, DK);
  return G(x, y + S(t * 5) * 4, 0, `${s * (1 + S(t * 6) * .025)} ${s * (1 - S(t * 6) * .025)}`, q);
}
function kisan(t, x, y, s) { // the farmer on his round, torch in hand
  const w = S(t * 7) * 16; let q = ln(`M-18 -120L${f(-22 - w)} -60L${f(-26 - w)} 0h24M18 -120L${f(24 + w)} -60L${f(22 + w)} 0h24`, 12);
  q += sh('M-46 -250C-30 -266 30 -266 46 -250L54 -108C20 -96 -20 -96 -54 -108Z') + ln('M0 -254V-190M-46 -250L-22 -160M-40 -238L-10 -160', 5) + ln('M34 -236L74 -196L112 -196', 13) + sh('M104 -212h52l22 -14v60l-22 -14h-52z', AMB, 5);
  q += el(0, -300, 40, 42) + sh('M-50 -312C-54 -368 54 -368 50 -312C20 -330 -20 -330 -50 -312Z', '#3f86d8') + ln('M-46 -330C-10 -350 20 -350 46 -330M-48 -312l-26 34', 6) + el(12, -302, 5, 7, LN, 0) + el(30, -302, 4, 7, LN, 0) + ln('M4 -282Q22 -292 38 -282', 8);
  return G(x, y - Math.abs(w) * .3, 0, s, q);
}

// ---------- the drawing. real = 0 the thief's plan, 1 the store as built
const sack = (x, y, w, h, i, hurt = 0) => sh(`M${x + 8} ${y - h}Q${x + w / 2} ${y - h - 9} ${x + w - 8} ${y - h}Q${x + w + 7} ${y - h / 2} ${x + w - 6} ${y - 3}Q${x + w / 2} ${y + 3} ${x + 6} ${y - 3}Q${x - 7} ${y - h / 2} ${x + 8} ${y - h}Z`, hurt ? '#2f7fb8' : FL, 3.5, hurt ? AQ : LN) + ln(`M${x + 16} ${y - h + 9}H${x + w - 16}`, 2, MID, 1, 'stroke-dasharray="6 6"') + ln(`M${x + w / 2} ${y - 14}V${y - h + 20}M${x + w / 2 - 9} ${y - h + 34}l9 9l9 -9M${x + w / 2 - 9} ${y - h + 24}l9 9l9 -9`, 2.5, MID);
const TUN = [[4, 1300], [40, 1392], [170, 1432], [420, 1440], [600, 1424], [676, 1352], [690, 1306]];
function tun(q) { q = cl(q) * (TUN.length - 1); const i = Math.min(TUN.length - 2, Math.floor(q)), k = q - i, a = TUN[Math.max(0, i - 1)], b = TUN[i], c = TUN[i + 1], d = TUN[Math.min(TUN.length - 1, i + 2)], g = j => .5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k ** 3); return [g(0), g(1)]; }
const tpath = (k0, k1, n = 40) => 'M' + Array.from({ length: n + 1 }, (_, i) => tun(mix(k0, k1, i / n)).map(f).join(' ')).join('L');
function store(t, k, real, o = {}) {
  const a = (i, d = .3) => cl((k - i * .09) / d), fy = real ? 1236 : 1300, by = real ? 1194 : 1300; let s = '';
  // earth
  s += ln('M-700 1300H1800', 6, LN, a(0)) + (k > .3 ? Array.from({ length: 60 }, (_, i) => ln(`M${f(-600 + i * 40)} ${f(1330 + rn(i) * 260)}l${f(10 + rn(i + 60) * 10)} -8`, 3, MID, 1, 'opacity=".6"')).join('') : '');
  // roof and walls, double lines like a plan
  s += ln('M110 812L540 628L970 812', 9, LN, a(1)) + ln('M150 822L540 656L930 822', 4, MID, a(2)) + ln('M110 812V832H970V812', 5, LN, a(2)) + ln(`M180 832V1010M206 832V1010M180 1010H206M900 832V1300M874 832V1300`, 6, LN, a(3)) + ln('M470 760h140v44h-140zM505 760v44M540 760v44M575 760v44', 4, MID, a(4));
  for (let i = 0; i < 12; i++) s += ln(`M876 ${850 + i * 38}l22 -18`, 2.5, MID, a(4));
  s += ln('M193 1010V1300', 4, AMB, a(5), k >= 1 ? 'stroke-dasharray="14 10"' : '') + ln('M193 1300A290 290 0 0 0 -40 1140', 3, MID, a(5), k >= 1 ? 'stroke-dasharray="10 10"' : '');
  if (real) { s += sh('M180 1236H900V1346H180Z', '#3a78c4', 6) + Array.from({ length: 30 }, (_, i) => ln(`M${190 + i * 24} 1342l${i === 29 ? 10 : 34} -${i === 29 ? 30 : 102}`, 3, LN, 1, 'opacity=".75"')).join('') + sh('M100 1300V1268H180V1236', FL, 5); }
  else if (k > .5) s += Array.from({ length: 26 }, (_, i) => el(214 + i * 26, 1291 - rn(i) * 6, 5, 3, MID, 0)).join('');
  if (real) for (let i = 0; i < 2; i++) s += sh(`M${546 + i * 168} 1196h156v13h-156z`, AMB, 3, DK) + [0, 1, 2].map(j => sh(`M${552 + i * 168 + j * 62} 1209h20v27h-20z`, AMB, 3, DK)).join('') + sh(`M${546 + i * 168} 1222h156v9h-156z`, AMB, 3, DK);
  const wet = o.wet || 0, gone = o.gone || 0;
  if (k > .55) for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const i = r * 3 + c, q = bk(p(k, .55 + i * .025, .14)), eat = r === 3 && c < 2 ? cl(gone * 2 - c) : 0; if (q && eat < .92) s += G(550 + c * 110 + 52, by - r * 64, 0, `${q.toFixed(2)} ${(q * (1 - eat)).toFixed(2)}`, sack(-52, 0, 104, 60, i, r === 0 && wet > c * .3)); }
  // the empty check register on the wall
  if (k > .8) { s += sh('M262 946h176v190h-176z', real ? '#2a6bc0' : FL, 5) + ln('M350 946v-22', 4) + '<g data-free="1">' + Tx('जाँच', 350, 982, 34, AMB) + '</g>' + [0, 1, 2].map(i => ln(`M278 ${1012 + i * 40}H422`, 2.5, MID) + (real ? ln(`M296 ${1032 + i * 40}l12 12l24 -28`, 6, AMB) : '')).join(''); if (!real) s += ln('M438 946L520 1040M438 946L468 1064M438 946L398 1060M462 974Q444 1000 426 984M486 1002Q456 1040 414 1022', 2.2, LN, 1, 'opacity=".8"') + G(500, 1050 + S(t * 2) * 18, 0, .9, ln('M0 -60V-12', 2) + el(0, 0, 10, 12, LN, 0) + ln('M-8 -4l-14 -8M-8 4l-14 8M8 -4l14 -8M8 4l14 8', 3)); }
  return s;
}
const mark = (x, y, n, k, c = AMB) => k ? G(x, y, 0, bk(k), `<circle r="42" fill="${c}"/><circle r="52" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="14 10"/>` + Tx(n, 0, 21, 62, DK)) : '';
const arrow = (x0, y0, x1, y1, c = AMB, w = 7, k = 1) => { if (k <= 0) return ''; const a = Math.atan2(y1 - y0, x1 - x0), x = mix(x0, x1, k), y = mix(y0, y1, k); return ln(`M${f(x0)} ${f(y0)}L${f(x)} ${f(y)}M${f(x + C(a + 2.6) * w * 3.4)} ${f(y + S(a + 2.6) * w * 3.4)}L${f(x)} ${f(y)}L${f(x + C(a - 2.6) * w * 3.4)} ${f(y + S(a - 2.6) * w * 3.4)}`, w, c); };

// ---------- camera: [time, x, y, zoom], flown with easing
const NIGHT = L[4].e + .15, KEY = [[0, 540, 1010, .86, .1], [W(0, 'ये') - .3, 540, 1010, .98, .9], [L[1].s - .1, 350, 1320, 1.4, .8], [L[2].s - .2, 665, 1210, 2.25, .8], [L[4].s - .25, 330, 1090, 2.35, .8], [NIGHT, 420, 1080, .98, .6], [L[5].s - .5, 620, 1350, 2.1, .5], [L[6].s - .2, 655, 1160, 2.25, .7], [L[7].s - .2, 500, 1110, 1.3, .7], [L[8].s - .4, 540, 1010, .98, .6], [W(8, 'पर') - .1, 650, 985, 2.0, 1], [L[9].s - .2, 560, 1140, 1.3, .8]];
function cam(t) { let i = 0; while (i + 1 < KEY.length && t >= KEY[i + 1][0]) i++; const b = KEY[i], a = KEY[Math.max(0, i - 1)], k = i ? io(p(t, b[0], b[4])) : 1, d = Math.min(3, t - b[0]) * .012; return [mix(a[1], b[1], k), mix(a[2], b[2], k), Math.exp(mix(Math.log(a[3]), Math.log(b[3]), k)) * (1 + d)]; }
function head(t, at, rows, n) { // the title plate of the sheet
  const k = bk(p(t, at, .4)); if (!k) return '';
  const H = rows.reduce((a, r) => a + r[1] * 1.12, 46); let y = 190, s = `<path d="M60 176H984L1020 212V${f(176 + H)}H96L60 ${f(140 + H)}Z" fill="${DK}" stroke="${LN}" stroke-width="5"/><path d="M78 194h60M78 194v60M1002 ${f(158 + H)}h-60M1002 ${f(158 + H)}v-60" stroke="${AMB}" stroke-width="7" fill="none"/>`;
  for (const [x, z, c, a] of rows) { y += z * 1.12; if (t >= (a || at)) s += Tx(x, n ? 610 : 540, f(y - z * .12), z, c); }
  if (n) s += `<circle cx="172" cy="${f(176 + H / 2)}" r="62" fill="${AMB}"/>` + Tx(n, 172, f(176 + H / 2 + 34), 100, DK);
  return `<g transform="translate(540 300) scale(1 ${k.toFixed(3)}) translate(-540 -300)">${s}</g>`;
}
const stamp = (t, at, x, y, s, c, z) => { const k = p(t, at, .16); return k <= 0 ? '' : G(x, y, -9, mix(2.6, 1, k * k), `<rect x="${-z}" y="-88" width="${2 * z}" height="164" rx="14" fill="${BG}" fill-opacity=".86" stroke="${c}" stroke-width="13"/><rect x="${-z + 18}" y="-70" width="${2 * z - 36}" height="128" rx="8" fill="none" stroke="${c}" stroke-width="4"/>` + Tx(s, 0, 32, 120, c), Math.min(1, k * 2)); };
// the one who eats without teeth: only an outline
function shadow(t, x, y, s) { const c = S(t * 6) * .5 + .5; let q = `<path d="M-96 0C-120 -80 -96 -170 -58 -196C-70 -280 70 -280 58 -196C96 -170 120 -80 96 0Z" fill="${DK}" stroke="${AMB}" stroke-width="7" stroke-dasharray="20 13" stroke-dashoffset="${f(-t * 40)}"/>`;
  for (const e of [-1, 1]) q += el(e * 24, -208, 13, t % 2.3 < .1 ? 2 : 13, AMB, 0); q += el(0, -166, 16 + c * 12, 5 + c * 15, '#000d25', 5, AMB) + Tx('?', 0, -40, 118, AMB);
  for (let i = 0; i < 6; i++) { const k = (t * 1.1 + i / 6) % 1; q += el(mix(130 - i * 50, 0, k), mix(20, -166, k) - S(k * 3.14) * 60, 7 * (1 - k * .5), 11 * (1 - k * .5), LN, 0, LN, i * 40); } return G(x, y, S(t * 2) * 1.5, s, q); }

function frame(t) {
  const [cx, cy, z] = cam(t), FY = 1030, real = t >= NIGHT + .1 ? 1 : 0, T8 = L[8].s, boss = W(8, 'पर') - .1, bonk = L[5].s - .05, shk = t > bonk && t < bonk + .35 ? S(t * 95) * 12 * (1 - (t - bonk) / .35) : 0;
  const k0 = cl(t / 4.4 + .3) * 1.35;
  let g = '', x0 = cx - 560 / z, x1 = cx + 560 / z, y0 = cy - (FY + 20) / z, y1 = cy + 900 / z;
  for (let x = Math.ceil(x0 / 60) * 60; x < x1; x += 60) g += `<path d="M${x} ${f(y0)}V${f(y1)}" stroke="${MID}" stroke-width="${x % 300 ? 1 : 2.4}" opacity="${x % 300 ? .28 : .42}"/>`;
  for (let y = Math.ceil(y0 / 60) * 60; y < y1; y += 60) g += `<path d="M${f(x0)} ${y}H${f(x1)}" stroke="${MID}" stroke-width="${y % 300 ? 1 : 2.4}" opacity="${y % 300 ? .28 : .42}"/>`;
  if (real) g += el(330, 640, 46, 46, AMB, 0) + el(350, 628, 40, 40, BG, 0) + [[170, 560], [760, 600], [900, 540], [60, 700]].map((q, i) => ln(`M${q[0] - 9} ${q[1]}h18M${q[0]} ${q[1] - 9}v18`, 3, LN, 1, `opacity="${f(.5 + .5 * S(t * 3 + i))}"`)).join('');
  const wet = p(t, L[3].s + .6, 1.8);
  g += store(t, t < NIGHT ? k0 : 2, real, { wet: real ? 0 : wet, gone: t > boss ? p(t, boss, 9) : 0 });
  const A1 = L[1].s, A2 = L[2].s, A3 = L[3].s, A4 = L[4].s;
  if (!real) {
    if (t > A1 - .2) { // the tunnel is dug
      const k = p(t, W(1, 'नीचे') - .3, 1.7) * .91, q = tun(k), q2 = tun(k + .03), on = t > W(1, 'नीचे') - .3;
      g += ln(tpath(0, 1), 5, AMB, 1, 'stroke-dasharray="16 14" opacity=".85"') + (on ? ln(tpath(0, k), 62, DK) + ln(tpath(0, k), 5, AMB, 1, 'stroke-dasharray="4 14"') : '');
      if (t < A2 + .3) g += rat(t, on ? q[0] : 80, on ? q[1] + 34 : 1296, .5, { run: on ? 1 : 0, r: on ? Math.atan2(q2[1] - q[1], q2[0] - q[0]) * 40 : 0, arm: on ? 0 : .3 });
      if (on && k < .9) for (let i = 0; i < 7; i++) { const u = (t * 2.4 + i / 7) % 1; g += el(q[0] + 50 + C(i * 2) * u * 60, q[1] - 20 + S(i * 2.3) * u * 60, 6 * (1 - u), 6 * (1 - u), AMB, 0); }
      g += mark(330, 1530, 1, p(t, W(1, 'कच्चा'), .3));
    }
    if (t > A2 - .1) g += arrow(660, 1390, 660, 1316, AMB, 6, p(t, W(2, 'ज़मीन') - .3, .4)) + arrow(790, 1390, 790, 1316, AMB, 6, p(t, W(2, 'ज़मीन') - .1, .4)) + mark(822, 1420, 2, p(t, W(2, 'ज़मीन'), .3));
    if (t > W(2, 'पार्टनर') - .3 && t < A4 + .4) { const u = io(p(t, A3 + .5, 1.7)), v = bk(p(t, W(2, 'पार्टनर') - .2, .5)); g += nami(t, 488, 1330 - 40 * v - u * 30, .52 * v, { up: t > A3 }); for (let i = 0; i < 9; i++) { const q = (t * .8 + i / 9) % 1; if (t > A3) g += G(560 + i * 37, 1300 - q * 150, 0, .16 + .06 * (i % 3), sh('M0 -190C24 -140 78 -96 78 -44C78 6 42 30 0 30C-42 30 -78 6 -78 -44C-78 -96 -24 -140 0 -190Z', AQ, 0), (1 - q) * .95); } }
    if (t > A4 - .1) g += mark(490, 930, 3, p(t, A4 + .1, .3));
  } else {
    if (t < T8 + .2) { const go = p(t, NIGHT + .15, bonk - NIGHT - .15) , q = tun(go * .76), q2 = tun(go * .76 + .03), hit = t > bonk; g += ln(tpath(0, .77), 62, DK) + el(662, 1412, 62, 60, DK, 0) + ln(tpath(0, .74), 4, AMB, 1, 'stroke-dasharray="4 14"');
      if (hit && t < bonk + 1.4) { const u = p(t, bonk, .25); g += G(668, 1362, 0, bk(u) * 1.35, sh(Array.from({ length: 16 }, (_, i) => (i ? 'L' : 'M') + f(C(i * .3927) * (i % 2 ? 26 : 62)) + ' ' + f(S(i * .3927) * (i % 2 ? 26 : 62))).join('') + 'Z', AMB, 4, DK), 1 - p(t, bonk + 1, .4)); }
      if (t < L[6].s + .5) g += rat(t, hit ? 646 : q[0], hit ? 1486 : q[1] + 34, hit ? .42 : .5, { run: hit ? 0 : 1, scared: hit, r: hit ? 0 : Math.atan2(q2[1] - q[1], q2[0] - q[0]) * 40, look: hit ? S(t * 9) : 0 });
      if (t < L[7].s && !hit) { const h = tun(go * .76 - .16); g += go > .17 ? nami(t, h[0], h[1] + 8, .27) : ''; }
      if (hit && t < L[6].s + .3) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; g += G(650 + C(a) * 74, 1372 + S(a) * 12, 0, .8, ln('M-9 0h18M0 -9v18M-6 -6l12 12M6 -6l-12 12', 4, AMB)); }
    }
    if (t > L[6].s - .3 && t < L[7].s + .4) { const v = bk(p(t, L[6].s - .2, .4)); g += nami(t, 474, 1226, .42 * v, { sad: 1, up: t > W(6, 'अब') - .2 }) + arrow(604, 1140, 604, 1186, RD, 0, 0) + [0, 1, 2].map(i => { const q = (t * 1.2 + i / 3) % 1; return G(590 + i * 105, 1234 - S(q * 3.14) * 20, 0, .15, sh('M0 -190C24 -140 78 -96 78 -44C78 6 42 30 0 30C-42 30 -78 6 -78 -44C-78 -96 -24 -140 0 -190Z', AQ, 0), 1 - q); }).join(''); }
    if (t > L[7].s - .4 && t < boss + .5) { // the round with the torch
      const x = mix(20, 268, io(p(t, L[7].s - .3, 1.3))), a = S(t * 2.6) * 7 + 3; g += G(x + 88, 1140, a, 1 - p(t, T8 - .3, .3), `<path d="M0 -14L640 -104V104L0 14Z" fill="${AMB}" opacity=".34"/><path d="M0 -8L560 -52V52L0 8Z" fill="#fff" opacity=".2"/>`) + kisan(t, x, 1236, .58);
      if (t < T8) g += rat(t, 650, 1234, .42, { scared: 1, run: 1, look: S(t * 12) }) + nami(t, 800, 1226, .3, { sad: 1 }); }
    if (t > boss - .2) g += shadow(t, 640, 1002, .78 * bk(p(t, boss + .1, .6)));
  }
  let s = `<rect width="1080" height="1920" fill="${BG}"/>` + G(540 + shk - cx * z, FY + shk * .6 - cy * z, 0, z, g);
  s += `<defs><radialGradient id="vg" cx=".5" cy=".5" r=".78"><stop offset=".55" stop-color="${DK}" stop-opacity="0"/><stop offset="1" stop-color="#031a40" stop-opacity=".85"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#vg)"/>`;
  s += `<rect width="1080" height="118" fill="${DK}"/>`;
  // ---- plates and people in front of the sheet
  const showMap = W(0, 'ये') - .25, sl = io(p(t, showMap, .7));
  if (t < A1) s += rat(t, mix(500, 235, sl), mix(1640, 1770, sl), mix(2.35, 1.35, sl), { arm: sl, look: S(t * 1.7) }) + head(t, -1, sl < .5 ? [['आज रात', 104, LN], ['गोदाम लूटेंगे!', 146, AMB]] : [['ये रहा', 90, LN], ['लूट का नक़्शा', 130, AMB]]);
  else if (t < A2 - .1) s += head(t, A1 - .05, [['पहली कमज़ोरी', 78, LN], ['कच्चा फ़र्श', 140, AMB]], 1);
  else if (t < A4 - .15) s += head(t, A2 - .05, t < A3 - .1 ? [['दूसरी कमज़ोरी', 78, LN], ['बोरियाँ ज़मीन पर', 118, AMB]] : [['नमी फ़र्श से चढ़ती है', 84, LN], ['बोरी में घुसती है', 108, AQ]], 2);
  else if (t < NIGHT) s += head(t, A4 - .1, [['तीसरी कमज़ोरी', 78, LN], ['कोई जाँच नहीं', 128, AMB]], 3);
  else if (t < L[5].s - .1) s += head(t, NIGHT, [['रात 2 बजे', 112, AMB], ['हमला शुरू!', 120, LN]]);
  else if (t < L[6].s - .1) s += head(t, L[5].s - .1, [['ठक! फ़र्श तो', 90, LN], ['पक्का और ऊँचा!', 128, AMB]]);
  else if (t < L[7].s - .1) s += head(t, L[6].s - .05, [['बोरियाँ', 90, LN], ['लकड़ी के तख़्तों पर', 114, AMB]]);
  else if (t < T8 - .1) s += head(t, L[7].s - .05, [['किसान की', 90, LN], ['रोज़ की जाँच!', 134, AMB]].map(r => r[0].includes('रोज़') ? ['पक्की जाँच!', 134, AMB] : r));
  if (t > L[5].s + .4 && t < T8 - .1) s += `<rect x="90" y="1500" width="900" height="112" rx="12" fill="${DK}" stroke="${MID}" stroke-width="4"/>` + Tx('सरकारी गोदामों में भी यही तरीका', 540, 1552, 48) + Tx('स्रोत: PIB, FCI के गोदाम', 540, 1595, 36, MID, 'middle', 500);
  if (t >= T8 - .1 && t < boss + .4) s += head(t, T8 - .1, [['3 बचाव, 0 लूट', 118, LN]]) + stamp(t, W(8, 'गए') - .2, 540, 800, 'प्लान फ़ेल!', RD, 330) + rat(t, 250, 1760, 1.15, { scared: 1 }) + nami(t, 800, 1700, 1.05, { sad: 1 });
  else if (t >= boss + .4 && t < L[9].s - .1) s += head(t, boss + .4, t < W(8, 'बिना') - .15 ? [['एक चोर अब भी', 100, LN], ['अंदर है!', 140, AMB]] : [['बिना दाँत के', 124, AMB], ['अनाज खाता है', 108, LN]]);
  if (t >= L[9].s - .1) {
    const u = bk(p(t, W(9, 'पहचानो') - .1, .4)); s += head(t, L[9].s - .1, [['बिना दाँत का चोर', 100, LN], ['कौन है?', 150, AMB]]);
    if (u) s += G(540, 1392, 0, u, `<path d="M-484 -84H448L484 -48V84H-448L-484 48Z" fill="${AMB}"/><path d="M-466 -66H440L466 -40V66H-440L-466 40Z" fill="none" stroke="${DK}" stroke-width="5"/><text y="35" font-size="100" font-weight="700" font-family="Arial,Liberation Sans,sans-serif" text-anchor="middle" fill="${DK}">taazabhav.com/12</text>`);
    s += rat(t, 200, 1850, 1.05, { arm: 1, look: 1 }) + (u ? `<rect x="400" y="1496" width="560" height="104" rx="12" fill="${DK}" stroke="${LN}" stroke-width="4"/>` + Tx('पहचानो और बताओ', 680, 1573, 76, LN) : '');
  }
  return s + `<path d="M30 30H1050V1890H30Z" fill="none" stroke="${LN}" stroke-width="4" opacity=".7"/>` + `<g opacity=".85">` + Tx('शीट 12 · अनाज गोदाम', 62, 92, 40, LN, 'start', 500) + Tx(real ? 'असली गोदाम' : 'चोर का प्लान', 1018, 92, 40, AMB, 'end', 700) + ln('M30 118H1050', 3) + '</g>';
}
