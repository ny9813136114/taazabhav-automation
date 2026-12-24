// "नया साल, खेत का हिसाब": a spiral school notebook on a desk at midnight. Everything on the paper is coloured pencil:
// shapes are filled with zigzag strokes and the lines wobble six times a second. The page itself is the diary's face.
const L = LINES, GR = '#3b3a45', RED = '#d8432f', ORG = '#ef8a24', YEL = '#f4c22b', GRN = '#3f9b46', BLU = '#2f6fc4', PNK = '#e4698f', BRN = '#8d5a33', SKN = '#c98a5c', VIO = '#6d4fa8', SKY = '#8fc4e8';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const pop = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const W = (i, w, n = 0) => { const h = L[i].words.filter(x => x[1].includes(w))[n]; return h ? h[0] : L[i].s; };
const amp = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const f1 = x => (+x).toFixed(1), h = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
let id = 0, B = 0;
const g = (x, y, r, s, b, o = 1) => o <= 0 ? '' : `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${(+r).toFixed(2)}) scale(${typeof s === 'number' ? s.toFixed(3) : s})" opacity="${o}">${b}</g>`;
// smooth closed or open line through points, every point trembling a little
const jig = (q, a) => q.map((v, i) => [v[0] + (h(i * 3 + B * 17 + q.length) - .5) * a, v[1] + (h(i * 5 + B * 13 + 40 + q.length) - .5) * a]);
function crv(q, closed = true, soft = 1) {
  const n = q.length, P = i => closed ? q[(i + n) % n] : q[cl(i, 0, n - 1)];
  let d = 'M' + f1(q[0][0]) + ' ' + f1(q[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2), k = soft / 6;
    d += `C${f1(b[0] + (c[0] - a[0]) * k)} ${f1(b[1] + (c[1] - a[1]) * k)} ${f1(c[0] - (e[0] - b[0]) * k)} ${f1(c[1] - (e[1] - b[1]) * k)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
// a shape coloured in with pencil. k = how much is coloured so far
function pen(q, c, o = {}) {
  const { a = -38, gap = 11, k = 1, line = GR, w = 5, soft = 1, tint = .38, dash = '' } = o, qq = jig(q, 3), d = crv(qq, true, soft);
  let s = '';
  if (k > 0 && c) {
    const r = a * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r), R = q.map(v => [v[0] * cs + v[1] * sn, -v[0] * sn + v[1] * cs]);
    const x0 = Math.min(...R.map(v => v[0])) - 14, x1 = Math.max(...R.map(v => v[0])) + 14, y0 = Math.min(...R.map(v => v[1])) - 6, y1 = Math.max(...R.map(v => v[1])) + 6;
    let z = '', n = 0; const end = mix(y0, y1, k);
    for (let y = y0; y <= end; y += gap, n++) { const x = n % 2 ? x1 : x0; z += (n ? 'L' : 'M') + f1((x + h(n) * 8) * cs - y * sn) + ' ' + f1((x + h(n) * 8) * sn + y * cs); }
    const u = 'c' + id++;
    s += `<clipPath id="${u}"><path d="${d}"/></clipPath><g clip-path="url(#${u})"><path d="${d}" fill="#fffdf5" opacity="${f1(Math.min(1, k * 1.5))}"/><path d="${d}" fill="${c}" opacity="${f1(tint * k * 10) / 10}"/><path d="${z}" fill="none" stroke="${c}" stroke-width="${gap * .82}" stroke-linejoin="round" opacity=".82"/></g>`;
  }
  if (line) s += `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-dasharray="${dash}"/>` + (dash ? '' : `<path d="${crv(jig(q, 7), true, soft)}" fill="none" stroke="${line}" stroke-width="${w * .45}" opacity=".5"/>`);
  return s;
}
const ln = (q, c = GR, w = 6, o = 1, soft = 1, dash = '') => `<path d="${crv(jig(q, 3), false, soft)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" stroke-dasharray="${dash}"/>`;
const ring = (x, y, rx, ry = rx, n = 12, ph = 0) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(i / n * 6.2832 + ph), y + ry * Math.sin(i / n * 6.2832 + ph)]);
const box = (x, y, w, hh, r = 8) => [[x + r, y], [x + w / 2, y - 2], [x + w - r, y], [x + w, y + r], [x + w + 1, y + hh / 2], [x + w, y + hh - r], [x + w - r, y + hh], [x + w / 2, y + hh + 2], [x + r, y + hh], [x, y + hh - r], [x - 1, y + hh / 2], [x, y + r]];
// writing: k uncovers it from left to right like a hand
const T = (s, x, y, z, c = GR, k = 1, a = 'middle', wt = 700) => { if (k <= 0) return ''; const u = 'c' + id++, x0 = a === 'middle' ? 60 : x - 6, w = a === 'middle' ? 960 : 1010 - x;
  return `<clipPath id="${u}"><rect x="${x0}" y="${y - z * 1.3}" width="${f1(w * k)}" height="${z * 2}"/></clipPath><g clip-path="${k < 1 ? `url(#${u})` : 'none'}"><text x="${x}" y="${y}" font-size="${z}" font-weight="${wt}" text-anchor="${a}" fill="${c}">${s}</text></g>`; };
const tick = (x, y, s, c, k) => k <= 0 ? '' : `<path d="M${x - 26 * s} ${y}L${x - 6 * s} ${y + 22 * s}L${x + 34 * s} ${y - 36 * s}" fill="none" stroke="${c}" stroke-width="${13 * s}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - k}"/>`;

// ---------- the diary's face, drawn on the page
function face(t, x, y, s, mood = 0, look = 0) {
  const m = amp(t, 'diary'), bl = (t % 3.1) < .12 ? .1 : 1, up = mood === 2 ? -14 : 0;
  let e = '';
  for (const q of [-1, 1]) {
    e += pen(ring(q * 120, 0, 50, 58 * bl), '#ffffff', { gap: 30, tint: 1, w: 7 });
    if (bl === 1) e += `<circle cx="${q * 120 + look * 18}" cy="${4 + up * .6}" r="25" fill="${GR}"/><circle cx="${q * 120 + look * 18 + 9}" cy="${-6 + up * .6}" r="8" fill="#fff"/>`;
    e += ln(mood === 1 ? [[q * 60, -62], [q * 120, -92], [q * 180, -96]] : mood === 2 ? [[q * 62, -100], [q * 120, -92], [q * 176, -66]] : [[q * 66, -86], [q * 120, -104], [q * 176, -84]], GR, 11);
    e += `<g opacity=".55">${pen(ring(q * 218, 70, 38, 25), PNK, { line: null, tint: .2, gap: 9 })}</g>`;
  }
  e += m > .06 ? pen(ring(0, 108, 44 + m * 26, 10 + m * 42), RED, { tint: .8, w: 7 }) : ln([[-52, 96], [0, mood === 1 ? 100 : 122], [52, 96]], GR, 9);
  return g(x, y, Math.sin(t * 1.4) * 1.5, s, e);
}
// ---------- the farmer (and his family), a child's pencil man. col = how far he is coloured in
function man(t, x, y, s, o = {}) {
  const { col = 1, dash = false, armL = [-105, 40], armR = [105, 40], mood = 0, talk = 0, blanket = 0, shirt = SKY, turb = ORG, bob = 1, hold = '' } = o, D = dash ? '16 13' : '', lc = GR, by = Math.abs(Math.sin(t * 5)) * 7 * bob;
  const P = (q, c, e = {}) => pen(q, c, { k: col, dash: D, ...e }), bl = (t % 2.7) < .11;
  let b = '';
  for (const q of [-1, 1]) b += ln([[q * 30, 165], [q * 34, 232], [q * 36, 292]], lc, 9, 1, 1, D) + (col > .3 ? ln([[q * 36, 294], [q * 66, 296]], BRN, 17) : ln([[q * 36, 294], [q * 66, 296]], lc, 9, 1, 1, D));
  b += P([[-52, 28], [0, 18], [52, 28], [84, 176], [0, 192], [-84, 176]], shirt, { soft: .7 });
  if (!dash) b += ln([[0, 30], [2, 78]], GR, 4) + `<circle cx="0" cy="98" r="5" fill="${GR}"/><circle cx="1" cy="124" r="5" fill="${GR}"/>`;
  const el = v => [Math.sign(v[0]) * (58 + Math.abs(v[0] - Math.sign(v[0]) * 58) * .5), 46 + (v[1] - 46) * .5 + 22];
  for (const [v, q] of [[armL, -1], [armR, 1]]) b += ln([[q * 50, 46], el(v), v], lc, 10, 1, 1, D) + (dash ? '' : pen(ring(v[0], v[1], 15), SKN, { k: col, w: 4 }));
  b += P(ring(0, -48, 72, 76), SKN, { a: 30 });
  if (!dash) {
    b += ln([[-52, -30], [-28, -20], [0, -32], [28, -20], [52, -30]], '#2c2a30', 13);
    for (const q of [-1, 1]) b += bl ? ln([[q * 27 - 12, -58], [q * 27 + 12, -58]], GR, 6) : `<ellipse cx="${q * 27}" cy="-60" rx="${mood === 1 ? 14 : 9}" ry="${mood === 1 ? 17 : 11}" fill="${mood === 1 ? '#fff' : GR}" stroke="${GR}" stroke-width="5"/>` + (mood === 1 ? `<circle cx="${q * 27}" cy="-60" r="5" fill="${GR}"/>` : '');
    b += talk > .06 ? pen(ring(0, 2, 17 + talk * 9, 5 + talk * 17), RED, { w: 5, tint: .8 }) : ln(mood === 2 ? [[-22, 2], [0, 12], [22, 2]] : [[-16, 4], [0, 5], [16, 4]], GR, 6);
  }
  b += P([[-80, -76], [-74, -116], [-30, -146], [30, -148], [76, -118], [82, -78], [40, -96], [0, -100], [-40, -94]], turb, { a: 12, gap: 13 });
  if (!dash && col > .8) b += ln([[-70, -98], [0, -124], [74, -106]], '#b85d0f', 5) + ln([[66, -98], [104, -78], [96, -40]], turb, 17);
  if (blanket) b += pen([[-96, 40], [-60, 12], [0, 34], [60, 12], [96, 40], [118, 300], [0, 316], [-118, 300]], VIO, { a: 60, gap: 14, soft: .7 }) + [0, 1, 2].map(i => ln([[-92 - i * 7, 110 + i * 62], [0, 126 + i * 62], [92 + i * 7, 110 + i * 62]], YEL, 9)).join('');
  return g(x, y - by, 0, s, b + hold);
}
function woman(t, x, y, s, k) {
  let b = pen([[-46, 26], [0, 16], [46, 26], [96, 290], [0, 304], [-96, 290]], PNK, { k, soft: .7, a: 70 }) + ln([[-48, 40], [-92, 100], [-60, 140]], GR, 10) + ln([[48, 40], [92, 86], [84, 20]], GR, 10);
  b += pen([[-92, 40], [-84, -80], [-44, -136], [44, -136], [84, -80], [92, 40], [60, 60], [56, -40], [0, -92], [-56, -40], [-60, 60]], RED, { k, a: 20 }) + pen(ring(0, -40, 58, 62), SKN, { k, a: 30 });
  for (const q of [-1, 1]) b += `<circle cx="${q * 22}" cy="-46" r="8" fill="${GR}"/>` + ln([[q * 34 - 4, -66], [q * 20, -70], [q * 10, -64]], GR, 4);
  b += `<circle cx="0" cy="-74" r="7" fill="${RED}"/>` + ln([[-20, -14], [0, -2], [20, -14]], GR, 6);
  return g(x, y - Math.abs(Math.sin(t * 5 + 1)) * 7, 0, s * pop(k), b);
}
function kid(t, x, y, s, k) {
  let b = [-1, 1].map(q => ln([[q * 20, 100], [q * 22, 188]], GR, 9) + ln([[q * 30, 24], [q * 70, -14 - 26 * Math.sin(t * 9 + q)]], GR, 9)).join('');
  b += pen(box(-38, 8, 76, 96, 14), GRN, { k }) + pen(ring(0, -48, 54, 56), SKN, { k, a: 30 }) + pen([[-54, -56], [-44, -96], [0, -112], [44, -96], [54, -56], [20, -80], [-20, -78]], '#2c2a30', { k });
  b += [-1, 1].map(q => `<circle cx="${q * 19}" cy="-48" r="7" fill="${GR}"/>`).join('') + ln([[-20, -24], [0, -10], [20, -24]], GR, 6);
  return g(x, y - Math.abs(Math.sin(t * 6 + 2)) * 14, 0, s * pop(k), b);
}
// ---------- small drawings
const field = (y, c = GRN, n = 5) => pen([[70, y], [300, y - 26], [560, y - 6], [820, y - 30], [1010, y - 6], [1010, 1530], [540, 1540], [70, 1530]], c, { gap: 17, a: -12, tint: .3, soft: .6 }) + Array.from({ length: n }, (_, i) => ln([[130 + i * 200, 1520], [180 + i * 170, y + 60], [230 + i * 145, y + 12]], '#2f7a37', 5, .7)).join('');
const sun = (t, x, y, r) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283 + t * .4, q = i % 2 ? 1.42 : 1.62; return ln([[x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2], [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q]], ORG, 11); }).join('') + pen(ring(x, y, r), YEL, { gap: 12 });
const moon = (x, y, r) => { const A = Array.from({ length: 11 }, (_, i) => { const a = -.9 + i / 10 * 4.94; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), e = A[10], b = A[0]; return `<g transform="rotate(-140 ${x} ${y})">` + pen(A.concat([.2, .4, .6, .8].map(k => { const mx = mix(e[0], b[0], k), my = mix(e[1], b[1], k), d = Math.sin(k * 3.1416) * r * .8; return [mx - .1 * d, my + d]; })), YEL, { gap: 10, soft: .8 }) + '</g>'; };
const star = (x, y, r, c, a = 0) => pen(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * .6283 - 1.57 + a) * (i % 2 ? r * .45 : r), y + Math.sin(i * .6283 - 1.57 + a) * (i % 2 ? r * .45 : r)]), c, { soft: .15, gap: 8, w: 4 });
function seedBag(t, x, y, s, k) { let b = pen([[-120, -110], [-60, -128], [0, -116], [64, -130], [122, -108], [136, 60], [120, 150], [0, 160], [-120, 150], [-138, 50]], YEL, { k, gap: 14, soft: .7 }) + ln([[-116, -86], [0, -98], [118, -84]], BRN, 9);
  b += pen(ring(0, 26, 34, 48), GRN, { k, a: 20 }) + ln([[0, 70], [0, -18]], '#2f7a37', 6);
  for (let i = 0; i < 7; i++) { const q = (t * .9 + i / 7) % 1; b += pen(ring(-150 - q * 90 - h(i) * 30, -120 + q * 300 - Math.sin(q * 3.1) * 90, 12, 17, 8), BRN, { w: 3, gap: 7 }); } return g(x, y, Math.sin(t * 4) * 3, s, b); }
function khaad(t, x, y, s, k) { let b = pen([[-130, -150], [-120, -170], [120, -170], [132, -148], [122, 0], [136, 156], [0, 166], [-136, 156], [-120, 0]], '#cfd8e6', { k, gap: 14, soft: .5 }) + pen(box(-92, -72, 184, 130, 12), BLU, { k, gap: 12, a: 20 }) + `<text x="0" y="16" font-size="62" font-weight="700" fill="#fff" text-anchor="middle">खाद</text>` + ln([[-118, -140], [118, -140]], RED, 8, 1, 1, '20 13');
  for (let i = 0; i < 9; i++) b += `<circle cx="${f1(150 + h(i) * 100)}" cy="${f1(150 - h(i + 9) * 40)}" r="10" fill="#fff" stroke="${GR}" stroke-width="4"/>`; return g(x, y, Math.sin(t * 4 + 1) * 3, s, b); }
function pump(t, x, y, s, k) { let b = pen(box(-150, -30, 170, 180, 20), RED, { k }) + pen(box(-110, -84, 92, 52, 8), GR, { k }) + pen(ring(-64, 60, 54), YEL, { k, gap: 9 }) + ln([[-64, 60], [-64 + 46 * Math.cos(t * 14), 60 + 46 * Math.sin(t * 14)]], GR, 9) + pen([[20, 10], [150, 10], [176, 36], [176, 66], [130, 66], [126, 56], [20, 56]], '#9aa3ad', { k, soft: .3 });
  for (let i = 0; i < 5; i++) { const o = (i - 2) * 10; b += ln([[153 + o, 70], [168 + o * 1.4 + Math.sin(t * 12 + i) * 6, 130], [176 + o * 2 + Math.sin(t * 12 + i + 2) * 9, 210]], i % 2 ? SKY : BLU, 11, .9); }
  b += pen([[90, 214], [180, 200], [280, 216], [270, 240], [180, 248], [96, 238]], SKY, { k, w: 4 }); return g(x, y + Math.sin(t * 30) * 2, 0, s, b); }
function tractor(t, x, y, s, k) { const w = (cx, cy, r) => pen(ring(cx, cy, r), '#55525e', { k, gap: 13 }) + pen(ring(cx, cy, r * .48), YEL, { k, gap: 9 }) + [0, 1, 2, 3].map(i => { const a = t * 5 + i * 1.571; return ln([[cx + Math.cos(a) * r * .5, cy + Math.sin(a) * r * .5], [cx + Math.cos(a) * r * .86, cy + Math.sin(a) * r * .86]], '#cfcbd6', 9); }).join('');
  let b = pen([[-60, -40], [140, -44], [190, -20], [196, 60], [-60, 70]], RED, { k, soft: .4 }) + ln([[-120, 30], [-120, -150], [10, -156], [22, -40]], GR, 10, 1, .2) + pen([[-146, -150], [24, -166], [38, -146], [-140, -130]], BLU, { k, soft: .3 }) + pen([[-150, 60], [-140, -10], [-60, -30], [-50, 70]], RED, { k, soft: .5 }) + ln([[112, -46], [112, -116]], GR, 13);
  for (let i = 0; i < 4; i++) { const q = (t * 1.3 + i / 4) % 1; b += `<g opacity="${f1(1 - q)}">${pen(ring(112 - q * 80, -130 - q * 110, 14 + q * 26), '#a7a4b0', { gap: 9, w: 3 })}</g>`; }
  return g(x + Math.sin(t * 2) * 20, y + Math.sin(t * 22) * 3, Math.sin(t * 9) * 1.2, s, b + w(-92, 88, 78) + w(140, 112, 54)); }
const clock = (t, x, y, r, sh) => g(x, y, Math.sin(t * 46) * sh, 1, pen(ring(0, 0, r, r, 16), '#fff3c4', { gap: 16, w: 9 }) + Array.from({ length: 12 }, (_, i) => ln([[Math.sin(i * .5236) * r * .8, -Math.cos(i * .5236) * r * .8], [Math.sin(i * .5236) * r * .92, -Math.cos(i * .5236) * r * .92]], GR, i % 3 ? 5 : 10)).join('') + ln([[0, 0], [-3, -r * .5]], GR, 15) + ln([[0, 0], [4, -r * .74]], GR, 10) + ln([[0, 12], [Math.sin(Math.floor(t * 2) * .1047) * r * .7, -Math.cos(Math.floor(t * 2) * .1047) * r * .7]], RED, 5) + `<circle r="12" fill="${RED}"/>`);

// ---------- pages. each has the moment it is turned to
const F = [-9, L[1].s - .3, L[2].s - .32, W(2, 'खाद') - .3, W(2, 'पानी') - .3, W(2, 'ट्रैक्टर') - .3, L[3].s - .25, L[4].s - .1, L[6].s - .5, L[7].s - .4, L[8].s - .3, L[9].s - .25];
const item = (n, name, t, f, art) => T('मेरा ख़र्चा', 540, 330, 58, BLU, 1, 'middle', 500) + ln([[370, 352], [540, 358], [710, 350]], BLU, 5) + T(name, 560, 530, 150, [GRN, BLU, BLU, RED][n - 1], p(t, f + .25, .4)) + tick(860, 490, 1.5, GRN, io(p(t, f + .8, .25))) + art + crop(t, n, f);
// the crop at the foot of the page grows from page to page
const crop = (t, n, f) => ln([[80, 1530], [540, 1524], [1000, 1530]], BRN, 12) + Array.from({ length: 11 }, (_, i) => { const x = 130 + i * 82, hh = (n * 42 - 26 + h(i) * 16) * (n === 1 ? pop(p(t, f + .3 + i * .05, .4)) : 1), sw = Math.sin(t * 2.4 + i * .7) * hh * .1; if (hh < 2) return '';
  let q = ln([[x, 1526], [x + sw * .4, 1526 - hh * .5], [x + sw, 1526 - hh]], GRN, 8) + ln([[x, 1520 - hh * .3], [x - 16, 1514 - hh * .6]], GRN, 7) + ln([[x, 1520 - hh * .4], [x + 18, 1512 - hh * .7]], GRN, 7);
  if (n > 2) q += [0, 1, 2].map(j => pen(ring(x + sw + (j % 2 ? 7 : -7), 1522 - hh - j * 13, 7, 11, 7), YEL, { w: 3, gap: 7 })).join(''); return q; }).join('');
const PG = [
  t => clock(t, 540, 520, 150, 1.6) + face(t, 540, 880, 1.25, 1, Math.sin(t * 2.2)) + T('एक मज़दूर', 540, 1215, 118, GR, p(t, -.4, .45)) + T('ग़ायब है!', 540, 1430, 150, RED, p(t, .05, .35)) + ln([[250, 1480], [540, 1494], [830, 1476]], RED, 11) + star(170, 420, 34, YEL, t * .4) + star(910, 400, 40, YEL, -t * .4) + star(880, 640, 26, YEL, t * .5) + star(190, 650, 28, YEL, -t * .5),
  t => face(t, 540, 430, .95, 0, 0) + T('रात 12 बजे', 540, 720, 96, VIO, p(t, F[1] + .3, .5)) + T('डायरी बोल उठी?!', 540, 850, 100, GR, p(t, F[1] + 1.1, .6)) + man(t, 540, 1190, 1.12, { mood: 1, talk: amp(t, 'kisan'), blanket: 1, bob: 2, armL: [-160, -40 - 20 * Math.sin(t * 14)], armR: [160, -40 + 20 * Math.sin(t * 14)] }) + [0, 1, 2].map(i => ln([[230 - i * 34, 1010 + i * 60], [180 - i * 34, 980 + i * 60]], RED, 10) + ln([[850 + i * 34, 1010 + i * 60], [900 + i * 34, 980 + i * 60]], RED, 10)).join(''),
  t => item(1, 'बीज', t, F[2], seedBag(t, 580, 980, 1.7, p(t, F[2] + .15, .6))),
  t => item(2, 'खाद', t, F[3], khaad(t, 510, 1000, 1.7, p(t, F[3] + .15, .6))),
  t => item(3, 'पानी', t, F[4], pump(t, 500, 930, 1.75, p(t, F[4] + .15, .6))),
  t => item(4, 'ट्रैक्टर', t, F[5], tractor(t, 520, 1010, 1.75, p(t, F[5] + .15, .6))),
  t => list(t) + man(t, 540, 1230, .92, { mood: 2, talk: amp(t, 'kisan'), armL: [-130, -90], armR: [130, -90 - 16 * Math.sin(t * 12)] }),
  t => who(t),
  t => tum(t),
  t => sarkar(t),
  t => pledge(t),
  t => end(t)];
function list(t) {
  let s = T('साल भर का हिसाब', 540, 330, 82, BLU);
  ['बीज', 'खाद', 'पानी', 'ट्रैक्टर'].forEach((n, i) => s += T(n, 250, 470 + i * 116, 76, GR, 1, 'start', 500) + tick(780, 446 + i * 116, 1, GRN, 1));
  const k = .5 + .5 * Math.sin(t * 9);
  return s + `<rect x="226" y="${862}" width="620" height="104" rx="16" fill="${YEL}" opacity="${f1(.25 + k * .4)}"/>` + ln([[250, 940], [440, 944], [640, 938]], GR, 6, 1, 1, '18 14') + T('?', 780, 950, 104, RED);
}
function who(t) {
  const a = L[4], q = L[5].s, t1 = W(4, 'सबसे') - .2, t2 = W(4, 'रात') - .25, t3 = W(4, 'कभी') - .2, n = io(p(t, t2, .5)), m = io(p(t, t3, .5));
  let s = field(1240), txt;
  s += g(0, mix(0, 300, n), 0, 1, sun(t, 830, 700, 74), 1 - n) + (n > 0 ? `<g opacity="${f1(n * .34)}"><rect x="58" y="600" width="966" height="940" fill="#27306e"/></g>` + g(0, mix(-400, 0, n), 0, 1, moon(830, 700, 74) + star(200, 720, 24, YEL) + star(340, 660, 20, YEL) + star(960, 860, 20, YEL)) : '');
  const look = t > q;
  // the unknown worker: only a dotted outline
  s += man(t, look ? 660 : 540, 1130, 1.12, { dash: true, col: 0, armL: n && !m ? [-150, 60] : [-105, 40], armR: m ? [140, -30] : n ? [140, 90] : [120, -60], bob: look ? 0 : 1 });
  s += T('?', look ? 660 : 540, 1108 - Math.abs(Math.sin(t * 5)) * (look ? 0 : 7), 120, RED);
  if (n && !m) s += pen([[690, 1210], [720, 1196], [800, 1400], [780, 1410]], BRN, { w: 4 }) + pen([[762, 1390], [840, 1384], [832, 1440], [770, 1440]], '#9aa3ad', { w: 4 }) + [0, 1, 2].map(i => ln([[300, 1420 + i * 32], [420, 1408 + i * 32 + Math.sin(t * 8 + i) * 8], [560, 1424 + i * 32], [690, 1410 + i * 32]], SKY, 12)).join('');
  if (!n && t > t1) s += ln([[680, 1040], [700, 1380]], BRN, 13) + pen([[660, 1050], [700, 1020], [780, 1070], [700, 1062]], '#9aa3ad', { w: 4 });
  if (m && !look) s += `<g opacity="${f1(m)}">${ln([[690, 1060], [760, 1044], [810, 1062]], GR, 8, 1, 1, '16 13')}${T('₹0', 850, 1060, 92, RED)}</g>`;
  if (look) s += man(t, 300, 1190, .98, { mood: 1, talk: amp(t, 'kisan'), armL: [-90, 90], armR: [120, -20 + Math.sin(t * 7) * 10] });
  if (t < t1) txt = [['और वो', 86, GR, a.s], ['मज़दूर?', 132, RED, a.s + .3]];
  else if (!n) txt = [['सबसे पहले', 112, ORG, t1], ['खेत पहुँचा', 100, GR, t1 + .5]];
  else if (!m) txt = [['रात में', 104, YEL, t2], ['पानी लगाया', 112, BLU, t2 + .4]];
  else if (!look) txt = [['पैसे कभी', 104, GR, t3], ['नहीं माँगे', 118, RED, t3 + .5]];
  else txt = [['इतना सीधा?', 104, GR, q], ['कौन है वो?', 126, RED, q + 1.7]];
  s = `<rect x="58" y="240" width="0" height="0"/>` + s;
  return s + txt.map((v, i) => T(v[0], 540, 370 + i * 148, v[1], v[2] === YEL ? VIO : v[2], p(t, v[3], .4))).join('');
}
function tum(t) {
  const a = L[6].s, b = W(6, 'और') - .1, k = io(p(t, a - .2, .75)), f = io(p(t, b, .5)), f2 = io(p(t, b + .5, .5));
  let s = field(1330) + (k > .4 ? sun(t, 540, 910, 20 + 120 * k) : '');
  if (k < 1) s += man(t, 540, 1080, 1.3, { dash: true, col: 0, bob: 0 });
  s += man(t, mix(540, 500, f), 1080, mix(1.3, 1.14, f), { col: k, mood: 2, bob: k, armL: [-130, -60], armR: [130, -60] }).replace(/^<g/, `<g data-k="1"`);
  if (f) s += woman(t, 220, 1130, 1.02, f);
  if (f2) s += kid(t, 800, 1230, 1.05, f2);
  return s + T('तुम!', 540, 440, 240, RED, p(t, a, .22)) + T('और तुम्हारा परिवार', 540, 620, 92, GR, p(t, b, .7));
}
function sarkar(t) {
  const a = L[7].s, hh = W(7, 'घर') - .1, k = io(p(t, hh, .5)), q = [['बीज', GRN], ['खाद', BLU], ['पानी', SKY], ['मशीन', ORG]];
  let s = T('फ़सल की असली लागत', 540, 360, 88, GR, p(t, a - .1, .5));
  q.forEach((v, i) => { const x = i % 2 ? 745 : 335, y = 520 + (i >> 1) * 170, z = pop(p(t, a + .15 + i * .22, .35)); if (z) s += g(x, y, (i % 2 ? 1 : -1) * 1.5, z, pen(box(-170, -62, 340, 124, 22), v[1], { gap: 15, tint: .3, w: 5 }) + `<rect x="-118" y="-44" width="236" height="88" rx="20" fill="#fffdf5"/><text y="24" font-size="70" font-weight="700" fill="${GR}" text-anchor="middle">${v[0]}</text>`); });
  s += T('+', 540, 635, 110, RED, p(t, a + 1.1, .2));
  if (k) s += g(540, 930, Math.sin(t * 5) * 1.4, pop(k), pen(box(-370, -92, 740, 184, 26), RED, { gap: 17, tint: .4, w: 8 }) + `<rect x="-318" y="-62" width="636" height="124" rx="24" fill="#fffdf5"/><text y="32" font-size="92" font-weight="700" fill="${RED}" text-anchor="middle">घर की मेहनत</text>`);
  s += man(t, 330, 1220, .84, { mood: 2, armR: [118, -110] }) + woman(t, 560, 1240, .8, 1) + kid(t, 760, 1290, .86, 1);
  return s + `<rect x="${230}" y="1484" width="620" height="60" rx="14" fill="#fffdf5"/>` + T('सरकार भी जोड़ती है · स्रोत: PIB, MSP की लागत', 540, 1526, 36, GR, 1, 'middle', 500);
}
function pledge(t) {
  const a = L[8].s, k1 = p(t, a + .05, .6), k2 = p(t, W(8, 'मेरी') - .1, 1);
  let s = T('नया साल 2027', 540, 380, 116, VIO) + ln([[230, 408], [540, 420], [850, 404]], VIO, 8);
  s += T('पहली लाइन:', 130, 560, 76, GR, k1, 'start', 500) + T('मेरी अपनी', 540, 740, 150, RED, cl(k2 * 2)) + T('मज़दूरी', 540, 920, 170, RED, cl(k2 * 2 - 1)) + ln([[220, 962], [540, 976], [860, 958]], RED, 10);
  for (let i = 0; i < 4; i++) { const q = (t * .8 + i * .27) % 1, x = [180, 890, 230, 880][i], y = [1120, 1090, 1380, 1360][i], c = [YEL, PNK, GRN, BLU][i]; for (let j = 0; j < 10; j++) { const an = j * .6283; s += ln([[x + Math.cos(an) * 90 * q, y + Math.sin(an) * 90 * q], [x + Math.cos(an) * (30 + 100 * q), y + Math.sin(an) * (30 + 100 * q)]], c, 10, f1(1 - q * q)); } }
  return s + man(t, 540, 1240, .98, { mood: 2, talk: amp(t, 'kisan'), bob: 3, armL: [-130, -110], armR: [130, -110] });
}
function end(t) {
  const a = L[9].s, u = pop(p(t, W(9, 'खोलो') - .1, .4)), til = Math.sin(t * 1.9) * 11, mu = W(9, 'मुनाफ़ा') - .1, gh = W(9, 'घाटा') - .15;
  let s = T('मज़दूरी जोड़कर', 540, 350, 100, GR, p(t, a, .5));
  const r = til * Math.PI / 180, X = 300 * Math.cos(r), Y = 300 * Math.sin(r);
  const pan = (x, y, w, c, k) => k ? g(x, y, 0, pop(k), ln([[0, -90], [-110, 0]], GR, 6) + ln([[0, -90], [110, 0]], GR, 6) + pen([[-150, 0], [150, 0], [130, 92], [-130, 92]], c, { soft: .3, gap: 13, tint: .5 }) + `<rect x="-114" y="12" width="228" height="68" rx="14" fill="#fffdf5"/><text y="66" font-size="${w.length > 5 ? 62 : 70}" font-weight="700" fill="${c}" text-anchor="middle">${w}</text>`) : '';
  s += ln([[540, 520], [540, 860]], BRN, 18) + pen([[440, 880], [540, 846], [640, 880]], BRN, { soft: .4 }) + ln([[540 - X, 520 - Y], [540 + X, 520 + Y]], BRN, 16, 1, .1) + pen(ring(540, 520, 24), YEL, {}) + pan(540 - X, 612 - Y, 'मुनाफ़ा', GRN, p(t, mu, .35)) + pan(540 + X, 612 + Y, 'घाटा', RED, p(t, gh, .35)) + (t > gh - .2 ? pen(ring(540, 720, 84, 66), '#fffdf5', { gap: 26, tint: 1, w: 6 }) : '') + T('या?', 540, 744, 76, GR, p(t, gh - .2, .2));
  if (u > 0) s += g(540, 1010, Math.sin(t * 3) * .6, u, pen(box(-460, -76, 920, 152, 30), YEL, { gap: 16, w: 9 }) + `<rect x="-436" y="-52" width="872" height="104" rx="20" fill="#fffdf5"/><text y="34" font-size="98" font-weight="700" font-family="Arial,Liberation Sans,sans-serif" text-anchor="middle" fill="${BLU}">taazabhav.com/10</text>`);
  s += man(t, 270, 1330, .74, { armR: [130, -120 + Math.sin(t * 8) * 14], mood: 2 }) + (u > 0 ? T('अपना हिसाब', 690, 1200, 78, RED, p(t, W(9, 'ताज़ा'), .4)) + T('देखो', 690, 1300, 78, RED, p(t, W(9, 'ताज़ा') + .3, .3)) : '');
  return s + g(700, 1440, 0, .42, face(t, 0, 0, 1, 0, -1)) ;
}
// ---------- paper, spiral, desk
const X0 = 50, X1 = 1030, Y0 = 196, Y1 = 1580;
const paper = (inside, dark = 0) => { let s = `<path d="M${X0} ${Y0}H${X1}V${Y1 - 20}Q${X1} ${Y1} ${X1 - 24} ${Y1}H${X0 + 14}Q${X0} ${Y1} ${X0} ${Y1 - 20}Z" fill="#fffdf5"/>`;
  for (let y = Y0 + 96; y < Y1 - 10; y += 58) s += `<path d="M${X0} ${y}H${X1}" stroke="#a9cbe6" stroke-width="2.5" opacity=".65"/>`;
  return s + `<path d="M${X0 + 58} ${Y0}V${Y1}" stroke="#ef9a9a" stroke-width="3" opacity=".7"/>` + inside + (dark ? `<path d="M${X0} ${Y0}H${X1}V${Y1}H${X0}Z" fill="#20243f" opacity="${dark.toFixed(2)}"/>` : ''); };
function pencil(x, y, r, c, len) { return g(x, y, r, 1, `<rect x="0" y="-17" width="${len}" height="34" fill="${c}"/><rect x="0" y="-17" width="${len}" height="11" fill="#fff" opacity=".28"/><rect x="0" y="7" width="${len}" height="10" fill="#000" opacity=".16"/><path d="M${len} -17L${len + 52} 0L${len} 17Z" fill="#f0cfa0"/><path d="M${len + 35} -6L${len + 52} 0L${len + 35} 6Z" fill="${c}"/><rect x="-26" y="-17" width="26" height="34" rx="8" fill="#e9e4da"/>`); }
function frame(t) {
  id = 0; B = Math.floor(t * 6);
  let i = 0; while (i + 1 < F.length && t >= F[i + 1]) i++;
  const D = .42, k = i ? p(t, F[i], D) : 1, zoom = i === 0 ? mix(1.05, 1, io(p(t, 0, 3))) : 1;
  let s = `<rect width="1080" height="1920" fill="#4a3038"/>`;
  for (let j = 0; j < 9; j++) s += `<path d="M0 ${j * 220 + 30}Q540 ${j * 220 + 60 + h(j) * 40} 1080 ${j * 220 + 20}" stroke="#3a242c" stroke-width="7" fill="none"/>` + `<path d="M0 ${j * 220 + 130}Q500 ${j * 220 + 100} 1080 ${j * 220 + 150}" stroke="#573a42" stroke-width="4" fill="none"/>`;
  s += `<defs><radialGradient id="lamp" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#120d24" stop-opacity=".6"/></radialGradient><linearGradient id="crl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d8791"/><stop offset="1" stop-color="#e8e2d6"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#lamp)"/>`;
  const hop = Math.sin(k * 3.1416) * (i ? 26 : 0);
  s += pencil(70, 1700 - hop, -5 + hop * .15, RED, 330) + pencil(560, 1690 - hop * .6, 6 - hop * .2, GRN, 300) + pencil(180, 1800 - hop * .8, 3 + hop * .1, YEL, 380) + pencil(690, 1816 - hop, -7 + hop * .2, BLU, 260);
  let b = `<rect x="${X0 + 14}" y="${Y0 + 16}" width="980" height="1392" rx="10" fill="#1a1020" opacity=".45"/><rect x="${X0 + 8}" y="${Y0}" width="982" height="${Y1 - Y0 + 14}" rx="12" fill="#c9c2b2"/><rect x="${X0 + 4}" y="${Y0}" width="980" height="${Y1 - Y0 + 7}" rx="12" fill="#ece6d8"/>`;
  b += paper(PG[i](t), k < 1 ? .3 * (1 - k) : 0);
  if (k < 1) { // the old page swings up over the rings
    const e = io(k) * Math.PI, c = Math.cos(e);
    if (c > .02) b += `<g transform="translate(0 ${Y0}) scale(1 ${c.toFixed(4)}) translate(0 ${-Y0})">${paper(PG[i - 1](F[i]), .42 * (1 - c))}</g>` + `<path d="M${X0} ${f1(Y0 + (Y1 - Y0) * c - 2)}Q540 ${f1(Y0 + (Y1 - Y0) * c + 70 * Math.sin(e))} ${X1} ${f1(Y0 + (Y1 - Y0) * c - 2)}Z" fill="url(#crl)"/>`;
    else if (c < -.02) { const q = Y0 + (Y1 - Y0) * c * .9; b += `<path d="M${X0} ${Y0}L${X0 - 20 * -c} ${f1(q)}Q540 ${f1(q - 40)} ${X1 + 20 * -c} ${f1(q)}L${X1} ${Y0}Z" fill="#efe9dc" opacity="${f1(cl((1 - k) * 4))}"/>`; }
  }
  for (let j = 0; j < 17; j++) { const x = X0 + 42 + j * 56; b += `<circle cx="${x}" cy="${Y0 + 26}" r="11" fill="#3a242c"/><path d="M${x - 6} ${Y0 + 26}C${x - 26} ${Y0 - 40} ${x + 20} ${Y0 - 44} ${x + 2} ${Y0 + 24}" fill="none" stroke="#6b7280" stroke-width="9" stroke-linecap="round"/><path d="M${x - 8} ${Y0 + 10}C${x - 20} ${Y0 - 32} ${x + 8} ${Y0 - 38} ${x + 6} ${Y0 - 4}" fill="none" stroke="#e5e7eb" stroke-width="3"/>`; }
  return s + g(540, 900, 0, zoom, `<g transform="translate(-540 -900)">${b}</g>`);
}
