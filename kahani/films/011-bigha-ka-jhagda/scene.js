// "बीघा का झगड़ा": a courtroom painted on one long mud wall in rice paste, the Warli way: triangles, circles, sticks,
// and dancers in a turning ring. The whole trial hangs side by side on the wall and the camera walks along it.
const L = LINES, MUD = '#8f3d24', DEEP = '#6a2916', RICE = '#fdf4e0', HAL = '#f6bb3a';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const spring = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x);
const W = (i, w) => { const q = L[i].words.find(x => x[1].includes(w)); return q ? q[0] : L[i].s; };
const amp = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const n1 = x => (+x).toFixed(1), rnd = n => { const s = Math.sin(n * 91.7 + 3.1) * 24634.6345; return s - Math.floor(s); }, sn = Math.sin, co = Math.cos, TAU = 6.28319;
const G = (x, y, r, s, b, o = 1) => o <= 0 || s === 0 ? '' : `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${s})"${o < 1 ? ` opacity="${o.toFixed(2)}"` : ''}>${b}</g>`;
const li = (d, w = 7, c = RICE, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const fi = (d, c = RICE) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
const dot = (x, y, r, c = RICE) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${c}"/>`;
const Tx = (s, x, y, z, c = RICE, a = 'middle', w = 800, e = '') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${c}" stroke="${DEEP}" stroke-width="${z > 60 ? 14 : 8}" paint-order="stroke" stroke-linejoin="round" ${e}>${s}</text>`;
const say = (s, x, y, z, t, at, c) => { const k = spring(p(t, at, .5)); return k ? G(x, y, 0, k.toFixed(3), Tx(s, 0, 0, z, c)) : ''; };

// a small villager: two triangles, a dot, four sticks. (0,0) is the ground under the feet
function vil(t, x, y, s, o = {}) {
  const { r = 0, w = 0, ph = 0, aL = [-46, -96], aR = [46, -96], run = 1, hop = 6, c = RICE } = o, a = sn(t * 8 + ph) * run, b = Math.abs(a) * hop;
  let q = li(`M-8 -46L${n1(-14 - a * 12)} -24L${n1(-12 - a * 20)} 0h-9M8 -46L${n1(16 + a * 12)} -24L${n1(12 + a * 20)} 0h9`, 6, c);
  q += fi(w ? 'M0 -86L-27 -40L27 -40Z' : 'M0 -86L-17 -42L17 -42Z', c) + fi('M-28 -128L28 -128L0 -84Z', c) + li(`M-26 -126L${aL[0]} ${aL[1]}M26 -126L${aR[0]} ${aR[1]}M0 -128V-138`, 6, c) + dot(0, -149, 14, c);
  q += w ? dot(13, -161, 8, c) : li('M-10 -164L0 -176L10 -164', 5, c);
  return G(x, y - (r ? 0 : b), r, s, r ? G(0, -b, 0, 1, q) : q);
}
// the Warli ring: feet to the middle, hands joined, always turning
function ringd(t, x, y, R, n, s, v = .35, k = 1) {
  let q = '';
  for (let i = 0; i < n; i++) { const a = (i / n + t * v / TAU) * 360, h = (Math.PI * (R + 100 * s)) / n / s;
    if (i / n < k) q += G(x, y, a, 1, vil(t, 0, -R, s, { r: .01, w: i % 2, ph: i * 1.3, aL: [-h, -104], aR: [h, -104], hop: 12 })); }
  return q;
}
function tarpa(t, x, y, s, f = 1) { // the tarpa player, his long gourd horn swaying
  const a = sn(t * 3) * 6; return G(x, y, 0, `${s * f} ${s}`, vil(t, 0, 0, 1, { run: .4, aL: [40, -112], aR: [58, -100] }) + G(12, -142, a, 1, li('M0 0C30 14 44 34 62 52', 8) + `<ellipse cx="66" cy="56" rx="17" ry="13" fill="${RICE}"/>` + fi('M74 60C120 84 150 90 196 66L206 112C160 116 110 104 68 72Z') + li('M120 82l-6 18M146 88l-4 20M172 84l2 24', 4, MUD)) + [0, 1, 2].map(i => { const q = (t * .9 + i / 3) % 1; return li(`M${n1(225 + q * 60)} ${n1(-60 - q * 40)}q14 18 0 36`, 5, RICE, `opacity="${(1 - q).toFixed(2)}"`); }).join(''));
}
function tree(t, x, y, s) { let q = li('M0 0C-6 -120 6 -200 0 -330', 13); for (let i = 0; i < 7; i++) for (const f of [-1, 1]) { const a = -50 - i * 9 + sn(t * 1.3 + i) * 2.4, l = 150 - i * 13, ly = -110 - i * 34; let b = li(`M0 0H${l}`, 5); for (let j = 1; j < 9; j++) b += li(`M${j * l / 9} 0l10 -15M${j * l / 9} 0l10 15`, 4); q += G(0, ly, 0, `${f} 1`, G(0, 0, a, 1, b)); } return G(x, y, 0, s, q); }
function hut(x, y, s) { let q = li('M-110 0V-120H110V0Z', 8) + fi('M-150 -116L0 -250L150 -116Z'); for (let i = 0; i < 9; i++) q += li(`M${-120 + i * 30} -122L0 -244`, 3, MUD); for (let i = 0; i < 8; i++) q += li(`M${-100 + i * 27} -8l14 -104M${-86 + i * 27} -8l-14 -104`, 3.5); return G(x, y, 0, s, q + `<rect x="-26" y="-78" width="52" height="78" fill="${DEEP}"/>` + li('M-26 0V-78H26V0', 7)); }
const sun = (t, x, y, r) => dot(x, y, r * .55) + `<circle cx="${x}" cy="${y}" r="${r * .74}" fill="none" stroke="${RICE}" stroke-width="5"/>` + G(x, y, t * 9, 1, Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU; return li(`M${n1(co(a) * r * .86)} ${n1(sn(a) * r * .86)}L${n1(co(a) * r * (i % 2 ? 1.1 : 1.25))} ${n1(sn(a) * r * (i % 2 ? 1.1 : 1.25))}`, 5); }).join(''));
const bird = (t, x, y, s, ph) => G(x, y, 0, s, fi(`M0 0L${n1(-34)} ${n1(-22 + sn(t * 9 + ph) * 16)}L-14 4L${n1(-34)} ${n1(22)}Z`) + dot(8, -2, 7) + li('M14 -2l12 2', 4));
function rows(x, y, w, hh, st) { let q = ''; x += (w - Math.floor(w / st) * st) / 2; y += (hh - Math.floor(hh / st) * st) / 2; for (let i = 0; i < Math.floor(w / st); i++) for (let j = 0; j < Math.floor(hh / st); j++) { const a = x + st * (i + .5), b = y + st * (j + .5); q += `M${n1(a)} ${n1(b + 13)}V${n1(b - 13)}M${n1(a - 10)} ${n1(b - 9)}L${n1(a)} ${n1(b)}L${n1(a + 10)} ${n1(b - 9)}`; } return li(q, 4, RICE, 'opacity=".8"'); }

// ---------- the three who speak: the same triangles, large, with a face
function big(t, who, x, y, s, o = {}) {
  const { aL = [-150, 30], aR = [150, 30], look = 0, prop = '' } = o, m = amp(t, who), bl = (t + who.length * .7) % 3.3 < .12, J = who === 'jaj', F = who === 'tai', b = Math.abs(sn(t * 5)) * 5 + m * 9;
  const el = (v, f) => `M${f * 88} -146L${n1(mix(f * 88, v[0], .5) + f * 34)} ${n1(mix(-146, v[1], .5) + 14)}L${n1(v[0])} ${n1(v[1])}`;
  let q = li(F ? 'M-40 146V216h-30M40 146V216h30' : 'M-34 116L-46 176L-40 236h-34M34 116L46 176L40 236h34', 15);
  const low = F ? 'M0 -14L-118 156L118 156Z' : J ? 'M0 -14L-86 130L86 130Z' : 'M0 -14L-66 124L66 124Z', u = who + 'k';
  q += fi(low) + `<clipPath id="${u}"><path d="${low}"/></clipPath><g clip-path="url(#${u})">` + (F ? [0, 1, 2, 3].map(i => li(Array.from({ length: 15 }, (_, j) => (j ? 'L' : 'M') + (-126 + j * 18) + ' ' + (52 + i * 30 + (j % 2 ? 15 : 0))).join(''), 6, i % 2 ? HAL : MUD)).join('') : J ? [0, 1, 2, 3, 4].map(i => li(`M-90 ${26 + i * 24}H90`, 6, i % 2 ? HAL : MUD)).join('') : Array.from({ length: 9 }, (_, i) => li(`M${-72 + i * 18} 130L0 -20`, 4, MUD)).join('')) + '</g>';
  q += fi('M-98 -152L98 -152L0 0Z') + Array.from({ length: 6 }, (_, i) => li(`M${-70 + i * 28} -138L${-20 + i * 8} -44`, 4, MUD)).join('');
  if (J) q += fi('M-98 -152L-70 -152L26 -24L4 0Z', HAL) + li('M-98 -152L4 0M-70 -152L26 -24', 4, MUD);
  if (F) q += Array.from({ length: 9 }, (_, i) => { const a = .5 + i * .27; return dot(co(a) * 56, -160 + sn(a) * 52, 8, i % 2 ? HAL : MUD); }).join('');
  q += li(el(aL, -1), 15) + li(el(aR, 1), 15) + [aL, aR].map(v => dot(v[0], v[1], 13)).join('') + li('M0 -152V-178', 24);
  let hd = F ? dot(56, -74, 32) + li('M34 -96L92 -58', 6, MUD) + dot(70, -98, 11, HAL) : '';
  hd += dot(0, 0, 74);
  for (const f of [-1, 1]) hd += bl ? li(`M${f * 28 - 11} -6h22`, 6, DEEP) : `<ellipse cx="${f * 28 + look * 7}" cy="-8" rx="9" ry="13" fill="${DEEP}"/>`;
  hd += li(m > .05 || o.cross ? 'M-46 -36L-16 -26M46 -36L16 -26' : 'M-44 -34Q-28 -44 -14 -36M44 -34Q28 -44 14 -36', 7, DEEP);
  hd += m > .05 ? `<ellipse cx="${look * 5}" cy="${J ? 44 : 34}" rx="${n1(13 + m * 9)}" ry="${n1(4 + m * 17)}" fill="${DEEP}"/>` : li(J ? 'M-10 44h20' : 'M-16 32Q0 42 16 32', 6, DEEP);
  if (J) hd += fi('M0 14C-20 4 -44 10 -70 -6C-62 28 -24 34 0 24C24 34 62 28 70 -6C44 10 20 4 0 14Z', DEEP) + fi('M-80 -40C-96 -110 -30 -128 0 -124C30 -128 96 -110 80 -40C40 -62 -40 -62 -80 -40Z', HAL) + li('M-78 -52C-30 -86 30 -86 78 -52M-66 -84C-24 -108 24 -108 66 -84', 6, MUD) + li('M0 -124L-14 -168M0 -124L14 -168M0 -124V-176', 7);
  else if (!F) hd += li('M-30 16C-16 6 -6 10 0 14C6 10 16 6 30 16', 9, DEEP) + fi('M-74 -34C-70 -92 -20 -98 0 -96C20 -98 70 -92 74 -34C30 -54 -30 -54 -74 -34Z') + li('M-72 -42C-24 -66 24 -66 72 -42M-58 -72L52 -88', 5, MUD) + li('M64 -70L104 -52L96 -14', 12);
  else hd += dot(0, -42, 8, HAL) + dot(-74, 16, 10, HAL) + dot(74, 16, 10, HAL) + li('M-70 -30C-40 -66 40 -66 70 -30', 5, MUD);
  q += G(look * 5, -240, sn(t * 3 + who.length) * 3 + look * 3, 1, hd);
  if (m > .1) q += [-1, 1].map(f => li(`M${f * 96} -262l${f * 24} -12M${f * 100} -232h${f * 26}M${f * 96} -204l${f * 22} 12`, 7, HAL)).join('');
  return G(x, y - b, 0, s, q + prop);
}
const danda = (t, hit) => { const a = 14 + 62 * hit; return G(178, -120, a, 1, li('M0 34L0 -110', 14) + `<rect x="-62" y="-176" width="124" height="70" rx="10" fill="${RICE}"/>` + li('M-38 -174V-108M38 -174V-108', 9, HAL)); };

// ---------- the panels on the wall
const P = [[0, 0], [1080, 0], [2160, 0], [0, 0], [0, 1920], [0, 1920], [1080, 1920], [2160, 1920], [3240, 1920]];
const C = [-9, L[1].s - .3, L[2].s - .25, L[3].s - .3, L[4].s - .85, L[6].s - .1, L[7].s - .45, L[8].s - .3, L[9].s - .3];
const ground = (y, x0 = 0, w = 1080) => li(Array.from({ length: Math.ceil(w / 30) + 1 }, (_, i) => (i ? 'L' : 'M') + (x0 + i * 30) + ' ' + (y + (i % 2 ? 16 : 0))).join(''), 6);
function court(t) {
  const hits = [W(0, 'शुरू'), W(0, 'शुरू') + .35, L[3].s + .35, W(3, 'लाओ') + .3], hit = Math.max(...hits.map(q => t > q - .14 && t < q + .3 ? (t < q ? io((t - q + .14) / .14) : 1 - (t - q) / .3) : 0)), sec = t > 8;
  let s = sun(t, 170, 700, 70) + tree(t, 130, 1290, 1.05) + hut(925, 1290, .8) + bird(t, 170 + (t * 70) % 900, 590 + sn(t * 2) * 24, 1, 0) + bird(t, 90 + (t * 70 + 420) % 900, 640 + sn(t * 2 + 1) * 20, .8, 2);
  s += fi('M290 1300L330 1206H750L790 1300Z') + li('M322 1240H760M306 1274H774', 6, MUD) + li(Array.from({ length: 24 }, (_, i) => (i ? 'L' : 'M') + (334 + i * 18) + ' ' + (i % 2 ? 1212 : 1230)).join(''), 5, MUD);
  s += big(t, 'jaj', 540, 1035, 1.1, { aL: sec ? [-170, -210 + sn(t * 9) * 14] : [-150, 10], aR: [178, -120], prop: danda(t, hit) });
  if (hit > .5) s += li('M905 850l54 -30M920 900h60M905 950l54 30', 10, HAL);
  s += ringd(t, 540, 1880, 370, 20, .92, sec ? .9 : .4);
  return s + (sec ? say('रस्सी लाओ!', 540, 310, 138, t, L[3].s, HAL) + say('बीघे नापो!', 540, 440, 100, t, W(3, 'दोनों')) : Tx('मुक़दमा नंबर 11', 540, 226, 60, RICE, 'middle', 500) + say('किसने खेत', 540, 356, 124, t, -.6) + say('चुराया?', 540, 500, 150, t, -.35, HAL));
}
function witness(t, who, i) {
  const F = who === 'tai', a = L[i].s, pt = sn(t * 11) * 14, base = 1310;
  let s = F ? tree(t, 905, base, 1.15) + bird(t, 220, 640 + sn(t * 3) * 16, 1.3, 1) : hut(190, base, 1.05) + sun(t, 170, 700, 80);
  s += ground(base + 16) + Array.from({ length: 9 }, (_, j) => vil(t, 90 + j * 113, 1530 - (j % 2) * 16, .92, { w: j % 2, ph: j, aL: [-40, -150 - 20 * sn(t * 6 + j)], aR: [40, -150 + 20 * sn(t * 6 + j)] })).join('');
  s += big(t, who, F ? 470 : 590, base - 300, 1.24, { cross: 1, look: F ? -1 : 1, aL: F ? [-190, -160 + pt] : [-120, 20], aR: F ? [96, -10] : [190, -160 + pt] });
  if (F) return s + say('झूठ!', 540, 330, 170, t, a, HAL) + say('मेरा भी पूरा 1 बीघा!', 540, 470, 90, t, W(2, 'मैंने'));
  return s + (t < W(1, 'मैंने') - .1 ? say('हुज़ूर!', 540, 330, 150, t, a, HAL) + say('खेत के बदले खेत', 540, 470, 96, t, W(1, 'खेत')) : say('मैंने दिया: 1 बीघा', 540, 320, 100, t, W(1, 'मैंने')) + say('मिला: छोटा टुकड़ा!', 540, 460, 104, t, W(1, 'इसने'), HAL));
}
// rope drawn round a square by running villagers
function plot(t, x, y, z, at, dur, nm, c) {
  const k = io(p(t, at, dur)), per = 4 * z, d = k * per, pt = q => { q = cl(q, 0, per - .01); const e = Math.floor(q / z), r = q % z; return [[x + r, y], [x + z, y + r], [x + z - r, y + z], [x, y + z - r]][e]; };
  let s = k <= 0 ? '' : li(`M${x} ${y}h${z}v${z}h${-z}Z`, 13, c, `stroke-dasharray="${n1(d)} ${per}"`), f = p(t, at + dur * .7, .5);
  if (f) s += `<g opacity="${f.toFixed(2)}">${rows(x + 16, y + 16, z - 32, z - 32, 47)}</g>`;
  s += [[x, y], [x + z, y], [x + z, y + z], [x, y + z]].map((v, i) => d > i * z ? fi(`M${v[0] - 12} ${v[1] + 14}L${v[0]} ${v[1] - 34}L${v[0] + 12} ${v[1] + 14}Z`, c) : '').join('');
  if (t > at - .8 && k < 1) { const v = pt(d); s += vil(t * 2, v[0], v[1] + 8, .95, { aL: [-50, -84] }); }
  if (nm && f) { const m = spring(p(t, at + dur * .8, .5)); s += G(x + z / 2, y + z / 2, 0, m.toFixed(3), `<rect x="-${nm[2]}" y="-74" width="${nm[2] * 2}" height="148" rx="22" fill="${DEEP}"/>` + `<text y="-18" font-size="54" font-weight="500" fill="${RICE}" text-anchor="middle">${nm[0]}</text><text y="54" font-size="66" font-weight="800" fill="${c}" text-anchor="middle">${nm[1]}</text>`); }
  return s;
}
function measure(t) {
  const j = L[6].s, k = io(p(t, W(6, 'एक') - .1, .7)), k3 = spring(p(t, W(6, 'दोनों') - .1, .5));
  const bx = 110, by = 610, bz = 500, z = 290, sx = mix(690, bx + bz - z, k), sy = mix(820, by + bz - z, k);
  let s = plot(t, bx, by, bz, L[4].s - .35, 1.05, t < j - .1 ? ['काका का', '1 बीघा', 128] : null, HAL);
  s += (k > 0 ? `<rect x="${n1(sx)}" y="${n1(sy)}" width="${z}" height="${z}" fill="${MUD}" opacity="${n1(k)}"/>` : '') + G(sx - 690, sy - 820, 0, 1, plot(t, 690, 820, z, L[5].s, .95, ['ताई का', '1 बीघा', 118], RICE));
  s += ground(1290);
  if (t < j - .15) s += big(t, 'kaka', 330, 1400, .62, { aR: [130, -240 + sn(t * 8) * 14] }) + big(t, 'tai', 800, 1400, .62, { aL: [-130, -240 + sn(t * 8) * 14] }) + say('बीघा नापो!', 540, 330, 130, t, C[4] + .2, HAL) + say('रस्सी से घेरा बनाओ', 540, 450, 76, t, C[4] + .5);
  else s += big(t, 'jaj', mix(1290, 800, k), 1290, .92, { aL: [-160, -230], aR: [160, -230 + sn(t * 13) * 12] }) + big(t, 'kaka', 180, 1420, .55) + big(t, 'tai', 440, 1420, .55) + (t < W(6, 'एक') - .1 ? say('अरे!', 540, 400, 190, t, j, HAL) : '') + say('एक बड़ा, एक छोटा', 540, 320, 108, t, W(6, 'एक') - .1) + (k3 ? G(540, 480, sn(t * 6) * 1.2, k3.toFixed(3), Tx('दोनों सच्चे?!', 0, 0, 140, HAL)) : '');
  return s;
}
function chor(t) { // the culprit: a field that cannot keep its size
  const b = W(7, 'बीघा'), k = spring(p(t, b - .15, .7)), a = W(7, 'राज्य') - .1, u = t > a ? 1 + .42 * sn((t - a) * 3.4) : 1 + .04 * sn(t * 9), z = 150 * u;
  let s = ringd(t, 540, 935, 336, 20, .88, .75) + `<circle cx="540" cy="935" r="318" fill="${DEEP}" stroke="${RICE}" stroke-width="9"/>`;
  for (let i = 0; i < 40; i++) { const q = i / 40 * TAU - t * .2; s += dot(540 + co(q) * 294, 935 + sn(q) * 294, 6); }
  if (!k) s += G(540, 985, sn(t * 10) * 3, 1, Tx('?', 0, 60, 330, HAL)); else {
    const m = .3 + .3 * Math.abs(sn(t * 7));
    let c = `<rect x="${n1(-z)}" y="${n1(-z)}" width="${n1(2 * z)}" height="${n1(2 * z)}" rx="16" fill="${MUD}" stroke="${HAL}" stroke-width="13"/>` + `<g transform="scale(${u.toFixed(3)})">${rows(-140, -140, 280, 280, 46)}</g>` + `<rect x="${n1(-112 * u)}" y="${n1(-78 * u)}" width="${n1(224 * u)}" height="${n1(150 * u)}" rx="30" fill="${RICE}"/>`;
    for (const f of [-1, 1]) c += dot(f * 48 * u, -26 * u, 19 * u, DEEP) + dot(f * 48 * u + 6 * sn(t * 4), -31 * u, 7 * u) + li(`M${n1(f * 24 * u)} ${n1(-62 * u)}L${n1(f * 76 * u)} ${n1(-52 * u)}`, 8, DEEP) + li(`M${n1(f * z)} 0L${n1(f * (z + 34))} 40L${n1(f * 44)} ${n1(z * .78)}`, 14) + li(`M${n1(f * 50)} ${n1(z)}v44h${f * 30}`, 14);
    c += li(`M-30 ${n1(26 * u)}Q0 ${n1((26 + 26 * m) * u)} 30 ${n1(26 * u)}`, 9, DEEP) + `<circle cx="-34" cy="${n1(z * .78)}" r="25" fill="none" stroke="${HAL}" stroke-width="11"/><circle cx="34" cy="${n1(z * .78)}" r="25" fill="none" stroke="${HAL}" stroke-width="11"/>`;
    s += G(540, 913, sn(t * 5) * 3, k.toFixed(3), c);
  }
  s += t < b - .15 ? say('असली चोर', 540, 280, 124, t, L[7].s) + say('मिल गया!', 540, 404, 108, t, L[7].s + .5) : say('चोर है: बीघा!', 540, 330, 144, t, b - .1, HAL);
  return s + (t > a ? `<g>${say('राज्य बदला', 540, 1512, 96, t, a)}</g>` : '') + (t > a ? say('नाप बदल गया!', 540, 1630, 104, t, W(7, 'नाप'), HAL) : '');
}
function verdict(t) {
  const a = L[8].s, e = W(8, 'एकड़') - .1, hs = W(8, 'हेक्टेयर') - .1, b = W(8, 'वो') - .1, st = Math.max(0, 1 - Math.abs(t - a - .1) / .18);
  let s = say('फ़ैसला!', 540, 326, 150, t, a, HAL) + say('सौदा इसमें लिखो:', 540, 446, 80, t, W(8, 'सौदा'));
  const box = (x, y, w, nm, at, c) => { const k = spring(p(t, at, .5)); return k ? G(x, y, 0, k.toFixed(3), `<rect x="${-w}" y="-92" width="${2 * w}" height="184" rx="20" fill="${DEEP}" stroke="${c}" stroke-width="12"/>` + Array.from({ length: Math.floor(w / 17) }, (_, i) => dot(-w + 26 + i * 34, -70, 5) + dot(-w + 26 + i * 34, 70, 5)).join('') + `<text y="36" font-size="104" font-weight="800" fill="${c}" text-anchor="middle">${nm}</text>`) : ''; };
  s += box(244, 610, 172, 'एकड़', e, HAL) + box(764, 610, 246, 'हेक्टेयर', hs, RICE) + (t > e + .3 ? Tx('या', 467, 628, 54, RICE, 'middle', 500) : '');
  s += ground(1310) + hut(180, 1310, .8) + hut(900, 1310, .8) + big(t, 'jaj', 540, 1116, .82, { aL: [-160, -120], aR: [178, -120], prop: danda(t, st) });
  if (t > b) { const k = spring(p(t, b, .6)); s += [170, 910].map((x, i) => G(x, 940, 0, k.toFixed(3), li('M-104 -94h208v188h-208Z', 11, HAL) + rows(-98, -90, 196, 180, 45) + `<rect x="-96" y="-42" width="192" height="82" rx="12" fill="${DEEP}"/><text y="20" font-size="58" font-weight="800" fill="${HAL}" text-anchor="middle">1 एकड़</text>`)).join(''); }
  s += Array.from({ length: 8 }, (_, j) => vil(t, 110 + j * 123, 1690, .95, { w: j % 2, ph: j, aL: [-40, -168 - 14 * sn(t * 9 + j)], aR: [40, -168 + 14 * sn(t * 9 + j)], hop: 16 })).join('');
  return s + (t > b ? `<rect x="90" y="1370" width="900" height="118" rx="24" fill="${DEEP}"/>` + G(540, 1452, 0, spring(p(t, b, .5)).toFixed(3), `<text font-size="78" font-weight="800" fill="${RICE}" text-anchor="middle">हर राज्य में एक जैसा</text>`) : '');
}
function last(t) {
  const a = L[9].s, u = W(9, 'राज्य') - .5, k = spring(p(t, u, .6)), k2 = spring(p(t, W(9, 'ताज़ा'), .5));
  let s = ringd(t, 540, 720, 346, 20, .88, .5) + `<circle cx="540" cy="720" r="336" fill="${DEEP}" stroke="${RICE}" stroke-width="10"/>`;
  for (let i = 0; i < 48; i++) { const q = i / 48 * TAU - t * .15; s += dot(540 + co(q) * 312, 720 + sn(q) * 312, i % 2 ? 7 : 4, i % 2 ? HAL : RICE); }
  s += say('आपका', 540, 600, 92, t, a) + say('1 बीघा', 540, 730, 132, t, a + .25) + say('कितने एकड़?', 540, 868, 100, t, W(9, 'कितने') - .1, HAL);
  if (k) s += G(540, 1330, 0, k.toFixed(3), `<rect x="-478" y="-74" width="956" height="148" rx="26" fill="${RICE}" stroke="${HAL}" stroke-width="11"/><text y="35" font-size="98" font-weight="700" font-family="Arial,Liberation Sans,sans-serif" fill="${DEEP}" text-anchor="middle">taazabhav.com/11</text>`);
  if (k2) s += G(540, 1494, 0, k2.toFixed(3), Tx('अपना राज्य चुनो', 0, 0, 76, RICE));
  s += tarpa(t, 130, 1745, 1.1);
  return s + big(t, 'tai', 925, 1690, .46, { aL: [-130, -250 + sn(t * 8) * 16], look: -1 });
}
// ---------- wall and camera
const SPOT = Array.from({ length: 150 }, (_, i) => `<ellipse cx="${n1(rnd(i) * 1080)}" cy="${n1(rnd(i + 200) * 1920)}" rx="${n1(20 + rnd(i + 400) * 90)}" ry="${n1(4 + rnd(i + 600) * 10)}" transform="rotate(${n1(rnd(i + 800) * 40 - 20)} ${n1(rnd(i) * 1080)} ${n1(rnd(i + 200) * 1920)})" fill="${i % 3 ? '#a14a2c' : '#7a3019'}" opacity=".32"/>`).join('');
const BAND = (() => { let q = li('M-10 0H1090M-10 96H1090', 6); for (let i = 0; i < 19; i++) q += fi(`M${i * 60 - 30} 92L${i * 60} 48L${i * 60 + 30} 92Z`) + fi(`M${i * 60} 6L${i * 60 + 30} 44L${i * 60 + 60} 6Z`, HAL); return q; })();
const PAINT = [court, t => witness(t, 'kaka', 1), t => witness(t, 'tai', 2), court, measure, measure, chor, verdict, last];
function frame(t) {
  let i = 0; while (i + 1 < C.length && t >= C[i + 1]) i++;
  const far = i && (Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1])) > 1100 ? .7 : .5, k = i ? io(p(t, C[i], far)) : 1, a = P[Math.max(0, i - 1)], b = P[i], x = mix(a[0], b[0], k), y = mix(a[1], b[1], k);
  const z = 1 + .035 * sn(cl(t - C[i], 0, 6) * .5) + .05 * sn(k * Math.PI), shake = (at => t > at && t < at + .3 ? sn(t * 90) * 9 * (1 - (t - at) / .3) : 0), sh = shake(W(0, 'शुरू')) + shake(L[8].s + .1) + shake(W(7, 'बीघा'));
  let s = `<rect width="1080" height="1920" fill="${MUD}"/>`, seen = {};
  for (const j of i ? [i - 1, i] : [0]) { const key = P[j].join(); if (seen[key]) continue; seen[key] = 1; const dx = P[j][0] - x, dy = P[j][1] - y; if (Math.abs(dx) >= 1080 || Math.abs(dy) >= 1920) continue;
    const at = j === i - 1 && P[j].join() !== P[i].join() ? t : t; s += G(dx, dy, 0, 1, SPOT + PAINT[P[j].join() === P[i].join() ? i : j](at)); }
  if (far > .6 && k < 1 && k > 0 && P[i][1] === P[i - 1][1]) s += G(1080 * Math.round(x / 1080) - x, 0, 0, 1, Math.round(x / 1080) === 1 ? SPOT + PAINT[1](L[1].e) : '');
  return `<rect width="1080" height="1920" fill="${MUD}"/>` + `<defs><radialGradient id="v" cx=".5" cy=".45" r=".8"><stop offset=".55" stop-color="#2a0d05" stop-opacity="0"/><stop offset="1" stop-color="#2a0d05" stop-opacity=".62"/></radialGradient></defs>` + (k < 1 ? '<g data-free="1">' : '<g>') + G(540 + sh, 900, 0, z.toFixed(4), G(-540, -900, 0, 1, s)) + '</g>' + `<rect width="1080" height="1920" fill="url(#v)"/>` + `<g><rect y="0" width="1080" height="124" fill="${DEEP}"/>${G(0, 14, 0, 1, BAND)}<rect y="1796" width="1080" height="124" fill="${DEEP}"/>${G(0, 1906, 0, '1 -1', BAND)}</g>`;
}
