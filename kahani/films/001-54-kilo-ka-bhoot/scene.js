// "54 किलो का भूत": the whole film is a pure function of time, frame(t) -> SVG markup.
// 1080 x 1920, 44.8 seconds, cut to the recorded dialogue. Captions sit high so app buttons at the bottom never cover them.
const DUR = 44.8;
// Dialogue turns on the film clock: [start, end, speaker]. After turn 4 the film holds 2.4 s for the viewer's guess.
const TURNS = [[0,4.36,'R'],[4.36,9.04,'R'],[9.04,13.6,'B'],[13.6,18.4,'K'],[20.8,24.88,'K'],[24.88,32.16,'K'],[32.16,34.64,'B'],[34.64,39.92,'K'],[39.92,43.84,'R']];
// Word cues, seconds from the start of their scene
const K = { cut: 3.2, boast: 2.4, ask: 2.65, gram: 2.56, sixty: 3, money: 4.45, r1: 1.45, r2: 3.3, url: 1.7 };
// Loudness of the voice per 1/24 s (0..1), written by sound.py; drives the mouths.
const amp = (t, who) => { const k = TURNS.find(([a, b]) => t >= a && t < b); return k && k[2] === who ? ((typeof VOICE !== 'undefined' ? VOICE[Math.round(t * 24)] : Math.abs(Math.sin(t * 11))) || 0) : 0; };
const C = { ink:'#13261e', green:'#0f3a2b', deep:'#0a2a20', gold:'#f2c14e', cream:'#fbf3dc', red:'#d8432b',
  skin:'#a9683c', skin2:'#8f5530', jute:'#d9a963', jute2:'#b98643', white:'#ffffff' };

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const p = (t, a, d) => clamp((t - a) / d);
const ease = x => 1 - (1 - x) ** 3;
const back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const mix = (a, b, x) => a + (b - a) * x;
const inr = n => Math.round(n).toLocaleString('en-IN');
const g = (x, y, s, r, inner, o = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}">${inner}</g>`;
const txt = (x, y, size, fill, s, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" font-weight="800" ${extra}>${s}</text>`;

// Caption lines pop in one after another
function cap(t, start, lines, fill = C.ink, size = 92, y = 330, gap = .45) {
  return lines.map((l, i) => {
    const k = back(p(t, start + i * gap, 0.35));
    const [s, col] = Array.isArray(l) ? l : [l, fill];
    return k ? g(540, y + i * size * 1.28, k, 0, txt(0, 0, size, col, s)) : '';
  }).join('');
}

function sack(x, y, s = 1, r = 0, face = '') {
  return g(x, y, s, r, `
    <path d="M-88 0 C-112 -60 -104 -170 -70 -206 L70 -206 C104 -170 112 -60 88 0 Q0 18 -88 0Z" fill="${C.jute}"/>
    <path d="M30 -206 L70 -206 C104 -170 112 -60 88 0 Q58 8 24 10 C66 -50 62 -150 30 -206Z" fill="${C.jute2}"/>
    <path d="M-70 -206 Q-92 -236 -58 -240 L58 -240 Q92 -236 70 -206Z" fill="${C.jute2}"/>
    <path d="M-66 -206 H66" stroke="${C.cream}" stroke-width="8" stroke-dasharray="14 9"/>
    ${face}`);
}

function yard(t, night = 0) {
  const sky = night ? '#123c46' : '#ffd977', sky2 = night ? '#1f5c5f' : '#fff0bd';
  const ground = night ? '#3a4a3c' : '#d99b55', wall = night ? '#28514b' : '#f3b65a';
  return `
    <linearGradient id="sky${night}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="${sky2}"/></linearGradient>
    <rect width="1080" height="1920" fill="url(#sky${night})"/>
    <circle cx="${night ? 880 : 890}" cy="${760 + Math.sin(t * .6) * 6}" r="${night ? 74 : 96}" fill="${night ? '#fff4cf' : '#ff9f43'}"/>
    <path d="M0 1010 Q260 900 560 990 T1080 950 V1300 H0Z" fill="${night ? '#1b4a45' : '#a9b85a'}"/>
    <rect x="70" y="960" width="620" height="420" fill="${wall}"/>
    <path d="M30 970 L380 820 L730 970Z" fill="${night ? '#173a36' : '#b5482f'}"/>
    ${[0,1,2,3,4,5,6].map(i => `<path d="M${380} 820 L${60 + i * 107} 970" stroke="${night ? '#0f2c29' : '#8f3521'}" stroke-width="6"/>`).join('')}
    <rect x="150" y="1080" width="200" height="300" fill="${night ? '#173a36' : '#7c3f24'}"/>
    <rect x="420" y="1040" width="220" height="84" rx="10" fill="${C.green}"/>
    <text x="530" y="1098" font-size="50" font-weight="800" fill="${C.gold}" text-anchor="middle">अनाज मंडी</text>
    <path d="M0 1370 Q540 1330 1080 1370 V1920 H0Z" fill="${ground}"/>
    <path d="M0 1480 Q400 1440 1080 1500 V1530 Q500 1480 0 1520Z" fill="${night ? '#33412f' : '#c88743'}"/>`;
}

// One rig, two people. Origin is between the feet.
function person(t, o) {
  const { kaka = false, shock = 0, armL = 20, armR = -20, look = 0, item = '' } = o;
  const bob = Math.sin(t * 5 + (kaka ? 1 : 0)) * 5;
  const m = amp(t, kaka ? 'K' : 'R');
  const blink = (t + (kaka ? 1.1 : 0)) % 2.9 < 0.12 ? 0.1 : 1;
  const kurta = kaka ? '#f7f3e6' : '#2f7fb8', kurta2 = kaka ? '#dcd5bf' : '#22638f';
  const mouth = shock ? `<ellipse cx="${look}" cy="62" rx="20" ry="${15 + m * 26}" fill="#5a1e14"/>`
    : m > .06 ? `<ellipse cx="${look}" cy="60" rx="24" ry="${5 + m * 24}" fill="#5a1e14"/>`
    : `<path d="M${look - 24} 58 Q${look} 76 ${look + 24} 58" stroke="#5a1e14" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  const eye = x => `<g transform="translate(${x + look} -4) scale(1 ${blink})"><circle r="${shock ? 25 : 19}" fill="#fff"/><circle cx="${look * .25}" r="${shock ? 8 : 11}" fill="#1c130d"/></g>`;
  const arm = (x, a, it) => `<g transform="translate(${x} ${-388 + bob}) rotate(${a})">
      <path d="M0 0 V150" stroke="${x < 0 ? kurta : kurta2}" stroke-width="62" stroke-linecap="round"/>
      <circle cy="196" r="30" fill="${C.skin}"/>${it}</g>`;
  return `
    <ellipse cx="0" cy="8" rx="170" ry="24" fill="#000" opacity=".18"/>
    <path d="M-62 -150 L-70 -6 M62 -150 L70 -6" stroke="${kaka ? '#efe8d2' : '#fbf3dc'}" stroke-width="66"/>
    <path d="M-112 6 h72 M36 6 h74" stroke="#5b3420" stroke-width="26" stroke-linecap="round"/>
    <path d="M-104 ${-400 + bob} Q0 ${-446 + bob} 104 ${-400 + bob} L134 -120 Q0 -92 -134 -120Z" fill="${kurta}"/>
    <path d="M40 ${-428 + bob} Q84 ${-420 + bob} 104 ${-400 + bob} L134 -120 Q90 -106 52 -104Z" fill="${kurta2}"/>
    ${kaka ? `<path d="M-108 ${-396 + bob} Q0 ${-440 + bob} 108 ${-396 + bob} L122 -190 L46 -186 L0 ${-350 + bob} L-46 -186 L-122 -190Z" fill="#7a3a22"/>`
           : `<path d="M-90 ${-410 + bob} Q10 ${-330 + bob} 96 ${-404 + bob} L88 ${-368 + bob} Q0 ${-290 + bob} -98 ${-370 + bob}Z" fill="${C.red}"/>`}
    ${arm(-104, armL, '')}${arm(104, armR, item)}
    <g transform="translate(0 ${-532 + bob}) rotate(${shock ? Math.sin(t * 30) * 2 : Math.sin(t * 2.4) * 2})">
      <circle cx="-102" cy="6" r="24" fill="${C.skin2}"/><circle cx="102" cy="6" r="24" fill="${C.skin2}"/>
      <path d="M-100 -40 Q-108 116 0 122 Q108 116 100 -40Z" fill="${C.skin}"/>
      ${mouth}
      <path d="M${look - 62} 40 Q${look - 30} 14 ${look} 34 Q${look + 30} 14 ${look + 62} 40 Q${look + 30} 50 ${look} 44 Q${look - 30} 50 ${look - 62} 40Z" fill="${kaka ? '#f4f1ea' : '#1c130d'}"/>
      <ellipse cx="${look}" cy="20" rx="17" ry="14" fill="${C.skin2}"/>
      ${eye(-40)}${eye(40)}
      <path d="M${look - 64} ${shock ? -50 : -36} q24 -14 46 0 M${look + 18} ${shock ? -50 : -36} q24 -14 46 0" stroke="${kaka ? '#f4f1ea' : '#1c130d'}" stroke-width="11" fill="none" stroke-linecap="round"/>
      ${kaka ? `<g fill="none" stroke="#2b2b2b" stroke-width="7"><circle cx="${look - 40}" cy="-2" r="34"/><circle cx="${look + 40}" cy="-2" r="34"/><path d="M${look - 6} -4 h12"/></g>
        <path d="M-108 -46 Q-96 -130 0 -132 Q96 -130 108 -46 Q0 -76 -108 -46Z" fill="#fff"/><path d="M-108 -46 Q0 -76 108 -46 L106 -72 Q0 -100 -106 -72Z" fill="#ddd6c4"/>`
      : `<path d="M-116 -38 Q-134 -140 -20 -152 Q120 -158 118 -40 Q0 -84 -116 -38Z" fill="${C.red}"/>
        <path d="M-114 -56 Q-10 -140 112 -92 M-96 -104 Q10 -150 116 -58" stroke="#f0693f" stroke-width="16" fill="none"/>
        <path d="M104 -70 q56 20 40 96 q-30 -20 -48 -60Z" fill="${C.red}"/>`}
    </g>`;
}

function ghost(t, x, y, s, o = 1, sad = 0) {
  const w = i => Math.sin(t * 7 + i) * 14;
  return g(x, y + Math.sin(t * 3) * 22, s, Math.sin(t * 2.2) * 6, `
    <path d="M-150 150 C-170 -40 -130 -210 0 -214 C130 -210 170 -40 150 150 Q${112 + w(0)} 210 76 156 Q${36 + w(1)} 216 0 158 Q${-40 + w(2)} 216 -76 156 Q${-112 + w(3)} 210 -150 150Z" fill="#fff6dd"/>
    <path d="M52 -196 C130 -160 168 -30 150 150 Q${112 + w(0)} 210 76 156 C112 40 112 -110 52 -196Z" fill="#e2cf9f"/>
    <path d="M-66 -200 Q-100 -262 -40 -268 H40 Q100 -262 66 -200Z" fill="${C.jute}"/><path d="M-70 -202 H70" stroke="${C.jute2}" stroke-width="14"/>
    <ellipse cx="-50" cy="-70" rx="28" ry="36" fill="${C.ink}"/><ellipse cx="50" cy="-70" rx="28" ry="36" fill="${C.ink}"/>
    <circle cx="-42" cy="-82" r="9" fill="#fff"/><circle cx="58" cy="-82" r="9" fill="#fff"/>
    ${sad ? `<path d="M-46 26 Q0 -14 46 26" stroke="${C.ink}" stroke-width="13" fill="none" stroke-linecap="round"/>`
      : `<path d="M-62 -4 Q0 ${34 + amp(t, 'B') * 80} 62 -4Z" fill="${C.ink}"/>`}
    ${txt(0, 118, 74, C.red, '54 किलो')}`, o);
}

function slip(x, y, s, r, rows) {
  return g(x, y, s, r, `
    <rect x="-262" y="-292" width="540" height="620" fill="#000" opacity=".16"/>
    <path d="M-270 -300 H270 V300 ${[...Array(18)].map((_, i) => `l-15 ${i % 2 ? -18 : 18} l-15 0`).join(' ')} V-300Z" fill="#fffdf5"/>
    <rect x="-270" y="-300" width="540" height="96" fill="${C.green}"/>
    ${txt(0, -232, 54, C.gold, 'तौल पर्ची')}${rows}`);
}
const row = (y, a, b, col = C.ink, size = 50) => `<text x="-232" y="${y}" font-size="${size}" font-weight="500" fill="${col}">${a}</text><text x="232" y="${y}" font-size="${size + 4}" font-weight="800" fill="${col}" text-anchor="end">${b}</text>`;


// Camera: a slow push in, plus a shake that dies away after an impact
const cam = (inner, k = 1, sh = 0, t = 0) => `<g transform="translate(${540 + Math.sin(t * 71) * sh} ${1150 + Math.cos(t * 83) * sh}) scale(${k}) translate(-540 -1150)">${inner}</g>`;
const jolt = (u, at) => u < at ? 0 : 26 * Math.exp(-(u - at) * 7);

const scenes = [
  // 1. Hook: "अरे लुट गया रे!"
  [0, 4.36, (t, u) => cam(yard(t) +
    [[800, 1500, 1.15], [960, 1540, 1.2], [880, 1310, 1.1]].map(([x, y, k], i) => sack(x, y - (i === 2 && u > 2.6 ? Math.abs(Math.sin(u * 7)) * 34 : 0), k, 0, i === 2 && u > 1.6
      ? `<g transform="scale(1 ${(t * 1.3) % 1 < .1 ? .1 : 1})"><circle cx="-34" cy="-110" r="17" fill="${C.ink}"/><circle cx="34" cy="-110" r="17" fill="${C.ink}"/></g><path d="M-34 -70 Q0 -34 34 -70Z" fill="${C.ink}"/>` : '')).join('') +
    g(390, 1640 - Math.abs(Math.sin(u * 9)) * 26 * (u < 1.5), 1.32, 0, person(t, { shock: 1, armL: 150 + Math.sin(t * 14) * 6, armR: -150 - Math.sin(t * 14) * 6 })), mix(1.12, 1, ease(p(u, 0, .7))), jolt(u, 0), t) +
    (u < 1.5 ? cap(u, 0, [['अरे, लुट गया रे!', C.red]], C.ink, 116) : cap(u, 1.5, ['40 बोरी लाया था', ['54 किलो गायब!', C.red]], C.ink, 104, 330, 1.5))],

  // 2. The slip
  [4.36, 9.04, (t, u) => {
    const kg = mix(0, 20, ease(p(u, .3, 1.4))), hit = K.cut, st = back(p(u, hit, .25)), bad = u > hit;
    return cam(yard(t) + g(235, 1640, .98, 0, person(t, { shock: bad ? 1 : 0, look: 10, armL: bad ? 140 : 18, armR: bad ? -140 : -28 })) +
      slip(750, mix(2300, 1130, ease(p(u, .05, .5))), 1.1, Math.sin(t * 1.5) * 1.5,
        row(-120, 'बोरी', '40') + row(-34, 'कुल वज़न', kg.toFixed(2) + ' क्विं.') +
        `<path d="M-232 4 H232" stroke="#c9c2a8" stroke-width="4" stroke-dasharray="12 10"/>` +
        (st ? g(0, 120, mix(1.8, 1, st), -5, `<rect x="-236" y="-76" width="472" height="142" rx="14" fill="none" stroke="${C.red}" stroke-width="9"/>${txt(0, 26, 74, C.red, '− 60 किलो')}`, clamp(st)) : '') +
        (u > hit + .4 ? `<text x="0" y="248" font-size="42" font-weight="500" text-anchor="middle" fill="${C.ink}">“बोरी का वज़न” काटा</text>` : '')), 1, jolt(u, hit), t) +
      (!bad ? cap(u, .05, ['माल तुला', 'पूरे 20 क्विंटल']) : cap(u, hit, ['पर्ची में काट लिए', ['60 किलो!', C.red]]));
  }],

  // 3a. The ghost swoops in and steals the scene
  [9.04, 13.6, (t, u) => {
    const bolt = (u < .12 || (u > .25 && u < .33)) ? 1 : 0, a = u * 1.9;
    return cam(yard(t, 1) + g(270, 1650, 1.08, 0, person(t, { shock: 1, look: Math.sin(a) * 18, armL: 120 + Math.sin(t * 20) * 8, armR: -120 - Math.sin(t * 20) * 8 })) +
      [.22, .11].map((d, i) => ghost(t, 610 + Math.sin(a - d) * 250, 960 + Math.cos(a * 1.4 - d) * 120, 1.0, .16 + i * .1)).join('') +
      ghost(t, 610 + Math.sin(a) * 250, 960 + Math.cos(a * 1.4) * 120, mix(.1, 1.02, back(p(u, .1, .45)))), 1, jolt(u, .1), t) +
      cap(u, .3, u < K.boast ? [['हा हा हा!', C.gold]] : ['मैं हूँ', ['54 किलो का भूत!', C.gold]], C.cream, 108, 300) +
      (bolt ? `<rect width="1080" height="1920" fill="#fff" opacity=".75"/>` : '');
  }],

  // 3b. Kaka asks the viewer, then a silent countdown
  [13.6, 20.8, (t, u) => {
    const c = (u - 4.8) / .8, n = 3 - Math.floor(clamp(c, 0, 2.99)), ask = u > K.ask, enter = ease(p(u, 0, .45));
    return cam(yard(t, 1) + g(250, 1650, 1.02, 0, person(t, { shock: ask ? 0 : 1, look: 14, armL: 24, armR: -40 })) +
      g(mix(1300, 800, enter), 1650, 1.12, 0, person(t, { kaka: true, look: ask ? 0 : -14, armL: ask ? 100 : 60, armR: ask ? -26 : -150 })) +
      ghost(t, 520 + Math.sin(t * 1.6) * 230, 740, .7), mix(1, 1.05, p(u, 4.8, 2.4)), 0, t) +
      (!ask ? cap(u, .05, ['रुको रामलाल', ['भूत-वूत कुछ नहीं', C.gold]], C.cream, 104, 300, 1.1) : cap(u, K.ask, ['आप बताइए', ['चोर कौन है?', C.gold]], C.cream, 104, 300, .9)) +
      (c >= 0 ? g(540, 1330, mix(1.5, 1, ease(c % 1)), 0, `<circle r="104" fill="${C.red}"/>${txt(0, 50, 144, '#fff', n)}`) : '');
  }],

  // 4. Weigh one empty bag
  [20.8, 24.88, (t, u) => {
    const drop = ease(p(u, .5, .45)), gm = Math.round(150 * ease(p(u, 1, K.gram - 1)));
    return cam(`<rect x="-200" y="-200" width="1480" height="2300" fill="${C.gold}"/><circle cx="700" cy="1150" r="560" fill="#ffd977"/>` +
      g(250, 1600, 1.22, 0, person(t, { kaka: true, look: 14, armL: 16, armR: mix(-100, -52, drop) })) +
      `<path d="M-200 1590 H1280 V2200 H-200Z" fill="#7c3f24"/><path d="M-200 1590 H1280 V1614 H-200Z" fill="#9b5533"/>` +
      g(730, 1590, 1.1, 0, `<path d="M-200 0 L-172 -170 H172 L200 0Z" fill="${C.green}"/><path d="M96 0 L84 -170 H172 L200 0Z" fill="${C.deep}"/>
        <rect x="-136" y="-138" width="272" height="106" rx="12" fill="#06170f"/>${txt(0, -62, 70, '#7dff9a', gm + ' ग्राम')}
        <rect x="-222" y="-206" width="444" height="38" rx="12" fill="#dfe5df"/><rect x="-222" y="-184" width="444" height="16" rx="8" fill="#aab5ac"/>`) +
      g(730, mix(900, 1364, drop), 1.25, 0, `<path d="M-120 0 Q-138 -34 -98 -44 Q-30 -66 20 -48 Q92 -66 116 -34 Q132 -6 112 0Z" fill="${C.jute}"/><path d="M-98 -26 Q0 -8 104 -28" stroke="${C.jute2}" stroke-width="10" fill="none"/>`),
      mix(1, 1.16, ease(p(u, K.gram - .6, .7))), 0, t) +
      (u < K.gram ? cap(u, .05, ['एक खाली बोरी', 'काँटे पर रखो']) : cap(u, K.gram, ['सिर्फ़', ['150 ग्राम!', C.red]], C.ink, 116));
  }],

  // 5. The sum, and the ghost goes to jail
  [24.88, 34.64, (t, u) => {
    const b = ease(p(u, 1.1, .6)), a = ease(p(u, K.sixty, .6)), m0 = K.money, money = 3888 * ease(p(u, m0, 1.3)), jail = 7.28, bars = back(p(u, jail + .75, .35));
    const bar = (x, k, h, col, top, lab) => `<rect x="${x - 125}" y="${1330 - h * k}" width="250" height="${h * k}" rx="14" fill="${col}"/>${k > .6 ? txt(x, 1330 - h * k - 30, 84, C.cream, top) : ''}${txt(x, 1408, 54, C.cream, lab)}`;
    if (u >= jail) return cam(`<rect x="-200" y="-200" width="1480" height="2300" fill="${C.gold}"/><circle cx="540" cy="1080" r="470" fill="#ffd977"/>` +
      ghost(t, 540, 1080, 1.35, 1, 1) + g(540, mix(-300, 1080, bars), 1, 0, [-300, -180, -60, 60, 180, 300].map(x => `<rect x="${x - 17}" y="-420" width="34" height="850" rx="17" fill="#33433b"/><rect x="${x - 17}" y="-420" width="11" height="850" rx="5" fill="#607168"/>`).join('') + `<rect x="-350" y="-440" width="700" height="52" rx="16" fill="${C.ink}"/><rect x="-350" y="400" width="700" height="52" rx="16" fill="${C.ink}"/>`),
      1, jolt(u, jail + .95), t) + cap(u, jail + 1.1, [['पकड़ा गया!', C.red]], C.ink, 140, 390);
    return `<rect width="1080" height="1920" fill="${C.green}"/><path d="M0 1330 H1080" stroke="${C.gold}" stroke-width="8"/>` +
      bar(290, b, 62, C.gold, '6 किलो', 'असली वज़न') + bar(640, a, 620, C.red, '60 किलो', 'पर्ची में काटा') +
      ghost(t, 912, 1080, mix(.68, .48, p(u, m0, 1)), 1, u > K.sixty) +
      cap(u, .1, ['40 बोरी का हिसाब'], C.cream, 100, 330) +
      (u > m0 + .4 ? [...Array(12)].map((_, i) => { const f = (u - m0 - .4) * (1 + (i % 4) * .2); return `<circle cx="${540 + (i - 5.5) * 84}" cy="${1460 - 620 * f + 420 * f * f}" r="24" fill="#ffd34d" stroke="#c98a12" stroke-width="7"/>`; }).join('') : '') +
      (u > m0 - .2 ? g(540, 1600, back(p(u, m0 - .2, .4)), -2, `<rect x="-430" y="-128" width="860" height="236" rx="26" fill="${C.gold}"/>${txt(0, -36, 58, C.ink, '54 किलो × ₹72')}${txt(0, 78, 122, C.ink, '₹' + inr(money))}`) : '');
  }],

  // 6. The two rules
  [34.64, 39.92, (t, u) => {
    const tick = (y, st, l1, l2) => { const k = back(p(u, st, .35)); return k ? g(730, y, k * .92, 0, `<rect x="-350" y="-120" width="700" height="240" rx="28" fill="#fffdf5"/><circle cx="-262" r="54" fill="${C.green}"/><path d="M-288 2 l18 22 l36 -46" stroke="${C.gold}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="-180" y="-16" font-size="62" font-weight="800" fill="${C.ink}">${l1}</text><text x="-180" y="62" font-size="62" font-weight="800" fill="${C.ink}">${l2}</text>`) : ''; };
    return yard(t) + g(215, 1660, 1.12, 0, person(t, { kaka: true, look: 12, armL: 18, armR: -176 + Math.sin(t * 6) * 4 })) +
      tick(850, K.r1, 'पहले खाली बोरी', 'तुलवाओ') + tick(1140, K.r2, 'कटौती पर्ची पर', 'लिखवाओ') + cap(u, .05, ['काका के 2 नियम'], C.ink, 112, 380);
  }],

  // 7. End card
  [39.92, 44.81, (t, u) => `<rect width="1080" height="1920" fill="${C.green}"/><circle cx="540" cy="1360" r="520" fill="#164a38"/>` +
    g(330, 1560, 1.02, 0, person(t, { armL: 18, armR: -158 + Math.sin(t * 9) * 10 })) + g(760, 1560, 1.02, 0, person(t, { kaka: true, armL: 158 - Math.sin(t * 9) * 10, armR: -20 })) +
    cap(u, .05, ['आपकी पर्ची में', ['कितना कटा?', C.gold]], C.cream, 118, 340) +
    g(540, 690, back(p(u, K.url, .4)) * (1 + Math.sin(t * 6) * .015), 0, `<rect x="-450" y="-86" width="900" height="150" rx="75" fill="${C.gold}"/>${txt(0, 12, 62, C.ink, 'taazabhav.com/mandi-hisab')}`) +
    `<text x="540" y="1700" font-size="36" font-weight="500" fill="${C.cream}" text-anchor="middle">पात्र काल्पनिक, हिसाब उदाहरण के लिए</text>`],
];

function frame(t) {
  t = clamp(t, 0, DUR);
  const s = scenes.find(([a, b]) => t >= a && t < b) || scenes.at(-1);
  const flash = 1 - p(t, s[0], .16);
  return s[2](t, t - s[0]) + (flash > 0 && s[0] > 0 ? `<rect width="1080" height="1920" fill="${C.cream}" opacity="${flash * .8}"/>` : '');
}
