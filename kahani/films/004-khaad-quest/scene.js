// "खाद क्वेस्ट": an 8-bit game. Every picture sits on a 12-pixel grid and moves 8 times a second; only the text is smooth.
const U = 12, L = LINES, F = (x, y, w, h, c) => `<rect x="${x * U}" y="${y * U}" width="${w * U + .5}" height="${h * U + .5}" fill="${c}"/>`;
const K = { k: '#1a1c2c', w: '#f4f4f4', r: '#e43b44', o: '#f77622', y: '#fee761', g: '#3e8948', G: '#63c74d', b: '#0099db', B: '#124e89', s: '#c28569', S: '#8a4836', p: '#68386c', P: '#b55088', a: '#8b9bb4', d: '#3a4466', c: '#2ce8f5', t: '#ead4aa', T: '#b86f50' };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), fl = Math.floor;
const W = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const talking = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) && (VOICE[fl(t * 24)] || 0) > .3;
// a sprite: rows of letters, '.' = empty; runs of one colour become one rect
const spr = (rows, x, y, n = 1, flip = false) => rows.map((r, j) => { let s = '', i = 0; const R = flip ? [...r].reverse().join('') : r;
  while (i < R.length) { let e = i; while (R[e] === R[i]) e++; if (R[i] !== '.') s += F(x + i * n, y + j * n, (e - i) * n, n, K[R[i]]); i = e; } return s; }).join('');
const HEAD = ['...rrrrrr...', '..rroorrrrr.', '.rrrrrrooorr', '.rroooorrrrr', '..kssssssk.r', '..kswkswks.r', '..sswksws..r', '..ssssssss..', '..skkkkkks..'];
const TALK = [...HEAD.slice(0, 8), '..skrrrrks..'];
const BODY = ['..wwwwwwww..', '.wwwwwwwwww.', 'sswwwwwwwwss', 'ss.wwwwww.ss', '...wwwwww...'];
const LEGS = [['...ww..ww...', '...ww..ww...', '..kkk..kkk..'], ['..www...ww..', '.ww......ww.', '.kk......kkk'], ['....wwww....', '....wwww....', '...kkkkk....']];
const hero = (t, x, y, run) => spr([...(talking(t, 'hero') ? TALK : HEAD), ...BODY, ...LEGS[run ? 1 + fl(t * 8) % 2 : 0]], x, y, 2);
const BOSS = (m, hurt) => { const c = hurt ? 'w' : 'p', d = hurt ? 'w' : 'P'; return ['..y...yy...y....', '..yy.yyyy.yy....', '..yyyyyyyyyy....', `...${c}${c}${c}${c}${c}${c}${c}${c}.....`, `..${c}ss${'ss'}ssss${c}....`, '..skksssskks....', '..swkssskwss....', '..ssssSSssss....', '..skkkkkkkks....', m ? '..skrrrrrrks....' : '..ssskkkksss....', '...ssssssss.....',
  `..${d}${d}${d}yyyy${d}${d}${d}....`, `.${d}${d}${d}${d}${d}yy${d}${d}${d}${d}${d}...`, `${d}${d}${d}${d}${d}${d}yy${d}${d}${d}${d}${d}${d}..`, `ss${d}${d}${d}${d}yy${d}${d}${d}${d}ss..`, `ss${d}${d}${d}${d}${d}${d}${d}${d}${d}${d}ss..`, `..${d}${d}${d}${d}${d}${d}${d}${d}${d}${d}....`, '...dddd.dddd....', '...dddd.dddd....', '..kkkk..kkkk....']; };
const BOTTLE = ['..rr..', '..ww..', '.GGGG.', '.GwwG.', '.GkkG.', '.GwwG.', '.GGGG.'];
const HEART = ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], EMPTY = HEART.map(r => r.replace(/[rw]/g, 'd'));
const bag = (x, y, n, c, name, kg) => spr(['.tttttttttt.', 'tTTTTTTTTTTt', ...Array(12).fill('tttttttttttt'), '.tttttttttt.'], x, y, n) + F(x + 1 * n, y + 4 * n, 10 * n, 8 * n, K[c]) + T(name, (x + 6 * n) * U, (y + 7.6 * n) * U, 21 * n, K.w) + T(kg, (x + 6 * n) * U, (y + 10.8 * n) * U, 17 * n, K.y);
const T = (s, x, y, z, c, e = 'text-anchor="middle"', w = 800) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${c}" ${e}>${s}</text>`;
const TS = (s, x, y, z, c, sh = K.k) => T(s, x + z * .07, y + z * .07, z, sh) + T(s, x, y, z, c);

const world = (t, move, mood) => { const q = fl(t * 8), off = move * q, sky = mood ? ['#3a2147', '#5a2b5e', '#8d3b62'] : ['#0099db', '#2cb4ea', '#7fdcf5']; let s = '';
  sky.forEach((c, i) => s += F(0, i * 38, 90, 40, c));
  s += F(70, 50, 8, 8, K.y) + F(69, 52, 10, 4, K.y) + F(72, 49, 4, 10, K.y);
  for (let i = 0; i < 5; i++) { const x = ((i * 31 - fl(off / 4)) % 120 + 120) % 120 - 16, y = 56 + i * 11 % 17; s += F(x, y, 12, 3, K.w) + F(x + 3, y - 2, 6, 2, K.w); }
  for (let i = 0; i < 16; i++) { const x = ((i * 8 - fl(off / 2)) % 128 + 128) % 128 - 16, h = 8 + (i * 5 % 9); s += F(x, 122 - h, 8, h + 4, mood ? '#4b2a52' : K.g); }
  for (let i = 0; i < 24; i++) { const x = ((i * 5 - off) % 120 + 120) % 120 - 12; s += F(x + 1, 116, 1, 8, K.T) + F(x, 113 + (q + i) % 2, 3, 4, K.y); }
  s += F(0, 124, 90, 36, K.T) + F(0, 124, 90, 2, K.G) + F(0, 126, 90, 1, K.g);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = ((i * 14 + r * 7 - off) % 126 + 126) % 126 - 18; s += F(x, 130 + r * 7, 12, 1, K.S) + F(x + 12, 130 + r * 7, 1, 6, K.S); }
  return s; };
const shop = (x, t) => F(x, 84, 40, 40, '#5d3a4a') + F(x - 2, 80, 44, 4, K.S) + [...Array(11)].map((_, i) => F(x - 2 + i * 4, 84, 4, 6, i % 2 ? K.w : K.r)).join('') + F(x + 3, 71, 34, 9, K.k) + T('खाद की दुकान', (x + 20) * U, 77.6 * U, 46, K.y);
const hud = (t, hp, boss, lvl) => F(0, 0, 90, 17, K.k) + [0, 1, 2].map(i => spr(hp > i ? HEART : EMPTY, 4 + i * 9, 8, 1)).join('') + T(lvl, 540, 170, 46, K.y) + T('बिल-चोर', 1032, 132, 34, K.w, 'text-anchor="end"') + F(66, 12, 20, 3, K.d) + F(66, 12, 20 * boss, 3, boss > .4 ? K.G : K.r);
// the talk box types itself with the voice
const box = (who, l, t, rows, name, c) => { if (t < l.s - .1 || t > l.e + .32) return ''; const words = rows.join(' ').split(' '), n = Math.ceil(words.length * cl((t - l.s) / Math.max(.4, (l.e - l.s) * .72))), y = 21; let k = 0;
  return F(4, y, 82, 27, K.k) + F(5, y + 1, 80, 25, K.w) + F(6, y + 2, 78, 23, K.k) + F(8, y - 2, 26, 6, c) + T(name, 21 * U, (y + 2.6) * U, 46, K.w) +
    rows.map((r, i) => { const ws = r.split(' ').filter(() => k++ < n).join(' '); return T(ws, 540, (y + 12.4 + i * 9) * U - (rows.length === 1 ? -50 : 0), 82, i === rows.length - 1 ? K.y : K.w); }).join(''); };
const banner = (l, t, a, b) => { if (t < l.s - .15 || t > l.e + .3) return ''; const on = fl(t * 8) % 4 !== 3 || t > l.s + .8, w = fl(90 * p(t, l.s - .15, .25)); return F(45 - w / 2, 34, w, 34, K.k) + F(45 - w / 2, 35, w, 1, K.y) + F(45 - w / 2, 66, w, 1, K.y) + (on && w > 80 ? TS(a, 540, 545, 130, K.c, K.B) + T(b, 540, 720, 84, K.w) : ''); };
const boom = (t, a, x, y, n = 30, c = 'yorwP') => { const k = (fl(t * 8) - fl(a * 8)) / 8; if (k < 0 || k > 1.1) return ''; return [...Array(n)].map((_, i) => { const an = i * 2.4, v = 14 + i * 7 % 30; return F(fl(x + Math.cos(an) * v * k), fl(y + Math.sin(an) * v * k + 30 * k * k), 2, 2, K[c[i % c.length]]); }).join(''); };
const HX = 7, HY = 90, BX = 52, BY = 84;

function frame(t) {
  const q = fl(t * 8) / 8, s = i => L[i].s, e = i => L[i].e; let o = '';
  const win = t >= s(11) - .25, intro = t < s(1) - .2;
  if (intro) { const k = p(t, .1, .4);
    o = world(t, 2, 0) + hero(t, 32, 90, true) + spr(BOTTLE, 70, 110 - (fl(t * 8) % 2), 2);
    o += TS('खाद', 540, 440 * k, 250, K.y, K.r) + TS('क्वेस्ट', 540, 680 * k, 210, K.w, K.B) + (t > W(0, 'मिशन') ? F(6, 63, 78, 11, K.k) + T('मिशन: सही दाम पर खाद', 540, 838, 60, K.c) : '') + (fl(t * 4) % 2 ? T('▶ START', 540, 985, 60, K.w) : '');
    return o; }
  if (win) { const k = t - s(11);
    o = world(t, 0, 0) + F(74, 62, 2, 62, K.w) + F(56, 64 + (fl(t * 4) % 2), 18, 11, K.G) + T('जीत', 65 * U, 72.4 * U, 74, K.w) + bag(47, 100, 1.6, 'g', 'यूरिया', '₹266.50') + hero(t, 14, 90 - [0, 5, 8, 5][fl(t * 8) % 4], false);
    for (let i = 0; i < 26; i++) o += F((i * 17) % 90, (fl(t * 8) * (2 + i % 3) + i * 13) % 122, 1, 2, K[['r', 'y', 'c', 'P', 'G'][i % 5]]);
    if (k < 1.5) return o + TS('आप', 540, 400, 170, K.w, K.B) + TS('जीत गए!', 540, 610, 210, K.y, K.r) + boom(t, s(11), 45, 50, 40);
    o += F(4, 9, 82, 52, K.k) + F(5, 10, 80, 50, K.w) + F(6, 11, 78, 48, K.k) + T('आपकी दुकान किस', 540, 228, 74, K.w) + T('लेवल पर अटकी है?', 540, 316, 74, K.y);
    ['1  छपा दाम', '2  फ़ालतू सामान', '3  पक्का बिल'].forEach((x, i) => { const on = fl(t * 3) % 3 === i; o += (on ? F(8, 30 + i * 9.4, 74, 8, K.B) : '') + T((on ? '▶ ' : '   ') + x, 150, 430 + i * 113, 70, on ? K.y : K.w, 'xml:space="preserve"'); });
    return o + (t > s(11) + 2 ? F(8, 64, 42, 8, K.y) + F(4, 129, 82, 11, K.k) + F(4, 129, 82, 1, K.y) + T('कमेंट करो!', 29 * U, 70.2 * U, 70, K.k) + T('taazabhav.com/khad-rate', 540, 1648, 60, K.y) : '') + F(0, 142, 90, 5, K.k) + T('पात्र काल्पनिक · दाम: यूरिया 45 किलो, डीएपी 50 किलो', 540, 1746, 35, K.w, 'text-anchor="middle"', 500); }
  const mood = t < s(2) || t >= s(4) && t < s(5) || t >= s(7) && t < s(8) || t >= s(10);
  const hits = [W(3, 'छियासठ') + .5, e(3) - .1, e(6) - .15, s(10)], hurt = hits.some(h => t >= h && t < h + .5 && fl(t * 8) % 2), hp = t < s(1) + 1.9 ? 3 : t < s(4) + 2.7 ? 2 : 1, boss = 1 - hits.filter(h => t >= h).length * .25;
  const lvl = t < s(2) ? 'तैयार?' : t < s(5) ? 'लेवल 1' : t < s(8) ? 'लेवल 2' : 'लेवल 3';
  o = world(t, 0, mood) + shop(47, t);
  // bottles: thrown at 4, jumped over at 5 and 6
  let jump = 0; if (t > s(4) + 1 && t < s(7)) for (let i = 0; i < 6; i++) { const a = s(4) + 1.2 + i * 1.35, k = (q - a) / 1.3; if (k > 0 && k < 1.25) { const x = 52 - k * 60, low = i >= 2; o += spr(BOTTLE, fl(x), low ? 110 : fl(100 - Math.sin(k * 3) * 24), 2); if (low && k > .3 && k < .85) jump = Math.max(jump, fl(Math.sin((k - .3) / .55 * 3.14) * 26)); } }
  const hitH = t > s(1) + 1.9 && t < s(1) + 2.6 || t > s(4) + 2.6 && t < s(4) + 3.2;
  if (!(hitH && fl(t * 8) % 2)) o += hero(t, HX, HY - jump, false);
  const gone = t >= s(10) + .55, bob = talking(t, 'boss') ? fl(t * 8) % 2 : 0;
  if (!gone) o += spr(BOSS(talking(t, 'boss'), hurt), BX + (hurt ? 1 : 0), BY - bob, 2);
  if (t >= W(1, 'साढ़े') - .1 && t < s(1) + 2) { const k = p(q, W(1, 'साढ़े') - .1, .9); o += F(fl(48 - k * 34), 92, 17, 9, K.r) + T('₹350', fl(48 - k * 34) * U + 102, 99 * U, 66, K.w); }
  if (t >= s(3) && t < s(4)) { const d = t >= W(3, 'डीएपी') - .1, k = d ? W(3, 'डीएपी') - .1 : s(3), y = fl(74 + 40 * (1 - p(q, k, .3)));
    o += d ? bag(28, y, 2.1, 'S', 'DAP', '50 किलो') : bag(28, y, 2.1, 'g', 'यूरिया', '45 किलो');
    if (d ? t > W(3, 'साढ़े', 1) : t > W(3, 'दो')) o += F(24, 57, 34, 12, K.y) + F(25, 58, 32, 10, K.k) + T(d ? '₹1,350' : '₹266.50', 41 * U, 65.6 * U, 76, K.y); }
  if (t >= s(9) && t < s(10) + .5) { const n = fl(p(q, s(9) + .2, 1.6) * 26); o += F(30, 104, 18, 20, K.d) + F(32, 106, 14, 5, K.G) + [0, 1, 2, 3, 4, 5].map(i => F(33 + i % 3 * 5, 114 + fl(i / 3) * 4, 3, 2, K.a)).join('') + F(31, 103 - n, 16, n, K.w) + (n > 24 ? T('पक्का बिल', 39 * U, 84 * U, 32, K.k) + F(33, 87, 12, 1, K.a) + F(33, 90, 9, 1, K.a) + T('₹266.50', 39 * U, 97 * U, 36, K.r) : ''); }
  if (t >= s(7) && t < s(8)) o += F(62, 72, 18, 10, K.r) + T('बिल ✗', 71 * U, 79.6 * U, 64, K.w);
  hits.forEach((h, i) => o += boom(t, h, BX + 14, BY + 14, i === 3 ? 70 : 16));
  o += hud(t, hp, boss, lvl);
  o += box('boss', L[1], t, ['यूरिया?', '₹350 लगेंगे!'], 'बिल-चोर', K.p) + box('boss', L[4], t, ['साथ में ये बोतल भी', 'लेनी पड़ेगी!'], 'बिल-चोर', K.p) + box('hero', L[6], t, ['जो चाहिए,', 'सिर्फ़ वही लूँगा!'], 'किसान', K.g) + box('boss', L[7], t, ['ठीक है... पर', 'बिल नहीं मिलेगा!'], 'बिल-चोर', K.p) +
    box('hero', L[3], t, t < W(3, 'डीएपी') - .1 ? ['सरकारी दाम', '45 किलो यूरिया'] : ['और डीएपी', '50 किलो की बोरी'], 'किसान', K.g) + box('hero', L[9], t, t < W(9, 'वरना') ? ['मशीन का', 'पक्का बिल दो!'] : ['वरना शिकायत:', '1800-180-1551'], 'किसान', K.g);
  if (t >= s(10) && t < s(11) - .25) o += TS('नहीं!!', 540, 470, 200, K.r, K.k);
  return o + banner(L[2], t, 'लेवल 1', 'छपा दाम पढ़ो') + banner(L[5], t, 'लेवल 2', 'फ़ालतू सामान से बचो') + banner(L[8], t, 'लेवल 3', 'बिल माँगो');
}
