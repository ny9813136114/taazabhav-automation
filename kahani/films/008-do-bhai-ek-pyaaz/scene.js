// "दो भाई, एक प्याज़": a two-ink poster, red and blue on cream paper. One cutting line runs through every picture;
// whoever speaks pushes it over the other one. Dark = the two inks printed on top of each other.
const L = LINES, R = '#e6352c', B = '#1c43b4', C = '#fdf1d8', K = '#1a1036', RL = '#f4695c', BL = '#3b64d6';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), mix = (a, b, k) => a + (b - a) * k, io = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
const pop = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.cos(x * 7.5) * Math.exp(-x * 5), n1 = x => (+x).toFixed(1);
const W = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const mouth = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const g = (x, y, s, b, r = 0, e = '') => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${(+s).toFixed(3)})" ${e}>${b}</g>`;
const d = (q, f, st = 'none', w = 0) => `<path d="${q}" fill="${f}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const c = (x, y, r, f, st = 'none', w = 0) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" stroke="${st}" stroke-width="${w}"/>`;
const T = (s, x, y, z, f, a = 'middle') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" text-anchor="${a}" fill="${f}">${s}</text>`;
const T2 = (s, x, y, z, f, sh) => T(s, x + z * .045, y + z * .045, z, sh) + T(s, x, y, z, f);
// a torn poster strip with words
const strip = (x, y, w, h, f, b, r = -3, s = 1) => g(x, y, s, d(`M${-w / 2 + 12} ${-h / 2 + 14}H${w / 2 + 12}L${w / 2 - 6} ${h / 2 + 14}H${-w / 2 - 8}Z`, K) + d(`M${-w / 2} ${-h / 2}H${w / 2}L${w / 2 - 18} ${h / 2}H${-w / 2 - 20}Z`, f) + b, r);

// ---------- where the cut is
const KEY = [[0, 540, 0], [L[1].s - .15, 770, 130], [L[2].s - .12, 310, -130], [L[3].s - .15, 850, 150], [L[4].s - .15, 210, -150], [L[5].s - .15, 540, 220], [L[6].s - .15, 230, -120], [L[7].s - .12, 850, 140], [L[8].s - .15, 540, -220], [L[9].s - .15, 540, 60]];
const cut = t => { let x = 540, a = 0; for (let i = 1; i < KEY.length; i++) { const k = io(p(t, KEY[i][0], .38)); x = mix(x, KEY[i][1], k); a = mix(a, KEY[i][2], k); } return [x, a + Math.sin(t * 1.7) * 10]; };
const half = (t, side) => { const f = side < 0 ? R : B, q = side < 0 ? RL : BL, o = -side * t * 90; let s = `<rect width="1080" height="1920" fill="${f}"/>`; // stripes: the two halves run against each other
  for (let i = -3; i < 17; i++) { const y = ((i * 200 + o) % 3800 + 3800) % 3800 - 900; s += d(`M-40 ${n1(y)}L1120 ${n1(y - 420 * side)}V${n1(y - 420 * side + 92)}L-40 ${n1(y + 92)}Z`, q); } return s; };

// ---------- things
const onion = (t, o = {}) => { const y = o.sprout || 0, s = o.sad ? -1 : 1; let q = d('M-22 -150Q-10 -220 -40 -262M0 -156Q4 -230 2 -280M22 -150Q14 -216 44 -256', 'none', C, 16);
  if (y) q += [[-1, 150], [0, 210], [1, 160]].map(([k, h]) => d(`M${k * 14} -150Q${k * 20} ${-150 - h * y * .6} ${k * 90 * y + Math.sin(t * 5 + k) * 8} ${-150 - h * y}Q${k * 60 * y + 26} ${-150 - h * y * .5} ${k * 14 + 22} -150Z`, C, K, 7)).join('');
  q += d('M0 -168Q60 -130 130 -88Q210 -20 176 80Q130 176 0 178Q-130 176 -176 80Q-210 -20 -130 -88Q-60 -130 0 -168Z', o.f || C, K, 11) + d('M0 -150Q-90 20 -40 172M0 -150Q90 20 40 172M-52 -122Q-170 20 -104 150M52 -122Q170 20 104 150', 'none', o.l || R, 8);
  return q; };
const slice = k => d(`M0 -190Q${k * 210} -110 ${k * 206} 20Q${k * 180} 190 0 200Z`, C, K, 12) + [150, 108, 68, 30].map((r, i) => d(`M0 ${-r}Q${k * r * 1.12} ${-r * .6} ${k * r * 1.1} 20Q${k * r} ${r} 0 ${r}`, 'none', i % 2 ? B : R, 13)).join('') + d('M0 -190Q-4 -250 -30 -290M0 -190Q6 -250 26 -286', 'none', C, 14);
const sack = (f, l = C) => d('M-74 -86Q-104 0 -92 84Q0 108 92 84Q104 0 74 -86Q40 -72 0 -78T-74 -86Z', C, K, 9) + d('M-70 -90Q-60 -122 -84 -136Q0 -112 84 -136Q60 -122 70 -90Q0 -70 -70 -90Z', f, K, 8) + g(0, 12, .3, onion(0, { f, l }));
const note = (x, y, r, f) => '<g data-free="1">' + g(x, y, 1, d('M-86 -44H86V44H-86Z', C, K, 7) + c(0, 0, 26, f) + T('₹', 0, 16, 48, C) + d('M-70 -28v14M70 14v14', 'none', f, 8), r) + '</g>';

// ---------- people: big flat shapes, shaded with ink lines
const shade = side => d([...Array(side > 0 ? 9 : 7)].map((_, i) => side > 0 ? `M${62 + i * 6} ${-90 + i * 30}L${168 - Math.abs(i - 4) * 7} ${-70 + i * 30}` : `M${-92 + i * 4} ${30 + i * 19}L${-140 + i * 9} ${20 + i * 19}`).join(''), 'none', K, 5);
const eyes = (t, o) => { const b = (t % 3.1) < .1 || o.shut ? 1 : 0; return [-1, 1].map(k => b ? d(`M${k * 70 - 34} -22Q${k * 70} ${o.shut ? 4 : -14} ${k * 70 + 34} -22`, 'none', K, 11) : `<ellipse cx="${k * 70}" cy="-26" rx="${o.wide ? 42 : 36}" ry="${o.wide ? 50 : 34}" fill="#fff" stroke="${K}" stroke-width="8"/>` + c(k * 70 + (o.look || 0) * 15, -24 + (o.down || 0) * 12, 15, K)).join(''); };
const bada = (t, o = {}) => { const v = mouth(t, 'bada'); // elder: heavy moustache, bald crown, blue shawl
  return d('M-330 620Q-330 300 -120 240H120Q330 300 330 620Z', C, K, 12) + d('M-330 620Q-330 300 -120 240L-20 620Z', B, K, 12) + d('M-290 600Q-270 360 -110 270M-200 610Q-190 420 -76 300', 'none', C, 10) + d('M-76 170V262Q0 330 76 262V170Z', C, K, 11) +
    c(-186, 0, 40, C, K, 11) + c(186, 0, 40, C, K, 11) + d('M-180 -60Q-190 -240 0 -244Q190 -240 180 -60Q190 90 130 166Q70 222 0 224Q-70 222 -130 166Q-190 90 -180 -60Z', C, K, 12) + shade(1) + d('M-184 -30Q-206 -130 -164 -168Q-150 -100 -158 -30ZM184 -30Q206 -130 164 -168Q150 -100 158 -30Z', K) +
    eyes(t, o) + d(`M-116 ${o.up ? -96 : -80}Q-70 -110 -24 -82M24 -82Q70 -110 116 ${o.up ? -96 : -80}`, 'none', K, 19) + d('M-12 -10Q-44 56 -6 66Q22 68 28 50', 'none', K, 10) + d(`M-60 142Q0 ${156 + v * 66} 60 142Q0 128 -60 142Z`, R, K, 9) + d('M0 92Q-60 62 -112 104Q-156 134 -172 98Q-160 178 -86 156Q-30 146 0 118Q30 146 86 156Q160 178 172 98Q156 134 112 104Q60 62 0 92Z', K); };
const chhota = (t, o = {}) => { const v = mouth(t, 'chhota'); // younger: a tall quiff, thin face, red collar
  return d('M-300 620Q-300 300 -110 246H110Q300 300 300 620Z', C, K, 12) + d('M-110 246L0 390L110 246L170 280L20 470H-20L-170 280Z', R, K, 11) + d('M0 470V620', 'none', K, 9) + c(0, 520, 9, K) + c(0, 580, 9, K) + d('M-66 170V262Q0 320 66 262V170Z', C, K, 11) +
    c(-164, 4, 36, C, K, 11) + c(164, 4, 36, C, K, 11) + d('M-158 -80Q-150 -210 0 -214Q150 -210 158 -80Q164 90 96 184Q50 232 0 234Q-50 232 -96 184Q-164 90 -158 -80Z', C, K, 12) + shade(-1) +
    d(`M-172 -50Q-206 -210 -120 -262Q-60 -360 70 -${o.flop ? 300 : 392}Q40 -330 100 -322Q220 -300 172 -50Q160 -140 96 -168Q-30 -130 -124 -170Q-160 -130 -172 -50Z`, K) + d('M-104 -236Q-30 -320 40 -330M-60 -210Q10 -270 90 -276', 'none', BL, 9) +
    eyes(t, o) + d(o.wide || o.glad ? 'M-112 -104Q-70 -136 -30 -108M30 -108Q70 -136 112 -104' : 'M-112 -74L-34 -92M34 -100Q74 -124 112 -92', 'none', K, 16) + d('M-6 -8Q-26 46 4 54Q18 54 24 44', 'none', K, 10) + d(o.wide ? `M-46 142Q0 ${104 - v * 20} 46 142Q0 ${156 + v * 60} -46 142Z` : o.glad ? `M-74 112Q0 ${122} 74 104Q56 ${186 + v * 34} 0 ${190 + v * 34}Q-56 ${186 + v * 34} -74 112Z` : `M-62 118Q0 ${140 + v * 74} 62 112Q0 ${130 + v * 12} -62 118Z`, R, K, 9) + (o.glad ? d('M-62 118Q0 130 62 112L56 134Q0 146 -54 138Z', '#fff') : d('M-48 96Q-24 84 0 96Q24 84 48 96', 'none', K, 8)) + (o.sweat ? [0, 1, 2].map(i => { const z = (t * 1.3 + i / 3) % 1; return g(-196 + i * 196, -150 + z * 60 - (i === 1 ? 130 : 0), .9, d('M0 -26Q24 12 0 22Q-24 12 0 -26', C, K, 6)); }).join('') : ''); };
const maa = (t, o = {}) => { const v = mouth(t, 'maa'); // mother: half red, half blue, round glasses
  return `<clipPath id="mL"><rect x="-500" y="-500" width="500" height="1300"/></clipPath>` + [R, B].map((f, i) => `<g ${i ? '' : 'clip-path="url(#mL)"'}>` + '</g>').join('') +
    d('M-360 640Q-380 260 -214 100Q-250 -270 0 -290Q250 -270 214 100Q380 260 360 640Z', B, K, 13) + d('M0 -290Q-250 -270 -214 100Q-380 260 -360 640H0Z', R) + d('M-360 640Q-380 260 -214 100Q-250 -270 0 -290', 'none', K, 13) + d('M-190 110Q-330 270 -312 620M190 110Q330 270 312 620M-206 -40Q-210 -230 0 -252Q210 -230 206 -40', 'none', C, 12) +
    d('M-150 -60Q-160 100 -92 176Q-46 222 0 224Q46 222 92 176Q160 100 150 -60Q140 -196 0 -202Q-140 -196 -150 -60Z', C, K, 12) + d('M-150 -50Q-150 -190 0 -206Q150 -190 150 -50Q110 -140 0 -186Q-110 -140 -150 -50Z', K) + d('M0 -200V-168', 'none', R, 12) + c(0, -92, 15, R) +
    [-1, 1].map(k => c(k * 68, -10, 56, '#fff', K, 10) + ((t % 3.4) < .1 ? d(`M${k * 68 - 26} -8h52`, 'none', K, 9) : c(k * 68 + (o.look || 0) * 18, -6 + (o.down || 0) * 14, 15, K)) + d(`M${k * 30} ${-84 - (o.up || 0) * 12}Q${k * 70} -106 ${k * 112} -82`, 'none', K, 11)).join('') + d('M-12 -14Q0 -24 12 -14', 'none', K, 9) + d('M-6 40Q-24 76 2 82Q18 82 22 72', 'none', K, 9) + c(20, 78, 8, R) + d(`M-46 126Q0 ${140 + v * 62} 46 126Q0 ${120 + v * 6} -46 126Z`, R, K, 9) + d('M-120 60q20 14 16 34M120 60q-20 14 -16 34', 'none', K, 6); };
const arm = (x1, y1, x2, y2, f = C) => d(`M${x1} ${y1}Q${(x1 + x2) / 2 + 60 * Math.sign(x2 - x1)} ${(y1 + y2) / 2 + 60} ${x2} ${y2}`, 'none', K, 74) + d(`M${x1} ${y1}Q${(x1 + x2) / 2 + 60 * Math.sign(x2 - x1)} ${(y1 + y2) / 2 + 60} ${x2} ${y2}`, 'none', f, 52) + c(x2, y2, 40, C, K, 11);

// words for people who watch without sound: [line, from word, rows, ink]
const CAP = [[1, '', ['मैं तो आज ही', 'बेचूँगा!'], R], [2, '', ['मैं रोकूँगा!'], B], [2, 'भाव', ['भाव चढ़ेगा,', 'तब बेचूँगा!'], B], [3, '', ['नकद जेब में'], R], [3, 'चैन', ['चैन की नींद!'], R], [4, '', ['ये अंकुर कहाँ', 'से आ गया?'], B], [4, 'बोरी', ['बोरी हल्की', 'कैसे हो गई?'], B], [6, '', ['माँ, भाव', 'सवाया हो गया!'], B], [6, 'जीत', ['मैं जीत गया!'], B]];
const ST = CAP.map(q => (q[1] ? W(q[0], q[1]) - (q[1] === 'बोरी' || q[1] === 'जीत' ? .25 : 0) : L[q[0]].s) - .1);
const caps = t => { let i = -1; ST.forEach((s, k) => { if (t >= s) i = k; }); if (i < 0 || t > L[CAP[i][0]].e + .22) return ''; const q = CAP[i], h = q[2].length * 142 + 30; return strip(520, 1390 - (q[2].length - 1) * 0, 900, h, C, q[2].map((r, j) => T(r, -8, (j - (q[2].length - 1) / 2) * 140 + 50, 158, q[3])).join(''), -3, .7 + .3 * pop(p(t, ST[i], .35))); };

function frame(t) {
  const s = i => L[i].s, e = i => L[i].e, [x, a] = cut(t), poly = `${n1(x + a)},-20 ${n1(x - a)},1940`; let l = half(t, -1), r = half(t, 1), top = '';
  const lx = x / 2, rx = (x + 1080) / 2, ls = mix(.52, 1.12, p(x, 200, 650)), rs = mix(.52, 1.12, p(1080 - x, 200, 650)), bob = k => Math.sin(t * 3.4 + k) * 9;
  if (t < s(1) - .15) { // the knife goes through the onion and the farm becomes two
    const k = io(p(t, .55, .4)), out = io(p(t, 1.9, .45));
    const bc = W(0, 'बराबर') - .2, dc = W(0, 'दस') - .25;
    if (out < 1) top += [-1, 1].map(q => g(540 + q * (k * 150 + out * 700), 860 + q * k * 60, 2.05, slice(q), q * k * 9)).join('') + (t < 1.3 ? g(540, mix(-900, 1900, p(t, .3, .5)), 1, d('M-20 -420H20V-60H-20Z', K) + d('M-34 -60H34L22 520Q0 600 -22 520Z', C, K, 10)) : '');
    if (out < 1) top += `<g opacity="${n1(1 - out)}">` + strip(540, 350, 900, 250, C, T('दो भाई,', -245, 48, 138, R) + T('एक प्याज़', 185, 48, 138, B), -3, 1) + '</g>';
    if (out > 0) { l += g(270, 640 + bob(0) + (1 - out) * 500, .82, bada(t, { look: 1 })); r += g(810, 640 + bob(2) + (1 - out) * 500, .82, chhota(t, { look: -1 })); }
    if (t > dc) for (let i = 0; i < 10; i++) { const kk = pop(p(t, dc + i * .07, .3)), px = 90 + (i % 4) * 118 + (i > 7 ? 118 : 0), py = 1420 - Math.floor(i / 4) * 0, row = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3, col = [0, 1, 2, 3, 0, 1, 2, 0, 1, 0][i], X = 95 + col * 112 + row * 56, Y = 1560 - row * 138; if (kk) { l += g(X, Y, .62 * kk, sack(R)); r += g(1080 - X, Y, .62 * kk, sack(B)); } }
    if (t > dc) { const z = pop(p(t, dc, .4)); top += strip(265, 235, 420, 190, C, T('10 बोरी', 0, 46, 130, R), -4, z) + strip(815, 235, 420, 190, C, T('10 बोरी', 0, 46, 130, B), 4, z); }
    else if (out > .6) top += strip(540, 235, 800, 190, C, T('बराबर प्याज़', 0, 54, 160, K), -3, pop(p(t, 2.2, .35)));
  } else if (t < s(3) - .12) { // two plans
    const one = t < s(2) - .1;
    l += g(lx, 760 + bob(0), ls, bada(t, { look: one ? 0 : 1, up: one })) + (one ? g(lx - 210, 1040, 1, note(0, 0, -14, R) + note(26, -44, 6, R)) : '');
    r += g(rx, 760 + bob(2), rs, chhota(t, { look: one ? -1 : 0, glad: !one }));
    if (!one && t > W(2, 'भाव')) { const k = p(t, W(2, 'भाव') - .1, .8); r += d(`M440 560L${n1(mix(440, 560, cl(k * 3)))} ${n1(mix(560, 440, cl(k * 3)))}`, 'none', C, 0) + g(910, 420, 1, d(`M0 260V${n1(260 - 330 * k)}`, 'none', C, 54) + (k > .1 ? g(0, 260 - 330 * k, 1, d('M-76 20L0 -86L76 20Z', C)) : '')); }
  } else if (t < s(4) - .15) { // the elder sleeps on it
    const k = pop(p(t, s(3) - .1, .4)), z = t > W(3, 'चैन') - .1;
    for (let i = 0; i < 7; i++) { const q = (t * .45 + i / 7) % 1; l += note(90 + i * 118, -120 + q * 1700, Math.sin(t * 3 + i * 2) * 28, R); }
    l += g(lx, 760 + bob(0) * .5, ls, bada(t, { shut: z, up: !z }), z ? 7 : 0);
    if (z) for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1; l += g(640 + q * 90, 560 - q * 330, .6 + q * .8, T('ख', 0, 0, 170, C)); }
    r += g(rx + 20, 820, rs, chhota(t, { look: -1 }));
  } else if (t < s(5) - .15) { // the younger opens his store
    const k = p(t, s(4) + .1, 1.3), li = t > W(4, 'बोरी') - .3;
    l += g(lx, 830, ls, bada(t, { shut: 1 }), 6) + T('ख', lx + 50, 560 - (t * 60 % 90), 130, C);
    r += g(rx, 610, .98, chhota(t, { wide: 1, down: 1, sweat: 1 }), Math.sin(t * 22) * 1.2);
    if (!li) for (let i = 0; i < 3; i++) r += g(430 + i * 235, 1130 + Math.sin(t * 9 + i * 2) * 6, .82, onion(t, { sprout: cl(k * 1.6 - i * .25), l: B }), (i - 1) * 7);
    else { const y = 1080 + Math.sin(t * 6) * 40; r += arm(440, 1010, 560, y - 50) + arm(890, 1010, 780, y - 50) + g(670, y + 30, 1.5, d('M-74 -86Q-84 0 -60 74Q0 60 60 74Q84 0 74 -86Q40 -72 0 -78T-74 -86Z', C, K, 9) + d('M-50 -40Q-20 0 -46 50M20 -60Q-10 0 30 56M54 -30Q40 10 50 40', 'none', B, 7) + d('M-70 -90Q-60 -122 -84 -136Q0 -112 84 -136Q60 -122 70 -90Q0 -70 -70 -90Z', B, K, 8)); for (let i = 0; i < 6; i++) { const q = (t * .8 + i / 6) % 1; r += d(`M${520 + i * 56} ${n1(1200 + q * 260)}q10 -14 22 0q-10 12 -22 0`, C, K, 4); } }
  } else if (t < s(6) - .15) { // mother counts: ten, two gone, eight
    const g1 = W(5, 'दो') - .1, g2 = W(5, 'बची') - .1;
    top += strip(540, 260, t > g2 ? 720 : 560, 200, C, t > g2 ? T('बची 8 बोरी', 0, 56, 170, B) : T(t > g1 ? '10 − 2' : 'मान लो…', 0, 50, 142, K), -3, pop(p(t, t > g2 ? g2 : t > g1 ? g1 : s(5) - .1, .35)));
    for (let i = 0; i < 10; i++) { const gone = i > 7, k = gone ? io(p(t, g1 + (i - 8) * .22, .6)) : 0, X = 172 + (i % 5) * 184, Y = 560 + Math.floor(i / 5) * 260; top += g(X, Y + bob(i) * .5, (gone ? 1 - k * .98 : 1) * pop(p(t, s(5) - .1 + i * .04, .3)) * .98, sack(B), k * 50); if (gone && k > .3) top += d(`M${X - 66} ${Y - 80}L${X + 66} ${Y + 80}M${X + 66} ${Y - 80}L${X - 66} ${Y + 80}`, 'none', C, 40) + d(`M${X - 66} ${Y - 80}L${X + 66} ${Y + 80}M${X + 66} ${Y - 80}L${X - 66} ${Y + 80}`, 'none', R, 24); }
    top += g(540, 1300 + bob(1), .92, maa(t, { up: 1, look: Math.sin(t * 2.2) * .8 }));
  } else if (t < s(7) - .12) { // a quarter more
    const k = pop(p(t, W(6, 'सवाया') - .15, .5)), win = t > W(6, 'जीत') - .25;
    l += g(lx, 830, ls, bada(t, { look: 1 }));
    r += g(rx, (win ? 830 : 880) - Math.abs(Math.sin(t * 8)) * 60, .98, chhota(t, { look: win ? 0 : -.6, glad: 1 })) + (win ? '' : '');
    if (k) top += strip(600, 330, 780, 300, R, T('मान लो', 0, -62, 88, C) + T('भाव', -230, 96, 160, C) + T('4', -30, 98, 190, C) + d('M50 36H140M112 4L148 36L112 68', 'none', C, 18) + T('5', 262, n1(104 - 5 * Math.sin(t * 8)), 236, C), 3, k);
    if (win) for (let i = 0; i < 26; i++) { const q = (t * .7 + i * .137) % 1; top += g(230 + (i * 197) % 830, 480 + q * 760, 1, d('M-14 -8H14V8H-14Z', i % 2 ? C : R), i * 40 + t * 200); }
  } else if (t < s(8) - .15) { // the elder's two bills
    const k2 = t > W(7, 'कर्ज़') - .1;
    l += g(lx, 700 + bob(0), ls, bada(t, { up: 1, look: 1 })) + arm(690, 1130, 760, 850 + Math.sin(t * 9) * 16) + d(`M760 ${n1(836 + Math.sin(t * 9) * 16)}V${n1(740 + Math.sin(t * 9) * 16)}`, 'none', K, 44) + d(`M760 ${n1(836 + Math.sin(t * 9) * 16)}V${n1(744 + Math.sin(t * 9) * 16)}`, 'none', C, 26);
    r += g(rx, 900, rs, chhota(t, { wide: 1, look: -1, sweat: 1, flop: 1 }));
    const bill = (y, a, f, rr) => { const q = p(t, a, .16); return q ? strip(520, y, 880, 190, C, d('M-424 -76H414L400 76H-434Z', 'none', K, 6) + T(f, -8, 48, 136, R), rr, mix(2.4, 1, q)) : ''; };
    top += bill(1240, W(7, 'गोदाम') - .05, 'गोदाम किराया?', -3) + bill(1450, W(7, 'कर्ज़') - .05, 'कर्ज़ का ब्याज?', 2);
  } else if (t < s(9) - .15) { // the sum that counts
    const rows = [['बची हुई बोरी', W(8, 'बची') - .1, B], ['× उस दिन का भाव', W(8, 'गिनो') - .1, B], ['− रोकने का ख़र्च', W(8, 'रोकने') - .1, R], ['= असली कमाई', e(8) - .55, K]];
    if (t < rows[0][1]) { const k = pop(p(t, s(8) - .1, .35)); top += strip(540, 400, 860, 330, C, T('अकेला भाव', 0, -10, 170, K) + T('मत देखो', 0, 130, 170, R), -3, k); }
    else rows.forEach(([w, a, f], i) => { const k = pop(p(t, a, .35)); if (k) top += strip(530, 262 + i * 196, 900, 172, i === 3 ? K : C, T(w, -10, 46, 126, i === 3 ? C : f), i % 2 ? 1.5 : -1.5, k); });
    top += g(540, 1330 + bob(1), .84, maa(t, { up: 1, look: Math.sin(t * 1.8) }));
  } else { // who won? the cup swings between them
    const ad = W(9, 'ताज़ा') - .45, sw = Math.sin(t * 2.6);
    l += g(236, 700 + bob(0), .78, bada(t, { look: 1, up: sw < 0 })); r += g(844, 720 + bob(2), .78, chhota(t, { look: -1, wide: sw < 0 }));
    top += g(540, 985, .85, g(0, 0, 1, d('M-86 -150H86Q90 -20 26 20V70H64V104H-64V70H-26V20Q-90 -20 -86 -150Z', C, K, 11) + d('M-88 -120Q-160 -120 -140 -50Q-122 -6 -62 -12M88 -120Q160 -120 140 -50Q122 -6 62 -12', 'none', K, 34) + d('M-88 -120Q-160 -120 -140 -50Q-122 -6 -62 -12M88 -120Q160 -120 140 -50Q122 -6 62 -12', 'none', C, 14) + T('?', 0, -20, 150, R)), sw * 18);
    top += strip(540, 262, 860, 210, C, T('कौन जीता?', 0, 56, 186, K), -3, pop(p(t, s(9) - .1, .4)));
    top += strip(270, 1120, 440, 210, C, T('10 बोरी', 0, -14, 108, R) + T('पुराना भाव', 0, 82, 96, R), -2, pop(p(t, s(9) + .5, .35))) + strip(812, 1140, 450, 250, C, T('8 बोरी', 0, -44, 108, B) + T('सवाया भाव', 0, 42, 96, B) + T('− ख़र्च', 0, 116, 84, R), 2, pop(p(t, s(9) + .9, .35)));
    if (t > ad) top += strip(540, 1390, 980, 190, C, `<text x="-8" y="34" font-size="100" font-weight="700" font-family="Arial,Liberation Sans,sans-serif" text-anchor="middle" textLength="870" lengthAdjust="spacingAndGlyphs" fill="${B}">taazabhav.com/8</text>`, 0, pop(p(t, ad, .4)) * (1 + .012 * Math.sin(t * 7)));
    top += `<rect y="1612" width="1080" height="70" fill="${K}"/><text x="540" y="1662" font-size="44" font-weight="500" text-anchor="middle" fill="${C}">काल्पनिक उदाहरण · यह भाव की भविष्यवाणी नहीं है</text>`;
  }
  const line = t < .55 ? '' : d(`M${n1(x + a - 13)} -20L${n1(x + a + 13)} -20L${n1(x - a + 13)} 1940L${n1(x - a - 13)} 1940Z`, C);
  return `<defs><clipPath id="cl"><polygon points="-20,-20 ${poly} -20,1940"/></clipPath><clipPath id="cr"><polygon points="1100,-20 ${poly} 1100,1940"/></clipPath></defs><g clip-path="url(#cl)">${l}</g><g clip-path="url(#cr)">${r}</g>${line}${top}${caps(t)}`;
}
