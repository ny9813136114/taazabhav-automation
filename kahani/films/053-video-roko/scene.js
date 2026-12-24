// A pause-the-video game. The background and the card's paper never change brightness; only the words and the icon do.
// Every frame shows exactly one finished card: a card has no entrance, so a pause can never catch a half-drawn one.
const K = '#20123a', Y = '#ffc93c', G = '#3fb56a', O = '#f58a3c', B = '#5b9bf0', W = '#fffaf0', P = '#ef8fb4', FPS = 24;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), prog = (t, a, d) => clamp((t - a) / d), ease = x => 1 - (1 - x) ** 3;
const p = (d, f = 'none', w = 10, s = K) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const c = (x, y, r, f = 'none', w = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`;
const r = (x, y, w, h, q, f, sw = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" stroke="${K}" stroke-width="${sw}"/>`;
const g = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${b}</g>`;
const tx = (x, y, z, s, f = K, e = '') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" text-anchor="middle" fill="${f}" ${e}>${s}</text>`;
const leaf = (f = G) => p('M0 150 C-120 90 -120 -60 0 -160 C120 -60 120 90 0 150Z', f) + p('M0 190V-90M0 90L-55 45M0 90L55 45M0 20L-55 -25M0 20L55 -25', 'none', 8);
const cup = p('M95 -20 q85 0 70 65 q-12 50 -88 45', 'none', 22) + p('M95 -20 q85 0 70 65 q-12 50 -88 45', 'none', 6, W) + p('M-120 -55 H105 L80 125 Q75 145 50 145 H-65 Q-90 145 -95 125Z', O) + p('M-112 -10 L-92 118 Q-88 128 -70 128 H-10 Q-60 100 -70 -10Z', W, 0) + p('M-120 -55 H105', 'none', 16) + p('M-150 172 H140', 'none', 18) + p('M-60 -95 q-28 -35 0 -65 q22 -26 0 -40 M0 -95 q-28 -35 0 -65 q22 -26 0 -40 M60 -95 q-28 -35 0 -65 q22 -26 0 -40', 'none', 10);
const CARDS = [
  ['औज़ार धोकर', 'सुखाकर रखो', p('M-20 40 L-62 178 Q-50 200 -22 188 L22 60Z', O) + p('M-24 48 C-150 -40 -60 -190 90 -170 C150 -160 185 -120 190 -70 C130 -135 20 -140 5 -50 Q0 0 26 62Z', W) + p('M100 60 q-38 55 0 75 q38 -20 0 -75Z M155 -10 q-28 42 0 58 q28 -16 0 -58Z', B, 8)],
  ['खाद-बीज की', 'रसीद सँभालो', p('M-115 -175 H115 V175 L77 145 L38 175 L0 145 L-38 175 L-77 145 L-115 175Z', W) + p('M-75 -120 H75', 'none', 18) + p('M-75 -65 H15M-75 -20 H15M-75 25 H15M50 -65 H75M50 -20 H75M50 25 H75', 'none', 9) + p('M-30 92 L0 118 L62 62', 'none', 18, G)],
  ['KVK का नंबर', 'फ़ोन में सेव करो', r(-98, -185, 196, 370, 30, K) + r(-80, -145, 160, 280, 8, W, 0) + c(0, -70, 42, Y, 8) + p('M-62 40 q62 -80 124 0Z', G, 8) + r(-60, 68, 120, 44, 22, G, 6) + p('M-18 90 L-4 102 L22 78', 'none', 9, W) + c(0, 160, 7, W, 0)],
  ['मेड़ पर एक', 'चक्कर लगाओ', p('M-185 30 L0 -70 L185 30 L0 130Z', G) + p('M-120 30 L0 -35 L120 30 L0 95Z', Y, 7) + p('M-60 30 L30 -18M-28 47 L62 -1M4 64 L94 16', 'none', 6) + p('M-150 95 L0 176 L160 90', 'none', 9) + p('M128 78 L165 88 L152 124', 'none', 9) + [[-120, -90], [-60, -128], [10, -150], [84, -124]].map(([x, y], i) => g(x, y, .5, 62 + i * 22, p('M-24 -45 q24 -36 48 0 q8 50 -10 70 q-18 12 -30 -4 q-14 -30 -8 -66Z M-10 52 q14 -10 28 0 v22 q-14 14 -28 0Z', O, 12))).join('')],
  ['दस पत्ते', 'पलटकर देखो', g(-52, 5, .86, -24, leaf()) + g(78, 20, .72, 30, leaf('#9bd49a') + c(-30, 40, 12, O, 6) + c(28, -30, 12, O, 6) + c(22, 70, 10, O, 6)) + p('M-70 -178 Q20 -220 105 -160 M72 -186 L108 -158 L72 -130', 'none', 12)],
  ['पाइप का', 'रिसाव ढूँढो', r(-190, -75, 380, 92, 6, B) + r(-52, -98, 104, 138, 12, Y) + p('M-160 -48 H-80M80 -48 H160', 'none', 9, W) + p('M0 62 q-34 48 0 66 q34 -18 0 -66Z', B, 9) + p('M-70 78 q-24 34 0 48 q24 -14 0 -48Z M70 78 q-24 34 0 48 q24 -14 0 -48Z', B, 8) + p('M-130 172 q130 -40 260 0', 'none', 12)],
  ['बीज सूखी', 'जगह पर रखो', p('M-95 -95 Q-150 40 -128 150 Q0 185 128 150 Q150 40 95 -95Z', Y) + p('M-95 -95 Q-120 -150 -78 -172 Q0 -140 78 -172 Q120 -150 95 -95 Q0 -70 -95 -95Z', O) + [[-45, 40, -20], [40, 25, 25], [0, 95, 0], [-62, 108, 30], [64, 100, -25]].map(([x, y, a]) => g(x, y, 1, a, p('M0 -26 q24 26 0 52 q-24 -26 0 -52Z', W, 7))).join('')],
  ['दिन का ख़र्च', 'डायरी में लिखो', r(-130, -165, 250, 330, 16, B) + r(-100, -165, 220, 330, 10, W, 8) + p('M-60 -100 H85M-60 -45 H85M-60 10 H40M-60 65 H20', 'none', 8) + [-120, -60, 0, 60, 120].map(y => c(-114, y, 12, Y, 6)).join('') + g(98, 70, 1, 38, p('M-18 -140 H18 V60 L0 100 L-18 60Z', Y) + p('M-18 60 H18', 'none', 8))],
  ['खेत की एक', 'फ़ोटो खींचो', p('M-60 -100 L-38 -145 H38 L60 -100Z', O) + r(-175, -100, 350, 240, 28, W) + c(0, 20, 82, B) + c(0, 20, 48, K, 0) + p('M-24 8 q8 -26 32 -28', 'none', 10, W) + r(105, -72, 42, 30, 6, Y, 7)],
  ['चाय पियो,', 'फिर सोचो', cup],
  ['भैंस को पाँच', 'मिनट सहलाओ', p('M-70 -70 Q-190 -60 -182 -160 Q-140 -120 -60 -125 M70 -70 Q190 -60 182 -160 Q140 -120 60 -125', '#cfc6da') + p('M-85 -40 L-172 -18 Q-150 30 -88 12Z M85 -40 L172 -18 Q150 30 88 12Z', '#75658c') + p('M-95 -90 Q0 -160 95 -90 Q100 20 72 90 Q66 165 0 168 Q-66 165 -72 90 Q-100 20 -95 -90Z', '#75658c') + p('M-68 95 Q0 60 68 95 Q70 160 0 162 Q-70 160 -68 95Z', '#cfc6da', 8) + c(-26, 112, 8, K, 0) + c(26, 112, 8, K, 0) + p('M-68 -15 q20 22 42 0 M26 -15 q22 22 42 0', 'none', 9) + p('M-22 138 q22 16 44 0', 'none', 7)],
  ['माँ से उनका', 'हाल पूछो', p('M0 150 C-190 30 -185 -130 -85 -135 Q-25 -135 0 -75 Q25 -135 85 -135 C185 -130 190 30 0 150Z', P) + p('M-60 -15 q18 -24 36 0M24 -15 q18 -24 36 0', 'none', 10) + p('M-44 30 q44 48 88 0', 'none', 10) + c(0, -52, 11, '#c84a6e', 0)],
  ['दस मिनट', 'कमर सीधी करो', p('M-180 60 H180M-165 60 V150M165 60 V150', 'none', 20) + p('M-180 60 H180M-165 60 V150M165 60 V150', 'none', 6, O) + p('M-140 60 L-110 92 L-80 60 L-50 92 L-20 60 L10 92 L40 60 L70 92 L100 60 L130 92 L150 60', 'none', 7) + c(-122, -2, 40, '#c98d5e') + p('M-80 28 Q-70 -30 0 -25 L150 8 Q170 28 150 38 H-80Z', G) + p('M-136 -4 q8 8 16 0', 'none', 6) + tx(-60, -80, 70, 'Z') + tx(0, -122, 92, 'Z') + tx(76, -160, 112, 'Z')],
  ['टोपी या गमछा', 'साथ रखो', p('M-190 60 Q0 -10 190 60 Q150 125 0 125 Q-150 125 -190 60Z', Y) + p('M-102 48 Q-95 -115 0 -115 Q95 -115 102 48 Q0 88 -102 48Z', Y) + p('M-102 48 Q-104 20 -98 -5 Q0 38 98 -5 Q104 20 102 48 Q0 88 -102 48Z', O, 8) + p('M-60 -50 Q0 -20 60 -50M-150 78 Q0 118 150 78', 'none', 6)],
  ['पानी की बोतल', 'साथ ले जाओ', r(-34, -190, 68, 46, 8, O) + p('M-40 -144 H40 V-112 Q80 -90 80 -50 V150 Q80 180 50 180 H-50 Q-80 180 -80 150 V-50 Q-80 -90 -40 -112Z', W) + p('M-75 -10 q38 -26 75 0 t75 0 V148 Q75 175 48 175 H-48 Q-75 175 -75 148Z', B, 0) + p('M-80 -50 V150 Q-80 180 -50 180 H50 Q80 180 80 150 V-50', 'none') + p('M-48 40 V110', 'none', 10, W)],
  ['बच्चों को खेत', 'की सैर कराओ', p('M-170 140 Q0 95 170 140 V170 H-170Z', G) + p('M55 130 V10', 'none', 12) + p('M55 40 Q5 30 0 -20 Q55 -15 55 40Z M55 20 Q60 -45 120 -50 Q120 10 55 20Z', '#8fd08c', 9) + c(-70, -55, 46, '#c98d5e') + p('M-116 -60 Q-110 -118 -65 -112 Q-22 -110 -24 -62 Q-70 -92 -116 -60Z', K, 6) + p('M-105 0 H-35 L-22 130 H-118Z', P) + p('M-38 22 L20 55', 'none', 16) + p('M-84 -46 v3M-56 -46 v3', 'none', 10) + p('M-84 -28 q14 13 28 0', 'none', 6) + c(120, -140, 34, Y)]
];
// Which card stands on which frame.
const SLOT = [];
function round(from, list, holds) { let f = from; for (let i = 0; i < holds.length; i++) for (let k = 0; k < holds[i]; k++) SLOT[f++] = list(i); return f; }
const twos = n => Array(n).fill(2);
const end1 = round(82, i => [0, 4, 8, 2, 6, 1, 5, 3, 7][(i * (1 + (i / 9 | 0) % 2 * 3) + (i / 9 | 0) * 2) % 9], [12, 8, 6, 4, 3, 3, ...twos(43)]);
const R2 = 266, H2 = [8, 6, 4, 3, 3, ...twos(26), 3, 4, 5, 6];
const end2 = round(R2, i => i === H2.length - 1 ? 14 : [10, 13, 9, 15, 11, 14, 12][(i * (1 + (i / 7 | 0) % 3)) % 7], H2);
const card = n => c(540, 640, 232, '#c5e6dd', 0) + g(540, 640, 1.02, 0, CARDS[n][2]) + tx(540, 1048, CARDS[n][0].length > 12 ? 92 : 100, CARDS[n][0]) + tx(540, 1180, CARDS[n][1].length > 14 ? 88 : 100, CARDS[n][1])
  + r(225, 372, 118, 92, 20, Y, 8) + tx(284, 442, 68, n + 1, K, 'style="font-family:Arial"');
const pauseIcon = (x, y, s) => g(x, y, s, 0, c(0, 0, 150, Y, 14) + r(-62, -72, 42, 144, 8, K, 0) + r(20, -72, 42, 144, 8, K, 0));
let dots = '';
for (let y = 0; y < 40; y++) for (let x = 0; x < 23; x++) { const d = Math.hypot(x * 50 + (y % 2) * 25 - 540, y * 50 - 820) / 1100; dots += `<circle cx="${x * 50 + (y % 2) * 25}" cy="${y * 50}" r="${(3 + 15 * d).toFixed(1)}"/>`; }
const BACK = `<rect width="1080" height="1920" fill="#ffd34d"/><g fill="#f9b233">${dots}</g>` + p('M540 900 L180 1990 H330 L540 1300 L750 1990 H900Z', '#7a4fc0', 14);
const SEC = ['#1f8f8a', '#8659c9', '#c2569a'], sectors = [...Array(12)].map((_, i) => { const a = i * Math.PI / 6, b = a + Math.PI / 6, q = x => `${(600 * Math.cos(x)).toFixed(1)} ${(600 * Math.sin(x)).toFixed(1)}`; return `<path d="M0 0L${q(a)}A600 600 0 0 1 ${q(b)}Z" fill="${SEC[i % 3]}"/>` + c(566 * Math.cos(a), 566 * Math.sin(a), 15, Y, 6); }).join('') + c(0, 0, 600, 'none', 18);
// Wheel speed in degrees a second: slow while people talk, quick (one segment a third of a second) while cards run.
const E1 = end1 / FPS, S2 = R2 / FPS, E2 = end2 / FPS, ANG = [0];
for (let i = 1; i < 24 * 24; i++) { const t = i / 24, fast = Math.max(prog(t, 3.1, .5) * (1 - prog(t, E1 - .1, .5)), prog(t, S2 - .3, .5) * (1 - prog(t, E2 - .8, 1.2))); ANG[i] = ANG[i - 1] + (10 + 75 * fast) / 24; }
const pill = (y, s, z, w, f = K, k = W) => r(540 - w / 2, y - 55, w, 110, 55, f, 8) + tx(540, y + z * .33, z, s, k);
function frame(t) {
  const n = Math.round(t * FPS), slot = SLOT[n], beat = Math.abs(Math.sin(Math.PI * t * 59 / 30)) ** 3;
  let head, body, hint = pill(1450, 'टैप करो या दबाकर रखो', 58, 700, '#fffaf0', K);
  if (slot !== undefined) { head = pill(205, n < R2 ? 'रोको! रोको!' : 'अब रोको!', 74, 480); body = card(slot); }
  else if (n < 82) {
    const w = i => LINES[0].words[i] ? LINES[0].words[i][0] : 0, k = i => t >= w(i) - .12, pop = .96 + .05 * beat;
    head = pill(205, 'पॉज़ वाला खेल', 68, 480);
    body = pauseIcon(540, 560, 1.05 * pop) + tx(540, 880, 128, 'वीडियो रोको!') + (k(2) ? tx(540, 1050, 92, 'जो कार्ड आए,') : '') + (k(5) ? tx(540, 1190, 88, 'वही आज का काम') : '');
  } else if (n < R2) { head = pill(205, 'दूसरा मौका', 68, 480); body = pauseIcon(540, 590, 1.05 * (.96 + .05 * beat)) + tx(540, 930, 124, 'चूक गए?') + (t > LINES[1].words[2][0] - .12 ? tx(540, 1110, 100, 'एक मौका और!') : ''); }
  else if (t < LINES[3].s - .1) { head = pill(205, 'नहीं रोका? तो…', 70, 560); body = card(9); }
  else {
    head = pill(205, 'क्या आया?', 80, 480); hint = '';
    body = CARDS.map((k, i) => { const x = 287 + i % 4 * 169, y = 470 + (i / 4 | 0) * 190; return c(x, y, 74, '#c5e6dd', 0) + g(x, y, .31 * (1 + .1 * Math.max(0, Math.sin(t * 5 - i * .55)) ** 6), 0, k[2]) + r(x - 76, y - 82, 58, 46, 12, Y, 4) + tx(x - 47, y - 47, 34, i + 1, K, 'style="font-family:Arial"'); }).join('')
      + tx(540, 1235, 76, 'नंबर कमेंट में लिखो');
    if (t >= 20.9) hint = r(300, 1395, 480, 92, 46, '#fffaf0', 6) + tx(540, 1457, 52, 'taazabhav.com', K, 'style="font-family:Arial"');
  }
  return BACK + g(540, 820, 1, ANG[Math.min(n, ANG.length - 1)], sectors) + r(202, 352, 700, 960, 46, '#20123a55', 0) + r(190, 340, 700, 960, 46, W, 14) + body + head + p('M505 268 H575 L540 330Z', O, 9) + hint;
}
if (typeof window !== 'undefined') window.SLOT = SLOT;
