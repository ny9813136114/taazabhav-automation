// "सौ का नोट": the world is one long banknote engraving (fine wave lines, hatching, rosettes) and the hero is paper.
// The note is really folded: every fold splits its layers along a line and turns one half over. frame(t) -> SVG.
const L = LINES, INK = '#0b4650', PLUM = '#97205f', RUST = '#b8451a', PAP = '#eaf3e8', SKIN = '#f3d9bd';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const W = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const amp = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const f1 = x => (+x).toFixed(1);
const g = (x, y, r, s, b, e = '') => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${(+r).toFixed(2)}) scale(${s})" ${e}>${b}</g>`;
const poly = a => 'M' + a.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
// engraved shape: flat tone, then hatching, then outline
const S = (d, base, pat = 'h1', w = 5, c = INK) => `<path d="${d}" fill="${base}"/>` + (pat ? `<path d="${d}" fill="url(#${pat})"/>` : '') + `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ln = (d, w = 5, c = INK, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const T = (s, x, y, z, c = INK, a = 'middle') => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" fill="${c}">${s}</text>`;
const sans = (s, x, y, z, c, w) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" textLength="${w}" lengthAdjust="spacingAndGlyphs" text-anchor="middle" fill="${c}">${s}</text>`;
const pat = (id, a, gap, w, c) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${a})"><path d="M0 ${gap / 2}H${gap}" stroke="${c}" stroke-width="${w}"/></pattern>`;

// guilloche
const rosette = (r, a, n, ph, k, c, w = 2) => { let o = ''; for (let j = 0; j < k; j++) { let d = ''; for (let i = 0; i <= 120; i++) { const q = i / 120 * 6.28319, R = r + a * Math.sin(n * q + ph + j * 6.283 / k) + a * .35 * Math.sin(2 * n * q - ph); d += (i ? 'L' : 'M') + f1(R * Math.cos(q)) + ' ' + f1(R * Math.sin(q)); } o += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`; } return o; };
const waves = (t, y0, y1, gap, c, o) => { let s = ''; for (let y = y0, i = 0; y < y1; y += gap, i++) { let d = ''; for (let x = -20; x <= 1100; x += 56) { const Y = y + 26 * Math.sin(x * .0085 + i * .32 + t * .5) + 12 * Math.sin(x * .021 - i * .21 - t * .35); d += (d ? 'L' : 'M') + x + ' ' + f1(Y); } s += `<path d="${d}"/>`; } return `<g fill="none" stroke="${c}" stroke-width="2.4" opacity="${o}">${s}</g>`; };

// ---------- the note, centred on 0,0
const NW = 470, NH = 220;
const front = () => `<path d="M-470 -220H470V220H-470Z" fill="#f7e6ef"/>` + [...Array(17)].map((_, i) => { let d = ''; for (let x = -450; x <= 450; x += 30) d += (d ? 'L' : 'M') + x + ' ' + f1(-190 + i * 24 + 12 * Math.sin(x * .016 + i * .5)); return `<path d="${d}" fill="none" stroke="#c987ab" stroke-width="2.2"/>`; }).join('') +
  `<path d="M-448 -198H448V198H-448Z" fill="none" stroke="${PLUM}" stroke-width="12"/><path d="M-430 -180H430V180H-430Z" fill="none" stroke="${PLUM}" stroke-width="3"/>` +
  g(-305, 20, 0, 1, `<circle r="112" fill="#f7e6ef"/>` + rosette(92, 14, 9, 0, 3, '#c0679a')) + g(305, 20, 0, 1, `<circle r="112" fill="#f7e6ef"/>` + rosette(92, 14, 9, 1, 3, '#c0679a')) +
  T('₹100', -305, 48, 90, PLUM) + T('सौ', 305, 52, 104, PLUM) + T('कहानी का नोट', -300, -128, 38, PLUM) +
  [-420, 420].map(x => `<circle cx="${x}" cy="-170" r="9" fill="${PLUM}"/><circle cx="${x}" cy="170" r="9" fill="${PLUM}"/>`).join('');
const rear = () => `<path d="M-470 -220H470V220H-470Z" fill="#c9568f"/>` + [...Array(24)].map((_, i) => `<path d="M${-470 + i * 40} -220q20 110 0 220t0 220" fill="none" stroke="#f7d3e4" stroke-width="3"/>`).join('') + `<path d="M-452 -202H452V202H-452Z" fill="none" stroke="#f7d3e4" stroke-width="8"/>`;
const face = (t, mood, look = 0) => { const v = amp(t, 'note'), b = (t % 2.7) < .11 ? .1 : 1, sad = mood < 0 ? -mood : 0;
  return `<circle r="126" fill="#fff7fb"/>` + rosette(118, 9, 14, t * .9, 3, PLUM, 2.4) + `<circle r="100" fill="#fff7fb" stroke="${PLUM}" stroke-width="6"/>` +
    [-1, 1].map(k => `<ellipse cx="${k * 38}" cy="-18" rx="23" ry="${29 * b}" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="${k * 38 + look * 9}" cy="${-14 + sad * 5}" r="${12 * Math.max(b, .4)}" fill="${INK}"/>` + ln(`M${k * 60} ${-62 + sad * 14}Q${k * 40} ${-74 - sad * 2} ${k * 20} ${-60 - sad * 16}`, 8)).join('') +
    `<path d="M-34 ${36 + sad * 12}Q0 ${50 - sad * 26 - v * 6} 34 ${36 + sad * 12}Q22 ${50 + v * 46} 0 ${54 - sad * 12 + v * 46}Q-22 ${50 + v * 46} -34 ${36 + sad * 12}Z" fill="${PLUM}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    [-1, 1].map(k => `<circle cx="${k * 68}" cy="24" r="13" fill="#e79abf"/>`).join(''); };
const cut = (P, q, n, sg) => { const D = a => sg * ((a[0] - q[0]) * n[0] + (a[1] - q[1]) * n[1]), o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], da = D(a), db = D(b); if (da <= 0) o.push(a); if (da * db < 0) { const k = da / (da - db); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }); return o; };
// q = a point on the crease, n = direction of the half that turns, up = lands in front
const FOLDS = [[[170, -220], [.655, -.756], 1], [[300, 0], [1, 0], 1], [[-300, 0], [-1, 0], 1], [[0, -138], [0, -1], 0], [[0, 138], [0, 1], 0], [[150, 0], [1, 0], 0], [[-150, 0], [-1, 0], 0]];
let uid = 0;
const paper = K => { let Ls = [{ P: [[-NW, -NH], [NW, -NH], [NW, NH], [-NW, NH]], m: [1, 0, 0, 1, 0, 0], sh: 0 }];
  FOLDS.forEach(([q, n, up], i) => { const k = K[i] || 0; if (k <= 0) return; const c = Math.cos(Math.PI * k), stay = [], turn = [];
    const A = [1 + (c - 1) * n[0] * n[0], (c - 1) * n[0] * n[1], (c - 1) * n[0] * n[1], 1 + (c - 1) * n[1] * n[1]], qn = (q[0] * n[0] + q[1] * n[1]) * (1 - c), e = qn * n[0], f = qn * n[1];
    for (const l of Ls) { const a = cut(l.P, q, n, 1), b = cut(l.P, q, n, -1); if (a.length > 2) stay.push({ ...l, P: a });
      if (b.length > 2) { const m = l.m; turn.unshift({ P: b.map(z => [A[0] * z[0] + A[2] * z[1] + e, A[1] * z[0] + A[3] * z[1] + f]), sh: Math.max(l.sh * (1 - k), .5 * (1 - Math.abs(c)) + (up ? .04 : .1) * k), fl: up,
        m: [A[0] * m[0] + A[2] * m[1], A[1] * m[0] + A[3] * m[1], A[0] * m[2] + A[2] * m[3], A[1] * m[2] + A[3] * m[3], A[0] * m[4] + A[2] * m[5] + e, A[1] * m[4] + A[3] * m[5] + f] }); } }
    Ls = up ? [...stay, ...turn] : [...turn, ...stay]; });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; Ls.forEach(l => l.P.forEach(a => { x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]); }));
  const svg = Ls.map(l => { const id = 'k' + uid++, d = poly(l.P), det = l.m[0] * l.m[3] - l.m[1] * l.m[2]; return (l.fl ? `<path d="${d}" fill="${INK}" opacity=".22" transform="translate(-7 11)"/>` : '') + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><use href="#${det >= 0 ? 'nf' : 'nb'}" transform="matrix(${l.m.map(z => z.toFixed(4)).join(' ')})"/><path d="${d}" fill="#3a0726" opacity="${l.sh.toFixed(3)}"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; }).join('');
  return { svg, x0, x1, y0, y1 }; };
// the note as a creature: paper body, ink legs and arms. gy = where its feet are
const note = (t, x, gy, s, K, o = {}) => { const b = paper(K), run = o.run || 0, leg = 92, hop = Math.abs(Math.sin(t * 9)) * 26 * run + Math.sin(t * 3) * 3, cy = -leg - b.y1 - hop, cx = -(b.x0 + b.x1) / 2 * 0, hw = Math.min(150, b.x1 * .5);
  const L1 = [-1, 1].map(k => { const a = Math.sin(t * 9 + (k > 0 ? 3.14 : 0)) * run, fx = k * hw * .62 + a * 62, fy = -Math.max(0, Math.cos(t * 9 + (k > 0 ? 3.14 : 0))) * 34 * run; return ln(`M${k * hw * .6} ${cy + b.y1 - 6}Q${k * hw * .62 + a * 50 + 12} ${-leg * .55 - hop * .5} ${f1(fx)} ${f1(fy - 12)}`, 13) + `<path d="M${f1(fx - 18)} ${f1(fy)}q0 -26 26 -24q34 2 34 24Z" fill="${INK}"/>`; }).join('');
  const arm = k => { const e = k > 0 ? b.x1 : b.x0, up = (k > 0 ? o.ar : o.al) || 0, a = Math.sin(t * 9 + (k > 0 ? 0 : 3.14)) * 26 * run + Math.sin(t * 5 + k) * 8; return ln(`M${e} ${cy + 30}q${k * 50} ${mix(50, 10, up)} ${k * 62 + a} ${mix(84, -86, up)}`, 13) + `<circle cx="${e + k * 62 + a}" cy="${cy + 30 + mix(84, -86, up)}" r="17" fill="#fff" stroke="${INK}" stroke-width="6"/>`; };
  return g(x, gy, 0, s, `<ellipse cx="0" cy="8" rx="${(b.x1 - b.x0) * .42}" ry="16" fill="${INK}" opacity=".2"/>` + L1 + (o.noarms ? '' : arm(-1) + arm(1)) + g(0, cy, Math.sin(t * 9) * 2 * run + (o.tilt || 0), 1, b.svg + g(0, 0, 0, o.fs || 1, face(t, o.mood ?? 1, o.look))) + `<!---->`); };

// ---------- people: engraved busts. 0,0 = base of the neck
const man = (t, x, y, s, o) => { const v = Math.abs(Math.sin(t * 7)) * .3 * (o.talk || 0);
  return g(x, y, Math.sin(t * 1.9 + x) * 1.2, s, S('M-70 0Q-210 30 -230 190V560H230V190Q210 30 70 0Q0 60 -70 0Z', o.shirt, o.pat || 'h2', 7) + ln('M0 60V560', 4) + [120, 210, 300].map(q => `<circle cx="14" cy="${q}" r="8" fill="${INK}"/>`).join('') + S('M-46 -40H46V20Q0 62 -46 20Z', SKIN, 'h1', 6) +
    g(0, -30, Math.sin(t * 2.4) * 2 + (o.nod || 0), 1, S('M-104 -120Q-110 34 0 44Q110 34 104 -120Q90 -214 0 -214Q-90 -214 -104 -120Z', SKIN, null, 7) + `<path d="M40 -200Q106 -180 104 -120Q104 20 6 44Q74 -30 40 -200Z" fill="url(#h1)"/>` + S('M-104 -96q-34 -8 -28 28q8 34 36 26M104 -96q34 -8 28 28q-8 34 -36 26', SKIN, null, 6) +
      [-1, 1].map(k => `<ellipse cx="${k * 42}" cy="-94" rx="17" ry="${(t + x) % 3.1 < .12 ? 3 : 18}" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="${k * 42 + (o.lx || 0) * 7}" cy="-86" r="9" fill="${INK}"/>` + ln(`M${k * 66} -128Q${k * 44} -146 ${k * 20} -130`, 9)).join('') + ln('M4 -92Q26 -44 -8 -44', 6) + `<path d="M-26 6Q0 ${14 + v * 40} 26 6Q0 ${20 + v * 60} -26 6Z" fill="${PLUM}" stroke="${INK}" stroke-width="4"/>` + (o.hat || ''))); };
const TASH = `<path d="M0 -26Q-34 -40 -58 -14Q-84 4 -96 -20Q-88 26 -52 18Q-20 12 0 -8Q20 12 52 18Q88 26 96 -20Q84 4 58 -14Q34 -40 0 -26Z" fill="${INK}"/>`;
const cap = c => S('M-110 -146Q-100 -232 20 -236Q120 -226 110 -146Q0 -180 -110 -146Z', c, 'h2', 7);
const pagri = c => S('M-124 -134Q-150 -262 0 -272Q150 -262 124 -134Q0 -190 -124 -134Z', c, 'h1', 7) + ln('M-122 -150Q0 -262 130 -196M-134 -190Q0 -286 118 -232M-90 -152Q40 -214 128 -160', 5);
const specs = ln('M-72 -92a30 30 0 1 0 60 0a30 30 0 1 0 -60 0M12 -92a30 30 0 1 0 60 0a30 30 0 1 0 -60 0M-12 -92H12', 6, RUST);
const reach = (x0, y0, x, y, c) => (c ? ln(`M${x0} ${y0}Q${(x0 + x) / 2 + 40} ${Math.max(y0, y) + 10} ${f1(x)} ${f1(y)}`, 66) + ln(`M${x0} ${y0}Q${(x0 + x) / 2 + 40} ${Math.max(y0, y) + 10} ${f1(x)} ${f1(y)}`, 52, c) : '') + g(x, y, 0, 1, S('M-34 -22Q0 -44 32 -20Q48 4 26 30Q-6 44 -32 24Q-48 0 -34 -22Z', SKIN, 'h1', 6) + ln('M-8 34q-4 -26 6 -34M14 30q-2 -20 6 -28', 5));
const didi = (t, x, y, s, o = {}) => { const v = amp(t, 'didi'), sm = o.joy || 0;
  return g(x, y, Math.sin(t * 1.7) * 1.1, s, S('M-60 0Q-200 30 -220 200L-250 620H250L220 200Q200 30 60 0Q0 50 -60 0Z', '#e2703f', 'h3', 7) + S('M-44 -40H44V24Q0 60 -44 24Z', '#dfae83', 'h1', 6) +
    S('M-150 -120Q-150 -292 6 -292Q160 -286 150 -110Q152 60 214 190Q120 250 60 300Q120 110 96 -60Q80 -190 0 -196Q-84 -190 -100 -70Q-116 70 -70 220Q-170 210 -206 150Q-146 40 -150 -120Z', '#1f8a80', 'h2', 7) +
    g(0, -30, v * 3 - 2, 1, S('M-94 -90Q-98 44 0 54Q98 44 94 -90Q86 -166 0 -170Q-86 -166 -94 -90Z', '#dfae83', null, 6) + `<path d="M40 -160Q94 -140 94 -90Q96 30 10 54Q70 -30 40 -160Z" fill="url(#h1)"/>` + `<path d="M-92 -100Q-60 -160 0 -164Q60 -160 92 -100Q50 -136 0 -140Q-50 -136 -92 -100Z" fill="${INK}"/><circle cx="0" cy="-104" r="10" fill="${PLUM}"/>` +
      [-1, 1].map(k => (sm > .5 && v < .12 ? ln(`M${k * 58} -58Q${k * 38} -84 ${k * 18} -58`, 8) : `<ellipse cx="${k * 38}" cy="-62" rx="19" ry="${t % 3.3 < .12 ? 3 : 21}" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="${k * 38 + (o.lx || 0) * 7}" cy="${-60 + (o.ly || 0) * 8}" r="11" fill="${INK}"/>`) + ln(`M${k * 60} -98Q${k * 40} -114 ${k * 18} -100`, 7) + `<circle cx="${k * 96}" cy="-10" r="13" fill="none" stroke="${RUST}" stroke-width="6"/>`).join('') +
      ln('M2 -52Q18 -20 -6 -18', 5) + `<circle cx="16" cy="-24" r="6" fill="${RUST}"/>` + `<path d="M-30 ${14 - sm * 6}Q0 ${24 + sm * 8 - v * 4} 30 ${14 - sm * 6}Q18 ${28 + v * 44} 0 ${32 + sm * 6 + v * 40}Q-18 ${28 + v * 44} -30 ${14 - sm * 6}Z" fill="${PLUM}" stroke="${INK}" stroke-width="5"/>`)); };

// ---------- the long panorama; every stop is 1080 wide, ground at 1560
const GY = 1560;
const sign = (s, x, y, w, c, z = 78) => S(`M${x - w / 2} ${y - 66}H${x + w / 2}V${y + 48}H${x - w / 2}Z`, c, null, 7) + ln(`M${x - w / 2 + 12} ${y - 54}H${x + w / 2 - 12}V${y + 36}H${x - w / 2 + 12}Z`, 3, '#fff') + T(s, x, y + z * .3, z, '#fff');
const city = t => [[40, 620, 210, 'h2'], [250, 820, 180, 'h1'], [430, 540, 230, 'h3'], [680, 760, 170, 'h2'], [850, 640, 210, 'h1']].map(([x, y, w, h], i) => S(`M${x} ${GY}V${y}H${x + w}V${GY}Z`, ['#cfe3dc', '#e4d3de', '#d9e6c9', '#f0dccb', '#cfe3dc'][i], h, 5) + [...Array(Math.floor((GY - y) / 120))].map((_, r) => [0, 1].map(c => `<rect x="${x + w * (.2 + c * .38)}" y="${y + 50 + r * 120}" width="${w * .22}" height="62" fill="${(i * 7 + r * 3 + c + Math.floor(t * 1.4)) % 4 ? '#fffbe6' : INK}" stroke="${INK}" stroke-width="4"/>`).join('')).join('')).join('') + ln('M470 540V440M470 460q30 -30 60 0M470 440q30 -40 74 -6', 5);
const shop = t => S(`M60 ${GY}V560H1020V${GY}Z`, '#f3ead2', 'h1', 6) + S(`M130 ${GY}V720H950V${GY}Z`, '#cfe3dc', 'h3', 5) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => S(`M${20 + i * 130} 560H${150 + i * 130}L${150 + i * 130} 690q-65 56 -130 0Z`, i % 2 ? '#fff' : '#d9698f', null, 5)).join('') + sign('सब्ज़ी की दुकान', 540, 510, 800, INK) + [190, 300, 780, 890].map((x, i) => S(`M${x - 48} 960H${x + 48}L${x + 36} 1040H${x - 36}Z`, '#e9b98a', 'h2', 4) + [0, 1, 2].map(k => `<circle cx="${x - 30 + k * 30}" cy="946" r="22" fill="${['#d6452f', '#7d9b3b', '#c9853c', '#93305f'][i]}" stroke="${INK}" stroke-width="4"/>`).join('')).join('');
const godown = t => S(`M30 ${GY}V700L540 480L1050 700V${GY}Z`, '#e4d3de', 'h2', 6) + S(`M150 ${GY}V800H930V${GY}Z`, '#bcd6d0', 'h3', 5) + sign('व्यापारी', 540, 575, 480, PLUM) + [0, 1, 2, 3].map(r => [0, 1].map(c => { const y = GY - 60 - r * 116; return [170 + c * 130, 760 + c * 130].map(x => S(`M${x - 60} ${y + 58}Q${x - 74} ${y} ${x - 56} ${y - 54}Q${x} ${y - 66} ${x + 56} ${y - 54}Q${x + 74} ${y} ${x + 60} ${y + 58}Z`, '#eddcb0', 'h1', 5)).join(''); }).join('')).join('');
const truck = (t, x) => { const y = Math.sin(t * 23) * 4; return g(x, y, Math.sin(t * 11) * .4, 1, S('M-660 1420V700H120V1420Z', '#7fb8a8', 'h2', 7) + [...Array(6)].map((_, i) => ln(`M${-580 + i * 120} 712V1410`, 4)).join('') + sign('भाड़ा', -260, 900, 460, RUST, 84) + S('M120 1420V820H330Q400 840 420 1040L500 1090V1420Z', '#e9a27a', 'h1', 7) + S('M190 1050V880H320Q360 900 372 1050Z', '#f7fcfb', null, 6)) + [-480, -300, 300].map(k => g(x + k, 1450, t * 500 % 360, 1, `<circle r="108" fill="${INK}"/><circle r="56" fill="${PAP}"/>` + ln('M-50 0H50M0 -50V50', 10))).join(''); };
const mandi = t => S(`M0 ${GY}V760H1080V${GY}Z`, '#f3ead2', 'h1', 6) + S('M-10 770L540 470L1090 770Z', '#d98f63', 'h3', 6) + sign('मंडी', 540, 730, 400, INK, 84) + [80, 960].map(x => S(`M${x - 36} ${GY}V800H${x + 36}V${GY}Z`, '#fff', 'h2', 5)).join('') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<circle cx="${40 + i * 125}" cy="${800 + Math.sin(i * 2.1) * 14 + 20}" r="13" fill="${i % 2 ? PLUM : RUST}"/>`).join('');
const field = (t, x0 = 0) => S(`M${x0 - 20} 960Q${x0 + 260} 820 ${x0 + 520} 930T${x0 + 1110} 880V${GY + 400}H${x0 - 20}Z`, '#cfe0a8', 'h1', 5) + g(x0 + 880, 640, t * 8, 1, rosette(70, 12, 12, t * .4, 4, RUST, 3)) + `<circle cx="${x0 + 880}" cy="640" r="54" fill="#f2a35e" stroke="${RUST}" stroke-width="5"/>` +
  [...Array(26)].map((_, i) => { const r = Math.floor(i / 13), x = x0 + 20 + (i % 13) * 86 + r * 40, y = 1130 + r * 190, a = Math.sin(t * 1.8 + i) * 5; return g(x, y, a, 1 + r * .25, ln('M0 0Q-4 -60 0 -120M0 -20Q-34 -50 -44 -92M0 -20Q34 -50 44 -92', 6, '#3f7a3a')); }).join('');
const ground = cam => S(`M-20 ${GY}H1100V1940H-20Z`, '#d3e3d2', 'h2', 7) + [...Array(8)].map((_, i) => { const x = ((i * 180 - cam) % 1440 + 1440) % 1440 - 180; return `<rect x="${f1(x)}" y="1690" width="110" height="16" rx="8" fill="${INK}" opacity=".5"/>`; }).join('');

// plate for the words, like the value panel of a note
const plate = (t, a, rows, y = 160) => { const k = back(p(t, a, .28)), h = rows.reduce((s, r) => s + r[1] * 1.22, 0) + 44; let yy = 14; return g(540, y + h / 2, 0, mix(.72, 1, k), g(0, -h / 2, 0, 1, `<path d="M-478 0H478V${h}H-478Z" fill="#fbfdf8" stroke="${INK}" stroke-width="8"/><path d="M-462 16H462V${h - 16}H-462Z" fill="none" stroke="${PLUM}" stroke-width="3"/>` + [[-478, 0], [478, 0], [-478, h], [478, h]].map(([x, Y]) => g(x, Y, t * 30, 1, `<circle r="26" fill="#fbfdf8"/>` + rosette(20, 6, 6, 0, 2, PLUM, 3))).join('') + rows.map(r => { yy += r[1] * 1.22; return T(r[0], 0, f1(yy - r[1] * .22), r[1], r[2] || INK); }).join(''))); };
const B = i => L[i].s;
const WORDS = [[0, [['मैं ₹100 का नोट हूँ!', 100, PLUM]]], [W(0, 'शहर'), [['शहर से निकला', 84], ['किसान की जेब तक!', 100, PLUM]]], [B(1) - .1, [['दुकान का ख़र्च निकला', 88]]], [W(1, 'मेरा') - .1, [['मेरा कोना मुड़ गया!', 98, PLUM]]], [B(2) - .1, [['फिर व्यापारी मिला', 96]]], [W(2, 'एक') - .1, [['एक मोड़ और!', 130, PLUM]]],
  [B(3) - .1, [['फिर ट्रक का भाड़ा', 98]]], [L[3].words[4][0] - .1, [['फिर मंडी की कटौती', 98]]], [W(3, 'अरे') - .1, [['अरे, मैं तो', 84], ['सिकुड़ गया!', 128, PLUM]]], [B(4) - .1, [['तुम तो मुट्ठी भर', 96], ['रह गए!', 120, PLUM]]], [B(5) - .1, [['सिर्फ़ ऊँचा भाव', 104], ['मत देखना', 112, PLUM]]], [W(5, 'रास्ते') - .1, [['रास्ते के मोड़ भी', 100], ['गिनना!', 120, PLUM]]],
  [B(6) - .3, [['दूर की मंडी में', 88], ['भाव ₹6,920', 124, PLUM]]], [W(6, 'भाड़ा') - .1, [['भाड़ा और कटौती', 100], ['निकल गई', 104, PLUM]]], [W(6, 'हाथ') - .1, [['हाथ में आए', 88], ['₹6,463', 130, PLUM]]], [B(7) - .2, [['पास की मंडी,', 88], ['भाव ₹100 कम', 112]]], [W(7, 'पर') - .1, [['पर हाथ में', 88], ['₹6,492!', 134, PLUM]]], [B(8) - .1, [['भाव कम, फिर भी', 96], ['पैसा ज़्यादा!', 124, PLUM]]], [B(9) - .4, [['आपकी मंडी कितने', 96], ['किलोमीटर दूर है?', 112, PLUM]]]];

// a slip folded like an accordion: each strip falls open from the one above
const slip = (t, x, y, w, head, km, rows, win) => { let o = '', yy = 0; const st = (h, k, i, body) => { if (k <= 0) return; const c = Math.sin(k * Math.PI / 2); o += g(0, yy, 0, 1, `<g transform="scale(1 ${c.toFixed(3)})"><path d="M${-w / 2} 0H${w / 2}V${h}H${-w / 2}Z" fill="${i % 2 ? '#e7f0ea' : '#fdfefb'}" stroke="${INK}" stroke-width="6"/><path d="M${-w / 2} 0H${w / 2}V${h}H${-w / 2}Z" fill="${INK}" opacity="${f1((1 - c) * 5) / 10}"/>${body}</g>`); yy += h * c; };
  st(176, 1, 0, `<path d="M${-w / 2} 0H${w / 2}V176H${-w / 2}Z" fill="${INK}"/>` + T(head, 0, 74, 66, '#fff') + T(km, 0, 146, 62, '#ffd3e6'));
  rows.forEach(([a, v, at, big], i) => { const hot = big && win; st(160, back(p(t, at, .42)), i + 1, (big ? `<path d="M${-w / 2 + 6} 4H${w / 2 - 6}V156H${-w / 2 + 6}Z" fill="${hot ? PLUM : '#f7d3e4'}"/>` : '') + T(a, 0, 56, 54, hot ? '#fff' : INK) + T(v, 0, big ? 142 : 138, big ? 98 : 86, big ? (hot ? '#fff' : PLUM) : i ? RUST : INK)); });
  let z = ''; for (let i = 0; i <= 14; i++) z += (i ? 'L' : 'M') + f1(-w / 2 + i * w / 14) + ' ' + f1(yy + (i % 2 ? 18 : 0)); return g(x, y, Math.sin(t * 1.6 + x) * .5, 1, `<path d="${z}L${w / 2} ${yy - 4}H${-w / 2}Z" fill="#fdfefb"/>` + o + ln(z, 6)); };

function frame(t) {
  uid = 0; const FT = [W(1, 'मुड़') - .15, W(2, 'मोड़') - .1, W(3, 'भाड़ा') - .1, W(3, 'मंडी') + .4, W(3, 'मंडी') + .85, W(3, 'सिकुड़') - .35, W(3, 'सिकुड़') - .05], K = FT.map(a => io(p(t, a, .55)));
  const mv = [[B(1) - .55, 1], [B(2) - .5, 1], [B(3) - .5, 1], [W(3, 'मंडी') - .45, 1], [B(4) - .55, 1]].map(([a]) => io(p(t, a, .7))), cam = 1080 * mv.reduce((a, b) => a + b, 0) + 0, run = Math.max(t < B(1) - .5 ? 1 : 0, ...mv.map(k => k > 0 && k < 1 ? 1 : 0), t > B(3) - .5 && t < W(3, 'मंडी') ? .6 : 0);
  const cmp = t >= B(6) - .32, end = t >= B(9) - .42;
  let o = `<defs>${pat('h1', 38, 11, 1.7, '#0b4650aa')}${pat('h2', -30, 13, 2.2, '#0b465088')}${pat('h3', 90, 12, 2.6, '#0b465077')}<g id="nf">${front()}</g><g id="nb">${rear()}</g></defs><rect width="1080" height="1920" fill="${PAP}"/>` + waves(t, -20, 1960, 34, '#7fb8b0', .55) + g(150, 560, 0, 1, rosette(210, 46, 10, t * .5, 4, '#d79abb', 2.2)) + g(930, 1000, 0, 1, rosette(250, 60, 8, -t * .4, 4, '#a9cbb0', 2.2));
  if (!cmp) {
    const at = i => i * 1080 - cam, vis = i => Math.abs(at(i)) < 1090, put = (i, b) => vis(i) ? `<g data-free="1" transform="translate(${f1(at(i))} 0)">${b}</g>` : '';
    const Z = .9, ny = GY + 40 - Z * (92 + (K[4] > 0 ? mix(NH, 138, K[4]) : NH));      // note centre while standing
    const slow = t < B(1) - .5 ? -t * 34 : 0;
    o += vis(0) ? `<g transform="translate(${f1(at(0) + slow)} 0)">${city(t)}${city(t).replace(/^/, '<g transform="translate(1060 0)">')}</g></g>` : '';
    const c1 = K[0], hx = mix(470, 213, c1), hy = mix(-220, 77, c1), r1 = p(t, FT[0] - .5, .4) * (1 - p(t, FT[0] + .6, .3));
    o += put(1, shop(t) + man(t, 560, 960, 1.06, { shirt: '#f0c9a0', talk: 1, lx: 1, hat: TASH + cap('#fff') }));
    o += put(2, godown(t) + man(t, 520, 1030, 1.0, { shirt: '#b8d4e0', talk: 1, lx: 1, hat: TASH + specs + pagri('#d9698f') }));
    if (vis(3)) o += `<g data-free="1" transform="translate(${f1(at(3))} 0)">` + S('M-20 1180Q300 1090 560 1170T1100 1130V1600H-20Z', '#cfe0a8', 'h1', 5) + [...Array(5)].map((_, i) => { const x = ((i * 300 - t * 760) % 1500 + 1500) % 1500 - 200; return ln(`M${f1(x)} 1170V760M${f1(x - 60)} 800H${f1(x + 60)}`, 9); }).join('') + truck(t, 620 + Math.sin(t * 3) * 16) + '</g>';
    o += put(4, mandi(t) + man(t, 540, 1090, 1.0, { shirt: '#fff', pat: 'h1', talk: 1, ly: 1, hat: specs + cap('#e2703f') }));
    o += vis(5) ? field(t, at(5)) : '';
    o += ground(cam - slow);
    if (t < B(4) - .1) { const x = 540 + (t < B(1) - .5 ? mix(-560, 0, back(p(t, -.35, .8))) : 0);
      o += note(t, x, GY + 40, Z, K, { run, mood: 1 - 1.9 * p(t, FT[2], 1.6), look: Math.sin(t * 2.1), noarms: K[0] > 0 && K[0] < 1 });
      if (r1 > 0) o += reach(at(1) + 735, 1130, x + Z * mix(330, hx, r1), ny + Z * mix(-330, hy, r1), '#f0c9a0');
      const r2 = p(t, FT[1] - .4, .35) * (1 - p(t, FT[1] + .6, .3)); if (r2 > 0) o += reach(at(2) + 690, 1190, x + Z * mix(420, mix(470, 150, K[1]), r2), ny + Z * mix(-300, 40, r2), '#b8d4e0');
      const r4 = p(t, FT[3] - .3, .3) * (1 - p(t, FT[4] + .6, .3)); if (r4 > 0) o += reach(at(4) + 700, 1250, x + 60, ny + Z * mix(-150, mix(-232, -150, K[3]), r4), null); }
    else { // on her palm
      const dx = at(5) + 540, un = io(p(t, W(5, 'रास्ते') - .2, .6)), KK = K.map(k => k), py = 1520; o += didi(t, dx, 900, 1.3, { ly: 1, joy: t > B(5) ? .4 : 0 });
      const hand = k => g(dx, py, 0, 1, ln('M330 -150Q400 60 250 120', 104) + ln('M330 -150Q400 60 250 120', 88, '#dfae83') + ln('M296 -60L402 -22M290 -30L400 8', 9, RUST) +
        S('M4 34Q60 -4 170 2Q230 -70 262 -52Q290 -30 256 30Q300 110 230 170Q120 226 4 206Z', '#dfae83', 'h1', 7) + ln('M10 78Q80 52 150 66M8 122Q80 98 160 110M8 164Q80 146 150 154', 6)).replace('scale(1)', `scale(${k} 1)`);
      o += hand(-1) + hand(1);
      o += note(t, dx, py + 26, mix(1.0, .92, un), KK, { mood: t < B(5) ? -.9 : .6, ar: t > B(5) ? 1 : 0, look: t < B(5) ? 0 : Math.sin(t * 2) });
      ['दुकान', 'व्यापारी', 'भाड़ा', 'कटौती'].forEach((q, i) => { const k = back(p(t, W(5, 'रास्ते') + i * .24, .35)); if (k > 0) { const X = [212, 868, 212, 868][i], Y = [1010, 1010, 1190, 1190][i]; o += g(mix(540, X, k), mix(1300, Y, k), Math.sin(t * 3 + i) * 2.5 + (i % 2 ? 3 : -3), k, S('M-162 -70H162L186 0L162 70H-162L-186 0Z', i > 1 ? PLUM : '#c9568f', null, 7) + T(q, 0, 26, 78, '#fff')); } }); }
  } else if (!end) {
    const y = 508; o += `<path d="M0 ${GY}H1080V1920H0Z" fill="#d3e3d2"/><path d="M0 ${GY}H1080V1920H0Z" fill="url(#h2)"/>` + ln(`M-10 ${GY}H1090`, 7);
    if (t < W(6, 'हाथ') + 1) o += `<g data-free="1">` + g(mix(-260, 1500, p(t, B(6) + .2, 5.6)), GY - 440, 0, .28, truck(t, 0)) + '</g>';
    const win = t > B(8) - .1, a = B(6);
    if (t > B(8) - .3) { const k = back(p(t, B(8) - .3, .45)); o += didi(t, 800, mix(2050, 1680, k), .6, { joy: 1, lx: -1 }); }
    o += `<g transform="translate(0 ${f1(mix(-60, 0, back(p(t, a - .3, .4))))})">` + slip(t, 290, y, 440, 'दूर की मंडी', '180 किमी', [['भाव', '₹6,920', W(6, 'भाव') - .1], ['भाड़ा', '−₹180', W(6, 'भाड़ा') - .1], ['कटौती 4%', '−₹277', W(6, 'कटौती') - .05], ['हाथ में', '₹6,463', W(6, 'हाथ') - .1, 1]], false) +
      slip(t, 790, y, 440, 'पास की मंडी', '55 किमी', [['भाव', '₹6,820', W(7, 'भाव') - .1], ['भाड़ा', '−₹55', W(7, 'कम') + .05], ['कटौती 4%', '−₹273', W(7, 'कम') + .45], ['हाथ में', '₹6,492', W(7, 'पर') + .1, 1]], t > W(7, 'पर')) + '</g>';
    if (t > W(8, 'पैसा') - .1) { const k = back(p(t, W(8, 'पैसा') - .1, .3)); o += g(780, 1412, -4, k, S('M-250 -62H250L222 0L250 62H-250L-222 0Z', RUST, null, 7) + T('₹29 ज़्यादा', 0, 28, 86, '#fff')); }
    const nx = t < B(7) - .3 ? 740 : t < B(8) - .3 ? mix(740, 540, io(p(t, B(7) - .3, .5))) : mix(540, 270, io(p(t, B(8) - .3, .4))), ny = t < B(7) - .3 ? 1600 : mix(1600, 1640, io(p(t, B(7) - .3, .5))), nz = t < B(7) - .3 ? 1.35 : mix(1.35, .56, io(p(t, B(7) - .3, .5))) - .1 * io(p(t, B(8) - .3, .4));
    o += note(t, nx - (t < B(7) - .3 ? 0 : 0), ny, nz, t < B(7) - .3 ? [1, 1, 1, 1, 1, 1, 1] : [1, 1, 1].map(() => 1 - io(p(t, B(7) - .3, .5))), { run: t > B(7) - .3 && t < B(7) + .2 ? 1 : 0, mood: 1, look: -1, al: 1 });
    o += `<rect x="60" y="1748" width="960" height="76" fill="#fbfdf8" stroke="${INK}" stroke-width="4"/>` + T('सोयाबीन, प्रति क्विंटल का उदाहरण। आज का भाव नहीं।', 540, 1800, 42);
  } else {
    const a = B(9) - .42, k = back(p(t, a, .5)); o += field(t, 0) + ground(t * 40);
    o += didi(t, mix(-260, 236, k), 1010, .98, { joy: 1, lx: 1 });
    // milestone
    o += g(745, 1580, 0, mix(.3, 1, k), S('M-230 0V-420Q-230 -640 0 -640Q230 -640 230 -420V0Z', '#fff', 'h1', 9) + `<path d="M-226 -420Q-226 -636 0 -636Q226 -636 226 -420Z" fill="${PLUM}"/>` + T('मंडी', 0, -470, 120, '#fff') + g(0, -230, 0, 1 + .07 * Math.sin(t * 6), T('?', -10, 40, 230, RUST)) + T('किमी', 0, -60, 100));
    o += note(t, 330, 1640, .56, [0], { run: .5, mood: 1, look: 1, ar: 1, al: 1 });
    const u = back(p(t, a + .55, .4)); o += g(540, 560, Math.sin(t * 2.6) * .6, u, S('M-490 -66H490L466 0L490 66H-490L-466 0Z', INK, null, 6) + sans('taazabhav.com/best-mandi', 0, 22, 62, '#fff', 850));
    o += `<rect x="150" y="1748" width="780" height="76" fill="#fbfdf8" stroke="${INK}" stroke-width="4"/>` + T('हिसाब उदाहरण का है · पात्र काल्पनिक', 540, 1800, 42);
  }
  const w = WORDS.filter(x => t >= x[0]).pop(); o += plate(t, w[0], w[1]);
  return o;
}
