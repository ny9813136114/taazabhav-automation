// "साँप-सीढ़ी": one printed tin board seen from above. The camera leans in and out over it, a die tumbles across the cloth,
// two coin-shaped tokens hop, and the snakes on the board are alive.
const L = LINES, INK = '#2b1712', cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), P = (t, a, d) => cl((t - a) / d), sm = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const wd = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; }, S = i => L[i].s, E = i => L[i].e;
const mouth = (t, who, i) => L.some((l, k) => l.who === who && (i === undefined || i.includes(k)) && t >= l.s && t <= l.e) ? VOICE[Math.floor(t * 24)] || 0 : 0;
const tx = (s, x, y, z, c = INK, w = 700, e = '') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${c}" text-anchor="middle" ${e}>${s}</text>`;
const at = (x, y, k, s, r = 0, ky = k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${k.toFixed(3)} ${ky.toFixed(3)})">${s}</g>`;
const Q = 160, X0 = 60, Y0 = 420;                             // six by six squares of 160
const cell = n => { const r = Math.floor((n - 1) / 6), c = (n - 1) % 6; return [X0 + (r % 2 ? 5 - c : c) * Q + Q / 2, Y0 + (5 - r) * Q + Q / 2]; };
const MON = ['जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर', 'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई'], CC = ['#f7e3b5', '#f2b84b', '#8fc7b5', '#e98a6b'];
// what grows in the squares
const ICON = [
  (x, y) => `<path d="M${x} ${y + 26}V${y - 6}M${x} ${y + 8}C${x - 30} ${y + 4} ${x - 32} ${y - 20} ${x - 30} ${y - 26}C${x - 8} ${y - 24} ${x} ${y - 8} ${x} ${y + 8}C${x + 2} ${y - 14} ${x + 14} ${y - 26} ${x + 32} ${y - 28}C${x + 32} ${y - 6} ${x + 18} ${y + 6} ${x} ${y + 8}" fill="#4c8a3f" stroke="${INK}" stroke-width="4"/>`,
  (x, y) => `<path d="M${x} ${y - 30}C${x + 8} ${y - 10} ${x + 24} ${y} ${x + 24} ${y + 12}A24 24 0 0 1 ${x - 24} ${y + 12}C${x - 24} ${y} ${x - 8} ${y - 10} ${x} ${y - 30}Z" fill="#3d8fc4" stroke="${INK}" stroke-width="4"/>`,
  (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#e2452f" stroke="${INK}" stroke-width="4"/><path d="M${x} ${y - 34}v10M${x} ${y + 24}v10M${x - 34} ${y}h10M${x + 24} ${y}h10M${x - 24} ${y - 24}l7 7M${x + 17} ${y + 17}l7 7M${x + 24} ${y - 24}l-7 7M${x - 17} ${y + 17}l-7 7" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  (x, y) => `<path d="M${x} ${y + 32}V${y - 26}" stroke="${INK}" stroke-width="5"/>${[-18, -4, 10].map(d => `<path d="M${x} ${y + d + 6}q-20 -2 -20 -20q18 2 20 20q2 -18 20 -20q0 18 -20 20" fill="#c8892a" stroke="${INK}" stroke-width="3"/>`).join('')}`];
const BOARD = (() => { let s = `<rect x="14" y="374" width="1052" height="1052" rx="38" fill="#0004"/><rect x="20" y="368" width="1040" height="1040" rx="36" fill="#b5322c" stroke="${INK}" stroke-width="9"/><rect x="42" y="402" width="996" height="996" rx="14" fill="none" stroke="#f7e3b5" stroke-width="5"/>`;
  for (let n = 1; n <= 36; n++) { const [x, y] = cell(n), c = CC[(n * 7 + Math.floor((n - 1) / 6)) % 4]; s += `<rect x="${x - 80}" y="${y - 80}" width="160" height="160" fill="${c}" stroke="${INK}" stroke-width="5"/>` + tx(n, x - 48, y - 40, 40, INK, 700, 'opacity=".8"') + (n % 3 === 1 ? tx(MON[(n - 1) / 3], x + 4, y + 66, 32, INK, 400) : '') + (n === 36 ? '' : ICON[(n * 5) % 4](x + 28, y - 4)); }
  const [hx, hy] = cell(36); return s + `<path d="M${hx - 58} ${hy + 6}L${hx} ${hy - 50}L${hx + 58} ${hy + 6}V${hy + 62}H${hx - 58}Z" fill="#fff6dd" stroke="${INK}" stroke-width="6"/><path d="M${hx - 70} ${hy + 8}L${hx} ${hy - 60}L${hx + 70} ${hy + 8}" fill="none" stroke="#e2452f" stroke-width="16" stroke-linejoin="round"/>` + tx('जीत', hx, hy + 48, 46, '#b5322c'); })();
// a snake: a smooth line through a few points that breathes from side to side
const [hA, tA, hB, tB] = [cell(23), cell(6), cell(8), cell(1)];
const PA = [[hA[0], hA[1]], [hA[0] + 150, hA[1] + 60], [hA[0] + 95, hA[1] + 190], [hA[0] + 250, hA[1] + 246], [hA[0] + 430, hA[1] + 160], [hA[0] + 600, hA[1] + 200], [tA[0] + 26, tA[1] - 130], [tA[0] - 14, tA[1] + 14]];
const PB = [[hB[0], hB[1]], [hB[0] - 120, hB[1] + 50], [hB[0] - 230, hB[1] - 34], [hB[0] - 340, hB[1] + 70], [hB[0] - 470, hB[1] + 20], [tB[0] + 70, tB[1] - 30], [tB[0] + 6, tB[1] + 20]];
const spline = (pts, u) => { const n = pts.length - 1, f = cl(u, 0, .9999) * n, i = Math.floor(f), k = f - i, g = j => pts[cl(j, 0, n)]; return [0, 1].map(d => { const [a, b, c, e] = [g(i - 1)[d], g(i)[d], g(i + 1)[d], g(i + 2)[d]]; return .5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - e) * k * k + (3 * b - a - 3 * c + e) * k * k * k); }); };
const body = (pts, t, u) => { const [x, y] = spline(pts, u), [a, b] = spline(pts, Math.min(u + .01, .999)), l = Math.hypot(a - x, b - y) || 1, w = Math.sin(u * 13 - t * 4) * 13 * Math.sin(Math.PI * cl(u, 0, 1)); return [x - (b - y) / l * w, y + (a - x) / l * w]; };
function snake(pts, t, c1, c2, wid, name, m, mood, k) { // mood: 0 sly, 1 hungry, 2 sad
  const N = 56, q = [...Array(N + 1)].map((_, i) => body(pts, t, i / N)); let s = '';
  const w = i => wid * (i < 6 ? .8 + i * .034 : 1 - ((i - 6) / N) ** 2 * .78);
  s += q.map((p, i) => `<circle cx="${p[0] + 7}" cy="${p[1] + 13}" r="${w(i) + 4}" fill="#0002"/>`).filter((_, i) => i % 6 === 0).join('') + q.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${w(i) + 6}" fill="${INK}"/>`).join('') + q.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${w(i)}" fill="${c1}"/>`).join('');
  for (let i = 5; i < N - 3; i += 5) { const [x, y] = q[i], a = Math.atan2(q[i + 1][1] - y, q[i + 1][0] - x) * 57.3; s += at(x, y, w(i) / 34, `<path d="M-24 0L0 -20L24 0L0 20Z" fill="${c2}" stroke="${INK}" stroke-width="4"/><circle r="6" fill="${INK}"/>`, a); }
  // the head looks out of the board at us
  const [x, y] = q[0], bl = t % 3 < .1 ? .1 : 1, lid = mood === 0 ? 14 : mood === 1 ? 4 : 10, g = Math.sin(t * 2.4) * 7; let h = '';
  const tongue = mood !== 2 && m < .2 && (t * 1.3) % 1 < .45;
  if (tongue) h += `<path d="M0 48V${86 + Math.sin(t * 40) * 5}M0 ${84}l-14 20M0 84l14 20" stroke="#e2452f" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  h += `<path d="M0 -78C62 -78 92 -34 88 14C84 58 46 76 0 76C-46 76 -84 58 -88 14C-92 -34 -62 -78 0 -78Z" fill="${c1}" stroke="${INK}" stroke-width="8"/><path d="M-30 -66L0 -44L30 -66L0 -76Z" fill="${c2}"/><path d="M-60 34Q0 84 60 34Q46 70 0 70Q-46 70 -60 34Z" fill="#fff3c4" opacity=".75"/>`;
  h += [-1, 1].map(d => `<g transform="translate(${d * 42} -22) scale(1 ${bl})"><circle r="29" fill="#fff8dc" stroke="${INK}" stroke-width="6"/><ellipse cx="${g}" cy="4" rx="8" ry="20" fill="${INK}"/>${mood === 2 ? `<path d="M${-d * 30} -26L${d * 30} -4V-34H${-d * 30}Z" fill="${c1}"/><path d="M${-d * 28} -24L${d * 29} -6" stroke="${INK}" stroke-width="6"/>` : `<path clip-path="url(#lid)" d="M-32 -34H32V${-26 + lid}L${d * -30} ${-10 + lid}L${d * 30} ${-26 + lid}Z" fill="${c1}"/><path d="M${d * -28} ${-8 + lid}L${d * 30} ${-24 + lid}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`}</g>`).join('') + `<circle cx="-9" cy="14" r="4" fill="${INK}"/><circle cx="9" cy="14" r="4" fill="${INK}"/>`;
  h += m > .1 ? `<path d="M-46 30Q0 ${22} 46 30Q${40} ${44 + m * 40} 0 ${46 + m * 40}Q-40 ${44 + m * 40} -46 30Z" fill="#7a1420" stroke="${INK}" stroke-width="6"/><path d="M-32 29l7 17l8 -18M32 29l-7 17l-8 -18" fill="#fff" stroke="${INK}" stroke-width="3"/>` : `<path d="M-46 ${mood === 2 ? 50 : 32}Q0 ${mood === 2 ? 28 : 58} 46 ${mood === 2 ? 50 : 32}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (mood === 2) h += [-1, 1].map(d => { const f = (t * 1.2 + (d > 0 ? .5 : 0)) % 1; return `<path transform="translate(${d * 58} ${6 + f * 60})" d="M0 -16C5 -5 12 1 12 8A12 12 0 0 1 -12 8C-12 1 -5 -5 0 -16Z" fill="#6fc3ea" stroke="${INK}" stroke-width="4" opacity="${1 - f}"/>`; }).join('');
  s += at(x, y, k * (1 + m * .06), h, Math.sin(t * 2) * 4);
  if (name) { const nx = q[Math.floor(N * name[1])]; s += `<g transform="translate(${nx[0]} ${nx[1]}) rotate(-5)"><rect x="${-name[2] / 2}" y="-32" width="${name[2]}" height="62" rx="12" fill="#fff6dd" stroke="${INK}" stroke-width="5"/>${tx(name[0], 0, 14, 38)}</g>`; }
  return s;
}
const [l1, l2] = [cell(3), cell(28)];
const LADDER = (() => { const a = Math.atan2(l2[1] - l1[1], l2[0] - l1[0]), n = [Math.cos(a + 1.57) * 34, Math.sin(a + 1.57) * 34], p = k => [mix(l1[0], l2[0], k), mix(l1[1], l2[1], k)]; let s = '';
  for (const [c, w, dx] of [['#0003', 20, 10], [INK, 24, 0], ['#ffd34d', 12, 0]]) { s += [-1, 1].map(d => `<path d="M${l1[0] + d * n[0] + dx} ${l1[1] + d * n[1] + dx}L${l2[0] + d * n[0] + dx} ${l2[1] + d * n[1] + dx}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join(''); for (let i = 1; i < 11; i++) { const q = p(i / 11); s += `<path d="M${q[0] - n[0] + dx} ${q[1] - n[1] + dx}L${q[0] + n[0] + dx} ${q[1] + n[1] + dx}" stroke="${c}" stroke-width="${w}"/>`; } }
  const q = p(.72); return s + `<g transform="translate(${q[0] + 62} ${q[1]}) rotate(-4)"><rect x="-128" y="-34" width="256" height="66" rx="12" fill="#2f7d4f" stroke="${INK}" stroke-width="5"/>${tx('फ़ार्मर आईडी', 0, 15, 42, '#fff')}</g>`; })();
// tokens: painted coins with a face
function coin(who, t, x, y, k, lift = 0, spin = 0, mood = 0) {
  const m = mouth(t, who), he = who === 'chacha', bl = t % 2.6 < .1 ? .1 : 1; let s = `<circle r="66" fill="${he ? '#e2452f' : '#2f7d4f'}" stroke="${INK}" stroke-width="7"/><circle r="55" fill="${he ? '#ffd9b0' : '#d8f0c4'}" stroke="${INK}" stroke-width="4"/>`;
  s += he ? `<circle cy="8" r="38" fill="#c98154" stroke="${INK}" stroke-width="5"/><path d="M-44 -4C-54 -50 54 -50 44 -4C26 -18 -26 -18 -44 -4Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-34 -20Q0 -36 36 -14" stroke="${INK}" stroke-width="4" fill="none"/>`
    : `<path d="M-50 40C-60 -60 60 -60 50 40Q0 58 -50 40Z" fill="#c8327a" stroke="${INK}" stroke-width="5"/><circle cy="8" r="35" fill="#d6905f" stroke="${INK}" stroke-width="5"/><path d="M-34 0Q-22 -28 0 -28Q22 -28 34 0Q14 -16 0 -26Q-14 -16 -34 0Z" fill="${INK}"/><circle cy="-10" r="4.5" fill="#b5322c"/>`;
  s += mood === 1 ? [-14, 14].map(e => `<path d="M${e - 8} -2l16 14M${e + 8} -2l-16 14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('') : [-14, 14].map(e => `<g transform="translate(${e} 5) scale(1 ${bl})"><circle r="8.5" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cy="${mood === 2 ? -2 : 1}" r="4.6" fill="${INK}"/></g>`).join('');
  s += m > .12 ? `<ellipse cy="${he ? 32 : 27}" rx="${8 + m * 3}" ry="${3 + m * 8}" fill="#7a1420"/>` : mood === 1 ? `<path d="M-10 31Q0 23 10 31" stroke="${INK}" stroke-width="4" fill="none"/>` : `<path d="M-10 ${he ? 29 : 25}Q0 36 10 ${he ? 29 : 25}" stroke="${INK}" stroke-width="4" fill="none"/>`;
  if (he) s += `<path d="M0 20C-8 13 -20 15 -28 9C-26 25 -10 27 0 22C10 27 26 25 28 9C20 15 8 13 0 20Z" fill="${INK}"/>`;
  return `<ellipse cx="${x + 8 + lift * .3}" cy="${y + 14 + lift * .5}" rx="${66 * k}" ry="${64 * k}" fill="#0004"/>` + at(x, y - lift, k * (1 + lift / 260), s, spin);
}
// the die: pips by number, tumbling as it comes in
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function die(t, a, n, gone, X = 540, Y = 1572) { if (t < a || t > gone) return ''; const k = P(t, a, .75), e = 1 - (1 - k) ** 2, x = mix(1240, X, e), h = Math.abs(Math.sin(k * 9.4)) * 130 * (1 - k), v = k < 1 ? [3, 5, 2, 6, 1, 4][Math.floor(k * 13) % 6] : n, r = (1 - e) * 620 - 9, sq = k < 1 ? .82 + .18 * Math.cos(k * 40) : 1;
  return `<ellipse cx="${x + 12 + h * .3}" cy="${Y + 20 + h * .4}" rx="84" ry="80" fill="#0005"/>` + at(x, Y - h, (1.08 + h / 420) * (1 - P(t, gone - .15, .15)), `<rect x="-76" y="-66" width="152" height="152" rx="30" fill="#b9a77e" stroke="${INK}" stroke-width="7"/><rect x="-76" y="-80" width="152" height="152" rx="30" fill="#fffaf0" stroke="${INK}" stroke-width="7"/>` + PIP[v].map(p => `<circle cx="${p[0] * 40}" cy="${p[1] * 40 - 4}" r="15" fill="${n === 6 && k === 1 ? '#e2452f' : INK}"/>`).join(''), r, (1.08 + h / 420) * sq * (1 - P(t, gone - .15, .15))); }
// words sit on a wooden name plate at the top edge of the table
function plate(t, a, b, rows, who, z = 92) { if (t < a || t > b) return ''; const k = back(P(t, a, .28)), o = P(t, b - .12, .12), c = { s: ['#24513a', '#f6e58a'], c: ['#b5322c', '#fff6dd'], g: ['#2f7d4f', '#fff'], n: ['#2b1712', '#ffd34d'] }[who], h = rows.length * z * 1.27 + 44;
  return `<g opacity="${1 - o}">` + at(540, 154 + h / 2, mix(.7, 1, k), `<rect x="-466" y="${-h / 2 + 12}" width="944" height="${h}" rx="26" fill="#0005"/><rect x="-472" y="${-h / 2}" width="944" height="${h}" rx="26" fill="${c[0]}" stroke="${INK}" stroke-width="7"/><rect x="-458" y="${-h / 2 + 14}" width="916" height="${h - 28}" rx="16" fill="none" stroke="${c[1]}" stroke-width="3" opacity=".6"/>` + rows.map((r, i) => tx(r, 0, -h / 2 + 22 + z * (.92 + i * 1.27), z, c[1])).join('')) + '</g>'; }
const card = (t, a, b, x, y, w, h, c, inner, r = 0) => { if (t < a || t > b) return ''; const k = P(t, a, .34), f = Math.cos((1 - sm(k)) * Math.PI), o = P(t, b - .16, .16); // flips over like a chance card
  return `<g transform="translate(${x} ${y + (1 - sm(k)) * 420 + o * 200}) rotate(${r}) scale(${Math.max(.02, Math.abs(f))} 1)" opacity="${1 - o}"><rect x="${-w / 2 + 12}" y="${-h / 2 + 16}" width="${w}" height="${h}" rx="30" fill="#0006"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="30" fill="${f > 0 ? '#fff6dd' : '#b5322c'}" stroke="${INK}" stroke-width="8"/>${f > 0 ? `<rect x="${-w / 2 + 16}" y="${-h / 2 + 16}" width="${w - 32}" height="${h - 32}" rx="18" fill="none" stroke="${c}" stroke-width="7"/>` + inner : tx('?', 0, 60, 180, '#ffd34d')}</g>`; };

// where the red token is at every moment
const T1 = S(1) + 1.05, SL1 = wd(2, 'तो') - .05, T2 = S(6) - .1, SL2 = E(7) - .35, T3 = wd(8, 'फिर') - .3, UPL = wd(8, 'चढ़ो') - .12;
function red(t) { // it stops just under the snake's chin, then slides through the mouth and down the body
  const near = (r, k, h) => [r[0], r[1] + 162 * k, r[2], r[3], r[4]], into = (p, h, u) => { const k = 1 - P(u, 0, .22); return [mix(p[0], h[0], k), mix(p[1], h[1] + 162, k)]; };
  const walk = (list, a, d) => { const k = cl((t - a) / d, 0, list.length - 1.0001), i = Math.floor(k), f = sm(k - i), p = cell(list[i]), q = cell(list[i + 1]); return [mix(p[0], q[0], f), mix(p[1], q[1], f), Math.sin((k - i) * Math.PI) * 70, 0, 0]; };
  if (t < SL1) return t < T1 ? [...cell(17), 0, 0, 0] : near(walk([17, 18, 19, 20, 21, 22, 23], T1, .3), P(t, T1 + 1.5, .3), hA);
  if (t < T2) { const u = P(t, SL1, .95), p = body(PA, t, .96 * u * u); return u < 1 ? [...into(p, hA, u), 26, u * 900, 0] : [...cell(6), 0, 0, t < S(3) + .1 ? 1 : 0]; }
  if (t < SL2) return near(walk([6, 7, 8], T2, .3), P(t, T2 + .3, .3), hB);
  if (t < T3) { const u = P(t, SL2, .8), p = body(PB, t, .96 * u * u); return u < 1 ? [...into(p, hB, u), 26, u * 900, 0] : [...cell(1), 0, 0, t < SL2 + 1.6 ? 1 : 0]; }
  if (t < UPL) return walk([1, 2, 3], T3, .24);
  if (t < UPL + 1.1) { const u = sm(P(t, UPL, 1)), st = Math.abs(Math.sin(u * 17)); return [mix(l1[0], l2[0], u), mix(l1[1], l2[1], u), 20 + st * 26, Math.sin(u * 17) * 10, 2]; }
  return walk([28, 29, 30, 31, 32, 33, 34, 35, 36], S(9) + .25, .24);
}
// camera: [time, x, y, zoom]
const CAM = [[0, hA[0] + 60, hA[1] + 40, 2.25], [E(0) - .5, hA[0] + 50, hA[1] + 34, 2.6], [E(0) + .2, 540, 900, 1], [T1 + 1.5, 540, 900, 1], [S(2) - .1, hA[0] + 130, hA[1] + 60, 1.9], [SL1, hA[0] + 130, hA[1] + 70, 1.9], [SL1 + .95, tA[0] - 170, tA[1] - 210, 1.75], [E(3), tA[0] - 170, tA[1] - 210, 1.85], [S(4), 540, 900, 1], [S(7) - .3, 540, 900, 1], [S(7), hB[0] - 50, hB[1] + 10, 1.9], [SL2, hB[0] - 50, hB[1] + 10, 1.95], [SL2 + .8, 330, tB[1] - 190, 1.6], [S(8) + .2, 540, 900, 1], [S(9) - .15, 540, 900, 1], [S(9) + .1, hA[0] + 150, hA[1] - 40, 1.55], [E(9), hA[0] + 150, hA[1] - 60, 1.6], [S(10), 540, 900, 1], [99, 540, 900, 1]];
const cam = t => { let i = 0; while (CAM[i + 1][0] <= t) i++; const a = CAM[i], b = CAM[i + 1], k = sm(P(t, a[0], b[0] - a[0])); return [1, 2, 3].map(j => mix(a[j], b[j], k)); };

function frame(t) {
  const [cx, cy, z] = cam(t), far = z < 1.02, r = red(t), win = t > S(9) + .25 + 8 * .24;
  let o = `<defs><clipPath id="lid"><circle r="31"/></clipPath></defs><rect width="1080" height="1920" fill="#1f5f63"/>`; for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) o += `<path transform="translate(${i * 135 + (j % 2) * 67} ${j * 146 + 20}) rotate(${t * 8})" d="M0 -20L6 -6L20 0L6 6L0 20L-6 6L-20 0L-6 -6Z" fill="#2c777a"/>`;
  o += `<g data-free="1" transform="translate(540 ${(900 + 76 * (1 - P(t, S(10) - .2, .3))).toFixed(1)}) scale(${z.toFixed(4)}) rotate(${(Math.sin(t * .8) * .5).toFixed(2)}) translate(${-cx.toFixed(1)} ${-cy.toFixed(1)})">${BOARD}${LADDER}`;
  const sad = t > S(9) - .5, hot = t > S(2) - .2 && t < SL1 + .5;
  o += snake(PB, t + 1, '#8a5bb5', '#f2b84b', 27, ['नाम का फ़र्क', .5, 238], mouth(t, 'saanp', [7]), t > S(7) - .2 && t < SL2 + .4 ? 1 : 0, .8) + snake(PA, t, '#4fa34a', '#f6e04d', 34, ['आईडी नहीं', .47, 212], mouth(t, 'saanp', [0, 2, 9]), sad ? 2 : hot ? 1 : 0, 1.05);
  o += coin('chachi', t, cell(28)[0] + (t > UPL + .6 ? 160 : 0) * sm(P(t, UPL + .4, .3)), cell(28)[1], .92, t > S(4) - .1 && t < E(5) || t > S(8) && t < E(8) ? Math.abs(Math.sin(t * 7)) * 14 : 0, Math.sin(t * 3) * 3);
  o += coin('chacha', t, r[0], r[1], .98, r[2] + (win ? Math.abs(Math.sin(t * 8)) * 50 : 0), r[3] + (r[4] === 1 ? Math.sin(t * 9) * 16 : 0), r[4]);
  if (r[4] === 1) for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; o += at(r[0] + Math.cos(a) * 92, r[1] - 40 + Math.sin(a) * 30, .8, `<path d="M0 -20L6 -6L20 0L6 6L0 20L-6 6L-20 0L-6 -6Z" fill="#ffd34d" stroke="${INK}" stroke-width="4"/>`); }
  o += '</g>';
  o += die(t, S(1) - .75, 6, S(2) - .15) + die(t, T2 - .8, 2, wd(6, 'आधार') - .25) + die(t, T3 - .85, 2, UPL + .3);
  // the talk
  if (t < 2.05) o += plate(t, -1, 2.05, ['किसान की', 'साँप-सीढ़ी'], 'n', 118); else o += plate(t, 2.05, E(0) + .15, ['एक चूक, और', 'सीधे नीचे!'], 's', 104);
  o += plate(t, E(0) + .25, T1 + .75, ['छक्का!'], 'c', 130) + plate(t, T1 + .78, S(2) - .1, ['पीएम किसान में', 'नया नाम लिखवाऊँगा!'], 'c', 82);
  o += plate(t, S(2) - .08, SL1 + .02, ['फ़ार्मर आईडी है?', 'नहीं?'], 's', 96) + plate(t, SL1, S(3) - .1, ['तो फिसलो!'], 's', 136) + plate(t, S(3) - .08, S(4) - .1, ['अरे! ये कब से', 'ज़रूरी हुई?'], 'c', 96);
  o += plate(t, S(4) - .08, S(6) - .55, ['फ़ार्मर आईडी', 'कहाँ ज़रूरी?'], 'g', 92);
  o += card(t, S(4), S(5) - .05, 540, 976, 860, 680, '#2f7d4f', tx('19', 0, -95, 250, '#b5322c', 700) + tx('राज्यों में ज़रूरी', 0, 10, 84) + tx('पीएम किसान के', 0, 118, 72, '#2f7d4f') + tx('नए पंजीकरण के लिए', 0, 204, 72, '#2f7d4f') + tx('PIB, 10 मार्च 2026', 0, 286, 40, INK, 400), -2);
  o += card(t, S(5) - .02, S(6) - .6, 540, 976, 860, 680, '#c8892a', `<g transform="translate(0 -176) scale(1.5)"><path d="M-70 60C-80 -10 -40 -40 -26 -58H26C40 -40 80 -10 70 60Z" fill="#d9b071" stroke="${INK}" stroke-width="6"/><path d="M-30 -58Q0 -44 30 -58" stroke="${INK}" stroke-width="6" fill="none"/>${ICON[3](0, 14)}</g>` + tx('छत्तीसगढ़', 0, 40, 104, '#b5322c') + tx('धान की सरकारी', 0, 148, 76) + tx('ख़रीद भी इसी से', 0, 238, 76), 2);
  // two papers, two names
  const d1 = wd(6, 'आधार') - .2, d2 = wd(6, 'खतौनी') - .2, same = wd(8, 'नाम') + .1, paper = (h, n, c) => tx(h, 0, -92, 66, c) + `<path d="M-160 -62H160" stroke="${c}" stroke-width="5"/>` + `<circle cx="0" cy="8" r="34" fill="none" stroke="${INK}" stroke-width="5" opacity=".5"/><path d="M-50 74Q0 20 50 74" fill="none" stroke="${INK}" stroke-width="5" opacity=".5"/>` + tx(n, 0, 158, 88, INK);
  o += plate(t, S(6) - .5, d1, ['तो बनवा लेता हूँ!'], 'c', 98) + plate(t, d1, S(7) - .12, ['काग़ज़ दो,', 'नाम भी दो!'], 'c', 96);
  o += card(t, d1, S(7) - .1, 300, 1000, 420, 460, '#3d8fc4', paper('आधार', 'रामू', '#2a6d99'), -4) + card(t, d2, S(7) - .1, 780, 1000, 420, 460, '#c8892a', paper('खतौनी', 'रामलाल', '#8f5d10'), 4);
  if (t > d2 + .5 && t < S(7) - .2) o += at(540, 1000, back(P(t, d2 + .5, .3)), `<circle r="66" fill="#e2452f" stroke="${INK}" stroke-width="7"/>` + tx('≠', 0, 34, 100, '#fff', 700, 'font-family="Arial,sans-serif"'));
  o += plate(t, S(7) - .1, S(8) - .1, ['नाम अलग?', 'मज़ा आ गया!'], 's', 104) + plate(t, S(8) - .08, wd(8, 'फिर') - .1, ['पहले दोनों में', 'नाम एक कराओ'], 'g', 96) + plate(t, wd(8, 'फिर') - .08, S(9) - .3, ['फिर आईडी।', 'चढ़ो सीढ़ी!'], 'g', 104);
  o += card(t, S(8) + .05, T3 + .1, 300, 1000, 420, 460, '#3d8fc4', paper('आधार', t > same ? 'रामलाल' : 'रामू', '#2a6d99'), -2) + card(t, S(8) + .1, T3 + .1, 780, 1000, 420, 460, '#c8892a', paper('खतौनी', 'रामलाल', '#8f5d10'), 2);
  if (t > same && t < T3) o += at(540, 1000, back(P(t, same, .3)), `<circle r="66" fill="#2f7d4f" stroke="${INK}" stroke-width="7"/><path d="M-30 2L-8 26L32 -22" stroke="#fff" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  o += plate(t, S(9) - .28, S(10) - .2, ['हाय! मेरा खाना', 'भाग गया!'], 's', 104);
  if (t > S(10) - .2) { // the last card: whose turn is it? yours
    const k = back(P(t, S(10) - .2, .4)), u = back(P(t, wd(10, 'जाँच') - .1, .4)), cur = Math.floor(t * 2.2) % 3;
    o += plate(t, S(10) - .18, 99, ['आपकी गोटी', 'कहाँ अटकेगी?'], 'n', 108);
    [['नाम अलग?', '#8a5bb5'], ['ज़मीन पिता के नाम?', '#c8892a'], ['मोबाइल नंबर बदला?', '#3d8fc4']].forEach(([s, c], i) => { const q = back(P(t, S(10) + .1 + i * .18, .35)), on = cur === i; o += at(540 + (on ? 14 : 0), 540 + i * 136, q, `<rect x="-420" y="-54" width="852" height="116" rx="24" fill="#0004"/><rect x="-430" y="-60" width="860" height="116" rx="24" fill="${on ? c : '#fff6dd'}" stroke="${INK}" stroke-width="7"/><circle cx="-368" cy="-2" r="30" fill="${c}" stroke="${on ? '#fff' : INK}" stroke-width="6"/>` + tx(s, 34, 24, 74, on ? '#fff' : INK)); });
    if (u) o += at(540, 1050, u, `<rect x="-466" y="-84" width="944" height="188" rx="30" fill="#0005"/><rect x="-474" y="-94" width="948" height="188" rx="30" fill="#ffd34d" stroke="${INK}" stroke-width="9"/><rect x="-456" y="-76" width="912" height="152" rx="20" fill="#fff" stroke="#b5322c" stroke-width="6"/>` + tx('taazabhav.com/21', 0, 34, 98, '#8c1f1a', 700, 'font-family="Arial,sans-serif"'), Math.sin(t * 3) * .8);
    o += die(t, S(10) + .2, 1 + Math.floor(t * 3) % 6, 99, 540, 1540) + `<rect x="60" y="1660" width="960" height="120" rx="18" fill="#143f42" opacity=".92"/>` + tx('19 राज्य: PIB, मार्च 2026। बाक़ी जगह नियम राज्य से पूछें।', 540, 1708, 36, '#fff', 400) + tx('पात्र और नाम काल्पनिक।', 540, 1758, 36, '#fff', 400);
  }
  return o;
}
