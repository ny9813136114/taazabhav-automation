// "रात 2 बजे": a horror film shot by one torch. Everything is painted twice: a black-blue night, and a lit version
// that shows only inside the torch's circle. The thief is frost itself: a sheet of cold air with ice for fingers.
const L = LINES, ICE = '#dff4ff', cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), ez = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const f = x => (+x).toFixed(1), rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const W = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const amp = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const G = (x, y, s, b, r = 0, e = '') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s})" ${e}>${b}</g>`;
const P = (d, fill, st = 'none', w = 0, e = '') => `<path d="${d}" fill="${fill}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const E = (x, y, a, b, c, e = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" ${e}/>`;
const T = (s, x, y, z, c, e = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="middle" ${e}>${s}</text>`;
const TS = (s, x, y, z, c) => T(s, x, y, z, c, 'stroke="#02050f" stroke-width="16" stroke-linejoin="round" paint-order="stroke"');

const DEFS = `<defs>
<radialGradient id="tg"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#fff" stop-opacity=".92"/><stop offset=".84" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".5"/><stop offset=".6" stop-color="#ffd77a" stop-opacity=".16"/><stop offset="1" stop-color="#ffd77a" stop-opacity="0"/></radialGradient>
<radialGradient id="cold"><stop offset="0" stop-color="#bfe9ff" stop-opacity=".55"/><stop offset="1" stop-color="#5fb4ff" stop-opacity="0"/></radialGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040d"/><stop offset="1" stop-color="#0c2350"/></linearGradient>
<linearGradient id="skyL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12234f"/><stop offset="1" stop-color="#3a679c"/></linearGradient>
<linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#51361f"/><stop offset="1" stop-color="#2b1a0f"/></linearGradient>
<linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fcff" stop-opacity=".95"/><stop offset=".6" stop-color="#a9dcff" stop-opacity=".6"/><stop offset="1" stop-color="#7cc4ff" stop-opacity="0"/></linearGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02040d" stop-opacity="0"/><stop offset="1" stop-color="#02040d" stop-opacity=".9"/></linearGradient></defs>`;

// ---- ice: a crystal branch that grows with k
const fern = (x, y, a, len, k, n = 6) => { let d = ''; const R = a * Math.PI / 180, X = r => x + Math.cos(R) * len * r, Y = r => y + Math.sin(R) * len * r; if (k <= 0) return '';
  d += `M${f(x)} ${f(y)}L${f(X(k))} ${f(Y(k))}`;
  for (let i = 1; i < n; i++) { const r = i / n; if (r > k) break; const b = len * .42 * (1 - r) * cl((k - r) * 4); for (const s of [-1, 1]) { const q = R + s * 1.05; d += `M${f(X(r))} ${f(Y(r))}l${f(Math.cos(q) * b)} ${f(Math.sin(q) * b)}`; } }
  return d; };
const frostPatch = (x, y, r, k, sd = 0, w = 5) => P([...Array(9)].map((_, i) => fern(x, y, i * 40 + rnd(i + sd) * 26, r * (.6 + rnd(i * 3 + sd) * .5), k)).join(''), 'none', ICE, w);

// ---- the field, seen from the farmer's eyes. lit = what the torch shows
const HZ = 800;
const plant = (x, y, s, lit, cold, sway, i) => { const g = lit ? ['#3f9a45', '#6fcb58', '#ffd84a'] : ['#0a1c2c', '#0d2434', '#122c3a'];
  return G(x, y, s, P('M0 0Q-6 -70 0 -150', 'none', g[0], 12) + [[-1, -30, 70], [1, -55, 74], [-1, -85, 60], [1, -108, 50]].map(([d, h, l]) => P(`M0 ${h}q${d * l * .5} ${-l * .7} ${d * l} ${-l * .25}q${-d * l * .35} ${l * .45} ${-d * l} ${l * .25}z`, g[1], g[0], 4)).join('') +
    [[0, -160], [-20, -146], [20, -144], [-10, -174], [12, -172]].map(q => E(q[0], q[1], 13, 11, g[2])).join('') + (cold > 0 && lit ? P(fern(-10, -40, 205, 62, cold, 5) + fern(10, -66, -28, 66, cold, 5) + fern(0, -95, -90, 80, cold, 5), 'none', ICE, 6) + E(0, -166, 34 * cold, 26 * cold, ICE, 'opacity=".75"') : ''), sway); };
const field = (t, lit, o = {}) => { const sx = o.pan || 0; let s = `<rect width="1080" height="1920" fill="url(#${lit ? 'skyL' : 'sky'})"/>`;
  for (let i = 0; i < 60; i++) s += E(rnd(i) * 1080, rnd(i + 90) * 700 + 20, 2.2 + rnd(i + 7) * 3, 2.2 + rnd(i + 7) * 3, '#fff', `opacity="${f(.35 + .6 * Math.abs(Math.sin(t * 1.4 + i)))}"`);
  if (t > L[1].s - .12 && t < L[3].s - .1) s += E(870 - sx * .1, 260, 74, 74, lit ? '#fffbe0' : '#cfe2ff') + E(836 - sx * .1, 244, 66, 66, lit ? '#1c3464' : '#050b1f');
  s += P(`M${-60 - sx * .3} ${HZ + 10}q60 -150 150 -90q40 -130 160 -60q90 -60 130 50q160 -40 300 20q130 -70 240 0q120 -90 240 30v80h-1300z`, lit ? '#1d4a4f' : '#040a18');
  s += `<rect y="${HZ}" width="1080" height="1200" fill="${lit ? 'url(#soil)' : '#040912'}"/>`;
  for (let i = -7; i <= 7; i++) s += P(`M${540 + i * 26 - sx * .5} ${HZ}L${540 + i * 330 - sx} 1920`, 'none', lit ? (o.wet ? '#69b8e8' : '#3a2514') : '#070f1e', lit ? 16 : 10);
  if (o.behind) s += o.behind;
  for (let r = 0; r < 6; r++) { const q = r / 5, y = HZ + 60 + q * q * 900, sc = .36 + q * 1.35; for (let i = -4; i <= 4; i++) { const x = 540 + (i + .5) * (92 + q * 290) - sx * (.5 + q * .6); if (x < -160 || x > 1240) continue; const id = r * 9 + i + 4; s += plant(x, y, f(sc), lit, cl((o.cold || 0) * 1.8 - rnd(id) * .8), Math.sin(t * 1.6 + id) * 2, id); } if (o.mid === r) s += o.who; }
  return s; };
const mist = (t, o = .5) => [0, 1, 2, 3].map(i => E(((t * (26 + i * 13) + i * 390) % 1700) - 300, 860 + i * 170, 420, 60, '#9fd0ff', `opacity="${f(o * .16 + .02 * Math.sin(t + i))}"`)).join('');

// torch: circle (x,y,r) over a dark picture
const torch = (x, y, r, dark, lit) => dark + `<mask id="m"><rect width="1080" height="1920" fill="#000"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#tg)"/></mask><g mask="url(#m)">${lit}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#warm)"/>`;
const dust = (t, x, y, r) => [...Array(16)].map((_, i) => { const a = i * 2.4 + t * .3, q = r * .85 * rnd(i + 5); return E(x + Math.cos(a) * q, y + Math.sin(a * 1.3) * q, 3, 3, '#fff6cf', 'opacity=".55"'); }).join('');
const hand = (x, y) => { const a = Math.atan2(y - 1800, x - 830) * 57.3 + 90; return G(860, 1800, 1, P('M-46 -190h92l-14 70h-64z', '#c9d2dc', '#0a1020', 8) + `<rect x="-32" y="-122" width="64" height="260" rx="14" fill="#7d1f2b" stroke="#0a1020" stroke-width="8"/><rect x="-10" y="-70" width="20" height="44" rx="8" fill="#ffd84a"/>` + E(0, -190, 46, 12, '#fff3b8') + P('M-90 130Q-96 20 -40 6Q60 -14 62 30Q70 80 40 160z', '#a9683f', '#0a1020', 8) + P('M-36 22h88M-34 58h86M-30 94h76', 'none', '#6d3d22', 7), cl(a, -58, 24)); };

// ---- the farmer: only a face in the light of his own torch
const farmer = (t, look, fear) => { const v = amp(t, 'kisan'), b = (t % 2.3) < .1 ? .08 : 1, sh = Math.sin(t * 47) * 3 * fear;
  return G(540 + sh, 1010, 1, P('M-470 960Q-420 470 -150 420H150Q420 470 470 960Z', '#5d6b86', '#0a1020', 10) + P('M-150 420Q0 560 150 420L130 300H-130Z', '#8f5632') + P('M-215 420Q0 640 215 420L260 520Q0 760 -260 520Z', '#b03a3a', '#0a1020', 9) +
    P('M-262 -120Q-280 250 -120 372Q0 440 120 372Q280 250 262 -120Q200 -280 0 -280T-262 -120Z', '#b8733f', '#0a1020', 10) + P('M-262 -120Q-280 250 -120 372Q-60 404 0 408Q-170 200 -150 -200Z', '#8a5230', 'none', 0, 'opacity=".55"') +
    P('M-282 -96Q-330 -330 -120 -372Q60 -440 210 -336Q330 -260 286 -92Q150 -190 0 -186T-282 -96Z', '#e8e2d2', '#0a1020', 10) + P('M-262 -150Q-60 -300 262 -190M-230 -240Q0 -370 250 -260M-150 -330Q40 -400 190 -330', 'none', '#b9b09a', 8) +
    [-1, 1].map(k => E(k * 108, 20, 70, 76 * b + 4, '#fff', 'stroke="#0a1020" stroke-width="8"') + (b > .5 ? E(k * 108 + look * 30, 24, 25, 25, '#0a1020') + E(k * 108 + look * 30 + 8, 14, 8, 8, '#fff') : '') + P(`M${k * 42} ${-86 - fear * 14}Q${k * 110} ${-128 - fear * 14} ${k * 178} ${-72}`, 'none', '#20130c', 20)).join('') +
    P('M-14 40Q-52 130 -8 142Q26 146 30 126', 'none', '#6d3d22', 10) + P('M-132 208Q-60 150 0 184Q60 150 132 208Q70 190 0 206Q-70 190 -132 208Z', '#20130c', '#20130c', 8) + E(0, 262 + v * 10, 52 - v * 6, 9 + v * 42, '#3a0d0d', 'stroke="#0a1020" stroke-width="7"') + (v > .35 ? P(`M-30 ${240}h60v14h-60z`, '#fff') : '') +
    G(214, 60 + (t * 90 % 150), 1, P('M0 -22Q20 10 0 18Q-20 10 0 -22', '#9fdcff'))); };

// ---- the scarecrow: a pot for a head, straw hands, chattering teeth
const bijuka = (t, s = 1, scare = 0, blanket = 0) => { const v = amp(t, 'bijuka'), sh = (1 - blanket) * Math.sin(t * 60) * 5, bl = (t % 2.9) < .1 ? .1 : 1;
  let q = P('M0 -40V620', 'none', '#7a5230', 34) + P('M-330 70H330', 'none', '#7a5230', 28);
  for (const k of [-1, 1]) q += P([...Array(7)].map((_, i) => `M${k * 320} 70l${k * (60 + i % 3 * 16)} ${-60 + i * 20}`).join(''), 'none', '#e9c25a', 11);
  q += P('M-300 20H300L292 130L170 120L190 470Q0 520 -190 470L-170 120L-292 130Z', '#c4483a', '#1a0f14', 10) + P('M-150 30V480M-50 30V498M50 30V498M150 30V480M-180 200H180M-186 330H186', 'none', '#f2b35c', 9) + `<rect x="30" y="230" width="110" height="100" fill="#3b7f86" stroke="#1a0f14" stroke-width="6" stroke-dasharray="14 9"/>`;
  q += P('M-168 -190Q-176 -20 0 -10Q176 -20 168 -190Q150 -330 0 -330T-168 -190Z', '#d9793f', '#1a0f14', 10) + P('M-120 -40Q-180 -160 -110 -290', 'none', '#a34f22', 18, 'opacity=".6"') + P('M-190 -300Q0 -380 190 -300L150 -330Q130 -440 0 -446T-150 -330Z', '#e9c25a', '#1a0f14', 10) + P('M-150 -330Q0 -376 150 -330', 'none', '#7c2b2b', 18);
  const er = scare ? 62 : 48;
  q += [-1, 1].map(k => E(k * 74, -200, er, er * bl, '#fffdf0', 'stroke="#1a0f14" stroke-width="7"') + (bl > .5 ? E(k * 74 + Math.sin(t * 2) * 8, -196, scare ? 14 : 20, scare ? 14 : 20, '#1a0f14') : '') + P(`M${k * 30} -262L${k * 120} ${scare ? -290 : -272}`, 'none', '#1a0f14', 13)).join('');
  const mh = 26 + v * 40 + scare * 14, z = Math.sin(t * 70) * 4 * (1 - blanket); q += `<rect x="-92" y="${f(-112 + z)}" width="184" height="${f(mh)}" rx="13" fill="#2a0d12" stroke="#1a0f14" stroke-width="7"/>`; for (let i = 0; i < 5; i++) q += `<rect x="${-82 + i * 34}" y="${f(-108 + z)}" width="26" height="15" rx="4" fill="#fff"/><rect x="${-82 + i * 34}" y="${f(-112 + mh - 17 - z)}" width="26" height="14" rx="4" fill="#fff"/>`;
  if (blanket > 0) { const y = mix(-900, 0, ez(blanket)); q += `<g transform="translate(0 ${f(y)})">` + P('M-120 -18Q-330 40 -330 260Q-320 480 -250 540Q0 600 250 540Q320 480 330 260Q330 40 120 -18Q0 60 -120 -18Z', '#2f7d6b', '#1a0f14', 10) + P('M-322 180Q0 280 322 180M-318 330Q0 430 318 330M-280 470Q0 560 280 470', 'none', '#ffd15c', 18) + P('M-318 254Q0 354 318 254', 'none', '#ff7a5c', 14) + '</g>'; }
  return G(sh, 0, s, q); };

// ---- the thief
const thief = (t, o = {}) => { const v = amp(t, 'chor'), w = Math.sin(t * 2) * 14, shr = o.hurt || 0;
  let d = 'M0 -330Q150 -330 170 -160Q210 60 260 420'; for (let i = 0; i <= 8; i++) d += `L${f(230 - i * 58)} ${f(460 + (i % 2 ? -50 : 50) + Math.sin(t * 5 + i) * 18)}`; d += 'Q-210 60 -170 -160Q-150 -330 0 -330Z';
  const arm = k => { let a = `M${k * 150} -60Q${k * 290} ${-80 + w} ${k * 350} ${30 + w}`; let h = ''; for (let i = 0; i < 4; i++) h += fern(k * 350, 30 + w, k > 0 ? 20 + i * 26 : 160 - i * 26, 150, 1, 5); return P(a, 'none', '#e8f7ff', 46, 'opacity=".85"') + P(h, 'none', '#fff', 8); };
  return `<circle r="560" fill="url(#cold)"/>` + (o.noarm ? '' : arm(-1) + arm(1)) + P(d, 'url(#cloak)') + P('M-96 -250Q0 -300 96 -250Q130 -130 60 -40Q0 0 -60 -40Q-130 -130 -96 -250Z', '#061634', 'none', 0, 'opacity=".93"') +
    [-1, 1].map(k => shr ? P(`M${k * 66} -190L${k * 26} -164L${k * 66} -140`, 'none', '#7fe0ff', 14) : P(`M${k * 20} -160L${k * 74} -206Q${k * 88} -160 ${k * 58} -146Z`, '#7fe0ff')).join('') + P(`M-44 -92Q0 ${f(-66 + v * 50)} 44 -92Q0 ${f(-92 + (shr ? -16 : 8))} -44 -92Z`, '#7fe0ff') + P(fern(0, -330, -90, 120, 1, 5) + fern(-70, -310, -120, 90, 1, 4) + fern(70, -310, -60, 90, 1, 4), 'none', '#fff', 7); };

// captions, big and low, for people who watch without sound
const CAP = [[0, '', ['रात के 2 बजे'], '#ffe08a'], [0, 'मेरे', ['मेरे खेत में', 'कोई है!'], '#fff'], [1, '', ['“मैं आ गया हूँ…”'], '#8fe3ff'], [2, '', ['कौन है वहाँ?', 'सामने आ!'], '#fff'],
  [3, '', ['अरे, टॉर्च हटा!'], '#ffc46b'], [3, 'तेरा', ['तेरा बिजूका हूँ,', 'ठंड से जम गया!'], '#ffc46b'], [4, '', ['न ताला तोड़ता हूँ,', 'न आहट करता हूँ'], '#8fe3ff'], [4, 'बस', ['बस पत्ते', 'छूता हूँ…'], '#8fe3ff'],
  [5, '', ['ये सफ़ेद चोर', 'है कौन?'], '#fff'], [9, '', ['उफ़! यहाँ मेरी', 'दाल नहीं गलेगी'], '#8fe3ff']];
const START = CAP.map(c => (c[1] ? W(c[0], c[1]) : L[c[0]].s) - .08);
const caps = t => { let i = -1; START.forEach((s, k) => { if (t >= s) i = k; }); if (i < 0 || t > L[CAP[i][0]].e + .28 || t > L[6].s && t < L[9].s - .1) return ''; const c = CAP[i], k = p(t, START[i], .14); return `<g opacity="${f(k)}">` + c[2].map((r, j) => TS(r, 540, 1400 + (j - c[2].length + 1) * 118 + 60 + (1 - k) * 20, 122, c[3])).join('') + '</g>'; };
const chip = (t, a, y, ic, s, c = '#fff') => { const k = ez(p(t, a, .3)); return k ? G(mix(-900, 0, k), y, 1, `<rect x="90" y="-86" width="810" height="172" rx="26" fill="#061330" stroke="#5fb8ff" stroke-width="5" opacity=".96"/>` + G(190, 0, 1, ic) + `<text x="300" y="34" font-size="104" font-weight="700" fill="${c}">${s}</text>`) : ''; };
const star = (x, y, r) => P(`M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z`, '#ffe08a');
const I = { sky: star(-10, 6, 52) + star(44, -40, 24) + star(-54, -44, 18), wind: P('M-60 -24H30Q62 -28 54 -52Q40 -72 22 -54M-60 8H52M-60 40H10Q36 44 28 64', 'none', '#9fd0ff', 11) + P('M-56 62L58 -62', 'none', '#ff5d5d', 14), cold: P('M-18 -62a18 18 0 0 1 36 0V14a36 36 0 1 1 -36 0Z', '#fff') + E(0, 40, 24, 24, '#57b6ff') + P('M0 40V8', 'none', '#57b6ff', 14) };

function frame(t) {
  const s = i => L[i].s, e = i => L[i].e; let o = DEFS;
  const jit = Math.sin(t * 23) * 5 + Math.sin(t * 9) * 9;
  if (t < s(1) - .12) { // a face in the dark
    const on = t < .25 ? 0 : t < .33 ? 1 : t < .42 ? .2 : 1, look = t < 1.6 ? -1 : Math.sin(t * 5), pal = field(t, 0);
    o += pal + `<rect width="1080" height="1920" fill="#02040d" opacity=".6"/>`;
    if (on < 1) o += [-1, 1].map(k => E(540 + k * 108, 1030, 70, 74, '#dfe9ff') + E(540 + k * 108 - 30, 1034, 25, 25, '#02040d')).join('');
    if (on) o += `<g opacity="${on}">` + torch(540 + jit, 1060, 700, '', farmer(t, look, 1)) + '</g>';
    const k = p(t, .02, .2); o += `<g opacity="${f(t < 1.75 ? 1 : 0)}">` + TS('रात 2:00 बजे', 540, 330 + (1 - k) * 30, 170, '#fff') + '</g>' + (t > 1.75 ? TS('खेत में कोई है!', 540, 330, 148 + p(t, 1.75, .2) * 10, '#ff6b5e') : '');
    return o + `<rect y="1500" width="1080" height="420" fill="url(#fade)"/>` + (t < 1.75 ? '' : ''); }
  if (t < s(3) - .1) { // torch sweeps the field; something white slips out of the light
    const a = s(1) - .12, q = (t - a) / (s(3) - .1 - a), x = 540 + 360 * Math.sin(q * 9 - 1.2) + jit, y = 940 + 120 * Math.cos(q * 6), tx = 540 - 340 * Math.sin(q * 9 - 1.2), th = G(tx, 700, .62, thief(t), 0, `opacity="${f(.9 - .55 * p(t, s(2), .6))}"`);
    o += torch(x, y, 380, field(t, 0, { pan: 60 * Math.sin(q * 5) }) + th, field(t, 1, { pan: 60 * Math.sin(q * 5), cold: .2 + q * .4 })) + mist(t, .8) + dust(t, x, y, 360) + hand(x, y);
  } else if (t < s(4) - .15) { // the jump scare that turns into a joke
    const a = s(3) - .1, k = p(t, a, .16), sc = t < a + .75 ? mix(.5, 2.0, ez(k)) : mix(2.0, 1.3, ez(p(t, a + .75, .5))), scare = t < a + 1 ? 1 : 0, by = mix(1000, 1050, k) + (sc - 1.3) * 260;
    const st = scare ? Math.sin(t * 90) * 10 : 0;
    o += torch(540 + jit, 860, 620, field(t, 0), field(t, 1, { cold: .4 }) + G(540 + st, by, 1, bijuka(t, f(sc * .92), scare))) + mist(t) + (t < a + .1 ? `<rect width="1080" height="1920" fill="#fff" opacity=".8"/>` : '') + dust(t, 540, 860, 560);
    if (!scare) for (let i = 0; i < 3; i++) { const z = (t * .9 + i / 3) % 1; o += E(610 + z * 160, 890 - z * 120, 24 + z * 60, 18 + z * 40, '#dff4ff', `opacity="${f(.4 * (1 - z))}"`); }
    if (scare) o += TS('भूऽऽत?!', 540, 400, 230, '#ff6b5e');
  } else if (t < s(5) - .1) { // what the thief does: fingers of ice over one leaf
    const a = s(4) - .15, k = p(t, a + .4, 4.2), x = mix(250, 640, ez(p(t, a, 4.6))) + jit, y = 900 + Math.sin(t) * 40;
    const leaf = lit => `<rect width="1080" height="1920" fill="${lit ? '#1b4a3a' : '#030a18'}"/>` + [0, 1, 2].map(i => P(`M${-200 + i * 420} 1920Q${60 + i * 330} 1400 ${-60 + i * 420} 700`, 'none', lit ? '#2b6d42' : '#071526', 60)).join('') +
      P('M-60 1240Q180 560 700 520Q960 500 1040 420Q1080 800 860 1080Q560 1420 -60 1240Z', lit ? '#58b34a' : '#0a2030', lit ? '#2c7a35' : '#0d2a3d', 12) + P('M-60 1240Q420 1060 1030 430M190 1120Q170 900 300 720M400 985Q400 800 540 600M620 810Q650 690 760 560M270 1080Q420 1180 620 1160M480 930Q640 1000 830 940M690 745Q810 780 940 730', 'none', lit ? '#a9e27a' : '#113248', 9);
    const ice = [[230, 1010], [420, 860], [600, 920], [560, 690], [760, 640], [820, 860], [360, 1130], [930, 560]].map((q, i) => frostPatch(q[0], q[1], 190, cl(k * 2.4 - i * .19), i, 6)).join('');
    const hx = mix(1120, 560, ez(p(t, a + .2, 3.4))), hy = mix(300, 560, ez(p(t, a + .2, 3.4)));
    const palm = G(hx, hy, 1, P('M700 -420Q240 -300 70 -120Q-30 -20 20 60Q90 110 200 40Q420 -60 760 -160Z', '#d8f1ff', '#fff', 8, 'opacity=".95"') + [168, 142, 116, 92, 200].map((g, i) => P(fern(30 + i * 16, 10 + (i < 4 ? i * 10 : -50), g + Math.sin(t * 3 + i) * 5, 250 - Math.abs(1.5 - i) * 26, 1, 7), 'none', '#fff', 13)).join('') + P('M160 -60Q360 -170 700 -250', 'none', '#8fcdf5', 10));
    o += torch(x, y, 470, leaf(0) + `<g opacity=".45">${ice}</g>`, leaf(1) + ice) + G(400, 430, .95, thief(t, { noarm: 1 })) + palm + dust(t, x, y, 400);
  } else if (t < s(7) - .1) { // who he is: three signs
    const a = s(5) - .1, x = 540 + 60 * Math.sin(t * 1.3) + jit, y = t < s(6) ? 1000 : 1200, big = p(t, W(6, 'पाला') - .1, .25);
    o += torch(x, y, 560, field(t, 0), field(t, 1, { cold: .8, mid: 3, who: G(540, 1130, .62, bijuka(t)) })) + mist(t) + dust(t, x, y, 460);
    if (t < s(6) - .05) o += G(760, 560 + Math.sin(t * 3) * 20, .8, thief(t));
    if (big && t < W(6, 'समझो')) { o += G(480, 410, f(.6 + .4 * ez(big)), T('पाला', 0, 0, 300, '#eefaff', 'stroke="#2b86d8" stroke-width="18" paint-order="stroke"') + P(fern(-240, -200, 200, 120, big, 5) + fern(240, -200, -20, 130, big, 5) + fern(-250, -30, 160, 110, big, 5) + fern(250, -30, 20, 120, big, 5), 'none', ICE, 8));
      o += chip(t, W(6, 'आसमान') - .1, 520, I.sky, 'आसमान साफ़') + chip(t, W(6, 'हवा') - .1, 715, I.wind, 'हवा बंद') + chip(t, W(6, 'कड़ाके') - .1, 910, I.cold, 'कड़ाके की ठंड'); }
    else if (t >= W(6, 'समझो')) o += G(540, 620, .95, thief(t)) + TS('समझो', 540, 1300, 130, '#ffc46b') + TS('चोर निकल पड़ा!', 540, 1440, 140, '#ffc46b');
  } else if (t < s(9) - .15) { // how to stop him
    const wA = s(8) - .1, cA = W(8, 'छोटे') - .1, bA = W(8, 'एक') - .2, x = 540 + 70 * Math.sin(t * 1.1) + jit;
    if (t < wA) o += torch(540 + jit, 1060, 700, field(t, 0), farmer(t, Math.sin(t * 4), .4)) + TS('इसे रोकूँ कैसे?', 540, 340, 160, '#fff');
    else if (t < cA) { const k = p(t, wA + .2, 1.8), flow = [...Array(26)].map((_, i) => { const z = (t * .35 + rnd(i)) % 1, c = [-2, -1, 0, 1, 2][i % 5]; return E(540 + c * mix(26, 330, z * z) * 1.02, HZ + z * z * 1120, 6 + z * 26, 3 + z * 9, '#e6fbff', 'opacity=".8"'); }).join('');
      const steam = [...Array(9)].map((_, i) => { const z = (t * .4 + i / 9) % 1; return P(`M${120 + i * 110} ${f(1180 - z * 330)}q24 -36 0 -72t0 -72`, 'none', '#ffcf8a', 13, `opacity="${f(.75 * Math.sin(z * 3.14))}"`); }).join('');
      o += torch(x, 1010, 660, field(t, 0), field(t, 1, { wet: k > .3 }) + flow) + (t > W(8, 'गीली') - .1 ? steam : '');
      o += TS('शाम को', 540, 330, 130, '#ffe08a') + TS('हल्की सिंचाई', 540, 490, 170, '#fff') + (t > W(8, 'गीली') - .1 ? TS('गीली मिट्टी', 540, 1350, 118, '#ffcf8a') + TS('गर्मी थामती है', 540, 1470, 118, '#ffcf8a') : '');
    } else if (t < bA) { const op = W(8, 'सुबह') - .05, day = p(t, op, .35), up = ez(p(t, op, .5)), dn = ez(p(t, cA + .1, .7)), sky = `<rect width="1080" height="1920" fill="url(#skyL)"/>`;
      const bed = lit => (lit ? sky : `<rect width="1080" height="1920" fill="#030917"/>`) + `<rect y="900" width="1080" height="1020" fill="${lit ? 'url(#soil)' : '#050b16'}"/>` + [...Array(11)].map((_, i) => P(`M${540 + (i - 5) * 60} 900L${540 + (i - 5) * 300} 1920`, 'none', lit ? '#3a2514' : '#0a1220', 14)).join('') + [[960, 1, 5], [1180, 1.7, 4], [1500, 2.5, 3]].flatMap(([Y, z, n]) => [...Array(n)].map((_, i) => { const g = lit ? '#6fcb58' : '#0d2434', X = 540 + (i - (n - 1) / 2) * 175 * z ** .75; return G(X, Y, z, P('M0 0Q4 -50 0 -100M0 -40q-64 -76 -80 -8q30 40 80 8q66 -84 82 -12q-30 42 -82 12M0 -88q-40 -56 -52 -8q18 26 52 8q42 -56 54 -10q-20 28 -54 10', g, lit ? '#2c7a35' : '#0a1c2c', 7), Math.sin(t * 2 + i + Y) * 3); })).join('');
      const cov = G(0, mix(-1600, 0, dn) - up * 1600, 1, P('M-30 1530Q40 830 540 800Q1040 830 1110 1530Q970 1480 825 1530T540 1530T255 1530T-30 1530Z', '#cda86a', '#5b3d1c', 10) + P('M70 1040Q540 890 1010 1040M20 1240Q540 1090 1060 1240M-10 1400Q540 1270 1090 1400M320 840Q270 1100 260 1500M540 806V1510M760 840Q810 1100 820 1500', 'none', '#9a7640', 9));
      o += torch(x, 1010, 640, bed(0), bed(1)) + (day ? `<g opacity="${f(day)}">` + `<rect width="1080" height="1920" fill="#ffcf86"/>` + P([...Array(14)].map((_, i) => { const q = 3.14 + i * .242 + t * .12 % .242; return `M540 900L${f(540 + Math.cos(q) * 1300)} ${f(900 + Math.sin(q) * 1300)}L${f(540 + Math.cos(q + .1) * 1300)} ${f(900 + Math.sin(q + .1) * 1300)}Z`; }).join(''), '#ffe3a4') + E(540, 900, 190 + day * 60, 190 + day * 60, '#fff3c0') + `<rect y="900" width="1080" height="1020" fill="#6b4526"/>` + bed(1).split('fill="url(#soil)"/>')[1] + '</g>' : '') + cov;
      o += day < .5 ? TS('छोटे पौधे', 540, 330, 130, '#ffe08a') + TS('रात को ढको', 540, 490, 170, '#fff') : TS('सुबह', 540, 330, 130, '#fff') + TS('खोल दो', 540, 490, 180, '#fff');
    } else o += torch(540 + jit, 900, 680, field(t, 0), field(t, 1) + G(540, 980, 1.1, bijuka(t, 1, 0, p(t, bA + .55, .45)))) + dust(t, 540, 860, 560) + TS('और एक कंबल', 540, 330, 140, '#ffc46b') + TS('मुझे भी!', 540, 480, 160, '#ffc46b');
  } else if (t < s(10) - .2) { // he gives up
    const a = s(9) - .15, k = ez(p(t, e(9) - .3, .8)), x = 540 + jit;
    o += torch(x, 900, 600, field(t, 0), field(t, 1, { wet: 1 })) + mist(t) + G(mix(540, 1500, k) + Math.sin(t * 30) * 7, mix(860, 700, k), f(1.15 - k * .5), thief(t, { hurt: 1 }), k * 14);
    for (let i = 0; i < 9; i++) { const z = (t * .7 + i / 9) % 1; o += E(330 + i * 55, 1080 + z * 260, 9, 17, '#9fe4ff', `opacity="${f(1 - z)}"`); }
    o += hand(x, 900);
  } else { // the thief's list; the last thing the torch finds is the address
    const a = s(10) - .2, ad = W(10, 'ताज़ा') - .5, k = ez(p(t, a, .35)), y = t < ad ? 720 : 1010;
    const sheet = G(540, 640, 1, `<rect x="-410" y="-440" width="820" height="800" rx="16" fill="#efe3c2" stroke="#1a0f14" stroke-width="10"/>` + T('चोर की लिस्ट', 0, -310, 124, '#7a1420') + P('M-340 -270H340', 'none', '#7a1420', 8) + [0, 1, 2].map(i => `<text x="-340" y="${-140 + i * 170}" font-size="118" font-weight="700" fill="#1c2a4a">${i + 1}.</text>` + P(`M-210 ${-130 + i * 170}H330`, 'none', '#a08a5c', 6, 'stroke-dasharray="4 18"') + (t < ad ? T('?', 40 + Math.sin(t * 6 + i) * 14, -140 + i * 170, 126 + 10 * Math.sin(t * 7 + i * 2), '#c4483a') : T(['आलू?', 'सरसों?', 'गेहूँ?'][(i + Math.floor(t * 2.2)) % 3], 40, -144 + i * 170, 112, '#c4483a'))).join(''), -1.5 + Math.sin(t * 1.5) * .8);
    const bg = l => field(t, l, { wet: 1 }) + G(0, (1 - k) * -1200, 1, sheet);
    o += torch(540 + jit * .6 + 40 * Math.sin(t * 2) * (t < ad ? 1 : .3), y, t < ad ? 560 : 760, field(t, 0) + G(0, (1 - k) * -1200, 1, `<g opacity=".85">${sheet}</g>`), bg(1));
    o += G(885, 1450, .4, bijuka(t, 1, 0, 1));
    if (t < ad) o += TS('आपकी फसल', 430, 1230, 132, '#fff') + TS('किस नंबर पर?', 430, 1370, 132, '#ffe08a');
    else { const z = ez(p(t, ad, .25)); o += G(540, 1190, f(.7 + .3 * z), `<rect x="-480" y="-92" width="960" height="170" rx="30" fill="#ffe08a" stroke="#02050f" stroke-width="10"/><text y="26" font-size="98" font-weight="700" font-family="Arial,Liberation Sans,sans-serif" text-anchor="middle" textLength="860" lengthAdjust="spacingAndGlyphs" fill="#0a1230">taazabhav.com/7</text>`) + T('यहाँ देखो, मुफ़्त', 400, 1370, 92, '#fff', 'stroke="#02050f" stroke-width="14" paint-order="stroke"'); }
    o += `<text x="60" y="1545" font-size="36" font-weight="500" fill="#d5e8ff" stroke="#02050f" stroke-width="8" paint-order="stroke">कहानी काल्पनिक · सलाह: मौसम विभाग (IMD)</text>`;
    return o; }
  return o + caps(t);
}
