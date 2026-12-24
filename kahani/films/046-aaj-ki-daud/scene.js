// "फ़सल डर्बी": live TV horse racing under floodlights. Six crops ride; where each horse stops is that crop's real price as % of MSP (RACE).
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pr = (t, a, d) => cl((t - a) / d), ease = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const L = LINES, RUN = RACE.runners, N = RUN.length, TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n;
const T = (s, x, y, z, c = '#fff', o = '') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${c}" ${/anchor/.test(o) ? '' : 'text-anchor="middle"'} ${o}>${s}</text>`;
const A = 'text-anchor="start"', Z = 'text-anchor="end"';
const rs = n => { let s = String(Math.round(n)), o = ''; if (s.length > 3) { o = ',' + s.slice(-3); s = s.slice(0, -3); while (s.length > 2) { o = ',' + s.slice(-2) + o; s = s.slice(0, -2); } } return '₹' + s + o; };
const pc = r => r.pct > 0 ? '+' + r.pct.toFixed(1) + '%' : r.pct < 0 ? '−' + Math.abs(r.pct).toFixed(1) + '%' : 'बराबर';
const good = r => r.pct >= 0;
// ---- cuts, all taken from the speech
const C1 = L[1].s - .1, C2 = L[2].s - .05, C3 = L[4].s - .15, FREEZE = L[6].s - .12, C5 = L[6].e + .55, C6 = L[8].s - .2, LINE_IN = L[5].s - .5;

// ---- horse: side view, nose at the right, feet on y = 0, about 290 long
const COAT = [['#7b4022', '#4d2412'], ['#2f2a33', '#17141a'], ['#d9d4cc', '#a59d92'], ['#b5652b', '#7a3d14'], ['#8f8a90', '#5c575e'], ['#5a2d1a', '#331609'], ['#c99a5b', '#8c6431']];
const SILK = ['#e8312f', '#ffd21f', '#1f7ae0', '#f07ab4', '#ff8a1f', '#27b36a', '#8a4fe0'];
const leg = (x, y, th, bend, u, l, w, c, hoof) => { const kx = x + Math.sin(th) * u, ky = y + Math.cos(th) * u, a = th - bend, fx = kx + Math.sin(a) * l, fy = ky + Math.cos(a) * l;
  const nx = Math.cos(th), ny = -Math.sin(th), mx = Math.cos(a), my = -Math.sin(a), h = a - .55 * cl(bend, 0, 1) + .25;
  return `<path d="M${x - nx * w} ${y - ny * w}L${kx - nx * w * .45} ${ky - ny * w * .45}L${fx - mx * w * .28} ${fy - my * w * .28}L${fx + mx * w * .28} ${fy + my * w * .28}L${kx + nx * w * .45} ${ky + ny * w * .45}L${x + nx * w} ${y + ny * w}Z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><circle cx="${kx}" cy="${ky}" r="${w * .56}" fill="${c}"/><g transform="translate(${fx} ${fy}) rotate(${-h * 57.3})"><path d="M-7 -3L7 -3L13 12L-7 12Z" fill="${hoof}"/></g>`; };
const horse = (i, ph, o = {}) => { const [c, d] = COAT[i % 7], w = ph * TAU, g = o.stand ? 0 : 1, bob = -9 * g * Math.sin(w + .6), pitch = 3.4 * g * Math.sin(w + 2.1), tw = Math.sin(w + 1);
  const F = (q, dark) => { const s = Math.sin(w - q * TAU), k = Math.cos(w - q * TAU); return leg(60, -100, g * (.12 + .86 * s), g * 1.5 * Math.pow(cl(k), 1.2) + .03, 54, 54, 14, dark ? d : c, '#1c1512'); };
  const H = (q, dark) => { const s = Math.sin(w - q * TAU), k = Math.cos(w - q * TAU); return leg(-60, -102, g * (.02 + .8 * s) + .04, g * 1.25 * Math.pow(cl(k), 1.2) + .1, 54, 54, 18, dark ? d : c, '#1c1512'); };
  const wave = n => Math.sin(w * 1 - n) * 7 * g;
  return `<ellipse cx="0" cy="4" rx="${118 + 10 * tw}" ry="12" fill="#000" opacity=".28"/>
  <g transform="translate(0 ${bob}) rotate(${pitch} 0 -110)">${H(.62, 1)}${F(.12, 1)}
  <path d="M-82 -140C-112 ${-150 + wave(0)} -132 ${-138 + wave(1)} -168 ${-128 + wave(2)}C-150 ${-118 + wave(2)} -146 ${-108 + wave(2.4)} -172 ${-98 + wave(3)}C-130 ${-96 + wave(1.6)} -100 -104 -84 -120Z" fill="${d}"/>
  <path d="M-88 -118C-96 -150 -66 -163 -34 -154C-8 -147 22 -150 46 -160C72 -172 96 -200 114 -221C121 -230 131 -228 137 -220C150 -212 168 -194 179 -182C186 -174 181 -163 170 -163C158 -162 146 -170 136 -172C122 -168 110 -150 100 -128C94 -104 72 -88 40 -90C10 -88 -16 -92 -40 -100C-60 -88 -84 -92 -88 -118Z" fill="${c}"/>
  <path d="M-84 -112C-60 -96 -40 -106 -14 -98C16 -92 60 -88 88 -112C76 -92 60 -88 40 -90C10 -88 -16 -92 -40 -100C-60 -88 -80 -92 -84 -112Z" fill="${d}" opacity=".75"/>
  <path d="M-70 -146C-50 -156 -30 -148 -20 -142M58 -150C76 -146 80 -128 74 -112" fill="none" stroke="#fff" stroke-width="5" opacity=".16" stroke-linecap="round"/>
  <path d="M42 -160C64 -174 90 -202 112 -226L120 -222C112 -212 104 -204 ${98 + wave(0) * .4} -190C${88 + wave(1) * .5} -186 ${80 + wave(1)} -178 ${70 + wave(1)} -168C62 -168 54 -162 42 -160Z" fill="${d}"/>
  <path d="M112 -220L114 -242L127 -224Z" fill="${c}"/><path d="M112 -222C126 -222 134 -214 138 -206L126 -212Z" fill="${d}"/>
  <ellipse cx="140" cy="-204" rx="5" ry="5.5" fill="#120c08"/><circle cx="141.500" cy="-206" r="1.700" fill="#fff"/><ellipse cx="174" cy="-174" rx="3.500" ry="2.500" fill="#120c08"/>
  <path d="M128 -217L134 -176M160 -198L150 -168M131 -196L157 -186" stroke="${SILK[i]}" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${H(.5)}${F(0)}
  <path d="M-34 -156L30 -154L36 -112L-34 -112Z" fill="${SILK[i]}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>${T(i + 1, -16, -118, 42, i === 1 ? '#222' : '#fff', 'data-free="1"')}
  ${rider(i, w, g)}</g>`; };

// ---- the jockeys: one drawing per crop, sitting at (0, -156)
const BODY = {
  'dhan-paddy': k => { let s = `<path d="M-6 0C-12 -40 -4 -70 6 -92" stroke="#8aa13a" stroke-width="22" fill="none" stroke-linecap="round"/>`; for (let j = 0; j < 5; j++) { const bx = 2 + j * 4, tip = -46 + j * 21 - k * 5, y0 = -84; for (let n = 0; n < 7; n++) { const u = n / 6, x = bx + (tip - bx) * u, y = y0 - 52 * Math.sin(u * 2.300) + u * 14; s += `<ellipse cx="${x}" cy="${y}" rx="8.500" ry="5.500" transform="rotate(${mix(-60, 60, u) * (tip < bx ? -1 : 1)} ${x} ${y})" fill="${n % 2 ? '#e9bd3f' : '#f8d96a'}" stroke="#a97a16" stroke-width="1.500"/>`; } } return s + `<ellipse cx="6" cy="-62" rx="28" ry="33" fill="#f3cf5b" stroke="#a97a16" stroke-width="3"/>`; },
  soybean: () => `<path d="M-14 4C-36 -14 -30 -38 -16 -44C-28 -62 -16 -84 2 -84C2 -104 26 -112 34 -92C44 -72 34 -58 26 -52C32 -34 22 -20 12 -16C10 0 0 10 -14 4Z" fill="#b9b04a" stroke="#6f6a1f" stroke-width="4"/><circle cx="-6" cy="-14" r="13" fill="#d8d07a"/><circle cx="6" cy="-46" r="13" fill="#d8d07a"/>`,
  maize: () => { let s = `<path d="M-20 0C-34 -50 -14 -112 10 -118C36 -108 40 -50 24 0Z" fill="#ffc928" stroke="#b97a05" stroke-width="4"/>`; for (let r = 0; r < 8; r++) for (let q = 0; q < 4; q++) s += `<ellipse cx="${-15 + q * 12 + (r > 5 ? 3 : 0)}" cy="${-10 - r * 12}" rx="5" ry="4.500" fill="#ffe37a" opacity=".8"/>`; return s + `<path d="M-26 6C-50 -30 -36 -66 -26 -74C-26 -44 -14 -20 4 4ZM28 6C52 -20 46 -52 38 -62C34 -34 22 -16 4 4Z" fill="#5fa83a" stroke="#2f6b1c" stroke-width="3"/>`; },
  cotton: () => `<g fill="#fff" stroke="#c9ced8" stroke-width="4"><circle cx="-20" cy="-44" r="25"/><circle cx="26" cy="-42" r="25"/><circle cx="-10" cy="-78" r="25"/><circle cx="22" cy="-80" r="25"/></g><circle cx="4" cy="-58" r="30" fill="#fff"/><path d="M-30 -20C-18 -32 -8 -14 4 -30C14 -14 26 -32 36 -20C30 6 -22 8 -30 -20Z" fill="#8a5a33" stroke="#5a3517" stroke-width="3"/>`,
  groundnut: () => { let s = `<path d="M-24 -6C-32 -30 -18 -42 -20 -56C-30 -84 -10 -112 14 -108C42 -104 42 -72 30 -58C28 -44 40 -28 28 -6C16 12 -16 12 -24 -6Z" fill="#d8a864" stroke="#8a5d25" stroke-width="4"/>`; for (let j = 0; j < 5; j++) s += `<path d="M${-14 + j * 9} ${-100 + Math.abs(j - 2) * 6}C${-20 + j * 11} -70 ${-14 + j * 8} -50 ${-18 + j * 10} 0" stroke="#a87634" stroke-width="2.500" fill="none"/>`; return s; },
  bajra: () => { let s = `<path d="M-12 4C-26 -40 -16 -122 8 -130C30 -122 38 -40 24 4Z" fill="#8f8a5a" stroke="#55512c" stroke-width="4"/>`; for (let r = 0; r < 12; r++) for (let q = 0; q < 5; q++) { const h = Math.sin((r + 1) / 13 * 3.1) * 5 + 4; s += `<circle cx="${6 + (q - 2) * h + (r % 2 ? 2 : -2)}" cy="${-2 - r * 10.500}" r="4.200" fill="${(r + q) % 3 ? '#c4bd84' : '#e2dcab'}"/>`; } return s; },
  moong: () => `<path d="M-22 2C-34 -40 -20 -104 14 -112C44 -100 36 -40 18 2C6 14 -14 14 -22 2Z" fill="#4f9a34" stroke="#28591a" stroke-width="4"/><circle cx="-2" cy="-14" r="13" fill="#86c95c"/><circle cx="4" cy="-42" r="13" fill="#86c95c"/><circle cx="10" cy="-72" r="13" fill="#86c95c"/>`,
};
const FACE_Y = { 'dhan-paddy': -66, soybean: -72, maize: -76, cotton: -66, groundnut: -78, bajra: -78, moong: -76 };
const rider = (i, w, g) => { const slug = RUN[i].slug, k = Math.sin(w + 1.500), y = FACE_Y[slug], c = SILK[i], top = y - 24;
  return `<g transform="translate(-2 ${-152 - 5 * g * k}) rotate(${10 + 9 * g + 3 * g * k})">${(BODY[slug] || BODY.moong)(k)}
  <path d="M-12 -8L34 ${4}L22 34L40 36" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 26L22 35L42 37" fill="none" stroke="#1a1a22" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M8 -38C30 -34 44 -36 ${64 + 6 * k} -42" fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round"/><circle cx="${66 + 6 * k}" cy="-42" r="9" fill="#ffe0b8"/><path d="M${68 + 6 * k} -42L118 -46" stroke="#1a1a22" stroke-width="4"/>
  <path d="M-24 ${top + 4}C-26 ${top - 30} 34 ${top - 34} 36 ${top + 2}L60 ${top + 6}C58 ${top + 14} 40 ${top + 12} 34 ${top + 11}L-24 ${top + 11}Z" fill="${c}" stroke="#0007" stroke-width="3"/><circle cx="6" cy="${top - 24}" r="6" fill="#fff"/>
  <rect x="-2" y="${y - 13}" width="21" height="18" rx="8" fill="#12222f" stroke="#fff" stroke-width="3.500"/><rect x="22" y="${y - 13}" width="19" height="18" rx="8" fill="#12222f" stroke="#fff" stroke-width="3.500"/><path d="M3 ${y - 8}l7 0M27 ${y - 8}l6 0" stroke="#9fe0ff" stroke-width="3.500" stroke-linecap="round"/>
  <path d="M12 ${y + 13}Q23 ${y + 13 + (g ? 7 + 4 * k : 8)} 33 ${y + 12}Z" fill="#7a1420" stroke="#12080a" stroke-width="2.500" stroke-linejoin="round"/></g>`; };

const DEFS = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141b52"/><stop offset=".6" stop-color="#5a3a8c"/><stop offset="1" stop-color="#f08a5c"/></linearGradient><linearGradient id="dirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8683c"/><stop offset="1" stop-color="#8a4f2b"/></linearGradient><linearGradient id="tv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e01e5a"/><stop offset="1" stop-color="#7a1fd0"/></linearGradient><linearGradient id="nv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12235c"/><stop offset="1" stop-color="#0a1238"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset=".25" stop-color="#fff3b8" stop-opacity=".4"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></radialGradient></defs>`;
// ---- the ground: sky, floodlights, stand, boards, rail, dirt with lanes; cam = pixels travelled
const stand = (cam, t, top, H) => { let s = `<rect width="1080" height="${H}" fill="url(#sky)"/>`;
  for (let j = 0; j < 4; j++) { const x = mod(j * 420 - cam * .06, 1680) - 260, y = top - 330; s += `<path d="M${x} ${top}L${x + 8} ${y}M${x + 26} ${top}L${x + 18} ${y}" stroke="#2a2458" stroke-width="7"/><rect x="${x - 62}" y="${y - 46}" width="150" height="56" rx="8" fill="#2a2458"/>`; for (let q = 0; q < 8; q++) s += `<circle cx="${x - 44 + (q % 4) * 38}" cy="${y - 32 + (q >> 2) * 26}" r="10" fill="#fffbe0"/>`; s += `<circle cx="${x + 13}" cy="${y - 18}" r="230" fill="url(#glow)" opacity=".75"/>`; }
  s += `<path d="M0 ${top - 150}L1080 ${top - 150}L1080 ${top}L0 ${top}Z" fill="#241c48"/><path d="M0 ${top - 178}L1080 ${top - 178}L1080 ${top - 148}L0 ${top - 148}Z" fill="#e8e6f4"/>`;
  const pal = ['#ff5d5d', '#ffd24a', '#5ad1ff', '#ff9ad0', '#8ee07a', '#ffffff', '#ffa04a'];
  for (let r = 0; r < 4; r++) for (let j = 0; j < 30; j++) { const n = j * 3 + r * 5 + (j * j) % 4, x = mod(j * 40 + r * 19 - cam * .22, 1200) - 60, y = top - 116 + r * 31 - Math.abs(Math.sin(t * 7 + n * 1.700)) * 9; s += `<circle cx="${x}" cy="${y}" r="11" fill="${['#8a5a3c', '#6d4228', '#a87350'][n % 3]}"/><rect x="${x - 13}" y="${y + 9}" width="26" height="24" rx="8" fill="${pal[n % 7]}"/>`; }
  return s; };
const boards = (cam, y, h) => { const W = ['असली भाव', 'फ़सल डर्बी', 'ताज़ा भाव', 'खरीफ़ 2026-27'], C = ['#0d3bd1', '#e01e5a', '#0a8f5a', '#e88a00']; let s = ''; for (let j = 0; j < 4; j++) { const x = mod(j * 430 - cam * .55, 1720) - 430; s += `<g data-free="1"><rect x="${x}" y="${y}" width="424" height="${h}" fill="${C[j]}"/><rect x="${x}" y="${y}" width="424" height="6" fill="#fff" opacity=".5"/>${T(W[j], x + 212, y + h * .72, h * .66)}</g>`; } return s; };
const dirt = (cam, y0, y1, lanes) => { let s = `<rect y="${y0}" width="1080" height="${y1 - y0}" fill="url(#dirt)"/>`;
  for (let r = 0; r < 26; r++) { const u = r / 25, y = y0 + 14 + (y1 - y0 - 20) * u, v = 1 + u * .5; for (let j = 0; j < 4; j++) { const x = mod(j * 370 + r * 157 - cam * v, 1480) - 260; s += `<rect x="${x}" y="${y}" width="${70 + r * 29 % 120}" height="${3 + u * 3}" rx="2" fill="${r % 2 ? '#c98a58' : '#6f3c1e'}" opacity=".5"/>`; } }
  (lanes || []).forEach(y => { for (let j = 0; j < 8; j++) s += `<rect x="${mod(j * 180 - cam * 1.200, 1440) - 180}" y="${y}" width="96" height="5" fill="#fff" opacity=".32"/>`; }); return s; };
const rail = (cam, y, k = 1) => { let s = ''; for (let j = 0; j < 9; j++) s += `<rect x="${mod(j * 190 - cam * k, 1710) - 190}" y="${y}" width="${12 * k}" height="${54 * k}" fill="#d9dbe6"/>`; return s + `<rect x="0" y="${y - 12 * k}" width="1080" height="${17 * k}" fill="#fff"/><rect x="0" y="${y + 1 * k}" width="1080" height="${4 * k}" fill="#aeb3c6"/>`; };
const grass = (y, h) => `<rect y="${y}" width="1080" height="${h}" fill="#2f8a43"/><rect y="${y}" width="1080" height="9" fill="#5cc06a"/>`;
const dust = (x, y, t, i, k = 1) => { let s = ''; for (let j = 0; j < 7; j++) { const u = mod(t * 2.300 + j / 7 + i * .13, 1); s += `<circle cx="${x - u * 170 * k}" cy="${y - 8 - u * (18 + j * 7) * k + u * u * 26 * k}" r="${(5 + u * 17) * k}" fill="#d9a878" opacity="${.5 * (1 - u)}"/>`; } return s; };
const clods = (x, y, t, i, k) => { let s = ''; for (let j = 0; j < 5; j++) { const u = mod(t * 2.700 + j / 5 + i * .21, 1); s += `<rect x="${x - u * (150 + j * 34) * k}" y="${y - (Math.sin(u * 3.140) * (50 + j * 17)) * k}" width="${10 * k}" height="${8 * k}" fill="#6f3c1e" opacity="${1 - u * .6}" transform="rotate(${u * 400 + j * 50} ${x - u * (150 + j * 34) * k} ${y - Math.sin(u * 3.140) * (50 + j * 17) * k})"/>`; } return s; };

// ---- six lanes. Horse feet at laneY; S = size of a horse on the wide shots
const TOP = 470, Y0 = 640, Y1 = 1560, GAP = (Y1 - Y0 - 30) / N, laneY = i => Y0 + GAP * (i + 1) - 6, S = .66, NOSE = 180 * S;
const ph = (t, i) => t * 2.350 + i * .37;
// the finish picture is a true chart: nose = lineX + pct * K, the same K for all
const DEV = RUN.map(r => r.pct), LO = Math.min(0, ...DEV), HI = Math.max(0, ...DEV), K = Math.min(22, 330 / Math.max(HI - LO, .1)), X0 = 505, LINE = X0 + (330 - (HI - LO) * K) / 2 - LO * K, noseAt = i => LINE + DEV[i] * K;
const chase = (t, i) => 690 + 150 * Math.sin(t * .83 + i * 2.400) + 85 * Math.sin(t * 1.700 + i * 1.300) - (i % 3) * 14;
const plate = (i, sub, k = 1) => { const y = laneY(i) - (sub ? 104 : 74), n = RUN[i].name; return `<g opacity="${k}"><rect x="36" y="${y}" width="196" height="${sub ? 112 : 66}" rx="10" fill="#0b1440" opacity=".92"/><rect x="36" y="${y}" width="12" height="${sub ? 112 : 66}" fill="${SILK[i]}"/>${T(n, 142, y + 49, 50, '#fff', n.length > 8 ? 'textLength="170" lengthAdjust="spacingAndGlyphs"' : '')}${sub ? T(rs(RUN[i].price), 142, y + 97, 48, '#ffd84a') : ''}</g>`; };
const wide = (t, cam, nose, run) => { let s = stand(cam, t, TOP, 700) + boards(cam, TOP - 6, 78) + grass(TOP + 72, Y0 - TOP - 60) + rail(cam, Y0 - 58) + dirt(cam, Y0, 1920, RUN.slice(1).map((_, i) => laneY(i) + 8)) + (run.under || '');
  RUN.forEach((r, i) => { const x = nose(i) - NOSE, y = laneY(i); if (!run.still) s += dust(x - 60, y, t, i); s += `<g transform="translate(${x} ${y}) scale(${S})">${horse(i, run.still ? run.ph(i) : ph(t, i))}</g>` + (run.still ? '' : clods(x - 60, y, t, i, .7)); });
  return s + near(cam); };
const near = cam => `<rect y="1690" width="1080" height="230" fill="#1f6b33"/>` + Array.from({ length: 16 }, (_, j) => { const x = mod(j * 97 - cam * 2.600, 1552) - 200; return `<path d="M${x} 1700C${x + 20} 1650 ${x + 26} 1650 ${x + 30} 1632C${x + 38} 1660 ${x + 60} 1660 ${x + 90} 1700Z" fill="#2f8a43"/>`; }).join('') + rail(cam, 1730, 2.400);
const checker = (x, y0, y1, w = 34) => { let s = `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="#fff"/>`; const q = w / 2; for (let y = y0, j = 0; y < y1; y += q, j++) s += `<rect x="${x - w / 2 + (j % 2) * q}" y="${y}" width="${q}" height="${Math.min(q, y1 - y)}" fill="#111"/>`; return s; };
const post = x => `<rect x="${x - 7}" y="${Y0 - 205}" width="14" height="205" fill="#f2f2f7"/><circle cx="${x}" cy="${Y0 - 218}" r="62" fill="#e01e5a" stroke="#fff" stroke-width="9"/>${T('MSP', x, Y0 - 200, 54, '#fff', 'data-free="1"')}`;

// ---- TV graphics
const chip = (t, live) => { const on = Math.sin(t * 6) > -.3; return `<g><rect x="60" y="156" width="${live ? 196 : 0}" height="62" rx="8" fill="#e01e5a"/>${live ? `<circle cx="84" cy="187" r="10" fill="#fff" opacity="${on ? 1 : .25}"/>` + T('असली भाव', 178, 203, 38, '#fff') : ''}<rect x="${live ? 262 : 60}" y="156" width="430" height="62" rx="8" fill="#0b1440"/>${T(RACE.day + ' तक', live ? 477 : 275, 203, 42, '#ffd84a')}</g>` + (RACE.sample ? `<rect x="800" y="156" width="150" height="62" rx="8" fill="#fff"/>` + T('नमूना', 875, 204, 46, '#c00') : ''); };
const swipe = (t, at) => { const u = pr(t, at - .16, .34); if (u <= 0 || u >= 1) return ''; const x = mix(-1500, 1300, u); return `<path d="M${x} 0L${x + 1250} 0L${x + 1000} 1920L${x - 250} 1920Z" fill="url(#tv)"/><path d="M${x + 1250} 0L${x + 1310} 0L${x + 1060} 1920L${x + 1000} 1920Z" fill="#ffd84a"/>`; };
const slab = (x, y, w, h, t, a, fill = 'url(#nv)') => { const k = ease(pr(t, a, .25)); return `<path d="M${x} ${y}L${x + w * k} ${y}L${x + w * k - 24 * k} ${y + h}L${x} ${y + h}Z" fill="${fill}"/>`; };

// 1. the gate flies open
const gate = t => { const open = ease(pr(t, .42, .22)), go = Math.max(0, t - .5), cam = go * go * 420, y = i => laneY(i);
  let s = stand(0, t, TOP, 700) + boards(0, TOP - 6, 78) + grass(TOP + 72, Y0 - TOP - 60) + rail(0, Y0 - 58) + dirt(0, Y0, 1920, RUN.slice(1).map((_, i) => laneY(i) + 8));
  s += `<rect x="16" y="${Y0 - 30}" width="390" height="34" fill="#0c3f26"/>`;
  RUN.forEach((r, i) => { const x = 250 + go * go * (400 + (i * 137 % 90)) + go * 90, run = t > .5;
    s += (run ? dust(x - 70, y(i), t, i) + clods(x - 60, y(i), t, i, .8) : '') + `<g transform="translate(${x} ${y(i)}) scale(${S})">${horse(i, run ? ph(t, i) : .1 + .02 * Math.sin(t * 30 + i), run ? {} : { stand: 1 })}</g>`;
    s += `<rect x="30" y="${y(i) - 128}" width="150" height="126" fill="#1c7a4a" stroke="#0c3f26" stroke-width="5"/>` + T(i + 1, 105, y(i) - 40, 78, '#fff');
    s += `<g transform="translate(385 ${y(i) - 126})"><g transform="skewY(${-24 * open}) scale(${1 - .78 * open} 1)"><rect x="0" y="0" width="26" height="124" fill="#e9ecf2"/><path d="M6 8L6 118M20 8L20 118" stroke="#1c7a4a" stroke-width="5"/></g></g>`; });
  s += near(0);
  return s + `<g>${slab(50, 236, 900, 114, t, -.4, 'url(#tv)')}${T('MSP की लाइन', 486, 324, 102)}${slab(50, 354, 820, 102, t, -.35)}${T('आज कौन पार करेगा?', 446, 432, 84, '#ffd84a')}</g>`; };

// 3. the cards: one close-up per runner, with its target
const card = t => { const d = (C3 - C2) / N, i = cl(Math.floor((t - C2) / d), 0, N - 1), a = C2 + i * d, u = t - a, r = RUN[i], cam = t * 1900 + i * 500, x = 540 - 60 + 45 * Math.sin(u * 2) - 160 * Math.pow(1 - pr(u, 0, .3), 3), dir = i % 2;
  let s = `<g transform="translate(540 800) scale(1.500) translate(-540 -${560 + dir * 20})">${stand(cam, t, 520, 760)}</g>` + `<rect y="735" width="1080" height="120" fill="#1b1540"/>${boards(cam * 1.300, 850, 130)}` + grass(975, 110) + rail(cam * 1.300, 1000, 1.700) + dirt(cam * 1.200, 1080, 1920);
  s += dust(x - 230, 1330, t, i, 2.300) + `<g transform="translate(${x} 1330) scale(2.080)">${horse(i, ph(t, i))}</g>` + clods(x - 220, 1330, t, i, 2.100);
  s += slab(50, 246, 640, 134, t, a - .02, SILK[i]) + (u > .08 ? T(r.name, 78, 348, 112, i === 1 ? '#1a1a22' : '#fff', A) : '');
  s += slab(50, 384, 800, 112, t, a + .06) + (u > .16 ? T('पहुँचना है', 78, 460, 60, '#fff', A) + T('MSP ' + rs(r.msp), 800, 464, 82, '#ffd84a', Z) : '');
  s += `<rect x="50" y="1410" width="900" height="126" rx="10" fill="#0b1440" opacity=".94"/><rect x="50" y="1410" width="14" height="126" fill="#e01e5a"/>`;
  return s + (t < L[3].s - .1 ? T('MSP = सरकार का तय न्यूनतम भाव', 506, 1494, 66) : T('मंडी भाव MSP से ऊपर = लाइन के पार', 506, 1494, 62, '#ffd84a')); };

// 4. the race, then the line slides in; the last stride is in slow motion
const slow = t => { const a = FREEZE - .75; return t < a ? t : a + .75 * (1 - Math.pow(1 - pr(t, a, .75), 2)) * .5; };
const race = t => { const q = slow(t), k = ease(pr(t, LINE_IN + .3, FREEZE - LINE_IN - .3)), v = q * 1500, nose = i => mix(chase(q, i), noseAt(i), k);
  const lx = LINE + 1500 * Math.pow(1 - pr(t, LINE_IN + .4, FREEZE - LINE_IN - .4), 1.600), show = t > LINE_IN + .4 && lx < 1150;
  let s = wide(q, v, nose, { under: show ? checker(lx, Y0, 1920) : '' }) + (show ? post(lx) : '') + RUN.map((_, i) => plate(i)).join('');
  if (t < LINE_IN) s += slab(50, 246, 700, 104, t, C1 > t ? 0 : t < C2 ? C1 + .1 : C3 + .1, 'url(#tv)') + T(t < C2 ? `${N} खरीफ़ फ़सलें मैदान में` : 'कौन आगे? कौन पीछे?', 78, 322, 70, '#fff', A);
  else s += slab(50, 246, 560, 104, t, LINE_IN + .1, 'url(#tv)') + T('आख़िरी लाइन!', 78, 326, 82, '#fff', A);
  return s; };

// 5. photo finish: the frozen picture is the chart
const photo = t => { const u = t - FREEZE, z = 1 + .03 * pr(u, 0, 4), q = slow(FREEZE); let s = wide(q, q * 1500, noseAt, { still: 1, ph: i => ph(q, i), under: `<rect y="${Y0}" width="1080" height="${1920 - Y0}" fill="#0b1440" opacity="${.4 * pr(u, .1, .3)}"/>` + checker(LINE, Y0, 1920) }) + post(LINE);
  s += `<rect x="${LINE - 3}" y="${Y0}" width="6" height="${Y1 - Y0 + 10}" fill="#ffd84a"/>`;
  RUN.forEach((r, i) => { const k = ease(pr(u, .5 + i * .16, .3)), y = laneY(i) + 1, x = noseAt(i), c = good(r) ? '#3ddc7a' : '#ff5b52', a = Math.min(x, LINE), w = Math.abs(x - LINE) * k, lab = pc(r), tw = lab.length * 21 + 28, lx = cl(good(r) ? x + 14 : LINE + 18, 0, 1010 - tw);
    s += plate(i, 1) + `<rect x="${x < LINE ? LINE - w : LINE}" y="${y - 12}" width="${Math.max(w, 5 * k)}" height="14" rx="4" fill="${c}"/><path d="M${x} ${y - 118}L${x} ${y}" stroke="${c}" stroke-width="4" stroke-dasharray="10 7" opacity="${k}"/>`;
    s += `<g opacity="${k}"><rect x="${lx}" y="${y - 74}" width="${tw}" height="58" rx="9" fill="${c}"/>${T(lab, lx + tw / 2, y - 30, 48, '#08142c')}</g>`; });
  s = `<g transform="translate(540 960) scale(${z}) translate(-540 -960)">${s}</g>`;
  s += slab(50, 246, 470, 104, t, FREEZE + .1, 'url(#tv)') + T('फ़ोटो फ़िनिश', 78, 326, 86, '#fff', A);
  return s + `<rect width="1080" height="1920" fill="#fff" opacity="${.95 * (1 - pr(u, 0, .4))}"/>`; };

// 6. the result board
const ORDER = RUN.map((r, i) => i).sort((a, b) => RUN[a].rank - RUN[b].rank || a - b);
const board = t => { const u = t - C5, h = Math.min(172, 1010 / N), y0 = 392; let s = stand(t * 60, t, 1500, 1920) + `<rect width="1080" height="1920" fill="#070c2b" opacity=".62"/>`;
  s += slab(50, 246, 900, 112, t, C5, 'url(#tv)') + T('असली नतीजा', 78, 330, 90, '#fff', A) + T('₹ प्रति 100 किलो', 900, 324, 52, '#ffe9a0', Z);
  ORDER.forEach((i, j) => { const r = RUN[i], k = ease(pr(u, .12 + j * .13, .28)), x = 50 - (1 - k) * 36, y = y0 + j * h, c = good(r) ? '#3ddc7a' : '#ff5b52', m = y + h / 2 - 5, glow = r.rank === 1 ? .5 + .5 * Math.sin(t * 5) : 0;
    s += `<g opacity="${k}" transform="translate(${x} 0)"><rect y="${y}" width="900" height="${h - 12}" rx="12" fill="url(#nv)" stroke="${r.rank === 1 ? '#ffd84a' : '#31448c'}" stroke-width="${r.rank === 1 ? 5 + 3 * glow : 2}"/><rect y="${y}" width="86" height="${h - 12}" rx="12" fill="${SILK[i]}"/>${T(r.rank, 43, m + 26, 78, i === 1 ? '#1a1a22' : '#fff')}
    <g transform="translate(138 ${m + 62}) scale(.86)">${(BODY[r.slug] || BODY.moong)(Math.sin(t * 5 + i))}</g>
    ${T(r.name, 198, m + 2, 70, '#fff', A)}${T('MSP ' + rs(r.msp), 198, m + 56, 46, '#b9c4f2', A)}${T(rs(r.price), 660, m + 30, 90, '#ffd84a', Z)}
    <rect x="684" y="${m - 40}" width="196" height="84" rx="12" fill="${c}"/>${T(pc(r), 782, m + 23, 58, '#08142c')}</g>`; });
  const yb = y0 + N * h + 6;
  return s + `<rect x="50" y="${yb}" width="900" height="112" rx="10" fill="#0b1440"/>` + T('% = मंडी भाव MSP से कितना ऊपर या नीचे', 500, yb + 45, 44, '#fff') + T('भाव: देश की मंडियों का आम भाव। धान कॉमन, कपास मीडियम रेशा', 500, yb + 93, 36, '#b9c4f2'); };

// 7. the parade and the address
const end = t => { const u = t - C6, cam = t * 420; let s = stand(cam, t, 1010, 1130) + boards(cam, 1004, 90) + grass(1092, 90) + rail(cam, 1130, 1.200) + dirt(cam, 1190, 1920);
  const gap = 330, span = gap * N; ORDER.forEach((i, j) => { const x = mod(1080 - j * gap - 60 + t * 150, span + 200) - 260; s += dust(x - 50, 1470, t, i, .9) + `<g transform="translate(${x} 1470) scale(.98)">${horse(i, t * 1.700 + i * .3)}</g>`; });
  s += near(cam);
  const ad = L[8].words.find(w => w[1].includes('ताज़ा')) || [L[8].s + 3], k = ease(pr(t, ad[0] - .5, .3)), m = 1 + .025 * Math.sin(t * 5) * k;
  s += slab(50, 246, 900, 116, t, C6 + .05, 'url(#tv)') + T('हाथ में कहाँ ज़्यादा?', 500, 334, 98);
  [['मंडी', 'भाव − भाड़ा − कटौती', '#1f7ae0'], ['MSP केंद्र', 'MSP − ख़र्च − इंतज़ार', '#0a8f5a']].forEach(([a, b, c], j) => { const q = ease(pr(u, .3 + j * .35, .3)), x = 50 + j * 460; s += `<g opacity="${q}" transform="translate(0 ${(1 - q) * 60})"><rect x="${x}" y="386" width="440" height="190" rx="14" fill="${c}" stroke="#fff" stroke-width="5"/>${T(a, x + 220, 468, 82)}${T(b, x + 220, 540, 50, '#fff')}</g>`; });
  s += `<g opacity="${k}" transform="translate(500 700) scale(${m}) translate(-500 -700)"><rect x="50" y="602" width="900" height="210" rx="18" fill="#ffd84a" stroke="#fff" stroke-width="7"/>${T('अपना हिसाब मुफ़्त लगाइए', 500, 670, 60, '#0b1440')}<text x="500" y="776" font-size="92" font-weight="700" text-anchor="middle" fill="#0b1440" style="font-family:Arial,sans-serif">taazabhav.com/46</text></g>`;
  return s; };

const frame = t => { let s = t < C1 ? gate(t) : t < C2 ? race(t) : t < C3 ? card(t) : t < FREEZE ? race(t) : t < C5 ? photo(t) : t < C6 ? board(t) : end(t);
  return DEFS + s + (t < C6 ? chip(t, 1) : '') + [C1, C2, C3, C5, C6].map(a => swipe(t, a)).join(''); };
