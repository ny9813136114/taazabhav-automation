// The viewer sits behind an old enamel eye-testing machine. Everything is seen through its round lens:
// the chart (which is really the label of a pesticide pack), then the coloured mark, then the date. frame(t) -> SVG.
const L = LINES, INK = '#17232a', MINT = '#8cc3b2', MINTD = '#4f8d7f', IVORY = '#fff8e6', BRASS = '#d9a441', CH = '#dfe7e6';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const f1 = x => (+x).toFixed(1), AR = 'font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" font-weight="700"';
const W = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const T = (s, x, y, z, c = INK, w = 800, a = 'middle', e = '') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${c}" ${e}>${s}</text>`;
const A = (s, x, y, z, c = INK, e = '') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${z}" ${AR} text-anchor="middle" fill="${c}" ${e}>${s}</text>`;
const G = (x, y, k, r, b, e = '') => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${(+r).toFixed(2)}) scale(${(+k).toFixed(4)})" ${e}>${b}</g>`;

// when the lens clicks
const RED = W(4, 'लाल') - .1, YEL = W(4, 'पीला') - .1, BLU = W(4, 'नीला') - .1, GRN = W(4, 'हरा') - .1;
const OUT = L[3].s - .25, BACK = L[4].s - .15, EXP = L[5].s - .1, GONE = W(5, 'निकल'), PASS = L[6].s - .1, MEM = W(6, 'याददाश्त') - .1, ADR = W(6, 'कौन') + .7;
const ROWS = [3.3, 4.4, 5.4, 6.4], Z1 = L[2].s, Z2 = W(2, 'यही') - .1, Z3 = W(2, 'छोड़');
const CLICKS = [.7, 1.5, 2.4, ...ROWS, L[1].s + 1.1, Z1, Z2, Z3, BACK + .3, RED, YEL, BLU, GRN, EXP, W(5, 'तारीख़'), PASS, MEM, ADR];
const dial = t => CLICKS.reduce((s, c, i) => s + (i % 3 == 1 ? -1 : 1) * 22 * (x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.cos(x * 9) * Math.exp(-x * 5))(p(t, c, .45)), 0);
const kick = t => CLICKS.reduce((s, c) => s + (t >= c && t < c + .3 ? Math.sin((t - c) * 60) * Math.exp(-(t - c) * 16) * 7 : 0), 0);

let N = 0;
const blur = (b, s) => { if (b < .4) return s; const id = 'b' + N++; return `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${b.toFixed(1)}"/></filter><g filter="url(#${id})"><g opacity=".6" transform="translate(${f1(-b * .8)} 0)">${s}</g><g opacity=".6" transform="translate(${f1(b * .8)} ${f1(b * .3)})">${s}</g></g>`; };

// the mark of the Insecticides Rules: a square on its corner, sign and word above, colour below
const COL = { r: ['#e10a17', 'लाल', '#fff', 'POISON', '#e10a17'], y: ['#ffd900', 'पीला', INK, 'POISON', '#e10a17'], b: ['#0a63c9', 'नीला', '#fff', 'DANGER', INK], g: ['#0a9344', 'हरा', '#fff', 'CAUTION', INK] };
const skull = (y, s) => G(0, y, s, 0, `<path d="M-46 26L46 62M46 26L-46 62" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M0 -52C34 -52 46 -28 42 -4C40 8 30 12 26 16V34H-26V16C-30 12 -40 8 -42 -4C-46 -28 -34 -52 0 -52Z" fill="${INK}"/><circle cx="-18" cy="-8" r="11" fill="#fff"/><circle cx="18" cy="-8" r="11" fill="#fff"/><path d="M0 6l-6 13h12ZM-10 24v10M0 24v10M10 24v10" fill="#fff" stroke="#fff" stroke-width="3"/>`);
const mark = (c, s, name = true) => { const q = COL[c];
  return `<path d="M0 ${-s}L${s} 0H${-s}Z" fill="#fff"/><path d="M0 ${s}L${s} 0H${-s}Z" fill="${q[0]}"/><path d="M0 ${-s}L${s} 0L0 ${s}L${-s} 0ZM${-s} 0H${s}" fill="none" stroke="${INK}" stroke-width="${s * .035}" stroke-linejoin="round"/>` +
    (c === 'r' ? skull(-s * .54, s / 260) : '') + A(q[3], 0, -s * .07, f1(s * (c === 'g' ? .235 : .26)), q[4]) + (name ? T(q[1], 0, s * .42, f1(s * .4), q[2]) : ''); };

// ---- the chart, in its own coordinates; it is printed on the pack
const spaced = (a, y, z, gap, c = INK) => a.map((s, i) => T(s, (i - (a.length - 1) / 2) * gap, y, z, c)).join('');
const chart = (b, small) => "<g data-free=\"1\">" + blur(b[0], T('प', 0, -285, 300)) + blur(b[1], spaced(['ढ़', 'ना'], -92, 178, 250)) + blur(b[2], spaced(['ज़', 'रू', 'री'], 48, 116, 190)) +
  blur(b[3], spaced(['है', 'हर', 'बार'], 146, 76, 165)) + blur(small, G(-92, 216, 1, 0, mark('r', 34, false)) + A('EXP 03/2025', 42, 227, 30)) +
  [[-330, 1], [-140, 2], [14, 3], [126, 4]].map(q => A(q[1], 345 - (q[1] === 1 ? 45 : q[1] === 4 ? 25 : 0), q[0], 26, '#c2402b')).join("") + "</g>";
const pack = (b, small, full) => (full ? `<ellipse cx="0" cy="818" rx="620" ry="46" fill="#0d1a1f" opacity=".5"/><path d="M-190 -1010H190V-850H-190Z" fill="#c8452e"/>` + [...Array(12)].map((_, i) => `<path d="M${-170 + i * 31} -1000V-862" stroke="#8f2a1a" stroke-width="7"/>`).join('') +
    `<path d="M-160 -850H160V-800C160 -770 540 -760 560 -640V730Q560 810 480 810H-480Q-560 810 -560 730V-640C-540 -760 -160 -770 -160 -800Z" fill="#e9eee9"/><path d="M560 -640V730Q560 810 480 810H330Q430 700 430 400V-700Q540 -690 560 -640Z" fill="#c3cfca"/><path d="M-505 -600V700" stroke="#fff" stroke-width="18" stroke-linecap="round"/>` : '') +
  `<rect x="-520" y="-690" width="1040" height="1190" fill="${IVORY}"/>` +
  (full ? `<rect x="-520" y="-690" width="1040" height="26" fill="${MINTD}"/><rect x="-520" y="474" width="1040" height="26" fill="${MINTD}"/>` + [0, 1, 2, 3].map(i => `<path d="M-420 ${330 + i * 34}H${i == 3 ? 180 : 420}" stroke="#a9b1a5" stroke-width="9" stroke-dasharray="${60 + i * 9} 14 30 12"/>`).join('') : '') + chart(b, small);

// ---- the machine
const head = (t, x, y, k, inside, wipe = 0) => { const r = dial(t), R = 440; let tk = '', kn = '';
  for (let i = 0; i < 60; i++) if (i % 5 < 2 || i % 5 > 3) tk += `<path d="M0 -${i % 5 ? 494 : 484}V-508" stroke="${INK}" stroke-width="${i % 5 ? 3 : 6}" transform="rotate(${i * 6})"/>`;
  for (let i = 0; i < 12; i++) kn += `<g transform="rotate(${i * 30 + 15})">${A((i % 2 ? '−' : '+') + (i * .25 + .5).toFixed(2), 0, -484, 24)}</g>`;
  return G(x + kick(t), y, k, 0, `<path d="M-60 -760H60V-480H-60Z" fill="#37474d"/><path d="M-470 -330Q-470 -560 -240 -560H240Q470 -560 470 -330L540 0L470 330Q470 560 240 560H-240Q-470 560 -470 330L-540 0Z" fill="${MINT}" stroke="${INK}" stroke-width="8"/><path d="M-440 -330Q-440 -530 -240 -530H240" fill="none" stroke="#d8f0e6" stroke-width="12" stroke-linecap="round"/>` +
    [[-415, -475], [415, -475], [-415, 475], [415, 475]].map((q, i) => G(q[0], q[1], 1, r * (i % 2 ? 2 : -2), `<circle r="66" fill="${BRASS}" stroke="${INK}" stroke-width="6"/>` + [...Array(10)].map((_, j) => `<path d="M0 -64V-48" stroke="${INK}" stroke-width="6" transform="rotate(${j * 36})"/>`).join('') + `<circle r="38" fill="#f3d18a" stroke="${INK}" stroke-width="5"/><path d="M-22 0H22" stroke="${INK}" stroke-width="9"/>`)).join('') +
    `<circle r="516" fill="${CH}" stroke="${INK}" stroke-width="8"/><g data-free="1" transform="rotate(${r.toFixed(2)})">${tk}${kn}</g><circle r="462" fill="#2a3a41"/><circle r="452" fill="none" stroke="${BRASS}" stroke-width="10"/>` +
    `<clipPath id="lens"><circle r="${R}"/></clipPath><g clip-path="url(#lens)"><rect x="-450" y="-450" width="900" height="900" fill="${IVORY}"/>${inside}` +
    (wipe > 0 && wipe < 1 ? G(mix(1000, -1000, wipe), 0, 1, 0, `<circle r="455" fill="#cfe6ea" opacity=".45"/><circle r="475" fill="none" stroke="#2a3a41" stroke-width="60"/>`) : '') +
    `<circle r="${R}" fill="url(#vig)"/><path d="M-330 -190Q-250 -340 -90 -385" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" opacity="${(.5 + .2 * Math.sin(t * 1.3)).toFixed(2)}"/></g>`); };

const card = (a, b, t, s, e, za = 92, zb = 62) => { const k = io(p(t, s, .22)) * (1 - p(t, e - .12, .12)); if (k <= 0) return '';
  return `<g opacity="${k.toFixed(2)}" transform="translate(0 ${f1((1 - io(p(t, s, .22))) * 40)})"><rect x="70" y="1272" width="940" height="266" rx="18" fill="${INK}" opacity=".5"/><rect x="60" y="1260" width="940" height="266" rx="18" fill="${IVORY}"/><path d="M76 1271H984" stroke="${MINT}" stroke-width="10"/>` +
    (b ? T(a, 530, 1384, za) + T(b, 530, 1494, zb, '#a5311f') : T(a, 530, 1436, za)) + '</g>'; };
const room = t => `<rect width="1080" height="1920" fill="#1b3037"/>` + [0, 1, 2, 3, 4].map(i => { const x = 120 + i * 215, y = [420, 1230, 760, 1650, 300][i] + 22 * Math.sin(t * .5 + i * 1.7); return `<circle cx="${x}" cy="${f1(y)}" r="${90 + i * 22}" fill="${['#2f5a55', '#5e4a2a', '#2b4f5c', '#3b5d4c', '#54432d'][i]}" opacity=".55"/>`; }).join('') + `<path d="M0 1610H1080V1920H0Z" fill="#122227"/><path d="M0 1610H1080" stroke="${BRASS}" stroke-width="6"/>` +
  [...Array(9)].map((_, i) => G(80 + i * 118, 1735, 1, 0, `<circle r="44" fill="#223a42" stroke="${i === Math.floor(t * 1.5) % 9 ? BRASS : '#47646c'}" stroke-width="8"/><path d="M-14 -20L-24 6" stroke="#8fb0b6" stroke-width="6" stroke-linecap="round"/>`)).join('');
const DEF = `<defs><radialGradient id="vig"><stop offset=".72" stop-color="#17232a" stop-opacity="0"/><stop offset="1" stop-color="#17232a" stop-opacity=".5"/></radialGradient></defs>`;

function frame(t) { N = 0;
  let s = DEF + room(t);
  const HX = 540, HY = 690;
  if (t < BACK) {
    // rows get sharp one by one; the first one hunts for focus
    const b0 = t < .7 ? 20 : t < 1.5 ? mix(20, 7, io(p(t, .7, .3))) : t < 2.4 ? mix(7, 13, io(p(t, 1.5, .3))) : mix(13, 0, io(p(t, 2.4, .5)));
    const b = [b0, ...ROWS.slice(1).map((c, i) => mix(12 - i * 2, 0, io(p(t, c, .35))))];
    const z = 1 + .9 * io(p(t, Z1, .5)) + .8 * io(p(t, Z2, .5)) + .5 * io(p(t, Z3, .5));
    const k = io(p(t, Z1, 1.6)), small = t < Z1 ? 5 : t < Z2 ? 3.5 : mix(3, 0, io(p(t, Z2 + .1, .5)));
    const c = [mix(0, 0, k), mix(-160, 214, k)];
    const off = io(p(t, OUT, .65));
    if (off > 0) { // the machine swings away: it was never a chart
      const zo = mix(3.2, .74, io(p(t, OUT, .75))), cy = mix(214, -60, io(p(t, OUT, .75)));
      s = DEF + `<rect width="1080" height="1920" fill="#2f5a55"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 180 - 40} 0V1430" stroke="#284e4a" stroke-width="60"/>`).join('') + `<path d="M0 1395H1080V1470H0Z" fill="#8a5a2f"/><path d="M0 1470H1080V1920H0Z" fill="#213f3c"/>` +
        G(540, 790 - cy * zo * .74 - 40, zo * .98, 0, pack([0, 0, 0, 0], 0, true));
      const ring = io(p(t, L[3].s + .9, .4)); 
      if (ring > 0) s += `<ellipse cx="540" cy="${f1(790 - cy * zo * .74 - 40 + 216 * zo * .98)}" rx="${f1(185 + 8 * Math.sin(t * 9))}" ry="${f1(44 + 4 * Math.sin(t * 9))}" fill="none" stroke="#e10a17" stroke-width="12" stroke-dasharray="${f1(ring * 1000)} 1000"/>`;
      const u = W(3, 'कीटनाशक') - .1;
      s += `<rect x="60" y="1452" width="960" height="156" rx="18" fill="${INK}" opacity="${io(p(t, L[3].s, .2)).toFixed(2)}"/>` + (t < u ? `<g opacity="${io(p(t, L[3].s, .2)).toFixed(2)}">${T('यह चार्ट नहीं…', 540, 1562, 92, IVORY)}</g>` : `<g opacity="${io(p(t, u, .2)).toFixed(2)}">${T('कीटनाशक का डिब्बा है!', 540, 1562, 84, '#ffd900')}</g>`);
      if (off < 1) s += G(0, 0, 1, 0, head(t, mix(HX, -760, off), mix(HY, 500, off), 1, `<rect x="-450" y="-450" width="900" height="900" fill="#cfe6ea"/>`));
      return s;
    }
    let inside = G(-c[0] * z, -c[1] * z, z, 0, pack(b, small, false));
    const ri = ROWS.filter(q => t > q).length - 1;
    if (ri >= 0 && t < L[1].s) { const y = [-370, -150, 10, 122][ri], yo = ri ? [-370, -150, 10, 122][ri - 1] : 420, q = io(p(t, ROWS[ri], .25)); // the optician's pointer
      inside += G(-[190, 245, 285, 285][ri] + 4 * Math.sin(t * 7), mix(yo, y, q) + 160, 1, 0, `<path d="M0 0L-330 190" stroke="#6b3d1c" stroke-width="22" stroke-linecap="round"/><path d="M12 -7L-30 17" stroke="#c2402b" stroke-width="20" stroke-linecap="round"/>`); }
    if (t > L[1].s + 1 && t < Z1) inside += `<ellipse cx="-14" cy="374" rx="${f1(200 + 10 * Math.sin(t * 10))}" ry="48" fill="none" stroke="#c2402b" stroke-width="8" stroke-dasharray="18 12"/>`;
    s += head(t, HX, HY, 1, inside);
    s += card('आँखों की जाँच', 'एक आँख बंद, ऊपर से पढ़ो', t, -1, ROWS[1]) + card('ज़ोर से पढ़ो…', 'बिना रुके, चारों लाइन', t, ROWS[1], L[1].s) + card('वाह! अब…', 'सबसे नीचे वाली लाइन', t, L[1].s, Z1) + card('नहीं दिखी?', '', t, Z1, Z2, 120) + card('यही लाइन', 'सब छोड़ देते हैं', t, Z2, OUT + .1, 84, 74);
    return s;
  }
  // the machine comes back, smaller, and a new lens drops in for every colour
  const inn = io(p(t, BACK, .5)), up = io(p(t, EXP, .45)), k = mix(.71, .86, up), y = mix(545, 640, up);
  const cut = [[BACK, 'r0'], [RED, 'r'], [YEL, 'y'], [BLU, 'b'], [GRN, 'g'], [EXP, 'e'], [PASS, 'p'], [MEM, 'm']];
  let i = 0; while (i < cut.length - 1 && t >= cut[i + 1][0]) i++;
  const [t0, w] = cut[i], q = p(t, t0, .4), bl = i ? mix(16, 0, io(p(t, t0 + .12, .4))) : 0;
  let inside = '';
  if (w === 'r0') inside = G(0, 0, 1, 0, blur(1.2 + 3 * Math.abs(Math.sin(t * 2)), `<path d="M0 -330L330 0L0 330L-330 0Z" fill="#fff" stroke="${INK}" stroke-width="12"/><path d="M-330 0H330" stroke="${INK}" stroke-width="12"/>` + T('?', 0, 215, 230, '#8b9694')));
  else if ('rybg'.includes(w)) inside = blur(bl, G(0, 0, 1 + .025 * Math.sin((t - t0) * 2.6), 0, mark(w, 375)));
  else if (w === 'e') { const st = p(t, GONE, .18); inside = blur(mix(18, 0, io(p(t, EXP + .3, .7))), T('एक्सपायरी', 0, -130, 104) + A('EXP 03/2025', 0, 45, 124, INK)) + (st > 0 ? G(0, 210, mix(1.35, 1, st), -5, `<rect x="-325" y="-78" width="650" height="140" rx="14" fill="${IVORY}" stroke="#e10a17" stroke-width="12"/>` + T('तारीख़ निकल गई', 0, 24, 82, '#e10a17'), `opacity="${st.toFixed(2)}"`) : ''); }
  else if (w === 'p') inside = blur(bl, `<path d="M-150 -60L-40 60L170 -190" fill="none" stroke="#0a9344" stroke-width="62" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${f1(620 * io(p(t, PASS + .15, .5)))} 900"/>` + T('आँखें पास!', 0, 230, 130));
  else inside = blur(bl, G(-198, -10 + 10 * Math.sin(t * 3), 1, 0, mark('y', 185)) + G(198, -10 - 10 * Math.sin(t * 3), 1, 0, mark('b', 185)) + T('या', 0, 285, 90));
  s += head(t, mix(-700, HX, inn), y, k, inside, i ? q : 0);
  // the list that stays while the colours are told
  if (t < EXP + .3) { const o = 1 - p(t, EXP, .25);
    const rows = [[RED, 'r', 'सबसे ज़्यादा ज़हरीली'], [YEL, 'y', 'बहुत ज़हरीली'], [BLU, 'b', 'मध्यम ज़हरीली'], [GRN, 'g', 'कम, पर ज़हर है']];
    if (t < RED) s += `<g opacity="${inn.toFixed(2)}">${T('निशान का रंग देखो', 540, 1120, 96, IVORY)}${T('ज़हर कितना तेज़, यही बताता है', 540, 1230, 58, '#f3d18a')}</g>`;
    s += `<g opacity="${o.toFixed(2)}">` + rows.map((r, j) => { const a = io(p(t, r[0] + .1, .3)); if (!a) return ''; const yy = 1030 + j * 136, on = cut[i][1] === r[1];
      return G(mix(200, 0, a), 0, 1, 0, `<rect x="60" y="${yy - 60}" width="930" height="122" rx="16" fill="${on ? IVORY : '#e4dfcd'}"/><rect x="60" y="${yy - 60}" width="222" height="122" rx="16" fill="${COL[r[1]][0]}"/>` + T(COL[r[1]][1], 171, yy + 23, 72, COL[r[1]][2]) + T(r[2], 312, yy + 21, 62, INK, 800, 'start'), `opacity="${a.toFixed(2)}"`); }).join('') + '</g>';
  } else if (t < PASS) s += card('मत ख़रीदिए', 'ख़रीदने से पहले तारीख़ पढ़ो', t, GONE + .5, PASS, 108, 58) + card('आख़िरी लाइन', 'एक्सपायरी की तारीख़', t, EXP + .3, GONE + .55, 100, 68);
  else if (t < MEM) s += card('अब याददाश्त…', '', t, PASS + .2, MEM, 110);
  else { const a = io(p(t, ADR, .3));
    s += card('ज़्यादा ज़हरीला कौन?', '', t, MEM + .15, ADR + .1, 88);
    if (a > 0) s += `<g opacity="${a.toFixed(2)}"><rect x="50" y="1212" width="970" height="330" rx="20" fill="${IVORY}"/><path d="M68 1224H1002" stroke="${MINT}" stroke-width="10"/>${T('ज़्यादा ज़हरीला कौन? जवाब:', 535, 1338, 66)}${A('taazabhav.com/57', 535, 1470, 108, '#c2321f', 'textLength="900" lengthAdjust="spacingAndGlyphs"')}</g>`; }
  return s;
}
