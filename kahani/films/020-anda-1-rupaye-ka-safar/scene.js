// "अंडू": a mock wildlife documentary modelled in clay. The clay is real light: a filter turns every flat shape into a lump
// with a rounded edge, thumb marks and a shine. The puppets move 12 times a second and squash; words are clay as well.
const L = LINES, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), P = (t, a, d) => cl((t - a) / d), sm = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const bounce = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-5.5 * x) * Math.cos(x * 13);
const wd = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const mouth = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.floor(t * 24)] || 0 : 0;
// the clay filters live in their own svg, three sets of thumb marks that take turns so the clay seems touched between two pictures
const FILTER = (id, seed, b, sc, sp, d) => `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="${seed + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${d}" xChannelSelector="R" yChannelSelector="G" result="g"/><feGaussianBlur in="g" stdDeviation="${b}" result="q"/><feComposite in="q" in2="n" operator="arithmetic" k2="1" k3=".6" result="h"/><feDiffuseLighting in="h" surfaceScale="${sc}" diffuseConstant="1.18" lighting-color="#fffaf2" result="l"><feDistantLight azimuth="238" elevation="58"/></feDiffuseLighting><feComposite in="l" in2="g" operator="arithmetic" k1=".95" k3=".12" result="m"/><feSpecularLighting in="h" surfaceScale="${sc * .7}" specularConstant="${sp}" specularExponent="24" lighting-color="#fff" result="z"><feDistantLight azimuth="238" elevation="52"/></feSpecularLighting><feComposite in="m" in2="z" operator="arithmetic" k2="1" k3="1" result="o"/><feComposite in="o" in2="g" operator="in"/></filter>`;
let SEED = 0;
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><defs>${[0, 1, 2].map(n => FILTER('c' + n, n, 15, 26, .32, 7) + FILTER('s' + n, n, 6, 11, .25, 4)).join('')}<filter id="b"><feGaussianBlur stdDeviation="12"/></filter></defs></svg>`);
const K = (s, f = 'c') => `<g filter="url(#${f}${SEED})">${s}</g>`;
const at = (x, y, sx, sy, s, r = 0) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${s}</g>`;
const shade = (x, y, rx, o = .28) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .2}" fill="#3b1a20" opacity="${o}" filter="url(#b)"/>`;
const flat = (s, x, y, z, c, w = 800, e = '') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" text-anchor="middle" fill="${c}" ${e}>${s}</text>`;
// a caption: a slab of clay that drops in, wobbles and is pulled away
function slab(t, a, b, rows, bg, fg, y = 180, z = 84) {
  if (t < a || t > b) return ''; const k = bounce((t - a) / .7), o = P(t, b - .16, .16), h = rows.length * z * 1.32 + 50, w = 920;
  return at(540, mix(-300, y + h / 2, k) - o * 640, 1 + (1 - k) * .1, 2 - (1 + (1 - k) * .1), K(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="58" fill="${bg}"/>`) + rows.map((r, i) => flat(r, 0, -h / 2 + 34 + z * (.86 + i * 1.32), z, fg)).join(''), Math.sin(t * 2) * .7);
}
// the documentary's name strip
const strip = (t, a, b, n, d, c) => { if (t < a || t > b) return ''; const k = bounce(P(t, a, .6)) - P(t, b - .18, .18) * 1.3; return at(mix(-800, 500, k), 1490, 1, 1, K(`<rect x="-400" y="-78" width="800" height="160" rx="40" fill="${c}"/>`) + flat(n, 0, -2, 56, '#fff') + flat(d, 0, 54, 42, '#fff3d6', 500)); };
const eye = (x, y, r, lx, ly, bl) => `<g transform="translate(${x} ${y}) scale(1 ${bl})"><circle r="${r}" fill="#fff"/><circle r="${r}" fill="none" stroke="#0002" stroke-width="3"/><circle cx="${lx * r * .3}" cy="${ly * r * .3}" r="${r * .56}" fill="#2a1518"/><circle cx="${lx * r * .3 + r * .2}" cy="${ly * r * .3 - r * .22}" r="${r * .18}" fill="#fff"/></g>`;
const lips = (m, y, w, up = 1) => m > .12 ? `<ellipse cy="${y}" rx="${w * (.7 + m * .3)}" ry="${w * (.2 + m * .6)}" fill="#6b1826"/><ellipse cy="${y + w * m * .32}" rx="${w * .42}" ry="${w * m * .26}" fill="#ff7f86"/>` : `<path d="M${-w * .75} ${y}Q0 ${y + w * .75 * up} ${w * .75} ${y}" stroke="#6b1826" stroke-width="${w * .24}" fill="none" stroke-linecap="round"/>`;

// अंडू, feet at (0,0), 330 tall. mood: 0 happy, 1 scared, 2 proud
function egg(t, mood = 0, look = [0, 0], cap = 0) {
  const m = mouth(t, 'anda'), bl = t % 2.3 < .1 ? .12 : 1, a = Math.sin(t * 9) * (mood === 1 ? 14 : 5), arm = mood === 2 ? 62 : mood === 1 ? 70 : 12 + m * 40;
  let s = [-1, 1].map(d => K(`<path d="M${d * 40} -50V-14" stroke="#f2b56b" stroke-width="24" stroke-linecap="round"/><ellipse cx="${d * 52}" cy="-8" rx="36" ry="17" fill="#e8763a"/>`, 's')).join('');
  s += [-1, 1].map(d => at(d * 104, -150, d, 1, K(`<path d="M0 0Q44 14 62 44" stroke="#f7dcb8" stroke-width="26" fill="none" stroke-linecap="round"/><circle cx="66" cy="50" r="22" fill="#f7dcb8"/>`, 's'), d * -(arm + a) )).join('');
  s += K(`<path d="M0 -346C74 -346 128 -230 128 -146C128 -72 72 -32 0 -32C-72 -32 -128 -72 -128 -146C-128 -230 -74 -346 0 -346Z" fill="${mood === 1 ? '#fff6e6' : '#fbe6c8'}"/>`);
  s += eye(-42, -196, 34, look[0], look[1], bl) + eye(42, -196, 34, look[0], look[1], bl) + `<ellipse cx="-84" cy="-142" rx="22" ry="14" fill="#ff8d7e" opacity=".6"/><ellipse cx="84" cy="-142" rx="22" ry="14" fill="#ff8d7e" opacity=".6"/>`;
  s += mood === 1 ? `<path d="M-76 -246L-26 -258M76 -246L26 -258" stroke="#8a4a2c" stroke-width="10" stroke-linecap="round"/>` : `<path d="M-72 -250Q-46 -268 -22 -252M72 -250Q46 -268 22 -252" stroke="#8a4a2c" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  s += at(0, 0, 1, 1, lips(m, -126, 30, mood === 1 ? -.8 : 1));
  if (cap) s += at(0, -334 - (1 - bounce(cap)) * 300, 1, 1, K(`<path d="M-64 -8Q0 20 64 -8V-44H-64Z" fill="#2f3f86"/>`, 's') + K(`<path d="M-128 -52L0 -100L128 -52L0 -8Z" fill="#3d54b4"/>`, 's') + `<path d="M96 -50Q110 -20 ${104 + a} 10" stroke="#ffc83d" stroke-width="9" fill="none"/>` + K(`<circle cx="${104 + a}" cy="18" r="14" fill="#ffc83d"/>`, 's'), -6);
  if (mood === 1) for (let i = 0; i < 3; i++) { const k = (t * 1.4 + i / 3) % 1; s += `<path transform="translate(${[-140, 146, 120][i]} ${-300 + k * 130}) scale(${1 - k * .3})" d="M0 -20C6 -6 14 2 14 10A14 14 0 0 1 -14 10C-14 2 -6 -6 0 -20Z" fill="#59b7e8"/>`; }
  return s;
}
function hen(t) {
  const m = mouth(t, 'murgi'), f = Math.sin(t * 16) * (m > .1 ? 22 : 3), bl = t % 3.1 < .1 ? .12 : 1;
  let s = [-1, 1].map(d => K(`<path d="M${d * 56} -70V-14M${d * 56} -12H${d * 56 - 36}M${d * 56} -12H${d * 56 + 36}" stroke="#ef9a2d" stroke-width="22" stroke-linecap="round" fill="none"/>`, 's')).join('');
  s += K(`<path d="M150 -250C240 -330 300 -400 300 -320C340 -340 340 -260 300 -230C330 -210 280 -160 220 -150Z" fill="#a43c22"/>`);
  s += K(`<path d="M-60 -520C40 -520 60 -420 90 -340C130 -300 240 -300 240 -200C240 -100 130 -56 10 -56C-120 -56 -200 -120 -200 -230C-200 -330 -160 -520 -60 -520Z" fill="#d9663a"/>`);
  s += K(`<path d="M-122 -500C-150 -570 -96 -590 -84 -548C-84 -612 -24 -612 -28 -550C-6 -596 40 -566 8 -500Z" fill="#e2323a"/>`, 's');
  s += K(`<path d="M20 -250C90 -300 190 -260 200 -200C170 -130 60 -120 24 -170Z" fill="#b84a28"/>`, 's').replace('<g ', `<g transform="rotate(${-f} 30 -210)" `);
  s += eye(-118, -430, 34, .6, .5, bl) + eye(-30, -430, 34, .6, .5, bl) + `<path d="M-156 -486L-92 -466M8 -486L-54 -466" stroke="#6b1826" stroke-width="13" stroke-linecap="round"/>`;
  s += K(`<path d="M-116 -386Q-74 -${412} -32 -386L-74 ${-342 - m * 14}Z" fill="#ffb52e"/>`, 's') + (m > .12 ? `<path d="M-100 ${-366}L-74 ${-330 + m * 24}L-48 -366Z" fill="#7c1f22"/>` : '') + K(`<path d="M-88 -340Q-104 -290 -74 -286Q-46 -290 -60 -340Z" fill="#e2323a"/>`, 's');
  return s;
}
function seth(t) {
  const m = mouth(t, 'seth'), bl = t % 2.9 < .1 ? .12 : 1, w = Math.sin(t * 13) * (m > .1 ? 12 : 2);
  let s = [-1, 1].map(d => K(`<path d="M${d * 62} -120V-30" stroke="#f5efe2" stroke-width="74" stroke-linecap="round"/><ellipse cx="${d * 72}" cy="-14" rx="56" ry="22" fill="#5a3426"/>`, 's')).join('');
  s += at(-150, -330, 1, 1, K(`<path d="M0 0Q-70 -10 -86 -84" stroke="#2f9d8f" stroke-width="58" fill="none" stroke-linecap="round"/><circle cx="-88" cy="-104" r="32" fill="#c98154"/><path d="M-90 -120V-168" stroke="#c98154" stroke-width="22" stroke-linecap="round"/>`, 's'), w);
  s += K(`<path d="M0 -400C130 -400 186 -300 186 -210C186 -110 110 -70 0 -70C-110 -70 -186 -110 -186 -210C-186 -300 -130 -400 0 -400Z" fill="#36b3a2"/>`) + [0, 1, 2].map(i => `<circle cy="${-320 + i * 74}" r="11" fill="#fff3d6"/>`).join('');
  s += at(150, -300, 1, 1, K(`<path d="M0 0Q44 60 -20 96" stroke="#2f9d8f" stroke-width="56" fill="none" stroke-linecap="round"/>`, 's') + K(`<rect x="-96" y="40" width="104" height="132" rx="12" fill="#c8323c"/><circle cx="-20" cy="116" r="30" fill="#c98154"/>`, 's'), -w * .4);
  s += K(`<path d="M0 -650C100 -650 136 -580 136 -510C136 -420 80 -370 0 -370C-80 -370 -136 -420 -136 -510C-136 -580 -100 -650 0 -650Z" fill="#d6905f"/>`);
  s += K(`<path d="M-138 -560C-140 -690 140 -690 138 -560C70 -604 -70 -604 -138 -560Z" fill="#33211c"/>`, 's');
  s += eye(-50, -522, 32, -.6, .6, bl) + eye(50, -522, 32, -.6, .6, bl) + K(`<ellipse cy="-478" rx="28" ry="24" fill="#c47a4c"/>`, 's') + at(0, 0, 1, 1, lips(m, -414, 28));
  return s + K(`<path d="M0 -458C-30 -480 -90 -474 -124 -500C-120 -440 -60 -424 0 -446C60 -424 120 -440 124 -500C90 -474 30 -480 0 -458Z" fill="#33211c"/>`, 's');
}
// a small farmer for the committee: colours tell them apart
const farmer = (skin, shirt, head, y) => K(`<path d="M-86 0C-90 -110 90 -110 86 0Z" fill="${shirt}"/>`) + K(`<circle cy="-150" r="70" fill="${skin}"/>`) + (head[0] === 's' ? K(`<path d="M-84 -90C-108 -262 108 -262 84 -90C74 -170 50 -196 0 -200C-50 -196 -74 -170 -84 -90Z" fill="${head.slice(1)}"/>`, 's') : K(`<path d="M-78 -164C-96 -250 96 -250 78 -164Q0 -194 -78 -164Z" fill="${head}"/><circle cx="60" cy="-212" r="22" fill="${head}"/>`, 's')) + eye(-24, -152, 15, 0, y, 1) + eye(24, -152, 15, 0, y, 1) + `<path d="M-20 -116Q0 -100 20 -116" stroke="#6b1826" stroke-width="8" fill="none" stroke-linecap="round"/>`;

const room = (a, b, c) => `<rect width="1080" height="1920" fill="${a}"/><ellipse cx="540" cy="1240" rx="900" ry="300" fill="${b}"/><rect y="1240" width="1080" height="700" fill="${b}"/><ellipse cx="540" cy="1400" rx="620" ry="150" fill="${c}" opacity=".5"/>`;
const hills = t => K(`<path d="M-60 1230C100 950 330 980 420 1160C520 980 760 900 900 1120C980 1040 1100 1060 1160 1230V1330H-60Z" fill="#7dbb62"/>`) + [[120, 1010], [250, 1060], [905, 1050]].map(([x, y], i) => K(`<rect x="${x - 11}" y="${y + 40}" width="22" height="90" rx="10" fill="#8a5a3b"/>`, 's') + K(`<circle cx="${x}" cy="${y + Math.sin(t * 2 + i) * 4}" r="${66 - i * 6}" fill="#4f9a55"/>`)).join('');
const cloud = (x, y, k) => at(x, y, k, k, K('<path d="M-120 40C-180 40 -180 -30 -116 -34C-110 -100 -10 -110 10 -56C50 -96 130 -70 118 -14C176 -10 170 40 120 40Z" fill="#fff8ee"/>'));

function frame(T0) {
  const t = Math.floor(T0 * 12 + .001) / 12, s = i => L[i].s, e = i => L[i].e;
  SEED = Math.floor(t * 4) % 3; let o = '';
  const born = 1.35, GY = 1390;

  if (t < s(3) - .2) { // the birth
    const up = sm(P(t, 0, 3)); o += room('#ffd9a8', '#8fcf74', '#a9dd86') + at(790, mix(1130, 830, up), 1, 1, K('<circle r="150" fill="#ffb53d"/>') + [...Array(10)].map((_, i) => at(0, 0, 1, 1, K('<rect x="-14" y="-226" width="28" height="56" rx="14" fill="#ffc95c"/>', 's'), i * 36 + t * 14)).join(''));
    o += cloud(180 + t * 9, 820, .8) + hills(t);
    // a mould of straw, then the egg pops in, squashes and stands
    const k = P(t, born, .34), land = t - born - .34, fall = k < 1 ? mix(760, GY - 26, k * k) : GY - 26, q = land > 0 ? Math.exp(-land * 5) * Math.cos(land * 17) * .42 : k > 0 ? -.16 : 0;
    o += shade(540, GY + 44, 300) + K(`<ellipse cx="540" cy="${GY + 4}" rx="290" ry="74" fill="#d39a3d"/>`) + K(`<ellipse cx="540" cy="${GY - 20}" rx="210" ry="40" fill="#9c6a26"/>`, 's');
    if (t > born) o += at(540, fall, 1.32 * (1 + q), 1.32 * (1 - q), egg(t, 0, t > s(2) - .1 ? [Math.sin(t * 2), -1] : [0, -.2]), Math.sin(t * 5) * 2);
    o += K(`<path d="M250 ${GY + 6}C260 ${GY + 110} 820 ${GY + 110} 830 ${GY + 6}C760 ${GY + 50} 320 ${GY + 50} 250 ${GY + 6}Z" fill="#e2ad4e"/>`) + [...Array(12)].map((_, i) => `<path d="M${285 + i * 46} ${GY + 34 + i % 3 * 12}l${40 - i % 4 * 24} ${22 - i % 3 * 14}" stroke="#b67d28" stroke-width="9" stroke-linecap="round"/>`).join('');
    // the very first picture: what the film is about, and the hen's back over the nest
    if (t < born + .5) o += at(540, GY - 210 - P(t, born, .4) * 1500 + Math.sin(t * 14) * (t < born ? 9 : 0), 1.12, 1.12 * (1 + Math.sin(t * 14) * .03), [-1, 1].map(d => K(`<path d="M${d * 120} 100V206M${d * 120 - 34} 208H${d * 120 + 34}" stroke="#ef9a2d" stroke-width="26" stroke-linecap="round"/>`, 's')).join('') + K('<path d="M0 -330C190 -330 280 -190 270 -50C260 90 130 140 0 140C-130 140 -260 90 -270 -50C-280 -190 -190 -330 0 -330Z" fill="#d9663a"/>') + [-1, 1].map(d => K(`<path d="M${d * 196} -210C${d * 330} -140 ${d * 320} 20 ${d * 230} 60C${d * 170} -10 ${d * 160} -120 ${d * 196} -210Z" fill="#b84a28"/>`, 's')).join('') + K('<path d="M0 60C-60 20 -190 -60 -150 -170C-130 -230 -80 -200 -66 -170C-70 -270 -30 -290 0 -230C30 -290 70 -270 66 -170C80 -200 130 -230 150 -170C190 -60 60 20 0 60Z" fill="#a43c22"/>') + K('<path d="M-60 -326C-90 -400 -36 -410 -30 -366C-20 -420 26 -420 28 -366C44 -404 92 -392 60 -326Z" fill="#e2323a"/>', 's'));
    o += slab(t, -1, s(1) - .15, ['अंडे का भाव', 'कौन तय करता है?'], '#c8323c', '#fff3d6', 170, 100);
    o += slab(t, s(1) - .1, s(2) - .1, ['“नमस्ते!', 'मेरा भाव कितना है?”'], '#fff1d8', '#7a2418') + slab(t, s(2) - .05, s(3) - .2, ['बेचारा। आते ही', 'भाव पूछ लिया।'], '#3d54b4', '#fff');
    o += strip(t, born + .7, s(3) - .25, 'अंडू', t < s(2) ? 'उम्र: 3 सेकंड' : 'उम्र: 7 सेकंड', '#e8763a');
  } else if (t < s(6) - .15) { // two loud claims
    const GY = 1285;
    o += room('#a8d8ea', '#f0b87a', '#ffd09a') + cloud(860 - t * 10, 700, .7) + cloud(60 + t * 12, 790, .9) + hills(t);
    const a = bounce(P(t, s(3) - .2, .7)), b = bounce(P(t, s(4) - .1, .7)), hit = s(5) + .12, q = t > hit ? .62 * Math.exp(-(t - hit) * 1.1) : 0, flop = 1 - cl(q, 0, .6);
    const jh = mouth(t, 'murgi') > .2 ? 14 : 0, js = mouth(t, 'seth') > .2 ? 14 : 0;
    o += shade(270, GY + 30, 230) + shade(830, GY + 30, 190 * b) + shade(560, GY + 104, 110);
    o += at(mix(-400, 285, a), GY + 30 - jh, .98 * (1 + (1 - flop) * .5), .98 * flop * (1 + jh * .002), hen(t)) + at(mix(1500, 815, b), GY + 30 - js, .92 * (1 + (1 - flop) * .5), .92 * flop, seth(t));
    o += at(560, GY + 104, .72, .72, egg(t, q ? 1 : 0, t < s(4) ? [-1, -.6] : [1, -.6]), 0);
    o += slab(t, s(3) - .1, s(4) - .08, ['मुर्गी: “मेहनत मेरी,', 'तो भाव भी मेरा!”'], '#e2323a', '#fff') + slab(t, s(4) - .05, s(5) - .08, ['सेठ जी: “हटो!', 'भाव तो मैं बताऊँगा!”'], '#1f8a7d', '#fff');
    if (t > s(5) - .08) { const k = P(t, s(5) - .08, .2), z = mix(3.2, 1, k); o += at(540, 420, z, z, K('<path d="M-300 -110L-110 -110L0 -10" fill="none"/><rect x="-440" y="-120" width="880" height="230" rx="60" fill="#c8323c"/>') + flat('दोनों ग़लत!', 0, 46, 140, '#fff'), -5 + Math.sin(t * 30) * (1 - P(t, hit, .5)) * 3); }
    o += strip(t, s(3) + .1, s(4) - .1, 'मुर्गी', 'माँ, और अब अर्थशास्त्री', '#b84a28') + strip(t, s(4) + .1, s(5) - .05, 'सेठ जी', 'ख़ुद को ही भाव समझते हैं', '#1f8a7d');
  } else if (t < s(7) - .15) { // the committee suggests
    const ne = wd(6, 'संस्था') - .2, su = wd(6, 'सुझाव') - .12, hu = wd(6, 'हुक्म') - .1, k = bounce(P(t, s(6) - .1, .7));
    o += room('#d9c9f2', '#f2a7a0', '#ffc4ba');
    o += shade(540, GY + 70, 460) + at(540, mix(-700, 0, k), 1, 1, K('<rect x="-330" y="560" width="34" height="840" rx="14" fill="#8a5a3b"/><rect x="296" y="560" width="34" height="840" rx="14" fill="#8a5a3b"/>', 's') + K('<rect x="-430" y="520" width="860" height="520" rx="50" fill="#a86c40"/>') + K('<rect x="-388" y="560" width="776" height="440" rx="30" fill="#2f6b52"/>', 's') + flat('NECC', 0, 700, 130, '#ffe08a', 800, 'font-family="Arial,sans-serif"') + flat('सुझाया थोक भाव', 0, 806, 78, '#fff') + flat('100 अंडे = ₹ ' + ['?', '? ?', '? ? ?'][Math.floor(t * 3) % 3], 0, 930, 88, '#ffd1c4'));
    [['#c98154', '#3d54b4', '#f2f0e6'], ['#8f5637', '#e8763a', '#f6c945'], ['#d6905f', '#7dbb62', 's#c8327a']].forEach((f, i) => { const b = bounce(P(t, ne + i * .16, .6)), j = Math.abs(Math.sin(t * 5 + i * 1.1)) * 14; o += at(230 + i * 310, GY + 130 + (1 - b) * 950 - j, 1.32, 1.32 * (1 + j * .002), farmer(f[0], f[1], f[2], t > su ? .3 : -1)); });
    o += slab(t, s(6) - .1, ne + .1, ['रोज़ का थोक भाव', 'कौन बताता है?'], '#c8323c', '#fff', 170) + slab(t, ne + .12, su - .02, ['मुर्गी पालकों की', 'संस्था: NECC'], '#3d54b4', '#fff', 170);
    if (t > su) { const a = bounce(P(t, su, .5)), b = bounce(P(t, hu, .5)); o += at(300, 330, a, a, K('<rect x="-225" y="-120" width="450" height="240" rx="60" fill="#3f9a4d"/>') + flat('सुझाव', 0, 6, 104, '#fff') + `<path d="M-40 56L-10 86L50 34" stroke="#fff" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, -4); if (t > hu) o += at(780, 330, b, b, K('<rect x="-225" y="-120" width="450" height="240" rx="60" fill="#8b8794"/>') + flat('हुक्म', 0, 6, 104, '#fff') + `<path d="M-32 50L32 94M32 50L-32 94" stroke="#e2323a" stroke-width="22" stroke-linecap="round"/>`, 4); }
  } else if (t < s(8) - .1) { // the sum: 100 -> 1 -> 30
    const a1 = wd(7, 'भाग') - .3, a2 = wd(7, 'फिर') - .1, a3 = wd(7, 'पूरी') - .2; o += room('#ffe39a', '#6fc3c0', '#8edad3');
    const mini = (x, y, k, c = '#fbe6c8') => `<ellipse cx="${x}" cy="${y}" rx="${30 * k}" ry="${38 * k}" fill="${c}"/>`;
    if (t < a1) { let g = ''; const n = Math.floor(100 * P(t, s(7) - .1, 1)); for (let i = 0; i < n; i++) g += mini(130 + i % 10 * 91, 1386 - Math.floor(i / 10) * 86 - (i === n - 1 && n < 100 ? 30 : 0), 1); o += shade(540, 1440, 480) + K(g, 's'); }
    else if (t < a2) { const k = bounce(P(t, a1, .7)); o += shade(540, GY + 40, 220) + at(540, GY + 30, 1.9 * k, 1.9 * (2 - k), egg(t, 0, [0, -1])); }
    else { const k = bounce(P(t, a2, .7)), n = Math.floor(30 * P(t, a2 + .1, 1)); let g = '', c = ''; for (let i = 0; i < 30; i++) { const x = 200 + i % 6 * 136, y = 830 + Math.floor(i / 6) * 128; c += `<ellipse cx="${x}" cy="${y + 26}" rx="56" ry="38" fill="#7f6bb0"/>`; if (i < n) g += mini(x, y - (i === n - 1 && n < 30 ? 34 : 0), 1.45); }
      o += shade(540, 1450, 480) + at(540, 1100, k, k, `<g transform="translate(-540 -1100)">${K('<rect x="100" y="740" width="880" height="690" rx="64" fill="#9a86cc"/>') + c + K(g, 's')}</g>`); }
    o += slab(t, s(7) - .1, a1, ['भाव होता है', '100 अंडों का'], '#c8323c', '#fff', 180, 104) + slab(t, a1 + .02, a2, ['100 से भाग दो', '= 1 अंडे का भाव'], '#3d54b4', '#fff', 180, 96) + slab(t, a2 + .02, s(8) - .1, ['फिर 30 से गुणा', '= पूरी ट्रे का भाव'], '#1f8a7d', '#fff', 180, 96);
  } else if (t < s(11) - .15) { // proud, then the pan
    const pan = P(t, s(9) - .1, .9), fire = P(t, s(10) - .1, .4), proud = t < s(9); o += room(proud ? '#ffc6d3' : '#ffb27a', proud ? '#f7e08c' : '#c65a3a', proud ? '#fff0b0' : '#e07a4c');
    if (proud) for (let i = 0; i < 14; i++) { const y = ((i * 137 + t * 260) % 1100) + 380; o += K(`<rect x="${60 + i * 71}" y="${y}" width="24" height="36" rx="8" fill="${['#e2323a', '#3d54b4', '#3f9a4d', '#ffc83d'][i % 4]}" transform="rotate(${t * 160 + i * 40} ${72 + i * 71} ${y + 18})"/>`, 's'); }
    const shiver = fire ? Math.sin(t * 60) * 5 : 0, px = mix(1500, 540, bounce(pan)), hop = Math.sin(P(t, s(9) + .15, .6) * Math.PI) * 190, y = pan > 0 ? GY - 10 : GY + 40;
    o += shade(540, GY + 150, 420);
    if (pan > 0) { if (fire) for (let i = 0; i < 9; i++) { const f = 70 + 34 * Math.sin(t * 15 + i * 2.3); o += K(`<path d="M${200 + i * 85 - 44} ${GY + 170}C${200 + i * 85 - 50} ${GY + 110} ${200 + i * 85 - 8} ${GY + 120 - f * .5} ${200 + i * 85} ${GY + 90 - f}C${200 + i * 85 + 10} ${GY + 120 - f * .5} ${200 + i * 85 + 50} ${GY + 110} ${200 + i * 85 + 44} ${GY + 170}Z" fill="${i % 2 ? '#ff9a2e' : '#ff5a2a'}"/>`, 's'); }
      o += at(px, GY, 1, 1, K('<rect x="330" y="-14" width="420" height="50" rx="25" fill="#6b3f2a"/>', 's') + K('<ellipse rx="390" ry="104" cy="20" fill="#3a3a46"/>') + K('<ellipse rx="336" ry="72" cy="2" fill="#565664"/>', 's')); }
    o += at(540 + shiver, y - hop, 1.5, 1.5, egg(t, fire ? 1 : proud ? 2 : 0, fire ? [0, 1] : proud ? [0, -.3] : [1, .4], P(t, s(8) - .05, .5)), proud ? Math.sin(t * 6) * 5 : 0);
    if (fire) for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; o += `<path d="M${300 + i * 240} ${1240 - k * 260}q26 -34 0 -68t0 -68" stroke="#fff" stroke-width="18" fill="none" stroke-linecap="round" opacity="${(1 - k) * .6}"/>`; }
    o += slab(t, s(8) - .1, s(9) - .1, ['“हिसाब में', 'मैं पक्का!”'], '#fff1d8', '#7a2418', 180, 104) + slab(t, s(9) - .05, s(10) - .1, ['पक्का नहीं बेटा...', 'कच्चा।'], '#3d54b4', '#fff', 180, 104) + slab(t, s(10) - .05, s(11) - .15, ['“ये... तवा', 'क्यों गरम है?”'], '#fff1d8', '#7a2418', 180, 104);
  } else { // the calendar and the address
    const a = s(11) - .15, k = bounce(P(t, a, .7)), b = bounce(P(t, wd(11, 'पता') - .15, .6)); o += room('#bfe6d6', '#f0b87a', '#ffd09a');
    o += slab(t, a, 99, ['पिछले साल अंडा सबसे', 'सस्ता किस महीने था?'], '#c8323c', '#fff', 160, 78);
    ['मार्च', 'जुलाई', 'दिसंबर'].forEach((m, i) => { const on = Math.floor(t * 2.4) % 3 === i, r = bounce(P(t, a + .15 + i * .14, .6)), X = 205 + i * 335; o += at(X, 610 - (on ? 18 : 0), r, r, K(`<rect x="-148" y="-130" width="296" height="270" rx="40" fill="${on ? '#ffc83d' : '#fff8ea'}"/>`) + K(`<rect x="-148" y="-130" width="296" height="76" rx="36" fill="${['#3f9a4d', '#3d54b4', '#e8763a'][i]}"/>`, 's') + [-70, 70].map(x => K(`<rect x="${x - 9}" y="-158" width="18" height="60" rx="9" fill="#8b8794"/>`, 's')).join('') + flat(m, 0, 58, 68, '#5b1a1a') + (on ? flat('?', 100, -76, 60, '#fff') : ''), Math.sin(t * 3 + i) * 2); });
    if (t > wd(11, 'पता') - .15) o += shade(540, 1010, 460) + at(540, 890, b, b, K('<rect x="-478" y="-100" width="956" height="206" rx="64" fill="#3d54b4"/>') + K('<rect x="-446" y="-70" width="892" height="146" rx="44" fill="#fff8ea"/>', 's') + flat('taazabhav.com/20', 0, 34, 98, '#24327a', 700, 'font-family="Arial,sans-serif"'), Math.sin(t * 2.2));
    const run = (t - a) * 3.2, j = Math.abs(Math.sin(run * 2)) * 44; o += shade(540, GY + 66, 170 - j) + at(540, GY + 60 - j, 1.2 * (1 - j * .0012), 1.2 * (1 + j * .0012), egg(t, 0, [Math.sin(t * 1.3), -1]), Math.sin(run * 2) * 5);
    o += flat('NECC का भाव थोक का सुझाव है,', 540, 1580, 38, '#5b2a1a', 500) + flat('दुकान पर दाम अलग। पात्र काल्पनिक।', 540, 1632, 38, '#5b2a1a', 500);
  }
  return o;
}
