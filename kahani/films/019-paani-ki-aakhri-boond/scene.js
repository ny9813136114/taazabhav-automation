// "आख़िरी बूँद": a camera falls down a dry borewell in 2050. Everything is a neon line in perspective; words and people are holograms.
const L = LINES, C = '#29f0ff', M = '#ff3fa4', V = '#9b5cff', O = '#ffb13d', G = '#5dffa0', PI2 = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), P = (t, a, d) => cl((t - a) / d), sm = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const wd = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const on = (t, i, a = .1, b = .28) => P(t, L[i].s - a, .16) * (1 - P(t, L[i].e + b - .16, .16));
const mouth = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.floor(t * 24)] || 0 : 0;
const h = n => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
// neon text: wide faint strokes under a pale core, no filters
const N = (s, x, y, z, c, o = 1, e = '') => o <= .01 ? '' : `<g opacity="${o.toFixed(2)}" font-size="${z}" font-weight="700" text-anchor="middle" stroke-linejoin="round" ${e}><text x="${x}" y="${y}" fill="none" stroke="${c}" stroke-width="${z * .26}" opacity=".14">${s}</text><text x="${x}" y="${y}" fill="none" stroke="${c}" stroke-width="${z * .1}" opacity=".45">${s}</text><text x="${x}" y="${y}" fill="#fff">${s}</text></g>`;
const glow = (d, c, w, o = 1, f = 'none') => `<g opacity="${o}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke-width="${w * 4.5}" opacity=".13"/><path d="${d}" stroke-width="${w * 2.2}" opacity=".3"/><path d="${d}" fill="${f}" stroke-width="${w}"/></g>`;
const UP = L[9].e - .1, LAND = L[10].s - .15;   // the drop is sent back; the year 2027 appears
// how deep the camera is, in feet
const depth = t => { const a = Math.min(t, UP), s = L[2].s; let d = 700 + 74 * Math.min(a, s) + 9 * Math.max(0, a - s); return t > UP ? d * (1 - sm(P(t, UP, LAND - UP + .2))) : d; };

function well(t) {
  const d = depth(t), CX = 540 + Math.sin(t * .7) * 34, CY = 860 + Math.cos(t * .55) * 26, gap = 26, n = 17, first = Math.floor(d / gap); let s = '', prev = null;
  const cols = [C, V, M, V];
  for (let i = -1; i < n; i++) {
    const id = first + i, z = Math.max(.2, (id * gap - d + 9) / 26);
    const r = 560 / z, fade = cl(1.12 - i / n), pts = [...Array(12)].map((_, k) => { const a = k / 12 * PI2 + id * .05, q = r * (1 + .13 * (h(id * 13 + k) - .5)); return [CX + Math.cos(a) * q, CY + Math.sin(a) * q * 1.12]; });
    const D = 'M' + pts.map(p => p.map(x => x.toFixed(1)).join(' ')).join('L') + 'Z', c = cols[(id % 4 + 4) % 4];
    s += `<path d="${D}" fill="rgb(${mix(22, 6, i / n) | 0},${mix(8, 3, i / n) | 0},${mix(52, 14, i / n) | 0})"/>`;
    // walls of rock between two rings, some with a vein of light
    if (prev) for (let k = 0; k < 12; k++) { const q = (k + 1) % 12, g = h(id * 7 + k * 3), hot = g > .86, col = hot ? c : `rgb(${40 + g * 62 | 0},${14 + g * 22 | 0},${84 + g * 78 | 0})`;
      s += `<path d="M${[pts[k], pts[q], prev[q], prev[k]].map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}Z" fill="${col}" opacity="${((hot ? .34 + .14 * Math.sin(t * 4 + k) : .85) * fade).toFixed(2)}"/>`; }
    if (prev) s += `<path d="${pts.map((p, k) => k % 2 ? '' : `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${prev[k][0].toFixed(1)} ${prev[k][1].toFixed(1)}`).join('')}" stroke="${c}" stroke-width="2" opacity="${(.4 * fade).toFixed(2)}" fill="none"/>`;
    s += `<path d="${D}" fill="none" stroke="${c}" stroke-width="${cl(20 / z, 3, 40).toFixed(1)}" opacity="${(.14 * fade).toFixed(2)}"/><path d="${D}" fill="none" stroke="${c}" stroke-width="${cl(5 / z, 1.5, 9).toFixed(1)}" opacity="${(.95 * fade).toFixed(2)}"/>`;
    prev = pts;
  }
  // dust and speed lines
  const v = t > UP ? 6 : t < L[2].s ? 2.4 : .7;
  for (let i = 0; i < 34; i++) { const k = ((h(i) + (t > UP ? -1 : 1) * t * (.25 + h(i + 50) * .4) * (t > UP ? 2.4 : t < L[2].s ? 1.5 : .5)) % 1 + 1) % 1, a = h(i + 9) * PI2, r = 60 + k * k * 1100, l = 6 + k * 46 * v;
    s += `<line x1="${CX + Math.cos(a) * r}" y1="${CY + Math.sin(a) * r}" x2="${CX + Math.cos(a) * (r + l)}" y2="${CY + Math.sin(a) * (r + l)}" stroke="${i % 3 ? C : M}" stroke-width="${1.5 + k * 3}" opacity="${(k * .75).toFixed(2)}"/>`; }
  return s;
}
// the last drop: a small glass creature
function drop(t, x, y, k, look = 0) {
  const m = mouth(t, 'boond'), b = Math.sin(t * 5) * .03 + m * .06, bl = t % 2.7 < .12 ? .1 : 1, D = 'M0 -190C26 -120 122 -40 122 48A122 122 0 0 1 -122 48C-122 -40 -26 -120 0 -190Z';
  return `<g transform="translate(${x} ${y}) scale(${k * (1 - b)} ${k * (1 + b)})"><circle cy="20" r="250" fill="url(#halo)"/>${glow(D, C, 8, 1, 'url(#wat)')}
  <path d="M-84 40C-86 0 -56 -46 -34 -78" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="-80" cy="74" r="8" fill="#fff" opacity=".85"/>
  ${[-42, 42].map(e => `<g transform="translate(${e} 22) scale(1 ${bl})"><ellipse rx="27" ry="33" fill="#fff"/><circle cx="${look * 9}" cy="4" r="17" fill="#120a35"/><circle cx="${look * 9 + 6}" cy="-4" r="6" fill="#fff"/></g>`).join('')}
  <path d="M-66 -28Q-44 -44 -22 -30M66 -28Q44 -44 22 -30" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
  <ellipse cx="-74" cy="66" rx="16" ry="9" fill="${M}" opacity=".6"/><ellipse cx="74" cy="66" rx="16" ry="9" fill="${M}" opacity=".6"/>
  ${m > .12 ? `<ellipse cy="84" rx="${16 + m * 8}" ry="${6 + m * 20}" fill="#120a35"/><ellipse cy="${88 + m * 10}" rx="10" ry="${2 + m * 8}" fill="${M}"/>` : `<path d="M-20 80Q0 100 20 80" stroke="#120a35" stroke-width="8" fill="none" stroke-linecap="round"/>`}</g>`;
}
// Kabir, projected by the probe: visor, lamp, scan lines
function kabir(t, x, y, k, o) {
  const m = mouth(t, 'kabir'), j = h(Math.floor(t * 9)) > .93 ? 14 : 0; if (o <= .01) return '';
  let s = `<g opacity="${o}" transform="translate(${x + j} ${y + Math.sin(t * 2.2) * 8}) scale(${k})"><path d="M-70 270L-250 -240H250L70 270Z" fill="url(#beam)"/>`;
  s += `<path d="M-210 190C-200 90 -120 70 -62 58V20H62V58C120 70 200 90 210 190Z" fill="#0d3b66" fill-opacity=".85"/>` + glow('M-210 190C-200 90 -120 70 -62 58V20M62 20V58C120 70 200 90 210 190', C, 5);
  s += glow('M-108 -60C-108 -190 108 -190 108 -60C108 20 62 62 0 62C-62 62 -108 20 -108 -60Z', C, 5, 1, '#11507a');
  s += glow('M-122 -84C-122 -230 122 -230 122 -84Z', M, 5, 1, '#5a1b66') + `<circle cy="-160" r="${24}" fill="#fff6d0"/><circle cy="-160" r="${44 + Math.sin(t * 9) * 3}" fill="${O}" opacity=".35"/>`;
  s += `<rect x="-92" y="-66" width="184" height="58" rx="28" fill="${C}" opacity=".92"/><rect x="-80" y="-58" width="70" height="14" rx="7" fill="#fff" opacity=".8"/>${[-40, 40].map(e => `<circle cx="${e}" cy="-34" r="11" fill="#0a1a44"/>`).join('')}`;
  s += `<path d="M-12 -2Q0 10 12 -2" stroke="#bff" stroke-width="5" fill="none"/>` + (m > .12 ? `<ellipse cy="32" rx="${17 + m * 8}" ry="${5 + m * 15}" fill="#05122e" stroke="#bff" stroke-width="4"/>` : `<path d="M-20 32H20" stroke="#bff" stroke-width="6" stroke-linecap="round"/>`);
  for (let i = 0; i < 21; i++) s += `<rect x="-215" y="${-225 + i * 20 + (t * 40) % 20}" width="430" height="5" fill="#060320" opacity=".28"/>`;
  return s + '</g>';
}
// 100 buckets as a hologram: how many reach the crop
function buckets(t, i, lo, hi, a, b, c, title) {
  const o = P(t, L[i].s - .1, .25) * (1 - P(t, L[i].e + .15, .2)); if (o <= .01) return '';
  const k = t < wd(i, b) ? mix(100, lo, sm(P(t, wd(i, 'सौ') + .1, wd(i, a) - wd(i, 'सौ') + .1))) : mix(lo, hi, sm(P(t, wd(i, b) - .1, .5))), lost = 1;
  let s = `<g opacity="${o.toFixed(2)}"><rect x="80" y="640" width="880" height="690" rx="26" fill="#0a0530" fill-opacity=".84"/>` + glow('M80 720V666Q80 640 106 640H190M850 640H934Q960 640 960 666V720M960 1250V1304Q960 1330 934 1330H850M190 1330H106Q80 1330 80 1304V1250', c, 5);
  for (let q = 0; q < 100; q++) { const x = 152 + q % 10 * 82, y = 690 + Math.floor(q / 10) * 62, lit = q < k, sure = q < lo, f = lit ? 0 : lost * ((t * .9 + h(q)) % 1);
    s += lit ? `<path d="M${x - 24} ${y}H${x + 24}L${x + 17} ${y + 40}H${x - 17}Z" fill="${sure ? c : '#fff'}" opacity="${sure ? 1 : .55 + .45 * Math.sin(t * 8 + q)}"/><path d="M${x - 20} ${y}Q${x} ${y - 26} ${x + 20} ${y}" stroke="${c}" stroke-width="4" fill="none"/>`
      : `<path d="M${x - 24} ${y}H${x + 24}L${x + 17} ${y + 40}H${x - 17}Z" fill="none" stroke="#6b63a8" stroke-width="3"/><circle cx="${x}" cy="${y + 44 + f * 44}" r="4.5" fill="${M}" opacity="${(1 - f) * lost}"/>`; }
  return s + `</g>` + N(title, 520, 600, 62, c, o);
}
const HUD = (yr, ft, c, o = 1) => `<g opacity="${o}"><path d="M60 226V146H140M1020 226V146H940" stroke="${c}" stroke-width="5" fill="none"/></g>` + N(yr, 250, 262, 116, c, o, 'letter-spacing="2"') + N(ft, 770, 250, 72, C, o);
const say = (t, i, a, b, c, y = 420) => { const o = on(t, i), z = 1 + .12 * (1 - P(t, L[i].s - .1, .2)); return N(a, 540, y, 96 * z, c, o) + (b ? N(b, 540, y + 120, 96 * z, c, o) : ''); };

function future(t) { // 2027: the sun, a field in perspective, a drip line
  const k = P(t, LAND, .5), T0 = t - LAND, hz = 900; let s = `<g opacity="${k}"><rect width="1080" height="1920" fill="url(#sky)"/>`;
  for (let i = 0; i < 40; i++) s += `<circle cx="${h(i) * 1080}" cy="${h(i + 70) * 640}" r="${1.5 + h(i + 5) * 3}" fill="#fff" opacity="${.4 + .5 * Math.sin(t * 3 + i)}"/>`;
  s += `<circle cx="540" cy="${hz - 60 - T0 * 3}" r="330" fill="url(#sunh)"/><clipPath id="sc"><circle cx="540" cy="${hz - 60 - T0 * 3}" r="236"/></clipPath><g clip-path="url(#sc)"><rect x="300" y="500" width="480" height="640" fill="url(#sun)"/>${[...Array(7)].map((_, i) => { const y = 1 - ((i / 7 + t * .05) % 1); return `<rect x="290" y="${hz - 60 + 0 + (1 - y) * 210}" width="500" height="${4 + (1 - y) * 22}" fill="#3a0f5e"/>`; }).join('')}</g>`;
  s += glow(`M-20 ${hz}L120 780L230 850L350 760L450 ${hz}M620 ${hz}L760 770L850 840L960 740L1100 ${hz}`, V, 5, 1, '#1b0a45');
  s += `<rect y="${hz}" width="1080" height="1020" fill="#0b0530"/>` + glow(`M0 ${hz}H1080`, M, 5);
  for (let i = 0; i < 10; i++) { const z = ((i + (t * .5) % 1) / 10), y = hz + 1020 * z * z; s += `<line x1="0" x2="1080" y1="${y}" y2="${y}" stroke="${M}" stroke-width="${1 + z * 4}" opacity="${.2 + z * .5}"/>`; }
  for (let i = -9; i <= 9; i++) s += `<line x1="${540 + i * 34}" y1="${hz}" x2="${540 + i * 250}" y2="1920" stroke="${V}" stroke-width="3" opacity=".6"/>`;
  return s + '</g>';
}
function plant(x, y, k, t) { const w = Math.sin(t * 1.8 + x) * 9; return `<g transform="translate(${x} ${y}) scale(${k})">` + glow(`M0 0C-4 -60 ${w} -110 ${w} -170`, G, 7) + glow(`M0 -50C-60 -60 -84 -100 -92 -130C-50 -128 -14 -100 0 -50M${w * .5} -90C60 -100 82 -136 90 -170C46 -166 14 -140 ${w * .5} -90`, G, 5, 1, '#0f5a45') + glow(`M0 6C-30 40 -34 70 -50 96M0 6C4 50 0 80 4 118M0 6C30 40 40 66 54 90`, O, 4, .8) + '</g>'; }

function frame(t) {
  let s = `<defs><radialGradient id="halo"><stop offset=".3" stop-color="${C}" stop-opacity=".5"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></radialGradient><radialGradient id="wat" cx=".4" cy=".35"><stop stop-color="#d9ffff"/><stop offset=".45" stop-color="#3fd3ff"/><stop offset="1" stop-color="#3b52ff"/></radialGradient><linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop stop-color="${C}" stop-opacity=".55"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0a0433"/><stop offset=".32" stop-color="#4b1377"/><stop offset=".5" stop-color="#e2417f"/></linearGradient><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff08a"/><stop offset=".7" stop-color="#ff5b8f"/></linearGradient><radialGradient id="sunh"><stop offset=".6" stop-color="#ff7a5c" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a5c" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="#05021a"/>`;
  if (t < LAND + .5) {
    s += well(t);
    const see = P(t, wd(2, 'चमका') - .1, .9), up = P(t, UP, LAND - UP);
    if (see > 0) { const talk5 = P(t, L[5].s - .2, .4) * (1 - P(t, L[5].e + .1, .4)), talk7 = P(t, L[7].s - .2, .4) * (1 - P(t, L[7].e + .1, .4)), small = Math.max(talk5, talk7);
      const pop = 1 + .22 * Math.sin(P(t, L[3].s - .15, .5) * Math.PI), k = mix(.06, 1.35, sm(see) ** 2) * pop * mix(1, .62, small) * (1 - up * .5);
      s += drop(t, 540 + Math.sin(t * 1.6) * 22 * (1 - small), mix(mix(860, 890, see), 1475, small) + Math.sin(t * 2.3) * 14 - up * up * 1500, k, t > L[4].s - .1 && t < L[4].e || t > L[6].s && t < L[6].e ? .8 : 0); }
    s += kabir(t, 540, 1380, 1.12, on(t, 1, .4, .3)) + kabir(t, 250, 1390, .84, Math.max(on(t, 4), on(t, 6), on(t, 8, .1, .5)));
    // probe light at the very start, so the first picture already moves and shines
    const yr = t > UP ? Math.round(mix(2050, 2027, sm(P(t, UP, LAND - UP + .1)))) : 2050;
    s += HUD(yr, Math.round(depth(t)) + ' फ़ुट', t > UP ? O : M, 1);
    if (t < L[1].s - .25) s += N('ज़मीन के नीचे', 540, 440, 104, C, 1) + N('पानी की आख़िरी बूँद', 540, 575, 104, M, P(t, .15, .3)) + N('▼', 540, 1430 + (t * 160) % 90, 130, O, .9 - ((t * 160) % 90) / 130) + N('▼', 540, 1310 + (t * 160) % 90, 130, O, .5);
    s += say(t, 1, 'एक बूँद भी', 'नहीं है!', C) + say(t, 2, 'रुको,', 'कुछ चमका...', O) + say(t, 3, 'श्श! मैं हूँ', 'आख़िरी बूँद', C) + say(t, 4, 'बाक़ी सब', 'कहाँ गईं?', M) + say(t, 6, 'तो बचातीं', 'कैसे?', M) + say(t, 8, 'काश पहले', 'पता होता!', M) + say(t, 9, 'मुझे पीछे', 'भेजो!', C);
    s += buckets(t, 5, 30, 50, 'तीस', 'पचास', M, '100 बाल्टी, खुली नाली से') + buckets(t, 7, 80, 95, 'अस्सी', 'पंचानवे', C, '100 बाल्टी, ड्रिप से');
    if (t > wd(5, 'तीस') - .1) s += N('काम आईं: 30 से 50', 540, 440, 104, M, on(t, 5)); else s += N('खुली नाली में बहीं!', 540, 440, 104, M, on(t, 5));
    if (t > wd(7, 'अस्सी') - .1) s += N('काम आईं: 80 से 95', 540, 440, 104, C, on(t, 7)); else s += N('ड्रिप से!', 540, 440, 130, C, on(t, 7));
    if (t > UP) { const f = P(t, LAND - .3, .3); for (let i = 0; i < 5; i++) { const y = ((t * 5 + i / 5) % 1) * 2300 - 200; s += `<rect y="${y}" width="1080" height="${14 + i * 9}" fill="${i % 2 ? M : C}" opacity=".35"/>`; } s += `<rect width="1080" height="1920" fill="#fff" opacity="${f * .9}"/>`; }
  }
  if (t >= LAND) {
    s += future(t);
    const end = P(t, L[12].s - .25, .4), tap = [wd(11, 'टप'), wd(11, 'टप') + .5], y0 = 1265;
    // the drip line with taps above every root
    let g = glow(`M-20 ${y0}H1100`, C, 13) + `<path d="M-20 ${y0 - 5}H1100" stroke="#fff" stroke-width="4" opacity=".7"/>`;
    [150, 490, 830].forEach((x, i) => { g += plant(x + 74, y0 + 250, 1.25, t) + `<rect x="${x - 17}" y="${y0 - 4}" width="34" height="42" rx="8" fill="${O}"/>`;
      const f = ((t * .9 + i * .37) % 1); if (i !== 1 || t < L[11].s - .3 || t > L[11].e + .3) g += `<path transform="translate(${x} ${y0 + 50 + f * f * 170}) scale(.17)" d="M0 -190C26 -120 122 -40 122 48A122 122 0 0 1 -122 48C-122 -40 -26 -120 0 -190Z" fill="${C}"/>`;
      g += `<ellipse cx="${x + 20}" cy="${y0 + 262}" rx="${50 + f * 70}" ry="${12 + f * 14}" fill="none" stroke="${C}" stroke-width="5" opacity="${1 - f}"/>`; });
    s += `<g opacity="${P(t, LAND, .5) * (1 - .0 * end)}">${g}</g>`;
    if (!end || end < 1) { const o = 1 - end, a = P(t, L[11].s - .5, .5), hop = t < L[11].s - .5 ? 0 : Math.abs(Math.sin((t - tap[0]) * 5.6)) * 46 * (t > tap[0] && t < tap[1] + .6 ? 1 : .2);
      s += HUD('2027', 'आज', O, P(t, LAND + .1, .2) * o) + say(t, 10, 'अभी पानी', 'बाक़ी है!', C, 440) + (t > wd(11, 'सही') - .1 ? say(t, 11, 'अब सही', 'जगह गिरी!', G, 440) : say(t, 11, 'टप, टप!', '', C, 480));
      s += `<g opacity="${o}">${drop(t, mix(540, 490, sm(a)), mix(700, 1000, sm(a)) - hop + 60, .95)}</g>`; }
    if (end) { s += `<g opacity="${end}"><rect x="50" y="180" width="980" height="880" rx="34" fill="#0a0530" fill-opacity=".86"/>${glow('M50 300V214Q50 180 84 180H996Q1030 180 1030 214V1026Q1030 1060 996 1060H84Q50 1060 50 1026Z', M, 5)}</g>`;
      s += N('ड्रिप पर छोटे किसान को', 540, 300, 80, C, end) + N('सरकार कितना हिस्सा देती है?', 540, 405, 74, C, end);
      ['25%', '55%', '90%'].forEach((x, i) => { const cur = Math.floor(t * 2.4) % 3 === i, c = [M, O, V][i], X = 235 + i * 305; s += `<g opacity="${end}"><rect x="${X - 130}" y="480" width="260" height="190" rx="26" fill="${cur ? c : '#170b4a'}" fill-opacity="${cur ? .5 : .9}" stroke="${c}" stroke-width="${cur ? 9 : 4}"/></g>` + N(x + '?', X, 605, 88, c, end); });
      const a = P(t, wd(12, 'जवाब') - .2, .4), pu = 1 + .02 * Math.sin(t * 6);
      s += N('जवाब देखो', 540, 780, 74, '#fff', a) + `<g opacity="${a}" transform="translate(540 905) scale(${pu})"><rect x="-450" y="-78" width="900" height="156" rx="30" fill="${O}"/><rect x="-438" y="-66" width="876" height="132" rx="24" fill="#fff3c9"/><text y="32" font-family="Arial,sans-serif" font-size="92" font-weight="700" text-anchor="middle" fill="#25084f">taazabhav.com/19</text></g>`;
      s += `<g opacity="${end}"><text x="540" y="1716" font-size="36" text-anchor="middle" fill="#fff" font-weight="400">आँकड़े: ICAR, PIB के ज़रिए। कहानी और पात्र काल्पनिक।</text></g>`;
      s += drop(t, 490, 1160 + Math.abs(Math.sin(t * 3)) * -14, .42); }
    s += `<rect width="1080" height="1920" fill="#fff" opacity="${(1 - P(t, LAND, .45)) * .9}"/>`;
  }
  return s;
}
