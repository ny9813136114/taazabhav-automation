// "ओला-राजा की छतरी": a shadow-puppet play. Black leather figures on rods, lamp light through the cloth.
// frame(t) -> SVG. Everything is one ink; colour is only the light behind it.
const INK = '#1b0702', LIT = '#ffe2a0', L = LINES;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d);
const io = x => x * x * (3 - 2 * x), out = x => 1 - (1 - x) ** 3, mix = (a, b, k) => a + (b - a) * k;
const sw = (t, f, a, ph = 0) => Math.sin(t * f + ph) * a;
const amp = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const g = (x, y, r, s, body, extra = '') => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s})" ${extra}>${body}</g>`;
const P = (d, f = INK, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const C = (x, y, r, f = LIT) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const ln = (x1, y1, x2, y2, w, c = INK) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const dots = (n, f) => [...Array(n)].map((_, i) => { const [x, y, r] = f(i); return C(x, y, r); }).join('');
const W = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };

const cloth = t => { const f = 1 + sw(t, 9, .012) + sw(t, 23, .008);
  return `<defs><radialGradient id="lamp" gradientUnits="userSpaceOnUse" cx="${540 + sw(t, 2.1, 14)}" cy="900" r="${1180 * f}"><stop offset="0" stop-color="#fff0b8"/><stop offset=".3" stop-color="#ffc457"/><stop offset=".62" stop-color="#ee7a1d"/><stop offset="1" stop-color="#7c2207"/></radialGradient>
  <pattern id="weave" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H8M0 4H8" stroke="#7a2a00" stroke-width="1" opacity=".1"/><path d="M0 0V8M4 0V8" stroke="#fff" stroke-width="1" opacity=".07"/></pattern>
  <filter id="far" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <rect width="1080" height="1920" fill="url(#lamp)"/><rect width="1080" height="1920" fill="url(#weave)"/>` +
  [180, 420, 700, 930].map((x, i) => P(`M${x + sw(t, .8, 16, i)} 0Q${x + 40} 900 ${x + sw(t, .7, 20, i + 2)} 1920h26Q${x + 74} 900 ${x + 30} 0Z`, '#5a1500', 'opacity=".09"')).join(''); };
const stage = plain => P('M0 0H1080V92' + [...Array(12)].map((_, i) => `Q${1080 - i * 90 - 45} 168 ${1080 - i * 90 - 90} 92`).join('') + 'Z', '#3b0a05') +
  dots(12, i => [45 + i * 90, 106, 9]) + P('M0 1700H1080V1920H0Z', '#2a0803') + P('M0 1700H1080V1716H0Z', '#8a3410') +
  (plain ? [] : [...Array(9)]).map((_, i) => P(`M${60 + i * 120} 1772l38 38l-38 38l-38 -38Z`, '#8a3410')).join('');

// wheat: bent = 0 upright, 1 flattened
const field = (t, bent, x0 = -20, x1 = 1100) => { let s = P(`M0 1610Q540 1580 1080 1610V1705H0Z`);
  for (let x = x0, i = 0; x < x1; x += 46, i++) { const a = sw(t, 1.9, 5, i * .7) + bent * (62 + (i * 37 % 20)) * (i % 2 ? 1 : -1), h = 170 + (i * 53 % 60);
    s += g(x, 1615, a, 1, ln(0, 0, 0, -h, 7) + [0, 1, 2, 3, 4].map(k => `<ellipse cx="-11" cy="${-h + k * 20}" rx="7" ry="15" transform="rotate(28 -11 ${-h + k * 20})" fill="${INK}"/><ellipse cx="11" cy="${-h + k * 20}" rx="7" ry="15" transform="rotate(-28 11 ${-h + k * 20})" fill="${INK}"/>`).join('') + ln(0, -h, -10, -h - 42, 3) + ln(0, -h, 10, -h - 42, 3)); }
  return s; };

const rod = (x, y, tx, ty, un = 0) => g(x, y, -un, 1, ln(0, 0, tx - x, ty - y, 7)); // un: undo the arm's turn, rods always hang down
// ओला-राजा: round, crowned with icicles, moustache like two sickles
const raja = (t, x, y, s, o = {}) => { const v = amp(t, 'raja'), d = o.dance || 0, tip = o.tip || 0;
  const arm = (side, a, b) => g(side * 150, -330, a, 1, P('M-34 -10Q0 -40 34 -10L24 170Q0 190 -24 170Z') + dots(3, i => [0, 30 + i * 44, 9]) +
    g(0, 165, b, 1, P('M-24 -8Q0 -26 24 -8L18 130Q0 146 -18 130Z') + P('M-30 128Q0 104 30 128Q44 176 16 190L6 164L-4 196L-14 164Q-44 180 -30 128Z') + rod(0, 160, side * 60, 1000, a + b)));
  return g(x, y, sw(t, 5, 3 + d * 6) , s,
    [-1, 1].map(k => g(k * 70, -60, k * -6 + sw(t, 10, d * 26, k) + tip * k * 14, 1, P('M-36 -30H36L26 130Q70 150 84 176H-40Z') + C(0, 40, 10) + C(0, 80, 10))).join('') +
    rod(0, -100, 0, 700) +
    P('M-170 -330Q-250 -120 -120 -30Q0 14 120 -30Q250 -120 170 -330Q0 -400 -170 -330Z') +
    dots(9, i => [-128 + i * 32, -100 + Math.abs(i - 4) * -7, 9]) + dots(7, i => [-96 + i * 32, -146, 6]) +
    P('M0 -300L34 -250L0 -200L-34 -250Z', LIT) + P('M0 -276L16 -250L0 -224L-16 -250Z') +
    P('M-120 -290Q-60 -250 -52 -190L-68 -196Q-80 -246 -130 -274Z', LIT) + P('M120 -290Q60 -250 52 -190L68 -196Q80 -246 130 -274Z', LIT) +
    g(0, -350, sw(t, 6, 3) + v * 7, 1,
      P('M-112 -20Q-132 -190 0 -200Q132 -190 112 -20Q60 40 0 40Q-60 40 -112 -20Z') +
      [-100, -60, -20, 20, 60, 100].map((k, i) => P(`M${k - 26} -168L${k * 1.25} ${-300 - (i % 2) * 44 - (i === 2 || i === 3 ? 30 : 0)}L${k + 26} -168Z`)).join('') +
      P('M-128 -184Q0 -214 128 -184L122 -150Q0 -178 -122 -150Z') + dots(7, i => [-96 + i * 32, -176 - (3 - Math.abs(i - 3)) * 3, 7]) +
      P('M-72 -112L-14 -92Q-20 -62 -48 -64Q-74 -72 -72 -112Z', LIT) + P('M72 -112L14 -92Q20 -62 48 -64Q74 -72 72 -112Z', LIT) + C(-38 + (o.look || 0) * 10, -82, 9, INK) + C(38 + (o.look || 0) * 10, -82, 9, INK) +
      P(`M-44 ${-10}Q0 ${2 + v * 6} 44 -10Q34 ${10 + v * 42} 0 ${12 + v * 44}Q-34 ${10 + v * 42} -44 -10Z`, LIT) +
      P('M0 -44Q-60 -58 -110 -22Q-168 -4 -172 -66Q-150 -38 -120 -52Q-60 -84 0 -58Q60 -84 120 -52Q150 -38 172 -66Q168 -4 110 -22Q60 -58 0 -44Z')) +
    arm(-1, (o.la ?? 40) + sw(t, 5, 8 + d * 22), (o.lb ?? 50) + sw(t, 7, 10)) + arm(1, (o.ra ?? -40) - sw(t, 5, 8 + d * 22, 1), (o.rb ?? -50) - sw(t, 7, 10, 1))); };

// the umbrella: k = 0 shut, 1 open; origin at the top of the handle
const chhatri = (t, k, label = '', len = 330) => { const w = mix(34, 290, k), h = mix(250, 170, k), n = 6; let d = `M${-w} 0Q${-w * .9} ${-h} 0 ${-h}Q${w * .9} ${-h} ${w} 0`;
  for (let i = 0; i < n; i++) d += `q${-w / n} ${-26 * k} ${-2 * w / n} 0`;
  return ln(0, len, 0, -h - 30, 12) + `<path d="M0 ${len}q0 42 -34 42t-30 -34" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>` + P(d + 'Z') +
    (k > .5 ? [-2, -1, 1, 2].map(i => `<path d="M0 ${-h + 8}Q${i * w / 3.4} ${-h * .8} ${i * w / 3} -14" fill="none" stroke="${LIT}" stroke-width="5" opacity="${(k - .5) * 2}"/>`).join('') + dots(11, i => [(-5 + i) * w / 6, -30 - (25 - (i - 5) ** 2) * .9, 6]) : dots(5, i => [0, -20 - i * 40, 5])) +
    (label ? `<rect x="-104" y="${-h * .72}" width="208" height="78" rx="39" fill="${LIT}"/><text x="0" y="${-h * .72 + 59}" font-size="62" text-anchor="middle" fill="${INK}">${label}</text>` : ''); };

// गोपाल: thin, in profile, big pagri
const gopal = (t, x, y, s, o = {}) => { const v = amp(t, 'gopal'), up = o.up || 0;
  return g(x, y, sw(t, 3.3, 2) + v * 2, s, rod(-6, -200, -20, 700) +
    g(-20, -150, 4 + sw(t, 4, 3), 1, P('M-46 -20H60Q66 80 26 150L70 158V172H-10L-14 60L-40 154L0 160V172H-78L-66 60Z')) +
    P('M-62 -400Q-86 -240 -76 -140Q0 -110 74 -140Q70 -300 44 -400Q0 -430 -62 -400Z') + dots(6, i => [-4, -380 + i * 40, 6]) + P('M-74 -166Q0 -138 74 -166L74 -156Q0 -128 -75 -156Z', LIT) +
    g(-6, -410, sw(t, 4, 3) - v * 9 + (o.head || 0), 1,
      P('M-54 6Q-74 -90 -30 -132H44Q62 -112 62 -92L84 -58Q88 -46 68 -46L66 -34Q78 -26 68 -18Q72 0 50 8Q16 20 4 30H-40Z') + P('M26 -86Q44 -104 58 -84Q42 -72 26 -86Z', LIT) + P('M30 -36Q60 -52 92 -30Q62 -26 30 -26Z') +
      P('M-84 -110Q-108 -200 -10 -214Q92 -216 78 -112Q0 -86 -84 -110Z') + P('M-78 -136Q0 -190 74 -150L70 -138Q0 -172 -76 -122Z', LIT) + P('M-66 -168Q0 -214 62 -178L56 -168Q0 -198 -62 -156Z', LIT) + P('M-80 -130Q-150 -100 -134 -10L-104 -30Q-112 -90 -60 -108Z')) +
    g(30, -372, mix(-30, -128, up) + sw(t, 4, 4), 1, P('M-22 -8Q0 -24 22 -8L16 104H-16Z') + g(0, 100, mix(-70, -32, up), 1, P('M-17 -8Q0 -20 17 -8L12 108Q0 130 -12 108Z') + C(0, 116, 20, INK) +
      (o.umb == null ? rod(0, 116, -30, 900, mix(-30, -128, up) + mix(-70, -32, up)) : g(0, 116, mix(100, 160, up) - sw(t, 4, 4), 1.05, g(0, -110, 0, 1, chhatri(t, o.umb, o.label, 208)))))) +
    g(-40, -372, 24 + sw(t, 3.6, 8), 1, P('M-20 -8Q0 -22 20 -8L12 190Q0 208 -12 190Z') + rod(0, 190, -60, 900, 24))); };

// गोपाल की घरवाली: ghoonghat, wide lehenga, a pot on the hip
const rani = (t, x, y, s) => { const v = amp(t, 'rani');
  return g(x, y, sw(t, 3, 2.4), s, rod(0, -200, 10, 700) +
    P('M-60 -260Q-150 -60 -170 26Q0 60 170 26Q150 -60 60 -260Z') + dots(9, i => [-128 + i * 32, 6 + (16 - (i - 4) ** 2) * .9, 8]) + [...Array(7)].map((_, i) => P(`M${-96 + i * 32} -34l12 18l-12 18l-12 -18Z`, LIT)).join('') + dots(5, i => [-64 + i * 32, -90, 6]) +
    P('M-58 -400Q-74 -300 -56 -246Q0 -230 56 -246Q70 -320 46 -400Z') +
    g(0, -400, -v * 8 + sw(t, 3.7, 3), 1, P('M46 4Q-20 30 -34 6V-110H-60L-74 -50Q-92 -44 -80 -32L-72 -22Q-82 -14 -70 -6Q-72 8 -46 12Z') + P('M-66 -120Q-20 -196 52 -150Q104 -100 92 40Q100 150 66 180Q30 90 34 -10Q30 -90 -66 -120Z') + dots(6, i => [66 + Math.sin(i) * 6, -90 + i * 42, 6]) + P('M-58 -78Q-40 -94 -26 -76Q-42 -66 -58 -78Z', LIT) + `<circle cx="-84" cy="-26" r="13" fill="none" stroke="${INK}" stroke-width="4"/>`) +
    g(-46, -374, 78 + sw(t, 4, 9) + v * 8, 1, P('M-18 -8Q0 -22 18 -8L10 170Q0 190 -10 170Z') + C(0, 90, 6) + C(0, 120, 6) + P('M-12 164Q0 150 12 164L6 222L-2 200Z') + rod(0, 180, 60, 900, 78)) +
    g(120, -190, 0, 1, P('M-58 0Q-64 -58 -24 -72L-34 -92H34L24 -72Q64 -58 58 0Q44 50 0 52Q-44 50 -58 0Z') + dots(5, i => [-36 + i * 18, -10, 6]))); };

const hail = (t, n, k, shield) => { if (k <= 0) return ''; let s = '';
  for (let i = 0; i < n; i++) { const x = (i * 173 % 1080) + sw(t, 1, 10, i), sp = 900 + i * 71 % 500, y = ((t * sp + i * 311) % 1750) - 60, r = 13 + i * 7 % 15; let X = x, Y = y;
    if (shield) { const dx = x - shield.x, top = shield.y - Math.sqrt(Math.max(0, 1 - (dx / shield.w) ** 2)) * shield.h; if (Math.abs(dx) < shield.w && y > top) { const q = (y - top) / 420; X = x + Math.sign(dx || 1) * q * 420; Y = top - Math.sin(Math.min(q, 1) * 3) * 130 + q * q * 260; if (q > 1.3) continue; } }
    s += `<g opacity="${k}">${C(X, Y, r, INK)}${C(X - r * .3, Y - r * .3, r * .28)}</g>`; }
  return s; };

// a leather board on two strings; the words are cut out of it, so they glow
const board = (t, a, rows, y = 165) => { const k = out(p(t, a, .24)), size = r => r[1] || 92, w = Math.min(1000, Math.max(...rows.map(r => [...r[0]].length * size(r) * .53)) + 130), h = rows.reduce((s, r) => s + size(r) * 1.22, 0) + 56; let yy = 34;
  return g(540, mix(-360, y, k), sw(t - a, 3.2, 1.3) + (1 - k) * 8, 1, ln(-w / 2 + 60, -400, -w / 2 + 60, 10, 5) + ln(w / 2 - 60, -400, w / 2 - 60, 10, 5) +
    P(`M${-w / 2 + 30} 0H${w / 2 - 30}Q${w / 2 - 26} 26 ${w / 2} 30V${h - 30}Q${w / 2 - 26} ${h - 26} ${w / 2 - 30} ${h}H${-w / 2 + 30}Q${-w / 2 + 26} ${h - 26} ${-w / 2} ${h - 30}V30Q${-w / 2 + 26} 26 ${-w / 2 + 30} 0Z`) +
    rows.map(r => { yy += size(r) * 1.22; return `<text x="0" y="${yy - size(r) * .3}" font-size="${size(r)}" text-anchor="middle" fill="${r[2] || LIT}">${r[0]}</text>`; }).join('')); };
const HOT = '#ff9d2e';
const calendar = (t, x, y, s, big, small, r) => g(x, y, r + sw(t, 2.7, 2.5), s, ln(-90, -40, 0, -190, 6) + ln(90, -40, 0, -190, 6) + P('M-230 -50H230V350H-230Z') + dots(9, i => [-184 + i * 46, -22, 10]) + `<rect x="-200" y="6" width="400" height="312" fill="${LIT}"/><text x="0" y="196" font-size="210" text-anchor="middle" fill="${INK}">${big}</text><text x="0" y="288" font-size="88" text-anchor="middle" fill="${INK}">${small}</text>`);

const BOARDS = [
  [0, [['एक था', 84], ['ओला-राजा!', 142, HOT]]], [W(0, 'जिस'), [['जिस खेत पर नाचता', 88], ['सब सफ़ाचट!', 124, HOT]]],
  [L[1].s, [['हा हा हा!', 146, HOT]]], [W(1, 'किसकी'), [['आज किसकी फ़सल', 92], ['खाऊँ?', 132, HOT]]],
  [L[2].s, [['रुक जा!', 146]]], [W(2, 'मेरे'), [['मेरे पास', 84], ['जादुई छतरी है!', 118, HOT]]],
  [L[3].s, [['छतरी?', 100], ['कितने की?', 124, HOT]]],
  [L[4].s, [['फ़सल', 84], ['₹60,000 की', 128]]], [W(4, 'छतरी'), [['छतरी सिर्फ़', 88], ['₹900 की!', 146, HOT]]],
  [L[5].s, [['झूठ!', 128, HOT], ['इतनी सस्ती?', 96]]],
  [L[6].s, [['ये है रबी का', 84], ['फ़सल बीमा', 134, HOT]]], [W(6, 'देता') - .2, [['किसान देता है', 78], ['1.5%', 160, HOT], ['ज़्यादा से ज़्यादा', 72]]], [W(6, 'बाक़ी'), [['बाक़ी प्रीमियम', 88], ['सरकार भरती है', 108, HOT]]],
  [L[7].s, [['पर छतरी की', 88], ['एक शर्त है!', 124, HOT]]], [W(7, 'ज़्यादातर'), [['ज़्यादातर राज्यों में', 80], ['31 दिसंबर के बाद', 100], ['नहीं खुलती!', 116, HOT]]],
  [L[8].s, [['अच्छा?', 128]]], [W(8, 'मैं') - .1, [['तो मैं 1 जनवरी को', 90], ['आऊँगा!', 132, HOT]]],
  [L[9].s - .3, [['अपने राज्य की', 88], ['तारीख़ देखिए', 124, HOT]]]];

function frame(t) {
  const [A, B, Cc, D, E, F, G, H, I, J] = L.map(l => l.s), eat = W(0, 'सब'); let s = cloth(t), front = '';
  const b = BOARDS.filter(x => t >= x[0]).pop();
  if (t < Cc) { const close = out(p(t, 0, .9)), bent = io(p(t, eat, .5)) * (1 - io(p(t, B + .9, .8)) * .6);
    s += field(t, bent) + `<g ${close < .8 ? 'filter="url(#far)"' : ''}>` + raja(t, 540 + sw(t, 1.6, 90 * p(t, 1, 1)), 1560, mix(1.7, 1.22, close), { dance: t < B ? p(t, .8, .6) : .25, la: mix(110, 60, p(t, B, .5)), ra: mix(-110, -60, p(t, B, .5)), look: Math.sign(sw(t, 2, 1)) }) + '</g>';
    front = hail(t, 26, p(t, .1, .4)); }
  else if (t < G) { const k = io(p(t, Cc - .2, .7)), op = io(p(t, W(2, 'जादुई') - .1, .45)), umb = op, ux = mix(-160, 330, k), sm = p(t, D, .5), big = t >= W(4, 'छतरी');
    s += field(t, .15) + raja(t, mix(700, 800, k) + (t >= F ? sw(t, 30, 5 * (1 - p(t, F, .8))) : 0), 1540, .86, { la: mix(60, 24, sm), lb: t < E ? 95 : 40, ra: -30, look: -1, dance: 0 }) + gopal(t, ux, 1570, 1.18, { up: op, umb, label: big ? '₹900' : '' });
    front = hail(t, 24, 1, op > .4 ? { x: ux + 40, y: 1000, w: 330, h: 190 } : null); }
  else if (t < H) { const k = io(p(t, G - .1, .6)), gv = io(p(t, W(6, 'बाक़ी'), .6));
    // one umbrella, two payers: the thin lit slice is the farmer, the rest is the government
    const slice = `<g transform="translate(0 -6)">` + P('M-290 0Q-262 -170 0 -170Q262 -170 290 0Z') + (t >= W(6, 'देता') - .2 ? P('M0 -14L-268 -14Q-266 -36 -254 -58Z', HOT) : '') + (gv > 0 ? `<g opacity="${gv}">` + P('M12 -14L-228 -72Q-160 -158 0 -160Q256 -158 270 -14Z', LIT) + `<text x="22" y="-52" font-size="66" text-anchor="middle" fill="${INK}">सरकार</text></g>` : '') + '</g>';
    s += field(t, 0) + g(520, 930, sw(t, 2.4, 1.6), 1.5, ln(0, 450, 0, -200, 12) + slice) + (t >= W(6, 'देता') - .2 ? `<text x="64" y="1010" font-size="62" fill="${INK}">किसान</text>` : '') + rani(t, mix(1300, 800, k), 1600, .88) + gopal(t, mix(330, 250, k), 1600, .86, { up: 0, head: -6 }); }
  else if (t < I) { const day = W(7, 'इकतीस'), shut = io(p(t, W(7, 'नहीं') - .1, .4)), c = out(p(t, W(7, 'ज़्यादातर'), .5));
    s += field(t, 0) + calendar(t, 760, mix(500, 900, c), .92 * c + .001, '31', 'दिसंबर', 4) + gopal(t, 300, 1580, 1.12, { up: 1 - shut * .5, umb: 1 - shut, head: shut * 14 });
    front = shut > .3 ? hail(t, 14, p(t, W(7, 'नहीं'), .5)) : ''; void day; }
  else if (t < J - .3) { const k = p(t, I, L[8].e - I), hop = Math.abs(sw(t, 7, 1));
    s += field(t, 0) + calendar(t, 226, 860, .84, '1', 'जनवरी', -5) + raja(t, mix(1240, 740, out(p(t, I - .3, 1.2))), 1550 - hop * 34, 1.02, { tip: 1, la: 52, lb: 60, ra: -28, rb: -100, look: -1, dance: .35 }); void k; }
  else { const k = out(p(t, J - .3, .7)), u = out(p(t, W(9, 'अभी') - .4, .5));
    s += field(t, 0) + rani(t, mix(1300, 850, k), 1590, .96) + raja(t, 555, 1590, .4, { la: 130, ra: -130, look: 0 }) + gopal(t, mix(-300, 250, k), 1590, 1.0, { up: 1, umb: 1, label: '₹900' }) +
      g(540, 590, sw(t, 2.6, .8), u, P('M-500 -76H500L472 0L500 76H-500L-472 0Z') + `<text x="0" y="21" font-size="56" font-weight="700" font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" textLength="880" lengthAdjust="spacingAndGlyphs" text-anchor="middle" fill="${LIT}">taazabhav.com/fasal-bima-2026</text>`); }
  s += front + stage(t >= J - .3 || t >= E && t < F) + (b ? board(t, b[0], b[1]) : '');
  if (t >= J - .3) s += `<text x="540" y="1784" font-size="46" text-anchor="middle" fill="${LIT}">ओले का नुकसान 72 घंटे में बताएँ: 14447</text><text x="540" y="1850" font-size="38" text-anchor="middle" fill="${LIT}">तारीख़ और नियम राज्य के अनुसार · पात्र काल्पनिक</text>`;
  if (t >= E && t < F) s += `<text x="540" y="1812" font-size="46" text-anchor="middle" fill="${LIT}">उदाहरण: ₹60,000 बीमित राशि का 1.5%</text>`;
  return s + (t > 43.6 ? `<rect width="1080" height="1920" fill="#160401" opacity="${p(t, 43.6, .4)}"/>` : '');
}
