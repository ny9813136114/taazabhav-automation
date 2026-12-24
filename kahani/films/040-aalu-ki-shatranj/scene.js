// "आलू की शतरंज": a real chess position in turned wood under one hanging lamp. Every move is legal:
// 1...Ra2 2.d4 Bb4+ 3.Rxb4 Qe7+ 4.Be2. Pieces are lathe profiles projected through a small camera. frame(t) -> SVG.
const L = LINES, F = 1750, CX = 540, CY = 800, RAD = Math.PI / 180;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const W = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const f1 = x => (+x).toFixed(1), hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const T = (s, x, y, z, c = '#f4dfb8', w = 700, e = '') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" text-anchor="middle" fill="${c}" ${e}>${s}</text>`;

// ---------- the moments of the game
const M = { cold: W(1, 'ठंड') - .1, leaf: L[2].s - .02, damp: W(3, 'नमी') - .12, drain: W(4, 'पानी') - .1, cloud: W(5, 'बादल') - .05, check: W(5, 'शह'), kvk: W(6, 'कृषि') - .15, last: L[8].s, days: W(8, 'आठ'), url: W(8, 'ताज़ा') - .15 };

// ---------- camera
let C;
const cam = (tx, ty, tz, az, el, dist) => { const a = az * RAD, e = el * RAD, f = [Math.sin(a) * Math.cos(e), -Math.sin(e), Math.cos(a) * Math.cos(e)], r = [Math.cos(a), 0, -Math.sin(a)], u = [Math.sin(a) * Math.sin(e), Math.cos(e), Math.cos(a) * Math.sin(e)]; C = { o: [tx - f[0] * dist, ty - f[1] * dist, tz - f[2] * dist], f, r, u, ce: Math.cos(e), se: Math.sin(e) }; };
const P = (x, y, z) => { const d = [x - C.o[0], y - C.o[1], z - C.o[2]], q = v => d[0] * v[0] + d[1] * v[1] + d[2] * v[2], w = Math.max(.6, q(C.f)); return [CX + F * q(C.r) / w, CY - F * q(C.u) / w, F / w, w]; };
const quad = (x0, z0, x1, z1, y = 0) => 'M' + [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(q => { const s = P(q[0], y, q[1]); return f1(s[0]) + ' ' + f1(s[1]); }).join('L') + 'Z';

// ---------- turned wood
const GRAD = (() => { const g = (id, dark, mid, hi, end) => { let s = ''; for (let i = 0; i <= 26; i++) { const x = i / 26, l = Math.max(0, Math.cos((x - .36) * 3.3)), n = (hash(i * 3.7 + id.length) - .5) * .13, k = cl(l * l * .95 + n + .06), a = k < .5 ? mixc(dark, mid, k * 2) : mixc(mid, hi, k * 2 - 1); s += `<stop offset="${f1(x * 100)}%" stop-color="${x > .93 ? mixc(a, end, (x - .93) * 9) : a}"/>`; } return `<linearGradient id="${id}">${s}</linearGradient>`; };
  return g('wl', '#5d3513', '#c98f4c', '#f7dda4', '#c07a3a') + g('wd', '#0d0605', '#3d2119', '#a4694a', '#5c5f78') + g('br', '#4a2c08', '#b98a2c', '#ffe9a0', '#8a5a1a'); })();
function mixc(a, b, k) { k = cl(k); const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
const smooth = pr => { const o = []; for (let i = 0; i < pr.length - 1; i++) { const [r0, y0] = pr[i], [r1, y1] = pr[i + 1], n = Math.abs(r1 - r0) > .05 && y1 - y0 > .05 ? 4 : 1; for (let j = 0; j < n; j++) { const k = j / n; o.push([mix(r0, r1, io(k)), mix(y0, y1, k)]); } } o.push(pr[pr.length - 1]); return o; };
const PR = { pawn: [[.36, 0], [.38, .06], [.37, .13], [.29, .17], [.3, .22], [.2, .3], [.13, .55], [.12, .66], [.2, .7], [.2, .74], [.1, .78], [.05, .82]],
  mid: [[.4, 0], [.42, .07], [.41, .15], [.32, .2], [.33, .26], [.22, .36], [.15, .75], [.14, .95], [.25, 1], [.25, 1.05], [.16, 1.09], [.2, 1.14], [.12, 1.2]],
  king: [[.46, 0], [.48, .08], [.47, .18], [.37, .23], [.38, .3], [.26, .42], [.18, .85], [.17, 1.05], [.3, 1.11], [.31, 1.17], [.2, 1.22], [.24, 1.28], [.17, 1.34]] };
for (const k in PR) PR[k] = smooth(PR[k]);
const lathe = (pr, g, k) => { let s = ''; const v = C.ce * k, e = C.se; for (let i = 0; i < pr.length - 1; i++) { const [r0, y0] = pr[i], [r1, y1] = pr[i + 1], a = r0 * k, b = r1 * k, Y0 = -y0 * v, Y1 = -y1 * v, d = `M${f1(-a)} ${f1(Y0)}A${f1(a)} ${f1(a * e)} 0 0 0 ${f1(a)} ${f1(Y0)}L${f1(b)} ${f1(Y1)}A${f1(b)} ${f1(b * e)} 0 0 1 ${f1(-b)} ${f1(Y1)}Z`, sl = (r0 - r1) / Math.max(.02, y1 - y0);
    s += `<path d="${d}" fill="url(#${g})"/>`; if (sl > .25) s += `<path d="${d}" fill="#fff0c8" opacity="${f1(Math.min(.42, sl * .16))}"/>`; if (sl < -.2) s += `<path d="${d}" fill="#000" opacity="${f1(Math.min(.55, -sl * .3))}"/>`; }
  const [r, y] = pr[pr.length - 1]; return s + `<ellipse cy="${f1(-y * v)}" rx="${f1(r * k)}" ry="${f1(r * k * e)}" fill="url(#${g})"/>`; };

// ---------- carved heads, 100 units = one square
const ST = (d, f, st, w = 3) => `<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const HEAD = {
  king: t => `<g transform="translate(0 -44)">` + ST('M-44 8C-50 -34 -28 -54 2 -52C36 -52 50 -26 45 8C42 38 22 52 -2 51C-28 50 -42 34 -44 8Z', 'url(#pt)', '#5d3513') +
    `<ellipse cx="-26" cy="26" rx="6" ry="3" fill="#6b3d16"/><ellipse cx="25" cy="-30" rx="5" ry="3" fill="#6b3d16"/><ellipse cx="28" cy="25" rx="5" ry="3" fill="#6b3d16"/><path d="M-30 -8q10 -9 21 -1M9 -9q11 -8 21 1M-10 25q10 5 21 -1M0 -2q-6 11 1 14" fill="none" stroke="#5a3010" stroke-width="4" stroke-linecap="round"/><path d="M-30 -2q10 6 20 0M10 -2q10 6 20 0" fill="none" stroke="#fbe6b4" stroke-width="2.5" opacity=".7"/>` +
    ST('M-34 -40L-44 -82L-20 -62L0 -94L20 -62L44 -82L34 -40Q0 -30 -34 -40Z', 'url(#br)', '#4a2c08') + `<circle cy="-97" r="7" fill="#ffe9a0"/><circle cx="-45" cy="-85" r="5" fill="#ffe9a0"/><circle cx="45" cy="-85" r="5" fill="#ffe9a0"/></g>`,
  jhulsa: t => `<g transform="translate(0 -52)">` + ST('M0 -92C40 -64 58 -24 46 18C36 48 16 56 0 56C-16 56 -36 48 -46 18C-58 -24 -40 -64 0 -92Z', 'url(#wd)', '#0a0403', 4) +
    `<path d="M0 -88V50M0 -40L34 -20M0 -40L-34 -20M0 20L30 38M0 20L-30 38" stroke="#0a0403" stroke-width="4" fill="none" opacity=".8"/><path d="M-36 -2L-10 10L-16 18Q-32 16 -36 -2ZM36 -2L10 10L16 18Q32 16 36 -2Z" fill="#ff9a3c"/><path d="M-36 -2L-10 10L-16 18Q-32 16 -36 -2ZM36 -2L10 10L16 18Q32 16 36 -2Z" fill="none" stroke="#ffe0a0" stroke-width="2" opacity="${f1(.5 + .4 * Math.sin(t * 3))}"/>` +
    [[-40, -34, 9], [-47, -20, 6], [38, -40, 7], [47, -14, 9], [-30, 40, 8], [30, 44, 7], [4, -84, 6]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#e9e6da" opacity=".85"/>`).join('') + `</g>`,
  leaf: () => ST('M0 6C-34 -14 -36 -52 0 -92C36 -52 34 -14 0 6Z', 'url(#wl)', '#5d3513') + `<path d="M0 4V-78M0 -20L-18 -36M0 -20L18 -36M0 -42L-15 -57M0 -42L15 -57" stroke="#6b3d16" stroke-width="3.5" fill="none"/>`,
  cold: t => `<g transform="translate(0 -48) rotate(${f1(4 * Math.sin(t))})">` + [0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">` + ST('M-6 0L-6 -44L0 -58L6 -44L6 0ZM-5 -28L-22 -42L-18 -48L-4 -36ZM5 -28L22 -42L18 -48L4 -36Z', 'url(#wd)', '#8fd0ee', 2.6) + `</g>`).join('') + `<circle r="10" fill="#bfe9ff"/></g>`,
  damp: () => ST('M0 -96C16 -62 40 -46 40 -18A40 40 0 0 1 -40 -18C-40 -46 -16 -62 0 -96Z', 'url(#wd)', '#5fb8d8') + `<path d="M-24 -20C-24 -38 -12 -48 -6 -62" stroke="#aee7ff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M8 8Q24 4 27 -12" stroke="#7fd0ee" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  cloud: () => ST('M-46 2C-70 0 -70 -34 -44 -36C-44 -66 -8 -74 4 -52C22 -70 52 -56 46 -32C72 -30 68 2 46 2Z', 'url(#wd)', '#9a93a8') + `<path d="M-44 -30Q-26 -34 -22 -18M4 -48Q22 -40 16 -22M46 -30Q32 -28 32 -14" stroke="#b7aec2" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,
  drain: () => ST('M-36 4V-66H36V4Z', 'url(#wl)', '#5d3513') + `<path d="M-22 4V-40H22V4Z" fill="#1c3e4a"/><path d="M-15 4V-34M-5 4V-34M5 4V-34M15 4V-34" stroke="#63c6e6" stroke-width="5"/>` + ST('M-44 -62H44V-80H-44Z', 'url(#wl)', '#5d3513') + ST('M-18 -80V-98H18V-80', 'none', '#7a4a1c', 8),
  kvk: () => ST('M-36 4V-48H36V4Z', 'url(#wl)', '#5d3513') + ST('M-48 -44L0 -92L48 -44Z', 'url(#br)', '#4a2c08') + `<path d="M-10 4V-26H10V4Z" fill="#4a2810"/><path d="M-28 -22H-17M28 -22H17" stroke="#ffe9a0" stroke-width="11"/><path d="M0 -52C-12 -60 -10 -74 0 -80C10 -74 12 -60 0 -52Z" fill="#5c7a2a"/>` };
const piece = (kind, body, side, x, z, t, o = {}) => { const s = P(x, o.y || 0, z), k = s[2]; if (s[3] < 1.5) return ''; const pr = PR[body], top = pr[pr.length - 1][1];
  const rx = x * .05, rz = z * .05, sh = P(x + rx, 0, z + rz); // light hangs above the middle, shadows lean outwards
  const shadow = o.fall ? '' : `<g opacity="${o.op === undefined ? 1 : f1(o.op)}"><ellipse cx="${f1(sh[0])}" cy="${f1(sh[1])}" rx="${f1(k * .56)}" ry="${f1(k * .56 * C.se + k * .05)}" fill="#0a0301" opacity=".5"/><ellipse cx="${f1(s[0])}" cy="${f1(s[1])}" rx="${f1(k * .45)}" ry="${f1(k * .45 * C.se)}" fill="#0a0301" opacity=".55"/></g>`;
  return shadow + `<g transform="translate(${f1(s[0])} ${f1(s[1])}) rotate(${f1(o.fall || 0)})" ${o.op !== undefined ? `opacity="${f1(o.op)}"` : ''}>` + lathe(pr, side ? 'wd' : 'wl', k) + `<g transform="translate(0 ${f1(-top * C.ce * k)}) scale(${(k / 100).toFixed(3)})">` + HEAD[kind](t) + `</g></g>`; };

// ---------- board
const X = f => f - 3.5, Z = r => r - 3.5;
const board = (t, o) => { let s = '', h = -.45; const e = 4.55, near = quad(-e, -e, e, e, 0);
  const side = (a, b) => { const q = [P(a[0], 0, a[1]), P(b[0], 0, b[1]), P(b[0], h, b[1]), P(a[0], h, a[1])]; return `<path d="M${q.map(v => f1(v[0]) + ' ' + f1(v[1])).join('L')}Z" fill="#3a1d0d"/>`; };
  s += `<path d="${quad(-e - .5, -e - .7, e + .5, e + .4, h)}" fill="#000" opacity=".55"/>`;
  if (C.f[2] > 0) s += side([-e, -e], [e, -e]); else s += side([-e, e], [e, e]);
  if (C.f[0] > .02) s += side([-e, -e], [-e, e]); if (C.f[0] < -.02) s += side([e, -e], [e, e]);
  s += `<path d="${near}" fill="#7a4520"/><path d="${quad(-4.3, -4.3, 4.3, 4.3)}" fill="none" stroke="#d9a75c" stroke-width="4"/>`;
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const n = r * 8 + f, dk = (r + f) % 2 === 0, k = hash(n + 3) * .5, x = X(f), z = Z(r);
    s += `<path d="${quad(x - .5, z - .5, x + .5, z + .5)}" fill="${dk ? mixc('#5e311a', '#7a4425', k) : mixc('#d3a060', '#e6bd80', k)}"/>`;
    for (let j = 0; j < 3; j++) { const u = x - .4 + .28 * j + .12 * hash(n * 5 + j), a = P(u, 0, z - .48), b = P(u + .06 * (hash(n + j) - .5), 0, z + .48); s += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${dk ? '#3c1c0d' : '#a8733a'}" stroke-width="2" opacity=".45"/>`; } }
  return s; };
const cell = (f, r, c, o) => o > 0 ? `<path d="${quad(X(f) - .5, Z(r) - .5, X(f) + .5, Z(r) + .5)}" fill="${c}" opacity="${o.toFixed(2)}"/>` : '';
const go = (t, a, d, from, to) => { const k = io(p(t, a, d)); return [mix(from[0], to[0], k), mix(from[1], to[1], k)]; };

const world = (t, o = {}) => { const s = [], put = (f, r, svg) => s.push([P(X(f), 0, Z(r))[3], svg]);
  const add = (kind, body, side, f, r, x) => put(f, r, piece(kind, body, side, X(f), Z(r), t, x));
  const cold = go(t, M.cold, .55, [0, 7], [0, 1]), leaf = go(t, M.leaf, .6, [3, 1], [3, 3]), damp = go(t, M.damp, .55, [5, 7], [1, 3]), dr = go(t, M.drain, .4, [1, 0], [1, 3]), cl2 = go(t, M.cloud, .5, [3, 7], [4, 6]), kv = go(t, M.kvk, .55, [5, 0], [4, 1]);
  const hit = p(t, M.drain + .28, .7), op = o.clear === undefined ? {} : { op: 1 - o.clear }, gone = o.clear >= 1;
  let b = board(t, o);
  // frost, water and the drain are laid into the wood
  const fr = p(t, M.cold + .4, 1.1) * (1 - (o.clear || 0)); for (let f = 0; f < 8; f++) b += cell(f, 1, '#d6f3ff', .5 * cl(fr * 2.4 - f * .2)) + cell(f, 2, '#d6f3ff', .16 * cl(fr * 2 - f * .2));
  const wet = p(t, M.damp + .5, .8) * (1 - p(t, M.drain + .45, 1.5)); if (wet > 0) for (let f = 0; f < 6; f++) for (let r = 0; r < 4; r++) b += cell(f, r, '#2f9cc4', wet * (.34 + .1 * Math.sin(t * 3 + f + r * 2)));
  const riv = p(t, M.drain + .15, .5) * (1 - p(t, M.drain + 2.9, .5)); if (riv > 0) { const z1 = mix(3, -.8, riv); b += `<path d="${quad(X(1) - .3, Z(z1), X(1) + .3, Z(3))}" fill="#1b7fa8"/><path d="${quad(X(1) - .22, Z(z1), X(1) + .22, Z(3))}" fill="#55c4e8"/>`; for (let i = 0; i < 7; i++) { const z = 3 - ((i / 7 * 3.8 + t * 3.2) % 3.8); if (z > z1) { const a = P(X(1) - .12 + .24 * hash(i), 0, Z(z)), c = P(X(1) - .12 + .24 * hash(i), 0, Z(Math.max(z1, z - .35))); b += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}" stroke="#e6fbff" stroke-width="7" stroke-linecap="round"/>`; } } }
  const shah = (a, len) => { const k = p(t, a, .25) * (1 - p(t, a + len, .3)); return k; };
  const ck = shah(M.check, M.kvk - M.check + .35); if (ck > 0) { const q = .55 + .35 * Math.sin(t * 11); b += cell(4, 0, '#ff2a12', ck * q); for (let r = 1; r < 6; r++) b += `<path d="${quad(X(4) - .1, Z(r) - .5, X(4) + .1, Z(r) + .5)}" fill="#ff3a1c" opacity="${f1(ck * .85)}"/>`; }
  const bl = shah(M.kvk + .4, 2.4); if (bl > 0) { b += cell(4, 1, '#ffd86a', bl * .55); for (let r = 2; r < 6; r++) b += `<path d="${quad(X(4) - .06, Z(r) - .5, X(4) + .06, Z(r) + .5)}" fill="#ff3a1c" opacity="${f1(bl * .3)}"/>`; }
  if (!gone) { for (const f of [5, 6, 7]) add('leaf', 'pawn', 0, f, 1, op);
    add('leaf', 'pawn', 0, ...leaf, op); add('drain', 'mid', 0, ...dr, op); add('kvk', 'mid', 0, ...kv, op);
    for (const f of [5, 6, 7]) put(f, 6, piece('damp', 'pawn', 1, X(f), Z(6), t, op));
    add('jhulsa', 'king', 1, 6, 7, op); add('cold', 'mid', 1, ...cold, op); add('cloud', 'king', 1, ...cl2, op);
    if (hit < 1) add('damp', 'mid', 1, damp[0] - hit * hit * 3.4, damp[1] + hit * .5, hit ? { fall: -hit * 105, op: 1 - p(hit, .75, .25) } : op); }
  add('king', 'king', 0, 4, 0, {});
  (o.extra || (() => {}))(put);
  return b + s.sort((a, c) => c[0] - a[0]).map(q => q[1]).join(''); };

// ---------- lamp light: the board glows, the room is dark; clouds eat the light
const DEFS = `<defs>${GRAD}<radialGradient id="pt" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="#fbe3ae"/><stop offset=".45" stop-color="#d9a35c"/><stop offset=".8" stop-color="#9a5f28"/><stop offset="1" stop-color="#5d3513"/></radialGradient><radialGradient id="rm" cx=".5" cy=".42" r=".72"><stop offset="0" stop-color="#4b2a14"/><stop offset=".55" stop-color="#1d0f08"/><stop offset="1" stop-color="#080403"/></radialGradient><radialGradient id="vg" cx=".5" cy=".43" r=".66"><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#050201" stop-opacity=".72"/><stop offset="1" stop-color="#050201" stop-opacity=".95"/></radialGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient><linearGradient id="bt" x2="0" y2="1"><stop offset="0" stop-color="#050201" stop-opacity="0"/><stop offset=".4" stop-color="#050201" stop-opacity=".85"/><stop offset="1" stop-color="#050201"/></linearGradient><linearGradient id="tp" x2="0" y2="1"><stop offset="0" stop-color="#050201"/><stop offset=".6" stop-color="#050201" stop-opacity=".7"/><stop offset="1" stop-color="#050201" stop-opacity="0"/></linearGradient><radialGradient id="lf" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#c3cf74"/><stop offset=".5" stop-color="#7f9a3c"/><stop offset="1" stop-color="#3c5220"/></radialGradient><radialGradient id="lb" cx=".6" cy=".3" r=".9"><stop offset="0" stop-color="#dfe3b4"/><stop offset=".6" stop-color="#a7b578"/><stop offset="1" stop-color="#5d6d3c"/></radialGradient></defs>`;
const lit = (t, body, dim = 0) => { const fl = .03 * Math.sin(t * 7.3) * Math.sin(t * 2.1); return `<rect width="1080" height="1920" fill="url(#rm)"/>` + body + `<ellipse cx="${540 + 14 * Math.sin(t * .8)}" cy="760" rx="620" ry="560" fill="url(#gl)" opacity="${f1(.62 + fl - dim * .5)}"/><rect width="1080" height="1920" fill="url(#vg)"/>` + (dim > 0 ? `<rect width="1080" height="1920" fill="#0b1020" opacity="${f1(dim * .5)}"/>` : ''); };

// ---------- words
const cap = (t) => { for (const l of L) if (t >= l.s - .05 && t < l.e + .25) { const parts = l.text.match(/[^।?!:]+[।?!:]*/g).map(s => s.trim()).filter(Boolean), tot = l.text.length; let c = 0, cur = parts[0];
    for (const q of parts) { const w0 = q.split(' ')[0].replace(/[।?!:,]/g, ''), at = Math.max(...l.words.filter(x => x[1].includes(w0) && x[0] >= l.s + (c / tot) * (l.e - l.s) - 1.1 && x[0] <= l.s + (c / tot) * (l.e - l.s) + 1.1).map(x => x[0]).slice(0, 1), c ? 0 : l.s); if (at && t >= at - .06) cur = q; c += q.length + 1; }
    const j = l.who === 'jhulsa', ws = cur.split(' '), rows = []; let r = ''; for (const w of ws) { if ((r + ' ' + w).length > 21) { rows.push(r); r = w; } else r = r ? r + ' ' + w : w; } rows.push(r);
    return rows.map((q, i) => T(q, 520, 1430 - (rows.length - 1) * 40 + i * 88, 72, j ? '#ffab6b' : '#fff0c9')).join(''); } return ''; };
const move = (t, a, end, who, big, col) => { const k = p(t, a, .22), o = k * (1 - p(t, end - .2, .2)); return o <= 0 ? '' : `<g opacity="${f1(o)}">` + T(who, 520, 204, 50, '#d9b98a', 500) + `<g transform="translate(520 ${f1(402 - (1 - k) * 30)}) scale(${f1(1.25 - .25 * io(k))})">` + T(big, 5, 9, big.length > 7 ? 138 : 178, '#000', 700, 'opacity=".6"') + T(big, 0, 0, big.length > 7 ? 138 : 178, col) + `</g></g>`; };

// ---------- the clock: cut to it after a move
const clock = (t, a, jh) => { const u = t - a, dn = [jh ? 0 : 1, jh ? 1 : 0].map((q, i) => q ? Math.min(1, u / .1) : 1 - Math.min(1, u / .1));
  const dial = (x, run, base) => { let s = `<circle cx="${x}" cy="800" r="205" fill="url(#br)" stroke="#2a1503" stroke-width="6"/><circle cx="${x}" cy="800" r="180" fill="#f6e9c8"/>`; for (let i = 0; i < 60; i++) { const q = i * 6 * RAD, r = i % 5 ? 164 : 148; s += `<path d="M${f1(x + 172 * Math.sin(q))} ${f1(800 - 172 * Math.cos(q))}L${f1(x + r * Math.sin(q))} ${f1(800 - r * Math.cos(q))}" stroke="#3b1f0c" stroke-width="${i % 5 ? 3 : 8}"/>`; }
    const h = (ang, len, w, c) => `<path d="M${x} 800L${f1(x + len * Math.sin(ang * RAD))} ${f1(800 - len * Math.cos(ang * RAD))}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; return s + h(328 + a * .3, 92, 15, '#2a1503') + h(base + a * 2, 138, 9, '#2a1503') + h((run ? Math.floor(t * 5) * 30 : 40 + a * 77), 150, 4, '#c0301a') + `<circle cx="${x}" cy="800" r="14" fill="#2a1503"/>`; };
  return `<rect width="1080" height="1920" fill="url(#rm)"/><g transform="translate(540 800) scale(${f1(1.0 + u * .08)}) rotate(${f1(-2 + u * 3)}) translate(-540 -800)">` + [270, 810].map((x, i) => `<rect x="${x - 60}" y="${430 + dn[i] * 62}" width="120" height="150" rx="18" fill="${i ? 'url(#wd)' : 'url(#wl)'}" stroke="#1a0c04" stroke-width="5"/>`).join('') + `<path d="M20 540H1060V1070Q540 1130 20 1070Z" fill="url(#wl)" stroke="#2a1503" stroke-width="8"/>` + [...Array(9)].map((_, i) => `<path d="M24 ${570 + i * 58}Q400 ${548 + i * 60 + 20 * hash(i)} 1056 ${574 + i * 57}" fill="none" stroke="#7a4a1c" stroke-width="4" opacity=".4"/>`).join('') + dial(270, jh, 336) + dial(810, !jh, 345) + `</g><rect width="1080" height="1920" fill="url(#vg)"/>` + T('आलू', 270, 1290, 82, jh ? '#fff0c9' : '#8d7250') + T('झुलसा', 810, 1290, 82, jh ? '#7a4a34' : '#ffab6b'); };

// ---------- the leaf, carved large; it really turns over
const leafShot = t => { const flip = io(p(t, W(2, 'पलटकर') - .1, .7)), a1 = W(2, 'नीचे') - .15, f2 = io(p(t, a1, .6)), ang = flip * 180 + (1 - flip) * 0, back2 = io(p(t, W(2, 'किनारे') - .25, .5)), th = mix(mix(0, 180, flip), 0, back2) + f2 * 180, c = Math.cos(th * RAD), under = c < 0, spot = p(t, W(2, 'भूरा') - .2, .5), fz = p(t, W(2, 'सफ़ेद') - .15, .7), sick = p(t, W(2, 'किनारे') - .3, .6);
  const out = 'M0 430C-250 300 -330 20 -250 -190C-190 -340 -70 -420 0 -500C70 -420 190 -340 250 -190C330 20 250 300 0 430Z';
  const veins = [...Array(6)].map((_, i) => { const y = 300 - i * 118, l = [150, 225, 260, 235, 175, 90][i]; return `M0 ${y}Q${-l * .5} ${y - 40} ${-l} ${y - 105}M0 ${y}Q${l * .5} ${y - 40} ${l} ${y - 105}`; }).join('');
  const blot = 'M-290 60C-230 40 -170 70 -160 130C-150 190 -100 200 -110 260C-116 310 -60 330 -40 415C-180 340 -262 210 -290 60ZM262 -160C210 -170 170 -130 185 -80C196 -40 240 -30 291 -20C300 -70 290 -110 262 -160Z';
  const x0 = Math.max(.04, Math.abs(c));
  let s = `<g transform="translate(540 850) rotate(${f1(-9 + 2 * Math.sin(t))}) scale(${x0.toFixed(3)} 1)"><clipPath id="lc"><path d="${out}"/></clipPath><path d="M0 420Q20 520 90 600" stroke="#5d3513" stroke-width="30" fill="none" stroke-linecap="round"/><path d="${out}" fill="url(#${under ? 'lb' : 'lf'})" stroke="#2c3b14" stroke-width="10"/><g clip-path="url(#lc)" ${under ? 'transform="scale(-1 1)"' : ''}>` +
    [...Array(26)].map((_, i) => `<path d="M${-330 + i * 26} -520Q${-300 + i * 26 + 30 * hash(i)} 0 ${-330 + i * 26} 460" stroke="${under ? '#7d8a52' : '#4d6526'}" stroke-width="3" fill="none" opacity=".4"/>`).join('') + (sick > 0 ? `<g opacity="${f1(sick)}"><path d="${blot}" fill="none" stroke="#d6d06a" stroke-width="44" opacity=".75"/><path d="${blot}" fill="#4a2413"/><path d="${blot}" fill="none" stroke="#2a120a" stroke-width="9"/></g>` : '');
  if (under && fz > 0) for (let i = 0; i < 92; i++) { const q = i / 92, A = q < .72 ? [[-285, 45], [-228, 28], [-160, 66], [-146, 130], [-132, 188], [-92, 200], [-96, 262], [-98, 306], [-44, 330], [-24, 410]] : [[258, -176], [205, -184], [156, -134], [172, -78], [186, -32], [240, -16], [292, -6]], u = (q < .72 ? q / .72 : (q - .72) / .28) * (A.length - 1.001), n = Math.floor(u), x = mix(A[n][0], A[n + 1][0], u - n) + (hash(i) - .5) * 34, y = mix(A[n][1], A[n + 1][1], u - n) + (hash(i + 50) - .5) * 34, r = (9 + 13 * hash(i + 9)) * cl(fz * 2 - hash(i + 3)); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fffef6" opacity=".88"/>`; }
  s += `</g><path d="M0 420V-480${veins}" fill="none" stroke="${under ? '#e8ebc6' : '#d8df96'}" stroke-width="${under ? 13 : 8}" stroke-linecap="round" opacity=".85"/></g>`;
  const lab = (o, a, b, x, y) => o <= 0 ? '' : `<g opacity="${f1(o)}">` + T(a, x, y, 88, '#fff0c9') + (b ? T(b, x, y + 70, 50, '#d9b98a', 500) : '') + `</g>`;
  const o1 = 1 - p(t, W(2, 'किनारे') - .3, .15), o2 = p(t, W(2, 'किनारे') - .1, .2) * (1 - p(t, a1 - .1, .15)), o3 = p(t, a1 + .05, .2);
  return lit(t, s) + shade + lab(o1, 'पत्ती पलटो', 'रोज़ सुबह', 520, 255) + lab(o2, 'भूरा दाग़', 'पत्ती के किनारे', 520, 255) + lab(o3 * fz, 'सफ़ेद रुई', 'पत्ती के नीचे', 520, 255); };

// ---------- eight squares, eight days
const ICON = ['s', 's', 'c', 'r', 'c', 'f', 's', 's'];
const icon = (k, t) => k === 's' ? `<circle r="21" fill="#ffcf4a"/>` + [...Array(8)].map((_, i) => `<path transform="rotate(${i * 45 + t * 14})" d="M0 -29V-39" stroke="#ffcf4a" stroke-width="7" stroke-linecap="round"/>`).join('') : k === 'f' ? [0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 -36V36M-9 -30L0 -20L9 -30M-9 30L0 20L9 30" stroke="#bfeeff" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('') :
  `<path d="M-30 ${k === 'r' ? 2 : 14}C-44 0 -34 -22 -20 -18C-12 -38 16 -34 18 -16C38 -18 40 ${k === 'r' ? 2 : 14} 26 ${k === 'r' ? 2 : 14}Z" fill="#dcd8e2"/>` + (k === 'r' ? [-16, 2, 20].map((x, i) => `<path d="M${x} ${12 + (t * 22 + i * 5) % 9}l-5 13" stroke="#6fd0f2" stroke-width="6" stroke-linecap="round"/>`).join('') : '');
const days = t => { const k = io(p(t, M.last - .1, 1.3)); cam(0, 0, mix(-1.2, -.7, k), 0, mix(26, 46, k), mix(12.5, 13.6, k));
  const w = world(t, { clear: p(t, M.last - .1, .9) });
  let s = ''; for (let i = 0; i < 8; i++) { const a = M.days - .15 + i * .15, q = p(t, a, .3), y = 1 - (1 - q) ** 3; if (q <= 0) continue; const c = P(X(i), .02, Z(5)), u = c[2] / 100; s += cell(i, 5, '#ffe08a', .65 * y * (.8 + .2 * Math.sin(t * 3 - i))) + `<g transform="translate(${f1(c[0])} ${f1(c[1] - 74 * y - 5 * Math.sin(t * 2.4 - i * .7))}) scale(${(u * (.6 + .4 * y) * .98).toFixed(3)})" opacity="${f1(q)}"><circle r="51" fill="url(#wd)" stroke="#d9a75c" stroke-width="5"/>${icon(ICON[i], t)}</g>`; }
  return lit(t, w + s, 0) + (t > M.days - .2 ? `<g opacity="${f1(p(t, M.days - .2, .25))}">` + T('8 खाने, 8 दिन', 520, 290, 112, '#ffe0a0') + T('तापमान, बारिश, हवा, पाला', 520, 370, 56, '#fff0c9', 500) + `</g>` : T('अगली चाल पहले देखो', 520, 290, 92, '#ffe0a0', 700, `opacity="${f1(p(t, M.last + .2, .3))}"`)); };
const url = t => { const k = p(t, M.url, .3), z = 1.12 - .12 * io(k); return `<g opacity="${f1(k)}"><g transform="translate(520 1330) scale(${z.toFixed(3)})"><rect x="-452" y="-100" width="904" height="176" rx="22" fill="#f7dda4" stroke="#ffe9a0" stroke-width="6"/>` + `<text y="18" font-size="100" font-weight="700" font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" text-anchor="middle" fill="#2a1203" textLength="830" lengthAdjust="spacingAndGlyphs">taazabhav.com/40</text></g>` + T('अपने गाँव का मौसम देखो, मुफ़्त', 520, 1500, 62, '#fff0c9') + `</g>`; };

const black = o => o > 0 ? `<rect width="1080" height="1920" fill="#050201" opacity="${f1(o)}"/>` : '';
const shade = `<rect y="1230" width="1080" height="690" fill="url(#bt)"/><rect width="1080" height="560" fill="url(#tp)" opacity=".8"/>`;
function frame(t) {
  let s = '', dim = p(t, M.cloud + .3, .8) * .75, say = cap(t);
  const u = (a, d) => io(p(t, a, d));
  const clk = [[L[2].s - .62, 1], [L[2].e + .02, 0], [L[4].s - .5, 1], [L[5].s - .46, 0], [L[6].e + .04, 0]].find(q => t >= q[0] && t < q[0] + .5);
  if (clk) return DEFS + clock(t, clk[0], clk[1]);
  if (t < W(0, 'कुछ') - .1) { cam(X(6), 1.5, Z(7), 40 - t * 7, 33, 5.2 - t * .3); s = lit(t, world(t)) + shade + T('झुलसा', 520, 330, 190, '#ffab6b', 700, `opacity="1"`); }
  else if (t < M.cold - .5) { const q = t - 2; cam(mix(1, X(4), u(2, 2.6)), mix(.4, 1.4, u(2, 2.6)), mix(0, Z(0), u(2, 2.6)), 180 - 26 + q * 3, mix(30, 13, u(2, 2.6)), mix(17, 6.6, u(2, 2.6))); s = lit(t, world(t)) + shade + move(t, 2.7, M.cold - .4, 'सामने: एक अकेला राजा', 'आलू', '#ffe0a0'); }
  else if (t < L[2].s) { cam(mix(-.4, -1.6, u(M.cold, .7)), .4, mix(1, -.9, u(M.cold, .7)), 14, 33, mix(16, 12.6, u(M.cold, .9))); s = lit(t, world(t)) + shade + move(t, M.cold, 99, 'झुलसा की चाल', 'ठंड', '#bfe9ff'); }
  else if (t < W(2, 'सुबह') + .1) { cam(X(3), .7, mix(Z(1), Z(3), u(M.leaf, .6)), 26, 27, mix(9, 6, u(M.leaf, 1.3))); s = lit(t, world(t)) + shade + move(t, M.leaf, 99, 'आलू की चाल', 'नज़र', '#d6e58a'); }
  else if (t < L[2].e + .05) s = leafShot(t);
  else if (t < L[4].s) { const q = u(M.damp, .7); cam(mix(.8, -1.9, q), .4, mix(1.6, -.9, q), -12, 35, mix(15, 12.4, q)); s = lit(t, world(t)) + shade + move(t, M.damp, 99, 'झुलसा की चाल', 'नमी', '#8fdcf6'); }
  else if (t < L[5].s) { const q = u(M.drain - .2, 1.6); cam(mix(-1.4, -1.9, q), .2, -1.7, mix(-14, -24, q), mix(38, 46, q), mix(12.5, 10.8, q)); s = lit(t, world(t)) + shade + move(t, L[4].s, M.drain - .02, 'आलू की चाल', 'सिंचाई बंद', '#d6e58a') + move(t, M.drain, 99, 'आलू की चाल', 'पानी बाहर', '#d6e58a'); }
  else if (t < L[6].s - .25) { const q = u(M.check - .1, .5), sh = p(t, M.check, .05) * (1 - p(t, M.check, .5)) * 14; cam(mix(.4, .5, q), .5, mix(1.2, -1.2, q), 10, mix(32, 27, q), mix(15, 11.6, q)); s = lit(t, `<g transform="translate(${f1(sh * Math.sin(t * 90))} 0)">${world(t)}</g>`, dim) + shade + (t < M.check ? move(t, M.cloud, 99, 'झुलसा की चाल', 'बादल', '#cfc6dc') : move(t, M.check, 99, 'राजा ख़तरे में', 'शह!', '#ff5a36')); }
  else if (t < L[7].s) { const q = u(M.kvk, .8); cam(X(4) + mix(0, .2, q), mix(1.5, 1, q), mix(Z(0), Z(1.2), q), mix(28, 68, u(L[6].s, 3.4)), mix(12, 24, q), mix(6.4, 7.4, q)); s = lit(t, world(t), dim * (1 - q * .7)) + shade + (t < M.kvk ? '' : move(t, M.kvk, 99, 'आलू की चाल', 'KVK', '#ffe0a0')); }
  else if (t < M.last - .1) { const q = p(t, L[7].s, 2.4); cam(mix(-2.6, .2, io(q)), .9, mix(-1.8, 2, io(q)), 170, 13, mix(8.5, 9.6, q)); s = lit(t, world(t), .55) + shade + move(t, L[7].s + .1, 99, 'अब भी बिसात पर', 'ठंड और बादल', '#cfe0f0'); }
  else { s = days(t) + shade.replace('opacity=".8"', 'opacity=".0"'); if (t >= M.url - .05) return DEFS + s + url(t); }
  return DEFS + s + say + black(p(t, 42.7, .3) * .6);
}
