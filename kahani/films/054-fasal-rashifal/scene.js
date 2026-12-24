// A deadpan horoscope show for crops. Stars join into a plant, the plant acts out its own "prediction", and every prediction
// is field advice. A caller spots it, the starry sky turns out to be a cloth, it falls, and the real weather is behind it.
const GOLD = '#f4c95d', PALE = '#fff1c4', NIGHT = '#0e1440', clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, d) => clamp((t - a) / d), ease = x => 1 - (1 - x) ** 3, smooth = x => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k;
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const f1 = x => x.toFixed(1), g = (x, y, s, a, b, o = 1) => o <= 0 ? '' : `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${s})" opacity="${o}">${b}</g>`;
const P = (d, f = 'none', s = 'none', w = 0, e = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const C = (x, y, r, f, e = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}" ${e}/>`;
const T = (x, y, z, s, f = PALE, e = '') => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" fill="${f}" ${e || `stroke="${f}" stroke-width="${(z * .026).toFixed(1)}" stroke-linejoin="round"`}>${s}</text>`;
const W = (l, i) => LINES[l].words[i][0];
const star = (x, y, r, o = 1) => `<g transform="translate(${f1(x)} ${f1(y)})" opacity="${o.toFixed(2)}"><circle r="${f1(r * 2.6)}" fill="url(#glow)"/><path d="M0 ${-r}Q${r * .16} ${-r * .16} ${r} 0Q${r * .16} ${r * .16} 0 ${r}Q${-r * .16} ${r * .16} ${-r} 0Q${-r * .16} ${-r * .16} 0 ${-r}Z" fill="#fffbe8"/></g>`;
// [points, joins, soft picture behind the stars]; coordinates around (0,0), ground at y 330
const bendAt = (x, y, b) => { const h = 330 - y, a = b * (.35 + .65 * h / 660), n = 8; let px = 0, py = 330; for (let i = 0; i < n; i++) { const q = b * (i + .5) / n * h / 660 * 1.9; px += Math.sin(q) * h / n; py -= Math.cos(q) * h / n; } const q = b * h / 660 * 1.9; return [px + x * Math.cos(q), py + x * Math.sin(q)]; };
const wheatP = [[0, 330], [0, 190], [0, 60], [0, -70], [-62, -110], [62, -110], [-66, -180], [66, -180], [-58, -250], [58, -250], [0, -330], [-170, 60], [150, -10], [-110, -370], [110, -370]];
const wheatJ = [[0, 1], [1, 2], [2, 3], [1, 11], [2, 12], [3, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 10], [9, 10], [6, 7], [4, 5], [8, 13], [9, 14]];
function wheat(b) {
  const q = (x, y) => bendAt(x, y, b).map(f1).join(' ');
  let s = P(`M${q(0, 330)}L${q(0, 260)}L${q(0, 190)}L${q(0, 120)}L${q(0, 60)}L${q(0, 0)}L${q(0, -70)}`, 'none', '#d9a83f', 16);
  s += P(`M${q(0, 190)}Q${q(-100, 60)} ${q(-170, 60)}Q${q(-90, 130)} ${q(0, 190)}M${q(0, 60)}Q${q(90, -60)} ${q(150, -10)}Q${q(70, 10)} ${q(0, 60)}`, '#8a9a48');
  for (let i = 0; i < 5; i++) for (const m of [-1, 1]) { const y = -95 - i * 48, [x1, y1] = bendAt(m * 32, y, b), q2 = b * (330 - y) / 660 * 1.9 * 57.3; s += g(x1, y1, 1, q2 + m * 24, `<ellipse rx="20" ry="37" fill="#dca840"/>` + P('M0 -30 V-108', 'none', '#dca840', 4)); }
  const [x, y] = bendAt(0, -325, b); return s + g(x, y, 1, b * 1.9 * 57.3, `<ellipse rx="19" ry="36" fill="#dca840"/>`);
}
const potP = [[0, 90], [0, -60], [0, -210], [-120, -90], [-215, -160], [-150, -250], [120, -90], [215, -160], [150, -250], [-60, -320], [60, -320], [-190, 200], [-250, 280], [-120, 300], [40, 190], [-20, 290], [90, 320], [210, 180], [170, 290], [270, 250]];
const potJ = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 3], [1, 6], [6, 7], [7, 8], [8, 6], [2, 9], [9, 10], [10, 2], [0, 11], [11, 12], [12, 13], [13, 11], [0, 14], [14, 15], [15, 16], [16, 14], [0, 17], [17, 18], [18, 19], [19, 17]];
const lf = (x, y, a, s = 1, f = '#5d8c52') => g(x, y, s, a, P('M0 0C-75 -45 -70 -140 0 -190C70 -140 75 -45 0 0Z', f) + P('M0 -5V-150M0 -50L-30 -80M0 -50L30 -80M0 -95L-26 -120M0 -95L26 -120', 'none', '#3c6540', 5));
const potato = sick => P('M0 90V-215M0 90Q-120 120 -180 215M0 90V200M0 90Q130 110 225 200', 'none', '#7a7f55', 12) + lf(-60, -60, -62, 1.05) + lf(60, -60, 62, 1.05) + lf(-90, -110, -30, .95) + lf(90, -110, 30, .95) + lf(0, -160, 0, 1)
  + (sick > 0 ? [[-165, -110], [-200, -128], [-140, -205], [165, -110], [200, -128], [140, -205], [16, -262], [-14, -305]].map(([x, y], i) => g(x, y, .9 * ease(clamp(sick * 8 - i)), i * 47, P('M-26 -8Q-20 -28 4 -23Q30 -22 24 2Q28 24 2 22Q-24 26 -26 -8Z', '#a9a04a') + P('M-17 -6Q-12 -19 4 -15Q19 -14 15 2Q18 15 1 14Q-15 17 -17 -6Z', '#4b3020'))).join('') : '')
  + [[-185, 262, 78, 54], [40, 268, 74, 58], [218, 242, 70, 58]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#c79a58"/>` + C(x - 24, y - 12, 6, '#94692f') + C(x + 26, y + 8, 6, '#94692f') + C(x, y + 26, 5, '#94692f')).join('');
const musP = [[0, 330], [0, 170], [0, 30], [0, -120], [0, -290], [-150, 40], [-200, -100], [150, -30], [205, -170], [-110, -190], [110, -260], [-170, 210], [160, 180]];
const musJ = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8], [3, 9], [3, 10], [1, 11], [1, 12]];
const flower = (x, y, s) => g(x, y, s, 0, [45, 135, 225, 315].map(a => `<ellipse cy="-24" rx="19" ry="26" fill="#f2c62f" transform="rotate(${a})"/>`).join('') + C(0, 0, 10, '#a5862a'));
const mustard = () => P('M0 330V-290M0 170Q-110 130 -150 40L-200 -100M0 30Q110 20 150 -30L205 -170M0 -120L-110 -190M0 -120L110 -260', 'none', '#6d9150', 13) + lf(-20, 250, -62, .95) + lf(20, 230, 64, .9)
  + [[0, -300], [-205, -110], [208, -180], [-115, -200], [112, -270]].map(([x, y]) => flower(x, y, 1.15) + flower(x - 38, y + 34, .8) + flower(x + 38, y + 32, .8)).join('') + P('M0 -30L-70 -75M0 80L74 45M-120 85L-62 60M130 -10L80 -55', 'none', '#7fa85a', 12);
const chP = [[-230, 120], [-190, -10], [-70, -90], [80, -80], [190, 10], [265, 110], [150, 150], [0, 190], [-130, 180], [-230, -130], [-300, -250], [-150, -260]];
const chJ = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0], [1, 9], [9, 10], [9, 11]];
const chana = () => P('M-190 -10Q-210 -90 -230 -130Q-250 -220 -300 -290', 'none', '#6d9150', 14) + [[-228, -130, -80], [-222, -110, 60], [-250, -205, -95], [-244, -190, 40], [-275, -255, -20]].map(([x, y, a]) => lf(x, y, a, .5)).join('') + P('M-240 120C-240 -40 -90 -110 40 -92C160 -75 220 20 310 128C200 152 90 200 -20 196C-140 194 -230 180 -240 120Z', '#7fa85a') + P('M-240 120Q-275 60 -215 45Q-150 50 -170 100Q-200 60 -240 120Z', '#5d8c52') + P('M-165 90C-190 -10 -80 -65 30 -55C110 -48 170 10 205 62', 'none', '#a9cc7c', 10);
const bird = (t, open) => { const fl = Math.sin(t * 26) * open; return P('M-70 10Q-120 40 -150 20L-88 -22Z', '#8b5e3c') + `<ellipse rx="78" ry="50" fill="#b5835a"/><ellipse cx="14" cy="18" rx="50" ry="28" fill="#ead6b5"/>` + C(62, -42, 35, '#b5835a') + P('M92 -50L128 -38L92 -28Z', GOLD) + C(72, -48, 6, '#1a1420') + P(`M-20 -14Q-60 ${f1(-20 - 90 * Math.max(0, fl) + 40 * Math.min(0, fl))} -96 ${f1(-8 - 120 * fl)}Q-50 ${f1(26 - 10 * fl)} 22 6Z`, '#8b5e3c') + P('M-4 48V74M20 48V74', 'none', '#6b4a30', 7); };
const cloud = (s, f, o = 1) => `<g transform="scale(${s})" fill="${f}" opacity="${o}"><circle cx="-90" cy="10" r="52"/><circle cx="-25" cy="-30" r="72"/><circle cx="62" cy="-12" r="60"/><circle cx="118" cy="20" r="42"/><rect x="-140" y="8" width="300" height="56" rx="28"/></g>`;
const bug = (x, y, a, s) => g(x, y, s, a, P('M-10 -4L-19 -11M-10 5L-19 12M8 -5L14 -13M8 6L14 13', 'none', '#4d6b2a', 3) + '<ellipse rx="14" ry="9" fill="#bcd98a"/>' + C(9, -1, 2.4, '#26331a'));
// stars drop in one after another and gold lines join them
function sky(pts, joins, t, a) {
  const k = prog(t, a, 1.15) * joins.length; let s = '';
  joins.forEach(([i, j], n) => { const q = clamp(k - n * .9 + 1); if (q > 0) { const [x, y] = pts[i], [u, v] = pts[j]; s += `<path d="M${f1(x)} ${f1(y)}L${f1(lerp(x, u, q))} ${f1(lerp(y, v, q))}" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>`; } });
  pts.forEach(([x, y], i) => { const q = prog(t, a - .15 + i * .05, .25); if (q > 0) s += star(x, y, (17 + 5 * Math.sin(t * 3 + i * 2)) * (2 - ease(q)), q); }); return s;
}
const SIGN = [[0, 1, 'गेहूँ राशि'], [2, 3, 'आलू राशि'], [4, 5, 'सरसों राशि'], [6, 7, 'चना राशि']].map(([a, b, n], i, A) => ({ n, a: i ? LINES[a].s - .35 : -.9, e: i < 3 ? LINES[A[i + 1][0]].s - .4 : 99, l: b }));
// what is said, on screen: [from second, line, line]
const w1 = LINES[1].s, SAY = [
  [-1, 'गेहूँ राशि वाले', 'सावधान!'], [w1 - .1, 'तेज़ हवा का', 'योग है'], [W(1, 5) - .1, 'पानी पिया तो', 'लेट जाने का ख़तरा'], [SIGN[1].a, 'आलू राशि', ''],
  [LINES[3].s - .1, 'कोहरा, बादल, नमी', 'तीनों साथ'], [W(3, 5) - .1, 'झुलसा', 'आ सकता है'], [W(3, 9) - .1, 'पत्ते', 'रोज़ देखें'], [SIGN[2].a, 'सरसों राशि', ''],
  [LINES[5].s - .1, 'ठंडे बादलों में', 'मेहमान आएँगे'], [W(5, 5) - .1, 'बहुत छोटे,', 'बहुत सारे'], [LINES[5].words.find(x => x[1].startsWith('नाम'))[0] - .1, 'नाम:', 'माहू'], [SIGN[3].a, 'चना राशि', ''],
  [LINES[7].s - .1, 'फली में छेद,', 'अंदर इल्ली'], [W(7, 5) - .1, 'चिड़िया से दोस्ती', 'शुभ रहेगी'], [LINES[8].s - .1, 'एक मिनट!', ''], [W(8, 2) - .1, 'ये राशिफल है, या', 'मौसम की ख़बर?'], [LINES[9].s - .1, 'पकड़े गए।', '']];
const MEAN = [[W(1, 8), SIGN[1].a, 'यानी: हवा थमे, तब पानी दो'], [W(3, 9) + .15, SIGN[2].a, 'यानी: पत्तों पर दाग़ ढूँढो'], [W(5, 5) + 1.9, SIGN[3].a, 'यानी: टहनियाँ जाँचते रहो'], [W(7, 5) + .5, LINES[8].s - .15, 'यानी: चिड़िया का अड्डा लगाओ']];
const FALL = W(9, 2) - .75;
const RING = P('M0 0', 'none') + `<circle r="455" fill="none" stroke="${GOLD}" stroke-width="3"/><circle r="395" fill="none" stroke="${GOLD}" stroke-width="2"/>` + [...Array(72)].map((_, i) => `<path d="M0 -395V${i % 6 ? -407 : -455}" stroke="${GOLD}" stroke-width="${i % 6 ? 2 : 3}" transform="rotate(${i * 5})"/>`).join('')
  + [...Array(12)].map((_, i) => `<g transform="rotate(${i * 30 + 15}) translate(0 -426) scale(${[.085, .085, .085, .1][i % 4]})">${[wheat(0), potato(0), mustard(), chana()][i % 4]}</g>`).join('');
const FIELD = [...Array(70)].map((_, i) => [rnd(i) * 1080, rnd(i + 99) * 1900, 1.4 + rnd(i + 200) * 2.6, rnd(i + 300) * 6.3]);
const HORIZON = P('M0 1660Q260 1585 560 1640T1080 1600V1920H0Z', '#0b1136') + P('M0 1770Q330 1690 640 1750T1080 1720V1920H0Z', '#070b26');
function night(t) {
  let s = `<rect width="1080" height="1920" fill="url(#night)"/><ellipse cx="300" cy="500" rx="620" ry="260" fill="#3b3aa0" opacity=".28" transform="rotate(-28 300 500)"/><ellipse cx="850" cy="1150" rx="520" ry="220" fill="#1f6d9b" opacity=".22" transform="rotate(-28 850 1150)"/>`;
  s += FIELD.map(([x, y, r, p]) => C(x, y, r, '#fff', `opacity="${(.35 + .5 * Math.sin(t * 1.7 + p) ** 2).toFixed(2)}"`)).join('');
  const i = SIGN.findIndex(x => t < x.e), S = SIGN[i], u = t - S.a, out = clamp((S.e - t) / .25), turn = SIGN.slice(1).reduce((q, x) => q + 90 * smooth(prog(t, x.a - .15, 1.1)), 0);
  s += g(540, 720, .97, turn + t * 1.6, RING, .5);
  const soft = smooth(prog(t, S.a + .8, .8)); let art = '';
  if (i === 0) {
    const wind = prog(t, w1 - .1, .7), lean = smooth(prog(t, W(1, 7) - .1, .8)) * (1 - smooth(prog(t, S.e - 1.05, .75))), b = .05 * Math.sin(t * 2) + wind * (.2 + .08 * Math.sin(t * 7)) + lean * .72, pts = wheatP.map(([x, y]) => bendAt(x, y, b));
    art = `<g opacity="${soft * .8}">${wheat(b)}</g>` + sky(pts, wheatJ, t, S.a);
    for (let k = 0; k < 9; k++) { const y = -330 + k * 74, x = ((t * (760 + 90 * (k % 3)) + k * 383) % 1500) - 780; art += P(`M${f1(x)} ${y}q70 -26 140 0t150 0${k % 3 === 0 ? 'q40 -10 34 -38t-38 -8' : ''}`, 'none', '#bfe3ff', 8, `opacity="${(.75 * wind * (1 - .8 * smooth(prog(t, S.e - 1.05, .7)))).toFixed(2)}"`); }
  } else if (i === 1) {
    const l = LINES[3].s, sick = prog(t, W(3, 5) - .1, 1.1), look = smooth(prog(t, W(3, 9) - .2, .5));
    art = `<g opacity="${soft * .85}">${potato(sick)}</g>` + sky(potP, potJ, t, S.a);
    const fog = smooth(prog(t, l - .1, .8)) * (1 - .55 * look);
    art += [[-250, -330, .95], [230, -370, 1.05], [-10, -400, .8]].map(([x, y, q], k) => g(x + 26 * Math.sin(t * .9 + k) + (k - 1) * 300 * (1 - smooth(prog(t, W(3, 1) - .5, .8))), y, 1, 0, cloud(q, '#9fb0d6', .92), prog(t, W(3, 1) - .5, .5))).join('');
    for (let k = 0; k < 6; k++) art += `<ellipse cx="${f1((k % 2 ? 230 : -230) + 130 * Math.sin(t * .8 + k * 1.9))}" cy="${-170 + k * 92}" rx="520" ry="95" fill="url(#fog)" opacity="${(.8 * fog).toFixed(2)}"/>`;
    for (let k = 0; k < 12; k++) { const y = -170 + ((t * 60 + k * 97) % 420), x = -300 + (k * 173) % 610; art += P(`M${x} ${f1(y)}q-13 20 0 27q13 -7 0 -27Z`, '#8fd0ff', 'none', 0, `opacity="${prog(t, W(3, 2) - .1, .4) * (1 - look)}"`); }
    if (look > 0) { const q = Math.max(0, t - W(3, 9)), mx = lerp(420, -165, look) + 330 * smooth(prog(q, 1.0, .8)), my = -140 + 14 * Math.sin(t * 3); art += g(mx, my, 1, 0, P('M74 74L170 178', 'none', '#7a5a1e', 34) + P('M74 74L170 178', 'none', GOLD, 20) + `<circle r="104" fill="#e8f4ff" fill-opacity=".16" stroke="${GOLD}" stroke-width="16"/>` + P('M-62 -40Q-40 -72 -4 -76', 'none', '#fff', 9), look); }
  } else if (i === 2) {
    const l = LINES[5].s, n = Math.floor(3 + 57 * smooth(prog(t, W(5, 3) - .1, 3.4)));
    art = `<g opacity="${soft * .88}">${mustard()}</g>` + sky(musP, musJ, t, S.a) + [[-270, -400, .8], [270, -420, .9]].map(([x, y, q], k) => g(x * (1 + 1.2 * (1 - smooth(prog(t, l - .1, 1)))) + 20 * Math.sin(t + k), y, 1, 0, cloud(q, '#9fb0d6', .92), prog(t, l - .1, .5))).join('');
    const path = [[0, 330, 0, -240], [0, 170, -150, 40], [-150, 40, -195, -70], [0, 30, 150, -30], [150, -30, 200, -140], [0, -120, -105, -180], [0, -120, 105, -240]];
    if (t > W(5, 3) - .1) for (let k = 0; k < n; k++) { const [x, y, u2, v] = path[k % 7], q = clamp((.12 + rnd(k) * .84) * ease(clamp((t - W(5, 3) + .1 - k * .055) / 1.3))), a = Math.atan2(v - y, u2 - x) * 57.3, off = (k % 2 ? 1 : -1) * 13; art += bug(lerp(x, u2, q) + off * Math.abs(Math.sin(a / 57.3)) + 2 * Math.sin(t * 9 + k), lerp(y, v, q) - off * Math.abs(Math.cos(a / 57.3)), a, 1.05); }
  } else {
    const l = LINES[7].s, hole = ease(prog(t, l - .1, .35)), fear = smooth(prog(t, W(7, 5) + .35, .3)), out2 = smooth(prog(t, W(7, 3) - .15, .5)) * (1 - .8 * fear), come = smooth(prog(t, W(7, 5) - .15, .9));
    art = `<g opacity="${soft * .95}">${chana()}</g>` + sky(chP, chJ, t, S.a) + C(30, 40, 52 * hole, '#23351d') + `<clipPath id="hole"><path d="M-22 40A52 52 0 0 0 82 40V-400H-22Z"/></clipPath>`;
    if (out2 > 0) { const y = 110 - 150 * out2, x = 30 + 7 * Math.sin(t * 5); art += `<g clip-path="url(#hole)">` + [3, 2, 1, 0].map(k => C(lerp(x, 30, k / 4), y + k * 34, 33 - k, k % 2 ? '#93b94f' : '#b4d66b')).join('') + C(x - 12, y - 6, 9, '#fff') + C(x + 14, y - 6, 9, '#fff') + C(x - 12 + 4 * come, y - 6 - 3 * come, 4.5, '#1a1420') + C(x + 14 + 4 * come, y - 6 - 3 * come, 4.5, '#1a1420') + (come > .4 ? `<ellipse cx="${f1(x + 1)}" cy="${f1(y + 13)}" rx="6" ry="8" fill="#3c2a20"/>` : P(`M${f1(x - 8)} ${f1(y + 12)}q9 8 18 0`, 'none', '#3c2a20', 4)) + '</g>'; }
    const post = ease(prog(t, W(7, 5) - .35, .4));
    if (post > 0) art += g(215, 330 + 300 * (1 - post), 1, 0, P('M0 0V-470M-95 -470H95', 'none', '#8a6238', 22), post) + g(lerp(640, 210, come), lerp(-520, -226, come) - 60 * Math.sin(Math.PI * come), 1.05, 0, `<g transform="scale(-1 1)">${bird(t, 1 - come)}</g>`, come > 0 ? 1 : 0);
  }
  s += g(540 - (i === 0 ? 120 * smooth(prog(t, W(1, 7) - .1, .8)) * (1 - smooth(prog(t, S.e - 1.05, .75))) : 0), 745, 1, 0, art, out) + HORIZON;
  // the show's name plate
  s += `<rect x="165" y="152" width="750" height="112" rx="56" fill="${NIGHT}" stroke="${GOLD}" stroke-width="5"/>` + T(540, 230, 78, 'फ़सल राशिफल', GOLD) + star(222, 208, 22) + star(858, 208, 22);
  const c = [...SAY].reverse().find(x => t >= x[0]), q = ease(prog(t, c[0], .18)), ask = t >= LINES[8].s - .1 && t < LINES[9].s - .1;
  if (ask) s += `<rect x="170" y="1122" width="740" height="322" rx="44" fill="#fff" stroke="#e2466a" stroke-width="8"/><rect x="330" y="1078" width="420" height="78" rx="39" fill="#e2466a"/>` + T(540, 1134, 54, 'दर्शक लाइन पर', '#fff');
  const col = ask ? '#1a1f55' : PALE, dy = 14 * (1 - q);
  s += c[2] ? T(540, 1262 + dy, 100, c[1], col) + T(540, 1386 + dy, 100, c[2], ask ? '#c92f55' : GOLD) : T(540, 1310 + dy, 128, c[1], ask ? col : GOLD);
  const m = MEAN.find(x => t >= x[0] && t < x[1]);
  if (m) { const k = ease(prog(t, m[0], .25)); s += g(540, 1498, .9 + .1 * k, 0, `<rect x="-400" y="-50" width="800" height="100" rx="24" fill="#fdf6df"/>` + T(0, 20, 62, m[2], '#1a1f55'), k); }
  return s;
}
const icon = { sun: t => g(0, 0, 1, t * 20, [...Array(8)].map((_, i) => P('M0 -44V-60', 'none', '#f0a020', 9, `transform="rotate(${i * 45})"`)).join('') + C(0, 0, 33, '#ffc72e')), cloud: () => cloud(.36, '#8fa3bd'), rain: t => g(0, -14, 1, 0, cloud(.34, '#7f94b0')) + [-28, 2, 32].map((x, i) => P(`M${x} ${f1(22 + (t * 40 + i * 12) % 22)}l-6 17`, 'none', '#2f86d6', 8)).join(''),
  wind: t => [-24, 2, 28].map((y, i) => P(`M${f1(-52 + 7 * Math.sin(t * 4 + i))} ${y}h74q24 0 22 -18t-26 -10`, 'none', '#4b8fc4', 9)).join(''), fog: t => [-30, -8, 14, 36].map((y, i) => P(`M${f1(-46 + 9 * Math.sin(t * 2 + i * 2))} ${y}h92`, 'none', '#98a7b8', 11)).join(''), cold: () => [0, 60, 120].map(a => P('M0 -50V50M-14 -40L0 -26L14 -40M-14 40L0 26L14 40', 'none', '#4aa3df', 8, `transform="rotate(${a})"`)).join('') };
const WEEK = ['sun', 'wind', 'cloud', 'rain', 'fog', 'cold', 'sun', 'sun'];
const HILLS = P('M0 1240Q270 1130 560 1220T1080 1180V1920H0Z', '#8fbf5a') + P('M0 1380Q300 1290 620 1370T1080 1340V1920H0Z', '#6da546');
function day(t) {
  let s = `<rect width="1080" height="1920" fill="url(#day)"/>` + g(880, 330, 2.1, 0, icon.sun(t)) + [[210, 330, .95], [640, 470, .6]].map(([x, y, q], i) => g(x + 34 * Math.sin(t * .5 + i * 2), y, 1, 0, cloud(q, '#fff'))).join('') + HILLS;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) { const x = i * 68 + (r % 2) * 34 - 10, y = 1500 + r * 112, a = 7 * Math.sin(t * 2.2 + i * .5 + r); s += g(x, y, .30 + r * .03, a, WHEATS); }
  const a = W(9, 2) - .1, b = W(9, 4) - .1, tool = LINES[10].s - .15;
  if (t < tool) { if (t > a) s += T(540, 700, 150, 'सितारे नहीं,', '#1a1f55'); if (t > b) s += g(540, 900, .85 + .15 * ease(prog(t, b, .2)), 0, T(0, 0, 172, 'मौसम देखो!', '#c92f55')); }
  else {
    const k = ease(prog(t, tool, .3));
    s += `<rect x="80" y="${f1(420 + 40 * (1 - k))}" width="920" height="745" rx="46" fill="#ffffff" stroke="#1a1f55" stroke-width="8"/>` + g(0, 40 * (1 - k), 1, 0, T(540, 520, 84, 'अपने गाँव का मौसम', '#1a1f55') + T(540, 602, 60, '8 दिन, हर दिन एक सीधी सलाह', '#c92f55')
      + WEEK.map((w, i) => { const x = 206 + i % 4 * 223, y = 740 + (i / 4 | 0) * 215, q = ease(prog(t, tool + .5 + i * .13, .25)); return q ? g(x, y, .8 + .2 * q, 0, `<rect x="-98" y="-90" width="196" height="196" rx="26" fill="#e9f3fb"/>` + g(0, -24, .82, 0, icon[w](t)) + T(0, 90, 44, `दिन ${i + 1}`, '#1a1f55'), q) : ''; }).join('') + T(540, 1112, 40, 'तस्वीर उदाहरण है', '#5a6484'));
    const u = LINES[10].words.findIndex(x => x[1].startsWith('ताज़ा')), at = LINES[10].words[u][0] - .5, z = ease(prog(t, at, .25));
    if (z) s += g(540, 1310, (.9 + .1 * z) * (1 + .012 * Math.sin(t * 5)), 0, `<rect x="-460" y="-80" width="920" height="160" rx="36" fill="#1a1f55" stroke="${GOLD}" stroke-width="8"/>` + T(0, 33, 94, 'taazabhav.com/54', '#fff', 'font-weight="700" style="font-family:Arial"'), z);
  }
  return s;
}
const WHEATS = P('M0 330V-70', 'none', '#b98f2e', 18) + [...Array(5)].map((_, i) => [-1, 1].map(m => `<ellipse cx="${m * 30}" cy="${-95 - i * 48}" rx="22" ry="38" fill="#e8b540" transform="rotate(${m * 24} ${m * 30} ${-95 - i * 48})"/>`).join('')).join('') + '<ellipse cy="-325" rx="19" ry="38" fill="#e8b540"/>';
const DEFS = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient><radialGradient id="fog"><stop offset="0" stop-color="#dfe8f8" stop-opacity=".6"/><stop offset="1" stop-color="#dfe8f8" stop-opacity="0"/></radialGradient><linearGradient id="night" x2="0" y2="1"><stop offset="0" stop-color="#0a0f36"/><stop offset=".6" stop-color="#1b2468"/><stop offset="1" stop-color="#2a2f7d"/></linearGradient><linearGradient id="day" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ee"/><stop offset=".7" stop-color="#dff1f4"/></linearGradient><linearGradient id="fold"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>`;
function frame(t) {
  if (t < FALL) return DEFS + night(t);
  const k = prog(t, FALL, 1.0); if (k >= 1) return DEFS + day(t);
  // the sky was a cloth: its top lets go, folds, and it drops
  const y = 2050 * k * k, sag = 90 * Math.min(1, k * 4); let d = `M0 0`;
  for (let i = 0; i < 6; i++) d += `Q${i * 180 + 90} ${sag * (i % 2 ? 1.5 : .9)} ${(i + 1) * 180} 0`;
  const folds = [...Array(12)].map((_, i) => `<rect x="${i * 90}" width="90" height="1930" fill="url(#fold)"/>`).join('');
  return DEFS + day(t) + `<clipPath id="cloth"><path d="${d}V1930H0Z"/></clipPath><g data-free="1" transform="translate(0 ${f1(y)})"><g clip-path="url(#cloth)">${night(FALL - .01)}<g opacity="${Math.min(1, k * 4)}">${folds}</g></g>${P(d, 'none', GOLD, 14)}</g>`;
}
