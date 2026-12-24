// "मिट्टी का ब्लड टेस्ट": coloured paper on a craft table. Every figure is a pile of cut pieces that bounce in and
// lock together, then keep shivering a little, as if a hand had moved them between two photos.
const L = LINES, C = { ink: '#3a2a3f', mint: '#bfe9d6', wall: '#a6dcc6', pink: '#ff8fa8', coral: '#ff6a5c', sun: '#ffc93f', soil: '#8a5534', soilD: '#6c3f27', soilL: '#a86d45', leaf: '#57b65a', leafD: '#2f8a4e', sky: '#8ed1f5', white: '#fffaf0', lav: '#c6b3f2', skin: '#c98a58', skin2: '#dca06c', blue: '#3e7fd6', grey: '#cfd6dc' };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), mix = (a, b, k) => a + (b - a) * k, N = x => (+x).toFixed(1), h = i => { const x = Math.sin(i * 91.7 + 13.3) * 9631.7; return x - Math.floor(x); };
const bo = x => { if (x <= 0) return 0; if (x >= 1) return 1; const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; }; // it bounces
const W = (i, w, n = 0) => { const q = L[i].words.filter(x => x[1].includes(w)); return q[n] ? q[n][0] : L[i].s; };
const say = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const G = (x, y, b, s = 1, r = 0) => `<g transform="translate(${N(x)} ${N(y)}) rotate(${N(r)}) scale(${(+s).toFixed(3)})">${b}</g>`;
// one piece of paper: its shadow on the table, the sheet, and the light edge of the cut
const cutp = (d, f, lift = 8) => `<path d="${d}" fill="#2b1b30" opacity=".2" transform="translate(${lift * .7} ${lift})"/><path d="${d}" fill="${f}" stroke="#fff" stroke-opacity=".38" stroke-width="3" stroke-linejoin="round"/>`;
const ln = (d, c = C.ink, w = 8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ci = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, el = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`, re = (x, y, w, q) => `M${x} ${y}h${w}v${q}h${-w}Z`;
const T = (s, x, y, z, f = C.ink, a = 'middle', w = 700) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${f}">${s}</text>`;
// pieces fly in from all sides and bounce into place
const asm = (t, a, list, gap = .055) => list.map((q, i) => { const k = bo(p(t, a + i * gap, .55)); if (k <= 0) return ''; const an = h(i + 3) * 6.28, far = (1 - k) * 620, j = Math.floor(t * 9); return G(Math.cos(an) * far, Math.sin(an) * far - (1 - k) * 200, q, 1, (1 - k) * (h(i) * 300 - 150) + (h(i * 7 + j) - .5) * 1.1); }).join('');
// label cut with pinking shears
const label = (rows, x, y, z, f, c, r = -2, k = 1, w0) => { const w = w0 || 880, H = rows.length * z * 1.3 + 44, n = Math.round(w / 36), m = Math.round(H / 36), a = w / n, b = H / m; let d = `M${-w / 2} ${-H / 2}`; for (let i = 0; i < n; i++) d += `l${a / 2} -13l${a / 2} 13`; for (let i = 0; i < m; i++) d += `l13 ${b / 2}l-13 ${b / 2}`; for (let i = 0; i < n; i++) d += `l${-a / 2} 13l${-a / 2} -13`; for (let i = 0; i < m; i++) d += `l-13 ${-b / 2}l13 ${-b / 2}`;
  return k <= 0 ? '' : (k < .97 ? '<g data-free="1">' : '<g>') + G(x, y - (1 - k) * 900, cutp(d + 'Z', f, 12) + rows.map((s, i) => T(s, 0, (i - (rows.length - 1) / 2) * z * 1.34 + z * .3, z, Array.isArray(c) ? c[i] : c)).join(''), 1, r + (1 - k) * 25) + '</g>'; };

// ---------- the patient
const mitti = (t, a, o = {}) => { const v = say(t, 'mitti'), bl = ((t + 1) % 2.6) < .12, w = o.well || 0, dr = Math.sin(t * 2.2) * 5;
  const leaf = (k, s) => `M0 0Q${k * 40} ${-90 * s} ${k * 128} ${-56 * s + (1 - w) * 66}Q${k * 78} ${28 + (1 - w) * 30} 0 0Z`, stem = w ? 'M-9 0Q-14 -70 -4 -140H12Q4 -70 9 0Z' : 'M-9 0Q-30 -80 34 -112L46 -98Q4 -70 9 0Z', tx = w ? 4 : 42, ty = w ? -136 : -104;
  const eye = k => bl ? ln(`M${k * 84 - 32} -30h64`, C.ink, 11) : cutp(el(k * 84, -30, 46, o.wide ? 54 : 44), C.white, 5) + `<path d="${ci(k * 84 + (o.look || 0) * 16, -24, 21)}" fill="${C.ink}"/><path d="${ci(k * 84 + (o.look || 0) * 16 + 7, -32, 7)}" fill="#fff"/>` + (w ? '' : cutp(`M${k * 84 - 52} -34Q${k * 84} -${100} ${k * 84 + 52} -34Z`, C.soilD, 3));
  return asm(t, a, [cutp('M-236 150Q-290 20 -214 -92Q-170 -190 -60 -178Q20 -236 118 -174Q232 -140 238 -20Q292 90 220 168Q120 226 0 206Q-140 230 -236 150Z', C.soil, 14) + [[-150, 90, 26], [150, 110, 32], [-60, 158, 18], [176, 10, 16], [-186, -4, 18], [40, 166, 14]].map(q => `<path d="${ci(...q)}" fill="${q[2] > 20 ? C.soilL : C.soilD}"/>`).join(''),
    G(0, -188, cutp(stem, C.leafD, 5) + G(tx, ty, cutp(leaf(1, 1), w ? C.leaf : '#b9b45a', 6) + cutp(leaf(-1, 1), w ? '#7ccf6a' : '#cfc06a', 6) + (w ? cutp([0, 1, 2, 3, 4].map(i => ci(Math.cos(i * 1.257) * 30, -44 + Math.sin(i * 1.257) * 30, 24)).join(''), C.pink, 5) + cutp(ci(0, -44, 20), C.sun, 3) : ''), 1, dr)),
    eye(-1) + eye(1), w ? cutp(ci(-150, 44, 30), C.pink, 2) + cutp(ci(150, 44, 30), C.pink, 2) : cutp('M-190 -128L-70 -172L-58 -136L-178 -92Z', C.white, 5) + ln('M-140 -146l22 40M-118 -106l-24 -40', C.coral, 9),
    v > .25 || w ? cutp(w ? `M-72 48Q0 ${70} 72 48Q56 ${108 + v * 44} 0 ${112 + v * 44}Q-56 ${108 + v * 44} -72 48Z` : `M-44 82Q0 ${52 - v * 12} 44 82Q0 ${104 + v * 46} -44 82Z`, '#5a1f2b', 3) : ln('M-46 92Q0 58 46 92', C.ink, 11), o.thermo ? G(60, 84, cutp('M-8 -12H120a18 18 0 0 1 0 36H-8Z', C.white, 6) + `<path d="M-4 0h${N(70 + 30 * Math.sin(t * 3))}v12h-74z" fill="${C.coral}"/>`, 1, -14) : '', o.tear ? G(-92, 24 + (t * 80 % 90), cutp('M0 -20Q22 12 0 22Q-22 12 0 -20', C.sky, 3)) : ''].filter(Boolean)); };
const armP = (x, y, x2, y2, f, w = 54) => ln(`M${x} ${y}Q${(x + x2) / 2} ${Math.max(y, y2) + 50} ${x2} ${y2}`, '#2b1b3033', w) + ln(`M${x} ${y}Q${(x + x2) / 2} ${Math.max(y, y2) + 40} ${x2} ${y2}`, f, w - 6);
// ---------- the doctor: white coat, silver streak, round mirror on the forehead
const doctor = (t, a, o = {}) => { const v = say(t, 'doctor'), bl = ((t + 1) % 3.3) < .11;
  return asm(t, a, [cutp(ci(0, -176, 120) + ci(120, -262, 62), '#4b3a63', 10), cutp('M-300 560Q-300 250 -110 206H110Q300 250 300 560Z', C.white, 14) + cutp('M-70 206L0 380L70 206Z', '#4cc0b0', 4) + ln('M-110 214L-30 420V560M110 214L30 420V560', '#d9cfc0', 7), cutp('M-52 120H52V220Q0 268 -52 220Z', '#b9774a', 4),
    cutp('M-148 -80Q-150 -190 0 -196Q150 -190 148 -80Q150 60 78 122Q0 176 -78 122Q-150 60 -148 -80Z', C.skin2, 9), cutp('M-160 -60Q-170 -230 0 -236Q170 -230 160 -60Q130 -150 40 -164Q-70 -160 -112 -110Q-150 -90 -160 -60Z', '#4b3a63', 5) + ln('M20 -222Q-50 -206 -92 -150', '#cfc4e6', 11),
    cutp(ci(0, -190, 44), C.grey, 6) + cutp(ci(0, -190, 16), C.ink, 1) + ln('M-150 -110Q-90 -190 -44 -190M44 -190Q100 -186 150 -110', C.coral, 12),
    [-1, 1].map(k => (bl ? ln(`M${k * 66 - 28} -26h56`, C.ink, 9) : cutp(el(k * 66, -26, 36, o.wide ? 46 : 32), '#fff', 3) + `<path d="${ci(k * 66 + (o.look || 0) * 12, -22, 16)}" fill="${C.ink}"/>`) + ln(`M${k * 30} ${o.wide ? -96 : -80}Q${k * 66} ${o.wide ? -122 : -100} ${k * 104} ${o.wide ? -90 : -74}`, '#4b3a63', 13)).join('') + ln('M-4 -10Q-22 34 6 38', '#a5653a', 9), cutp(o.wide ? el(0, 88, 28, 16 + v * 26) : `M-44 72Q0 ${84} 44 72Q0 ${100 + v * 56} -44 72Z`, '#c0394b', 2),
    ln('M-90 226Q-120 430 0 440Q110 430 90 226', C.ink, 13) + cutp(ci(0, 446, 34), C.grey, 6) + cutp(ci(0, 446, 17), C.coral, 2)]); };
// ---------- the farmer
const kisan = (t, a, o = {}) => { const v = say(t, 'kisan'), bl = ((t + 1) % 2.9) < .11;
  return asm(t, a, [cutp('M-280 560Q-290 270 -110 214H110Q290 270 280 560Z', C.sun, 14) + cutp('M-22 220H22V440H-22Z', '#e9a92a', 3) + [270, 330, 390].map(y => `<path d="${ci(0, y, 8)}" fill="${C.ink}"/>`).join(''), cutp('M-54 120H54V226Q0 270 -54 226Z', '#a96c3f', 4), cutp(ci(-152, -10, 34) + ci(152, -10, 34), '#b87848', 5),
    cutp('M-150 -90Q-140 -190 0 -190Q140 -190 150 -90Q152 60 84 130Q0 178 -84 130Q-152 60 -150 -90Z', C.skin, 9), cutp('M-166 -90Q-190 -240 -60 -262Q60 -290 140 -226Q196 -180 166 -90Q60 -150 -166 -90Z', C.coral, 8) + cutp('M130 -200Q250 -230 236 -110Q190 -150 150 -140Z', C.coral, 7) + ln('M-140 -130Q0 -240 150 -160M-120 -190Q0 -260 130 -210', '#d94a40', 9),
    [-1, 1].map(k => (bl ? ln(`M${k * 66 - 30} -24h60`, C.ink, 9) : cutp(ci(k * 66, -24, 38), '#fff', 3) + `<path d="${ci(k * 66 + (o.look || 0) * 14, -20, 17)}" fill="${C.ink}"/>`) + ln(`M${k * 26} ${o.proud ? -92 : -100}L${k * 104} ${o.proud ? -96 : -76}`, '#33202a', 15)).join(''), cutp('M-6 -8Q-44 46 2 52Q34 50 20 20Z', '#b87848', 3), cutp(`M-46 104Q0 116 46 104Q0 ${122 + v * 66} -46 104Z`, '#7a2430', 2), cutp('M0 66Q-40 46 -92 74Q-126 96 -120 64Q-150 124 -60 112Q-20 104 0 86Q20 104 60 112Q150 124 120 64Q126 96 92 74Q40 46 0 66Z', '#33202a', 4)]); };
const bagU = (x, y, k, s = 1, r = 0) => k <= 0 ? '' : G(x, y - (1 - k) * 900, cutp('M-110 -120L-90 -150H90L110 -120Q126 0 112 130Q0 146 -112 130Q-126 0 -110 -120Z', C.white, 10) + cutp(re(-104, -44, 208, 96), C.blue, 2) + T('यूरिया', 0, 26, 72, '#fff'), s, r);

// ---------- rooms
const table = (a, b, t) => `<rect width="1080" height="1920" fill="${a}"/>` + [...Array(9)].map((_, i) => `<path d="M${i * 150 - 60} 0l40 1920h34l-40 -1920z" fill="#fff" opacity=".10"/>`).join('') + cutp('M-20 1330L200 1318L520 1336L860 1316L1100 1330V1940H-20Z', b, -12);
const ward = t => table(C.mint, '#7cc7b4', t) + cutp(re(90, 190, 260, 300), C.sky, 8) + ln('M220 190v300M90 340h260', '#fff', 14) + G(890, 330, cutp('M-34 -110H34V-34H110V34H34V110H-34V34H-110V-34H-34Z', C.coral, 9), 1, Math.sin(t * 2) * 4);
const rays = (a, b, t, y = 900) => `<rect width="1080" height="1920" fill="${a}"/>` + [...Array(12)].map((_, i) => { const q = i * .5236 + t * .12; return `<path d="M540 ${y}L${N(540 + Math.cos(q) * 1700)} ${N(y + Math.sin(q) * 1700)}L${N(540 + Math.cos(q + .26) * 1700)} ${N(y + Math.sin(q + .26) * 1700)}Z" fill="${b}"/>`; }).join('');
const heart = (t, y, c = C.coral) => { let d = `M0 ${y}`; const o = (t * 420) % 1400; for (let x = 0; x <= 1080; x += 12) { const q = ((x - o + 1400) % 460) - 200, z = Math.abs(q) < 22 ? -110 * (1 - Math.abs(q) / 22) : q > 22 && q < 52 ? 60 * (1 - Math.abs(q - 37) / 15) : 0; d += `L${x} ${N(y + z)}`; } return ln(d, c, 12); };
const card = (x, y, w, q, k, title, body, bg, r) => k <= 0 ? '' : G(x + (1 - k) * 1100, y, cutp(`M${-w / 2} ${-q / 2}H${w / 2}V${q / 2}H${-w / 2}Z`, bg, 14) + body + title, 1, r + (1 - k) * 30);

function frame(t) {
  const s = i => L[i].s, e = i => L[i].e; let o = '';
  const at = i => i ? s(i) - .16 : -9;
  if (t < at(1)) { // emergency!
    const x = mix(760, 540, bo(p(t, 0, .9))), wob = Math.sin(t * 26) * 5 * (1 - p(t, 1.1, .5));
    o = ward(t) + heart(t, 640) + kisan(t, -1.6, { look: 1 }).replace(/^/, `<g transform="translate(300 ${N(850 + Math.abs(Math.sin(t * 7)) * -22)})">`) + '</g>';
    o += G(x + 170, 1210 + wob, cutp(re(-330, 90, 660, 54), C.white, 10) + ln('M-250 150L-160 300M-160 150L-250 300M160 150L250 300M250 150L160 300', C.grey, 18) + cutp(ci(-250, 312, 34) + ci(250, 312, 34), C.ink, 6) + G(0, -50, mitti(t, -1.6, { thermo: 1, look: -1 }), .82));
    o += G(170, 1480, '') + label(['मेरी मिट्टी', 'बीमार है!'], 540, 330, 150, C.coral, '#fff', -3, bo(p(t, -.6, .5)));
    o += G(930, 700 + Math.sin(t * 5) * 6, cutp(ci(0, 0, 60), Math.floor(t * 5) % 2 ? '#ff3b3b' : '#8e2030', 9) + cutp(re(-70, 46, 140, 30), C.ink, 3));
  } else if (t < at(2)) { // symptoms
    const a = at(1);
    o = rays('#ffd9c2', '#ffc7a8', t, 940) + cutp('M-20 1240Q540 1180 1100 1240V1940H-20Z', C.lav, -10) + cutp(el(540, 1230, 420, 110), C.white, 12) + G(540, 1000 + Math.sin(t * 1.8) * 12, mitti(t, a - .4, { thermo: 1, tear: 1, look: Math.sin(t) }), 1.38);
    o += t < W(1, 'फसल') - .15 ? label(['थकान रहती है…'], 540, 330, 134, C.white, C.ink, -2, bo(p(t, W(1, 'थकान') - .3, .45))) : label(['फसल का मन', 'नहीं करता!'], 540, 350, 146, C.sun, C.ink, 2, bo(p(t, W(1, 'फसल') - .15, .45)));
  } else if (t < at(3)) {
    o = rays('#8fd8c6', '#7ccbb8', t, 760) + G(540, 900, doctor(t, at(2) - .45, { look: Math.sin(t * 6) * .5 }), 1.45) + label(['खाते क्या हो?'], 540, 330, 150, C.white, C.ink, -3, bo(p(t, at(2), .3)));
  } else if (t < at(4)) { // breakfast, lunch: urea
    const u = [0, 1, 2].map(i => bo(p(t, W(3, 'यूरिया', i) - .25, .5)));
    o = rays('#ffe08a', '#ffd461', t, 900) + G(540, 870, mitti(t, at(3), { look: Math.sin(t * 3), wide: 1 }), 1.2) + cutp('M-20 1200H1100V1940H-20Z', C.coral, -12) + [...Array(8)].map((_, i) => `<path d="M${i * 150 - 20} 1200h75v720h-75z" fill="#fff" opacity=".22"/>`).join('') + cutp(el(540, 1300, 420, 110), C.grey, 14) + cutp(el(540, 1290, 350, 82), C.white, 3);
    o += bagU(300, 1250, u[0], .92, -8) + bagU(540, 1220, u[1], 1, 3) + bagU(790, 1250, u[2], .92, 8);
    const q = t < W(3, 'नाश्ते') - .15 ? ['बस यूरिया!'] : t < W(3, 'खाने') - .15 ? ['नाश्ते में यूरिया'] : ['खाने में यूरिया!'], qa = t < W(3, 'नाश्ते') - .15 ? at(3) : t < W(3, 'खाने') - .15 ? W(3, 'नाश्ते') - .15 : W(3, 'खाने') - .15;
    o += label(q, 540, 330, 132, C.white, C.blue, -2, bo(p(t, qa, .4)));
  } else if (t < at(5)) { // no test, no medicine
    const b = W(4, 'पहले') - .2, k = bo(p(t, b, .5));
    o = ward(t) + heart(t, 1240, '#fff') + G(330, 880, doctor(t, at(4) - .4, { look: 1 }), 1.18) + (t < b ? label(['बिना जाँच के दवा?'], 540, 330, 118, C.white, C.ink, -2, bo(p(t, at(4), .4))) : label(['पहले', 'ब्लड टेस्ट!'], 540, 350, 156, C.coral, '#fff', 3, k));
    o += G(830, 1240, mitti(t, at(4) + .1, { wide: 1, look: -1 }), .74);
    if (k) o += G(mix(1500, 730, k), 830 + Math.sin(t * 9) * 12, cutp('M-60 -250H60V110H-60Z', '#e8f6ff', 12) + `<path d="M-48 ${N(-40 - 40 * Math.sin(t * 4))}H48V98H-48Z" fill="${C.soil}"/>` + ln('M-60 -180h36M-60 -110h36M-60 -40h36M-60 30h36', C.ink, 7) + cutp('M-90 -272H90V-240H-90Z', C.blue, 5) + cutp('M-14 -400H14V-272H-14Z', C.grey, 4) + cutp('M-70 -430H70V-396H-70Z', C.blue, 5) + cutp('M-26 110H26V150H-26Z', C.blue, 3) + cutp('M-6 150H6L2 260H-2Z', C.grey, 3), 1, 28);
  } else if (t < at(6)) { // the wrong sample
    const k = bo(p(t, W(5, 'खाद') - .3, .5));
    o = rays('#a7dcf7', '#94d0f0', t, 700) + cutp('M-20 1280Q300 1230 560 1284T1100 1260V1940H-20Z', C.leaf, -10) + G(330, 830, kisan(t, at(5) - .4, { proud: 1, look: 1 }), 1.12);
    o += G(790, 1290, k ? cutp('M-270 60Q-210 -80 -130 -120Q-70 -270 20 -280Q120 -250 150 -120Q240 -70 280 60Z', '#5a4a2e', 14) + [[-120, 10], [40, -60], [130, 20], [-10, -170], [-60, -70]].map((q, i) => ln(`M${q[0]} ${q[1]}l${40 - i * 8} ${-26 + i * 12}`, '#a8924f', 12)).join('') + [0, 1, 2, 3].map(i => G(Math.sin(t * (3 + i) + i * 2) * 190, -300 + Math.cos(t * (4 + i) + i) * 70, `<path d="${ci(0, 0, 11)}" fill="${C.ink}"/>` + `<path d="${el(-10, -10, 13, 6) + el(10, -10, 13, 6)}" fill="#fff" opacity=".85"/>`)).join('') : '', k);
    o += armP(560, 1290, 690, 1020 + Math.sin(t * 7) * 14, C.sun, 64) + G(700, 1000 + Math.sin(t * 7) * 14, cutp('M-74 20Q-80 -56 -10 -66Q70 -70 76 10Q60 62 0 60Q-60 60 -74 20Z', '#5a4a2e', 8) + cutp(ci(-10, 58, 38), C.skin, 5));
    o += t < W(5, 'खाद') - .2 ? label(['ये लीजिए!'], 540, 330, 150, C.white, C.ink, -3, bo(p(t, at(5), .3))) : label(['खाद के ढेर', 'के पास से लाया'], 540, 340, 128, C.sun, C.ink, 2, bo(p(t, W(5, 'खाद') - .2, .4)));
  } else if (t < at(7)) { // somebody else's report: a wrestler
    const b = W(6, 'किसी') - .5, k = bo(p(t, b, .5));
    o = rays('#ffb3c4', '#ffa2b7', t, 900) + G(k ? 300 : 540, 960, doctor(t, at(6) - .4, { wide: 1, look: k ? 1 : 0 }), k ? 1.12 : 1.4);
    if (k) o += card(770, 960, 500, 660, k, T('रिपोर्ट', 0, -238, 100, C.coral), ln('M-210 -200H210', C.grey, 6) + G(0, 60 + Math.sin(t * 8) * 6, cutp('M-90 -40Q-190 -60 -200 -150Q-160 -190 -120 -150Q-110 -90 -50 -96ZM90 -40Q190 -60 200 -150Q160 -190 120 -150Q110 -90 50 -96Z', C.soilL, 7) + cutp(ci(-172, -110, 38) + ci(172, -110, 38), C.soilL, 3) + cutp('M-100 160Q-150 -90 0 -120Q150 -90 100 160Z', C.soil, 8) + cutp(re(-104, 100, 208, 54), C.coral, 4) + cutp(ci(-34, -40, 22) + ci(34, -40, 22), '#fff', 2) + `<path d="${ci(-32, -38, 10) + ci(36, -38, 10)}" fill="${C.ink}"/>` + ln('M-60 -72L-14 -60M60 -72L14 -60', C.ink, 10) + ln('M-30 14Q0 40 30 14', C.ink, 9)) + T('पहलवान!', 0, 292, 84, C.ink), C.white, 4);
    o += k ? label(['ये तो किसी और', 'की रिपोर्ट आएगी!'], 540, 340, 126, C.white, C.ink, -2, k) : label(['अरे!!'], 540, 330, 190, C.coral, '#fff', -4, bo(p(t, at(6), .3)));
  } else if (t < at(8)) { // the field from above
    const a = at(7), z = W(7, 'टेढ़ा') - .15, far = [W(7, 'ढेर') - .1, W(7, 'पेड़') - .1, W(7, 'मेड़') - .1];
    const P0 = [[330, 1270], [470, 1090], [590, 1250], [700, 1050], [560, 880], [400, 760], [620, 700]], q = p(t, z + .1, 2.6) * (P0.length - 1);
    let path = `M${P0[0]}`; for (let i = 1; i < P0.length; i++) { const f = cl(q - i + 1); if (f > 0) path += `L${N(mix(P0[i - 1][0], P0[i][0], f))} ${N(mix(P0[i - 1][1], P0[i][1], f))}`; }
    o = `<rect width="1080" height="1920" fill="${C.leaf}"/>` + [...Array(26)].map((_, i) => G(h(i) * 1080, h(i + 50) * 1920, ln('M-14 0L-20 -24M0 0V-32M14 0L20 -24', C.leafD, 7))).join('') + G(540, 1000, cutp('M-452 -430L446 -420L456 424L-446 436Z', '#caa25f', 16) + cutp('M-392 -374L388 -366L396 366L-388 378Z', C.soil, 4) + [...Array(8)].map((_, i) => ln(`M${-350 + i * 100} -350V350`, C.soilD, 12)).join(''), bo(p(t, a, .5)));
    const x = (k, X, Y) => k > .6 ? G(X, Y, cutp('M-70 -46L-46 -70L0 -24L46 -70L70 -46L24 0L70 46L46 70L0 24L-46 70L-70 46L-24 0Z', C.coral, 6), k) : '', kk = far.map(f => bo(p(t, f, .45)));
    o += G(220, 780, kk[0] ? cutp('M-120 60Q-80 -90 0 -96Q90 -80 124 60Z', '#5a4a2e', 10) : '', kk[0]) + x(kk[0], 220, 760) + G(836, 800, kk[1] ? cutp(ci(0, -20, 96) + ci(-66, 30, 62) + ci(66, 30, 62), C.leafD, 12) : '', kk[1]) + x(kk[1], 836, 800) + x(kk[2], 540, 1400) + x(kk[2], 140, 1180) + x(kk[2], 948, 1180);
    if (t > z) { o += ln(path, '#fff', 14).replace('/>', ' stroke-dasharray="4 30"/>'); P0.forEach((c, i) => { const k = bo(p(t, z + .1 + i * 2.6 / 6, .35)); if (k) o += G(c[0], c[1], cutp('M-44 -34H44L0 48Z', C.sun, 7) + `<path d="${ci(0, -8, 11)}" fill="${C.ink}"/>`, k); });
      const j = Math.min(P0.length - 1, Math.floor(q)), f = q - j, n = P0[Math.min(P0.length - 1, j + 1)], X = mix(P0[j][0], n[0], f), Y = mix(P0[j][1], n[1], f); o += G(X, Y - 90 - Math.abs(Math.sin(t * 9)) * 26, mitti(t, a - 1, { well: .5, wide: 1 }), .34, Math.sin(t * 9) * 8); }
    o += t < z ? label(['ढेर, पेड़, मेड़', 'से दूर!'], 540, 330, 138, C.white, [C.ink, C.coral], -2, bo(p(t, a, .4))) : t < W(7, 'कई') - .15 ? label(['टेढ़ा-मेढ़ा चलो'], 540, 330, 138, C.sun, C.ink, 2, bo(p(t, z, .4))) : label(['कई जगह से', 'मिट्टी लो'], 540, 330, 138, C.sun, C.ink, -2, bo(p(t, W(7, 'कई') - .15, .4)));
  } else if (t < at(9)) { // dig, mix, dry
    const a = at(8), b = W(8, 'सब') - .15, d = W(8, 'छाया') - .3, i = t < b ? 0 : t < d ? 1 : 2, st = [a, b, d][i], k = bo(p(t, st, .5));
    if (i === 0) { const dg = p(t, a + .5, .6); o = rays(C.sky, '#7cc6ef', t, 600) + cutp('M-20 900H1100V1940H-20Z', C.soil, -10) + [...Array(18)].map((_, j) => `<path d="${ci(h(j) * 1080, 1000 + h(j + 9) * 700, 10 + h(j + 20) * 22)}" fill="${j % 2 ? C.soilL : C.soilD}"/>`).join('') + [...Array(9)].map((_, j) => j > 2 && j < 6 ? '' : G(60 + j * 120, 900, cutp('M-8 0Q-60 -60 -50 -110Q-10 -70 0 -10Q10 -70 50 -110Q60 -60 8 0Z', C.leaf, 5))).join('');
      o += G(540, 900, `<path d="M-230 -4L0 ${N(mix(0, 470, dg))}L230 -4Z" fill="${C.soilD}"/><path d="M-230 -4L0 ${N(mix(0, 470, dg))}L-34 ${N(mix(0, 470, dg))}L-290 -4Z" fill="${C.soilL}"/>` + (dg > .9 ? ln('M-262 20L-22 452', '#fff', 8).replace('/>', ' stroke-dasharray="6 20"/>') : '')) + G(mix(720, 640, dg), mix(660, 960, dg) + Math.sin(t * 14) * 10, cutp('M-24 -300H24V-90H-24Z', C.coral, 10) + cutp('M-70 -96H70L60 60L0 150L-60 60Z', C.grey, 10), 1, 24);
      o += label(['V जैसा गड्ढा'], 540, 330, 150, C.white, C.ink, -2, k); }
    if (i === 1) { o = rays('#ffd461', '#ffc93f', t, 1050) + G(540, 1130, cutp(el(0, -60, 400, 130), '#e85a77', 14) + cutp(el(0, -66, 350, 100), C.soilD, 2) + [...Array(16)].map((_, j) => { const q = t * 3.4 + j * .39, r = 110 + (j % 3) * 85; return cutp(ci(Math.cos(q) * r, -66 + Math.sin(q) * r * .27, 24 + j % 3 * 8), j % 2 ? C.soil : C.soilL, 4); }).join('') + cutp('M-404 -50Q-380 280 0 290Q380 280 404 -50Q300 70 0 72T-404 -50Z', C.pink, 12)); const q = t * 3.4; o += G(540 + Math.cos(q) * 170, 1010 + Math.sin(q) * 40, cutp('M-26 -460H26V-60H-26Z', '#caa25f', 10) + cutp(el(0, -20, 62, 70), '#b98a47', 5), 1, Math.cos(q) * 14);
      o += label(['सब मिलाओ'], 540, 330, 168, C.white, C.ink, 2, k); }
    if (i === 2) { o = rays('#ffe9b0', '#ffdf90', t, 330) + G(890, 700, cutp([...Array(12)].map((_, j) => `M${N(Math.cos(j * .5236 + t * .5 - .16) * 100)} ${N(Math.sin(j * .5236 + t * .5 - .16) * 100)}L${N(Math.cos(j * .5236 + t * .5) * 160)} ${N(Math.sin(j * .5236 + t * .5) * 160)}L${N(Math.cos(j * .5236 + t * .5 + .16) * 100)} ${N(Math.sin(j * .5236 + t * .5 + .16) * 100)}Z`).join(''), C.coral, 6) + cutp(ci(0, 0, 96), C.sun, 8), .9) + cutp('M-20 1340Q500 1290 1100 1340V1940H-20Z', C.leaf, -10) + cutp(el(470, 1420, 400, 84), C.leafD, 0);
      o += G(470, 1370, cutp('M-22 -560H22V0H-22Z', '#caa25f', 8) + cutp('M-440 -540Q-380 -800 0 -820Q380 -800 440 -540Q330 -590 220 -540Q110 -590 0 -540Q-110 -590 -220 -540Q-330 -590 -440 -540Z', C.blue, 16) + cutp('M-220 -540Q-190 -760 0 -820Q190 -760 220 -540Q110 -590 0 -540Q-110 -590 -220 -540Z', C.sky, 3), k) + cutp('M160 1440L240 1350H720L800 1440Z', C.white, 9) + [...Array(12)].map((_, j) => `<path d="${ci(290 + j * 36, 1396 + (j % 3) * 12, 24)}" fill="${j % 2 ? C.soil : C.soilL}"/>`).join('');
      o += label(['छाया में सुखाओ'], 540, 330, 140, C.white, C.ink, -2, k); }
  } else if (t < at(10)) {
    const k = bo(p(t, W(9, 'हेल्थ') - .35, .5));
    o = rays('#d9ccf8', '#cbbaf4', t, 900) + G(540, 1130, mitti(t, at(9) - .4, { well: .35, wide: 1, look: .4 }), 1.3) + label(['मेरा भी हेल्थ', 'कार्ड बनेगा?'], 540, 340, 140, C.white, C.ink, -2, bo(p(t, at(9), .4)));
    if (k) o += G(540, 700 + Math.sin(t * 6) * 8, cutp(re(-300, -105, 600, 210), C.leaf, 12) + cutp(re(-276, -82, 552, 164), C.white, 2) + T('मृदा स्वास्थ्य कार्ड', 0, 22, 66, C.leafD), k, 3);
  } else if (t < at(11)) {
    const b = W(10, 'फिर') - .15, u = t > b;
    o = rays('#a9e6b4', '#98dca5', t, 900) + G(330, 900, doctor(t, at(10) - .4, { look: 1 }), 1.12) + G(790, 1180 - Math.abs(Math.sin(t * 6)) * 60, mitti(t, at(10), { well: 1 }), .84);
    for (let i = 0; i < 24; i++) { const q = (t * .5 + h(i)) % 1; o += G(h(i + 5) * 1080, 420 + q * 1200, cutp(i % 2 ? re(-13, -9, 26, 18) : ci(0, 0, 11), [C.coral, C.sun, C.blue, C.pink][i % 4], 4), 1, t * 160 + i * 50); }
    o += u ? label(['कार्ड के हिसाब', 'से ही खाद!'], 540, 340, 142, C.sun, C.ink, 2, bo(p(t, b, .4))) : label(['हाँ!'], 540, 330, 210, C.leaf, '#fff', -4, bo(p(t, at(10), .3)));
  } else { // the report is in: you write the cure
    const a = at(11), ad = W(11, 'ताज़ा') - .5, row = (y, n, v, c, up, q) => { const k = bo(p(t, q, .45)); return k ? G((1 - k) * 60, y, T(n, -390, 28, 92, C.ink, 'start') + G(236, 0, cutp(re(-168, -58, 336, 116), c, 6) + T(v, 34, 26, 80, '#fff') + cutp(up ? 'M-112 26H-148L-122 -30L-96 26Z' : 'M-148 -26H-96L-122 30Z', '#fff', 2), k, up ? -2 : 2)) : ''; };
    o = rays('#8fd8c6', '#80cdba', t, 800);
    o += G(540, 830 + (1 - bo(p(t, a, .5))) * -1200, cutp('M-440 -450H440V440H-440Z', '#c58a4c', 18) + cutp('M-416 -420H416V416H-416Z', C.white, 4) + cutp('M-130 -486H130V-400H-130Z', C.grey, 7) + T('मिट्टी की रिपोर्ट', 0, -282, 108, C.coral) + ln('M-390 -238H390', C.grey, 7) + row(-140, 'नाइट्रोजन', 'ज़्यादा', C.coral, 1, a + .35) + row(14, 'जिंक', 'कम', C.blue, 0, a + .7) + ln('M-390 104H390', C.grey, 5) + T('दवा:', -390, 260, 124, C.ink, 'start') + ln('M-130 270H380', C.ink, 7).replace('/>', ' stroke-dasharray="2 20"/>') + (t > a + 1 ? G(120, 200, T('?', 0, 50, 190, C.coral), 1 + .12 * Math.sin(t * 8), Math.sin(t * 5) * 10) : ''), 1, -1.2);
    const wx = 780 + Math.sin(t * 7) * 40; o += G(wx, 1082 + Math.cos(t * 7) * 8, cutp('M0 0L26 -64L64 -46L40 18Z', '#ffe2b0', 5) + `<path d="M0 0L10 -22L22 -14Z" fill="${C.ink}"/>` + cutp('M26 -64L150 -330L190 -312L64 -46Z', C.sun, 9) + cutp('M150 -330L164 -360L204 -342L190 -312Z', C.pink, 5), .56);
    o += label(['दवा आप लिखो!'], 540, 222, 104, C.sun, C.ink, -2, bo(p(t, W(11, 'दवा') - .3, .4)));
    if (t > ad) { const k = bo(p(t, ad, .4)); o += G(540, 1420 + (1 - k) * 700, cutp('M-486 -96L-470 -112H474L488 -92L480 100L-478 108Z', C.coral, 14) + `<text y="32" font-size="100" font-weight="700" font-family="Arial,Liberation Sans,sans-serif" text-anchor="middle" textLength="880" lengthAdjust="spacingAndGlyphs" fill="#fff">taazabhav.com/9</text>`, 1 + .012 * Math.sin(t * 7), Math.sin(t * 2) * .7); }
    o += G(900, 1690, mitti(t, a, { wide: 1, well: .5, look: -1 }), .42) + `<text x="70" y="1600" font-size="42" font-weight="500" fill="${C.ink}">रिपोर्ट और पात्र काल्पनिक हैं</text>`;
  }
  return o;
}
