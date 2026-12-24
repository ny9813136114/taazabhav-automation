// लाइट आई! ...गई: the whole world is one ink line (buffalo, ground, bed, man, pump, pole, wire, bulb). Light off = only eyes are left.
const INK = '#141414', PAPER = '#fdfcf8', G = 1290, BULB = [430, 610], BOX = [745, 985];
const ON = [[.7, 2.75], [4.0, 5.0], [6.4, 10.3]];
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), k = (t, a, b) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x;
const mixP = (a, b, x) => [mix(a[0], b[0], x), mix(a[1], b[1], x)];
const lit = t => ON.some(([a, b]) => t >= a && t < b);
let boil = 0;
const wob = (i, q) => 3.2 * Math.sin(i * 12.9 + q * 7.7 + boil * 2.4 + Math.sin(i * 4.1 + boil * 5.3) * 3);
// smooth curve through points, continuing the one path
function run(pts, first) {
  const p = pts.map((a, i) => [a[0] + wob(i, 1), a[1] + wob(i, 2)]); let d = (first ? 'M' : 'L') + p[0].map(n => n.toFixed(1)).join(' ');
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, f = 6;
    d += `C${(b[0] + (c[0] - a[0]) / f).toFixed(1)} ${(b[1] + (c[1] - a[1]) / f).toFixed(1)} ${(c[0] - (e[0] - b[0]) / f).toFixed(1)} ${(c[1] - (e[1] - b[1]) / f).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
  return d;
}
const line = pts => pts.map((a, i) => 'L' + (a[0] + wob(i, 3)).toFixed(1) + ' ' + (a[1] + wob(i, 4)).toFixed(1)).join('');
// head: the line goes round once, then folds itself into a turban
function head([x, y], tilt, dir) {
  const r = 66, at = (a, q = 1) => [x + Math.cos(a + tilt) * r * q * dir, y + Math.sin(a + tilt) * r * q], o = [];
  for (let i = 0; i <= 10; i++) o.push(at(1.9 + i * .56, i > 3 && i < 9 ? 1 : 1));
  const w = (a, b) => [x + (a * Math.cos(tilt) - b * Math.sin(tilt)) * dir, y + a * Math.sin(tilt) + b * Math.cos(tilt)];
  o.push(w(70, -34), w(40, -62), w(-50, -50), w(-84, -36), w(-66, -92), w(10, -84), w(78, -50), w(66, -104), w(0, -128), w(-62, -92), w(-96, -60), w(-128, -6), w(-104, 26), w(-84, -20), w(-62, 20), w(-30, 60));
  return o;
}
// standing / running man. hip, lean, feet, hand -> the line, and where the head is
function man(o) {
  const { x, y = G, dir = 1, lean = 0, fL, fR, hand, tilt = 0, sq = 1 } = o, H = [x, y - 185 * sq], S = [x + Math.sin(lean) * 150 * dir, H[1] - Math.cos(lean) * 140 * sq], C = [S[0] + (22 + Math.sin(lean) * 74) * dir, S[1] - Math.cos(lean) * 84];
  const knee = (f, b) => [(H[0] + f[0]) / 2 + b * dir, (H[1] + f[1]) / 2 - 8], q = tilt + lean * .6;
  const hd = hand, el = [(S[0] + hd[0]) / 2 + 6 * dir, (S[1] + hd[1]) / 2 + 34];
  return { c: C, tilt: q, dir, d: g => run([[fL[0] - 58 * dir, Math.max(fL[1], G)], [fL[0] - 26 * dir, fL[1] + 2], [fL[0] + 30 * dir, fL[1] - 8], [fL[0] - 4 * dir, fL[1] - 26], knee(fL, 16), [H[0] - 34 * dir, H[1] + 14], [H[0] - 46 * dir, H[1] - 30], [(H[0] + S[0]) / 2 - 44 * dir, (H[1] + S[1]) / 2], [S[0] - 34 * dir, S[1] + 6],
    ...head(C, q, dir), [S[0] + 22 * dir, S[1] + 4], [el[0], el[1] - 14], [hd[0] - 14 * dir, hd[1] - 14], [hd[0] + 24 * dir, hd[1] - 6], [hd[0] - 6 * dir, hd[1] + 14], [el[0], el[1] + 16], [(H[0] + S[0]) / 2 + 40 * dir, (H[1] + S[1]) / 2 + 26], [H[0] + 36 * dir, H[1] - 4], [H[0] + 30 * dir, H[1] + 26],
    knee(fR, 30), [fR[0] + 4 * dir, fR[1] - 26], [fR[0] + 44 * dir, fR[1] - 6], [fR[0] + 6 * dir, fR[1] + 2]]) };
}
function runner(x, ph, o = {}) { const s = Math.sin(ph), c = Math.cos(ph), dir = o.dir || 1;
  return man({ x, y: G - 16 - 16 * Math.abs(c), dir, lean: .38, fL: [x + 105 * s * dir, G - 58 * Math.max(0, c)], fR: [x - 105 * s * dir, G - 58 * Math.max(0, -c)], hand: [x + (150 + 26 * s) * dir, G - 330 + 40 * c], ...o }); }
const stand = (x, o = {}) => man({ x, dir: 1, lean: 0, fL: [x - 34, G], fR: [x + 34, G], hand: [x + 70, G - 190], ...o });
const BEDY = G - 125;
const bed0 = [[60, G], [60, BEDY - 30], [60, BEDY]], bed1 = [[440, BEDY], [440, BEDY - 24], [440, G]];
function inBed(up) { // up 0 = asleep, 1 = sitting bolt upright
  const c = mixP([140, BEDY - 66], [232, BEDY - 236], up), q = mix(-1.35, 0, up), b = Math.sin(boil * 2) * 3;
  return { c, tilt: q, dir: 1, d: () => run([[100, BEDY - 4], mixP([100, BEDY - 8], [170, BEDY - 20], up), mixP([104, BEDY - 30], [176, BEDY - 110], up), ...head(c, q, 1), mixP([214, BEDY - 60], [262, BEDY - 130], up), [290, BEDY - 78 + b - 10 * up], [350, BEDY - 96 + b], [396, BEDY - 70], [418, BEDY - 6]]) };
}
// what he does at every moment
function him(t) {
  if (t < 1.2) return { bed: 1, ...inBed(k(t, .78, .95)), eyes: { l: t < .8 ? 1 : 0, r: t < .8 ? 1 : 0, look: [.3, -.7], big: 1 + .5 * k(t, .8, .92) - .3 * k(t, 1.05, 1.2) } };
  if (t < 1.45) { const u = (t - 1.2) / .25, x = mix(260, 400, u); return { ...man({ x, y: G - 40 - 95 * Math.sin(Math.PI * mix(.3, 1, u)), lean: .2, fL: [x - 60, G - 40 - 90 * Math.sin(Math.PI * mix(.3, 1, u))], fR: [x + 80, G - 20 - 90 * Math.sin(Math.PI * mix(.3, 1, u))], hand: [x + 150, G - 400 + 80 * u] }), eyes: { look: [.8, -.1], big: 1.2 } }; }
  if (t < 2.35) return { ...runner(mix(390, 535, (t - 1.45) / .9), t * 19), eyes: { look: [.8, .1] } };
  if (t < 4) { const u = k(t, 2.35, 2.74), s = k(t, 3.5, 3.95); const m = man({ x: 545, lean: mix(.34, .2, u), fL: [480, G], fR: [605, G], hand: mixP([635, G - 330], [BOX[0] - 62, BOX[1] + 22], u) });
    return { ...m, eyes: { look: t < 2.8 ? [.9, 0] : t < 3.25 ? [-.45, -.85] : t < 3.4 ? [0, 0] : [0, .05], l: blink(t, [3.12, 3.32]), r: blink(t, [3.12, 3.32]), big: t < 2.75 ? 1.15 : 1 } }; }
  if (t < 4.3) return { ...stand(450, { dir: -1, fL: [490, G], fR: [400, G - 34 * (t < 4.05 ? 1 : 1)], hand: [386, G - 250] }), eyes: { look: t < 4.12 ? [-.8, .3] : [.7, -.75], big: t < 4.12 ? 1 : 1.35 } };
  if (t < 4.68) return { ...runner(mix(430, 510, (t - 4.3) / .38), t * 30), eyes: { look: [.9, 0], big: 1.2 } };
  if (t < 5) { const u = (t - 4.68) / .32, x = mix(495, 535, u), y = G - 150 * Math.sin(Math.PI * mix(.15, .75, u)); return { ...man({ x, y: y + 40, lean: 1.0, fL: [x - 190, y - 60], fR: [x - 150, y - 10], hand: [mix(x + 230, BOX[0] - 60, u), mix(y - 230, BOX[1] + 26, u)] }), eyes: { look: [.9, .1], big: 1.3 } }; }
  if (t < 6.4) { const f = k(t, 5.0, 5.18); return { c: [mix(640, 650, f), mix(1080, G - 70, f)], tilt: mix(.6, 1.25, f), dir: 1, d: () => '', eyes: { look: t < 5.7 ? [0, 0] : t < 5.95 ? [-.7, -.7] : [.75, -.1], l: t > 5.95 ? .5 : blink(t, [5.45, 5.6]), r: t > 5.95 ? .5 : blink(t, [5.52]), up: k(t, 5.72, 5.95) } }; }
  if (t < 8.72) { const a = k(t, 7.35, 7.6) * .45 + k(t, 7.95, 8.2) * .35 + k(t, 8.5, 8.7) * .2, open = t > 6.95 && !(t > 7.62 && t < 7.92);
    return { ...stand(570, { tilt: -.1 + .05 * Math.sin(t * 5) * (t < 6.95 ? 1 : 0), hand: mixP([640, G - 180], [BOX[0] - 58, BOX[1] + 26], a) }), snore: t < 6.95, eyes: { look: [-.6, -.8], l: open ? 0 : 1, r: t > 8.3 ? .15 : 1 } }; }
  if (t < 9.25) return { ...stand(570, { hand: [BOX[0] - 58, BOX[1] + 40], sq: 1 }), eyes: { look: t < 9 ? [-.6, -.85] : [0, 0], big: 1.45 } };
  if (t < 10.3) { const j = Math.abs(Math.sin((t - 9.25) * 9)), s = Math.sin((t - 9.25) * 9), y = G - 74 * j; return { ...man({ x: 565, y, lean: .12 * s, fL: [505 - 40 * j, y + 6 - 50 * j], fR: [625 + 40 * j, y + 6 - 30 * j], hand: [690 + 40 * s, y - 470] }), joy: 1, eyes: { look: [0, -.2], big: 1.2, smile: 1 } }; }
  return { ...stand(565), eyes: { look: t < 11.0 ? [-.2, -.85] : t < 11.75 ? [0, 0] : t < 12.35 ? [-.75, .7] : [0, 0], l: blink(t, [10.75, 10.92, 12.3]), r: blink(t, [10.75, 10.92, 12.3]), big: t < 10.6 ? 1.25 : 1 } };
}
const blink = (t, a) => a.some(b => t > b && t < b + .1) ? 1 : 0;
function eyes(m, dark) {
  const e = m.eyes, up = e.up || 0, c = [m.c[0], m.c[1] - 230 * up], q = (m.tilt || 0) * (1 - up), r = (dark ? 46 : 24) * (e.big || 1), gap = dark ? 54 : 27; let o = '';
  for (const [s, lid] of [[-1, e.l || 0], [1, e.r || 0]]) { const x = c[0] + 10 * m.dir + s * gap * Math.cos(q) * 1, y = c[1] - 2 + s * gap * Math.sin(q) * m.dir;
    if (e.smile) { o += `<path d="M${x - r} ${y + 6}q${r} ${-r * 1.7} ${2 * r} 0" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`; continue; }
    if (lid >= 1) { o += dark ? '' : `<path d="M${x - r} ${y}q${r} ${r * .8} ${2 * r} 0" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`; continue; }
    const id = 'e' + s + (dark ? 'd' : 'l'), top = y - r + 2 * r * lid;
    o += `<clipPath id="${id}"><rect x="${x - r - 6}" y="${top}" width="${2 * r + 12}" height="${2 * r + 12}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="${dark ? 0 : 7}"/><circle cx="${x + e.look[0] * r * .48}" cy="${y + e.look[1] * r * .48}" r="${r * .42}" fill="${INK}"/></g>`;
    if (lid > 0 && !dark) o += `<path d="M${x - r} ${top}h${2 * r}" stroke="${INK}" stroke-width="8"/>`; }
  return o;
}
// the buffalo has seen it all before
const BUF = [262, 1500];
function buffaloEyes(t, look, lid, dark) { let o = ''; for (const s of [-1, 1]) { const x = BUF[0] + s * (dark ? 74 : 62), y = BUF[1] - 6, r = dark ? 40 : 25, id = 'b' + s + (dark ? 'd' : 'l'), top = y - r + 2 * r * lid;
  o += `<clipPath id="${id}"><rect x="${x - r - 6}" y="${top}" width="${2 * r + 12}" height="${2 * r + 12}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="${dark ? 0 : 7}"/><circle cx="${x + look[0] * r * .5}" cy="${y + look[1] * r * .3 + r * .2}" r="${r * .45}" fill="${INK}"/></g>` + (dark ? '' : `<path d="M${x - r - 4} ${top}h${2 * r + 8}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`); } return o; }
function buffalo(t) { const [x, y] = BUF, c = 9 * Math.sin(t * 7), n = 4 * Math.sin(t * 3.5);
  return run([[1100, y + 190], [960, y + 90], [800, y - 10], [600, y - 38], [430, y - 20], [372, y - 48], [396, y - 88], [452, y - 128], [440, y - 176], [388, y - 196], [430, y - 160], [410, y - 128], [340, y - 96], [262, y - 104], [184, y - 96], [114, y - 128], [94, y - 160], [136, y - 196], [84, y - 176], [72, y - 128], [128, y - 88], [150, y - 40], [168, y + 50], [186 + c, y + 130 + n], [262 + c, y + 166 + n], [338 + c, y + 130 + n], [356, y + 50], [374, y - 30]], true);
}
function mouth(t) { const [x, y] = BUF, c = 9 * Math.sin(t * 7), n = 4 * Math.sin(t * 3.5); return `M${x - 34 + c} ${y + 96 + n}q8 -14 18 0M${x + 18 + c} ${y + 96 + n}q8 -14 18 0M${x - 40 + c} ${y + 136 + n}q40 ${18 + c} 80 0`; }
function pump(t) { const s = t > 9.2 && t < 10.3 ? 5 * Math.sin(t * 90) : 0, [x, y] = BOX, off = t > 8.72 && t < 10.3;
  return { d: line([[635, G], [681, G], [681, G - 70 + s], [705, G - 96 + s], [721, G - 96 + s]]) + run([[721, G - 96 + s], [745, G - 126 + s], [783, G - 126 + s], [795, G - 90 + s]]) + line([[875, G - 104 + s], [935, G - 104 + s], [935, G - 70 + s], [875, G - 70 + s], [875, G], [805, G], [805, y + 70], [x + 58, y + 70], [x - 46, y + 70], [x - 46, y - 62], [x + 58, y - 62], [x + 58, y + 70], [x + 60, y - 62], [805, 560], [797, 520], [791, 500]])
      + run([[791, 500], [705, 560], [600, 505], [BULB[0] + 40, 462], [BULB[0] - 4, 470], [BULB[0], 522]]) + line([[BULB[0] - 26, 522], [BULB[0] - 26, 550]]) + run([[BULB[0] - 26, 550], [BULB[0] - 66, 600], [BULB[0] - 58, 658], [BULB[0], 686], [BULB[0] + 58, 658], [BULB[0] + 66, 600], [BULB[0] + 26, 550]]) + line([[BULB[0] + 26, 522], [BULB[0] - 26, 522]]),
    lever: `<circle cx="${x + 6}" cy="${y + 14}" r="13" fill="${INK}"/><path d="M${x + 6} ${y + 14}l${off ? 0 : -44} ${off ? -52 : 26}" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>` }; }
function water(t) { if (t < 9.2) return ''; let o = ''; const g = k(t, 9.2, 9.4); for (let i = 0; i < 4; i++) { const w = 6 * Math.sin(t * 24 + i * 2); o += `<path d="M935 ${G - 98 + i * 11}C${985 + w} ${G - 96 + i * 11} ${981 + i * 16 + w} ${G - 40} ${970 + i * 17} ${G - 98 + (100 - i * 0) * g + i * 2}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`; }
  for (let i = 0; i < 12; i++) { const u = (t * 2.3 + i / 12) % 1; o += `<circle cx="${955 - 85 * Math.sin(i * 2.4) * u}" cy="${G - 20 - 210 * Math.sin(Math.PI * u)}" r="${11 - 4 * u}" fill="${INK}"/>`; } return o; }
const word = (s, x, y, z, f, rot = 0, a = 'middle') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${f}" text-anchor="${a}" transform="rotate(${rot} ${x} ${y})">${s}</text>`;
function snore(t, dark, x, y) { let o = ''; for (let i = 0; i < 2; i++) { const u = (t * .9 + i * .5) % 1; o += `<g opacity="${Math.sin(Math.PI * u) > .25 ? 1 : 0}">` + word('खर्र', x + 60 * u, y - 100 * u, 50 + 34 * u, dark ? '#bbb' : INK, -12) + '</g>'; } return o; }
function frame(t) {
  boil = Math.floor(t * 9); const L = lit(t), m = him(t);
  if (!L) {
    let o = `<rect width="1080" height="1920" fill="#060606"/>`;
    if (t < .7) o += word('रात के 2 बजे…', 540, 380, 118, '#fff') + snore(t + .35, true, 220, 1050);
    else if (t < 4) o += t > 3.0 ? word('गई।', 540, 380, 130, '#fff') : '';
    else if (t < 6.4) o += t > 5.3 ? word('फिर गई।', 540, 380, 130, '#fff') : '';
    else { if (t > 11.15) o += buffaloEyes(t, t < 12.4 ? [.8, -.7] : [0, 0], t > 12.2 && t < 12.3 ? .95 : mix(.98, .5, k(t, 11.15, 11.45)), true);
      if (t > 11.7) o += word('भैंस: “रोज़ का है।”', 540, 380, 104, '#fff'); else { const u = Math.max(0, t - 10.62); o += `<g transform="rotate(-3 540 380)">` + word('गई।', 455, 380, 190, '#fff', 0, 'start') + '</g>' + (u < .75 ? `<g transform="translate(268 ${380 + 2600 * u * u}) rotate(${-3 - 70 * u})">` + word('चल', 0, 0, 190, '#fff') + '</g>' : ''); }
      if (t > 11) o += `<text x="740" y="1520" font-size="44" fill="#8d8d8d" text-anchor="middle" style="font-family:Arial,sans-serif">taazabhav.com</text>`; }
    // bulb wire still glows for a blink
    const off = Math.min(...ON.map(([, b]) => t >= b ? t - b : 9)); if (off < .22) o += `<path d="M${BULB[0] - 18} 616q9 -26 18 0t18 0" fill="none" stroke="#ff9d2e" stroke-width="7" opacity="${1 - off / .22}"/>`;
    return o + (t < .7 ? '' : eyes(m, true));
  }
  const since = t - ON.find(([a, b]) => t >= a && t < b)[0], fl = since > .05 && since < .1 ? .3 : 1, p = pump(t), md = m.d();
  const glow = 1 + .03 * Math.sin(t * 40);
  let rays = ''; for (let i = 0; i < 11; i++) { const a = Math.PI * (i / 10) * 1.3 - .47, r1 = 106 + 8 * Math.sin(t * 18 + i * 2), r2 = r1 + 40 + 12 * (i % 2); rays += `<path d="M${BULB[0] + Math.cos(a) * r1} ${BULB[1] + Math.sin(a) * r1}L${BULB[0] + Math.cos(a) * r2} ${BULB[1] + Math.sin(a) * r2}" stroke="#ffc400" stroke-width="13" stroke-linecap="round"/>`; }
  const bedline = m.bed ? line(bed0) + md + line(bed1) : line([...bed0]) + run([[60, BEDY], [170, BEDY + 12], [330, BEDY + 12], [440, BEDY]]) + line(bed1) + md;
  const d = buffalo(t) + line([[374, BUF[1] - 30]]) + `M-30 ${G}` + line([[-30, G]]) + bedline + p.d + mouth(t);
  let o = `<rect width="1080" height="1920" fill="${PAPER}"/><g opacity="${fl}"><circle cx="${BULB[0]}" cy="${BULB[1]}" r="${190 * glow}" fill="#ffe680" opacity=".45"/><circle cx="${BULB[0]}" cy="${BULB[1]}" r="66" fill="#ffd21a"/>${rays}</g>`;
  o += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M${BULB[0] - 18} 616q9 -26 18 0t18 0" fill="none" stroke="${INK}" stroke-width="5"/>${p.lever}` + water(t);
  const q = m.tilt * 57.3 * m.dir; o += `<path transform="translate(${m.c[0] + 10 * m.dir} ${m.c[1] + 36}) rotate(${q} ${-10 * m.dir} -36)" d="M0 0c-12 -12 -34 -8 -44 -16c4 18 26 28 44 18c18 10 40 0 44 -18c-10 8 -32 4 -44 16z" fill="${INK}" stroke="${INK}" stroke-width="4"/>` + eyes(m, false);
  const bx = cl((m.c[0] - 262) / 340, -.6, .9); o += buffaloEyes(t, [bx, -.8], .46, false);
  if (m.snore) o += snore(t, false, m.c[0] - 230, m.c[1] - 60);
  const pop = s => 1 + .1 * Math.exp(-s * 14) * Math.cos(s * 40), big = (s, z, since) => `<g transform="translate(540 380) scale(${pop(since)})">${word(s, 0, 0, z, INK, -3)}</g>`;
  if (t < 2.75) o += big('लाइट आई!', 184, t - .7); else if (t < 5) o += big('फिर आई!', 184, t - 4); else if (t > 7.0 && t < 8.6) o += word('चुपचाप…', 245, 900 + 5 * Math.sin(t * 9), 92, INK, -6); else if (t > 8.72 && t < 9.15) o += word('खट्!', 250, 900, 120, INK, -8); else if (t > 9.2) o += big('चल गई!!!', 190, t - 9.2);
  return o;
}
