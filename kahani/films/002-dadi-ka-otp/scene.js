// "दादी का OTP": a comic book that moves. frame(t) -> SVG markup, 1080 x 1920.
// Drawn "on twos" (12 poses a second): panels slam, poses snap, nothing glides.
const DUR = 38.4, POSE = 12;
// Film clock = voice clock + 0.9 (the ring), + 1.2 more after the last digit (the viewer's moment to spot the number)
const TURNS = [[.9,4.74,'T'],[4.74,7.16,'D'],[7.16,10.58,'T'],[10.58,13.78,'D'],[13.78,15.94,'T'],[15.94,17.7,'D'],[18.9,22.42,'T'],[22.42,33.94,'D'],[33.94,37.14,'D']];
const amp = (t, who) => { const k = TURNS.find(([a, b]) => t >= a && t < b); if (!k || k[2] !== who) return 0; const i = Math.round(t * 24); return typeof VOICE === 'undefined' ? Math.abs(Math.sin(t * 9)) : Math.max(VOICE[i] || 0, VOICE[i + 1] || 0); };

const C = { ink:'#17101f', paper:'#fff6e3', pink:'#ff2e7e', cyan:'#16c3e8', yel:'#ffd91a', org:'#ff7a1a', vio:'#5b2bd6', night:'#23124f', white:'#fff', red:'#f0202d' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const p = (t, a, d) => clamp((t - a) / d), mix = (a, b, x) => a + (b - a) * x;
const slam = (t, a, d = .25) => { const x = p(t, a, d); return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 3.2 * (x - 1) ** 3 + 2.2 * (x - 1) ** 2; };
const g = (x, y, s, r, inner, o = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}">${inner}</g>`;
const O = (w = 11) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
// Lettering: ink outline behind the fill
const T = (x, y, size, s, fill = C.ink, line = 0, lc = C.ink) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}" ${line ? `stroke="${lc}" stroke-width="${line}" stroke-linejoin="round" paint-order="stroke"` : ''}>${s}</text>`;

// Halftone that fades out from one edge
function dots(x, y, w, h, col, up = 0, step = 44, max = 26) {
  let s = ''; const n = Math.ceil(h / (step / 2));
  for (let r = 0; r <= n; r++) { const k = up ? r / n : 1 - r / n, R = max * k; if (R < 2) continue;
    for (let c = 0; c <= w / step + 1; c++) s += `<circle cx="${(x + c * step + (r % 2) * step / 2).toFixed(0)}" cy="${(y + r * step / 2).toFixed(0)}" r="${R.toFixed(1)}"/>`; }
  return `<g fill="${col}">${s}</g>`;
}
const rays = (cx, cy, a, b, turn = 0, n = 18) => `<rect x="-400" y="-400" width="1880" height="2720" fill="${a}"/><g fill="${b}">${[...Array(n)].map((_, i) => { const q = 2 * Math.PI / n, u = i * q + turn, R = 2600; return `<path d="M${cx} ${cy} L${cx + Math.cos(u) * R} ${cy + Math.sin(u) * R} L${cx + Math.cos(u + q / 2) * R} ${cy + Math.sin(u + q / 2) * R}Z"/>`; }).join('')}</g>`;
// Speed lines rushing to a point, redrawn on every pose
const speed = (cx, cy, k, col = C.ink, r0 = 520) => `<g fill="${col}">${[...Array(46)].map((_, i) => { const u = (i + rnd(i + k * 53)) / 46 * 6.283, a = r0 + rnd(i * 3 + k) * 260, w = .008 + rnd(i + k * 7) * .016; return `<path d="M${cx + Math.cos(u) * a} ${cy + Math.sin(u) * a} L${cx + Math.cos(u - w) * 1900} ${cy + Math.sin(u - w) * 1900} L${cx + Math.cos(u + w) * 1900} ${cy + Math.sin(u + w) * 1900}Z"/>`; }).join('')}</g>`;
const star = (r1, r2, n, seed = 0) => 'M' + [...Array(n * 2)].map((_, i) => { const u = i / n * Math.PI, r = i % 2 ? r2 : r1 * (.86 + rnd(i + seed) * .28); return `${(Math.cos(u) * r).toFixed(0)} ${(Math.sin(u) * r * .74).toFixed(0)}`; }).join('L') + 'Z';
const boom = (x, y, k, r, s, size, fill = C.yel, inner = C.red, seed = 0) => k ? g(x, y, k, r, `<path d="${star(size * 2.1, size * 1.35, 13, seed)}" transform="translate(14 18)" fill="${C.ink}"/><path d="${star(size * 2.1, size * 1.35, 13, seed)}" fill="${fill}" ${O(12)}/>${T(0, size * .3, size, s, inner, 20, C.white)}`) : '';

// Speech bubble; each line lands on its own word. lines: [text, time, colour?, size?]
function bubble(t, x, y, w, lines, tail, o = {}) {
  const st = lines[0][1], k = slam(t, st - .04, .25); if (!k) return '';
  const h = lines.reduce((a, l) => a + (l[3] || 92) * 1.16, 0) + 74, [tx, ty] = tail, up = ty < 0, by = up ? -h / 2 : h / 2;
  const jag = o.jag, L = -w / 2, R = w / 2, U = -h / 2, B = h / 2;
  const box = jag ? (() => { let d = `M${L} ${U}`; const e = (x1, y1, x2, y2, n, nx, ny) => { for (let i = 1; i <= n; i++) { const f = i / n, m = (i - .5) / n; d += `L${mix(x1, x2, m) + nx * 30} ${mix(y1, y2, m) + ny * 30}L${mix(x1, x2, f)} ${mix(y1, y2, f)}`; } }; e(L, U, R, U, 11, 0, -1); e(R, U, R, B, 4, 1, 0); e(R, B, L, B, 11, 0, 1); e(L, B, L, U, 4, -1, 0); return d + 'Z'; })()
    : `M${L + 80} ${U}H${R - 80}Q${R} ${U} ${R} ${U + 80}V${B - 80}Q${R} ${B} ${R - 80} ${B}H${L + 80}Q${L} ${B} ${L} ${B - 80}V${U + 80}Q${L} ${U} ${L + 80} ${U}Z`;
  const bx = clamp(tx, L + 130, R - 130), tl = `M${bx - 46} ${by + (up ? 8 : -8)}L${tx} ${ty}L${bx + 46} ${by + (up ? 8 : -8)}Z`;
  let yy = U + 37;
  return g(x, y, k, o.r || 0, `<g transform="translate(12 16)" fill="${C.ink}"><path d="${box}"/><path d="${tl}"/></g><path d="${tl}" fill="${o.fill || C.white}" ${O(20)}/><path d="${box}" fill="${o.fill || C.white}" ${O(11)}/><path d="${tl}" fill="${o.fill || C.white}"/>` +
    lines.map(([s, at, col, size = 92]) => { yy += size * 1.16; const q = slam(t, at, .2); return q ? g(0, yy - size * .5, q, 0, T(0, size * .24, size, s, col || C.ink)) : ''; }).join(''));
}
const tag = (x, y, s, r = -3, fill = C.yel, k = 1) => { const w = [...s.replace(/[\u093a-\u094f\u0900-\u0903]/g, '')].length * 27 + 80; return k ? g(x, y, k, r, `<rect x="${-w / 2 + 8}" y="-36" width="${w}" height="84" fill="${C.ink}"/><rect x="${-w / 2}" y="-46" width="${w}" height="84" fill="${fill}" ${O(8)}/>${T(0, 14, 52, s)}`) : ''; };

const phone = (r = 0) => `<g transform="rotate(${r})"><rect x="-46" y="-120" width="92" height="220" rx="16" fill="#2b2b3d" ${O(10)}/><rect x="-30" y="-98" width="60" height="64" fill="${C.cyan}"/><g fill="#fff">${[0,1,2].map(a => [0,1,2].map(b => `<rect x="${-31 + a * 23}" y="${-14 + b * 28}" width="16" height="18" rx="4"/>`).join('')).join('')}</g></g>`;
const mouth = (x, y, w, a, laugh = 0) => { const h = laugh ? 46 + a * 62 : a > .08 ? 14 + a * 66 : 0;
  return h ? `<path d="M${x - w} ${y} Q${x} ${y + 16} ${x + w} ${y} Q${x + w * .8} ${y + h * 1.25} ${x} ${y + h * 1.3} Q${x - w * .8} ${y + h * 1.25} ${x - w} ${y}Z" fill="#7a1022" ${O(9)}/><path d="M${x - w * .7} ${y + 8} Q${x} ${y + 22} ${x + w * .7} ${y + 8} L${x + w * .6} ${y + 24} Q${x} ${y + 36} ${x - w * .6} ${y + 24}Z" fill="#fff"/>` + (h > 44 ? `<ellipse cx="${x}" cy="${y + h * 1.02}" rx="${w * .42}" ry="${h * .2}" fill="${C.pink}"/>` : '') : ''; };

// दादी. Origin at the middle of the face. eyes: open | star | wink | happy | shades
function dadi(t, o = {}) {
  const { eyes = 'open', laugh = 0, tilt = 0, call = 1, drop = 1, arm = '' } = o, a = amp(t, 'D'), skin = '#d18a58', sh = '#a9623a';
  const blink = eyes === 'open' && t % 2.6 < .1, by = laugh ? Math.abs(Math.sin(t * 19)) * -26 : a * -9;
  const eye = x => eyes === 'star' ? `<path d="${star(56, 24, 5, 2)}" transform="translate(${x} -34) rotate(${t * 90}) scale(1 1.3)" fill="${C.yel}" ${O(8)}/>`
    : eyes === 'happy' || blink || (eyes === 'wink' && x > 0) ? `<path d="M${x - 40} -24 Q${x} ${blink ? -14 : -70} ${x + 40} -24" fill="none" ${O(13)}/>`
    : `<ellipse cx="${x}" cy="-34" rx="40" ry="44" fill="#fff" ${O(9)}/><circle cx="${x + (o.look || 0)}" cy="-30" r="19" fill="${C.ink}"/><circle cx="${x + (o.look || 0) + 7}" cy="-38" r="7" fill="#fff"/>`;
  return `<g transform="translate(0 ${by}) rotate(${tilt})">
    <path d="M-470 760 Q-450 330 -190 250 L190 250 Q450 330 470 760Z" fill="${C.pink}" ${O(13)}/>
    <path d="M-250 -60 Q-262 -310 0 -322 Q262 -310 250 -60 Q276 190 330 330 L140 420 L-140 420 L-330 330 Q-276 190 -250 -60Z" fill="${C.pink}" ${O(13)}/>
    <path d="M196 -214 Q240 -150 236 -40 Q262 190 318 322 L214 366 Q226 120 196 -214Z" fill="#c4145a"/>
    <path d="M-216 60 Q-150 380 40 470 L-20 760 L-130 760 Q-140 520 -300 330Z" fill="${C.yel}" ${O(9)}/>
    <g fill="${C.red}">${[0,1,2,3,4,5].map(i => `<circle cx="${-222 + i * 34 + (i > 3 ? (i - 3) * -18 : 0)}" cy="${250 + i * 62}" r="15"/>`).join('')}</g>
    <path d="M-84 190 L-84 290 Q0 350 84 290 L84 190Z" fill="${sh}" ${O(10)}/>
    <path d="M-206 -50 Q-214 -262 0 -270 Q214 -262 206 -50 Q160 -196 0 -214 Q-160 -196 -206 -50Z" fill="#f1edf4" ${O(10)}/>
    <path d="M-190 -60 Q-196 -214 0 -222 Q196 -214 190 -60 Q204 226 0 244 Q-204 226 -190 -60Z" fill="${skin}" ${O(12)}/>
    <path d="M112 -190 Q196 -150 184 -40 Q196 214 20 238 Q150 170 134 0 Q136 -120 112 -190Z" fill="${sh}" opacity=".5"/>
    <path d="M0 -226 Q-128 -214 -186 -70 Q-150 -168 0 -186 Q150 -168 186 -70 Q128 -214 0 -226Z" fill="#f1edf4" ${O(8)}/>
    <circle cx="0" cy="-122" r="21" fill="${C.red}" ${O(7)}/>
    <path d="M-70 -148 q34 -12 48 -2 M22 -150 q26 -10 48 2 M-164 6 q14 14 30 12 M164 6 q-14 14 -30 12 M-122 66 q-14 34 4 62 M122 66 q14 34 -4 62" fill="none" ${O(6)}/>
    ${eye(-82)}${eye(82)}
    <path d="M-132 ${laugh ? -116 : -100} q48 -34 90 -6 M42 ${laugh ? -122 : -106} q44 -28 90 6" fill="none" stroke="#f1edf4" stroke-width="17" stroke-linecap="round"/>
    <path d="M-20 -14 Q-54 52 -4 56 Q46 52 20 -14" fill="${skin}" ${O(8)}/><circle cx="40" cy="56" r="25" fill="none" stroke="${C.yel}" stroke-width="9"/>
    ${mouth(0, 104, 68, a, laugh) || `<path d="M-62 112 Q0 166 62 112" fill="none" ${O(11)}/>`}
    <circle cx="-196" cy="92" r="19" fill="${C.yel}" ${O(7)}/><circle cx="196" cy="92" r="19" fill="${C.yel}" ${O(7)}/>
    ${eyes === 'shades' ? `<g transform="translate(0 ${mix(-760, 0, drop)})"><path d="M-172 -84 H172 V-52 L156 14 Q146 30 122 30 H58 Q38 30 30 12 L14 -40 H-14 L-30 12 Q-38 30 -58 30 H-122 Q-146 30 -156 14 L-172 -52Z" fill="${C.ink}" stroke="#fff" stroke-width="6"/><path d="M-140 -62 l44 0 l-40 66z M54 -62 l44 0 l-40 66z" fill="${C.cyan}" opacity=".8"/></g>` : ''}
    ${call ? `<path d="M330 640 Q330 380 226 200" fill="none" stroke="${C.ink}" stroke-width="124" stroke-linecap="round"/><path d="M330 640 Q330 380 226 200" fill="none" stroke="${skin}" stroke-width="102" stroke-linecap="round"/><path d="M352 470 q-46 24 -98 12 M348 430 q-46 24 -102 12" stroke="${C.red}" stroke-width="17" fill="none"/>${g(214, 60, 1.15, 10, phone())}<path d="M184 128 h78 M186 162 h78 M192 194 h68" stroke="${C.ink}" stroke-width="42" stroke-linecap="round"/><path d="M184 128 h78 M186 162 h78 M192 194 h68" stroke="${skin}" stroke-width="26" stroke-linecap="round"/>` : ''}${arm}</g>`;
}

// ठग. mood: sly | greedy | puzzled | panic
function thag(t, o = {}) {
  const { mood = 'sly', tilt = 0 } = o, a = amp(t, 'T'), skin = '#c98f62', sh = '#8d5638', pan = mood === 'panic', by = pan ? 0 : a * -10, sx = pan ? (rnd(Math.floor(t * 12)) - .5) * 30 : 0;
  const eye = (x, f) => pan ? `<circle cx="${x}" cy="-40" r="58" fill="#fff" ${O(10)}/><circle cx="${x}" cy="-36" r="10" fill="${C.ink}"/>`
    : `<ellipse cx="${x}" cy="-30" rx="46" ry="${mood === 'puzzled' ? 44 : 32}" fill="#fff" ${O(9)}/><circle cx="${x + (o.look || 0)}" cy="-24" r="17" fill="${C.ink}"/>${mood === 'puzzled' ? '' : `<path d="M${x - 54} ${-52 + f * 12} L${x + 54} ${-52 - f * 12} L${x + 50} -82 L${x - 50} -82Z" fill="${skin}"/><path d="M${x - 50} ${-50 + f * 12} L${x + 50} ${-50 - f * 12}" ${O(10)}/>`}`;
  return `<g transform="translate(${sx} ${by}) rotate(${tilt})">
    <path d="M-480 760 Q-440 340 -210 270 L210 270 Q440 340 480 760Z" fill="${C.vio}" ${O(13)}/>
    <path d="M-262 40 Q-300 -330 0 -350 Q300 -330 262 40 Q262 250 170 350 L-170 350 Q-262 250 -262 40Z" fill="${C.vio}" ${O(13)}/>
    <path d="M150 -300 Q296 -220 258 40 Q258 240 170 340 L80 340 Q236 180 214 -40 Q214 -200 150 -300Z" fill="#3a1799"/>
    <path d="M-214 30 Q-236 -262 0 -272 Q236 -262 214 30 Q200 250 0 310 Q-200 250 -214 30Z" fill="${C.night}"/>
    <path d="M-176 -90 Q-168 -204 0 -208 Q168 -204 176 -90 L168 60 Q150 170 40 262 Q0 286 -40 262 Q-150 170 -168 60Z" fill="${skin}" ${O(12)}/>
    <path d="M110 -186 Q172 -160 172 -90 L164 60 Q148 168 36 256 Q124 120 116 0Z" fill="${sh}" opacity=".6"/>
    <path d="M-184 -70 L-170 -190 L-120 -160 L-90 -232 L-40 -176 L0 -246 L44 -178 L96 -230 L118 -158 L172 -188 L184 -70 Q120 -140 0 -136 Q-120 -140 -184 -70Z" fill="${C.ink}" ${pan ? 'transform="translate(0 -44)"' : ''}/>
    ${eye(-74, -1)}${eye(74, 1)}
    <path d="${pan ? 'M-130 -126 q50 -44 96 -20 M34 -146 q50 -24 96 20' : mood === 'puzzled' ? 'M-124 -70 L-30 -88 M34 -128 q46 -30 92 6' : 'M-138 -108 L-30 -70 M30 -70 L138 -108'}" fill="none" ${O(18)}/>
    <path d="M-8 -20 L-34 48 L14 54" fill="none" ${O(10)}/>
    ${pan ? `<ellipse cx="0" cy="146" rx="62" ry="${44 + a * 44}" fill="#7a1022" ${O(10)}/><path d="M-46 118 Q0 98 46 118 L40 132 H-40Z" fill="#fff"/>`
      : mouth(4, 106, 78, a, mood === 'greedy') || (mood === 'puzzled' ? `<path d="M-46 132 q24 -24 46 0 t46 0" fill="none" ${O(11)}/>` : `<path d="M-70 110 Q20 156 96 92" fill="none" ${O(11)}/>`)}
    ${mood !== 'panic' ? `<path d="M-72 88 Q-30 66 0 82 Q30 66 76 88" fill="none" ${O(13)}/>` : ''}<path d="M-20 232 L0 292 L20 232Z" fill="${C.ink}"/>
    <path d="M-196 -30 Q-216 -290 0 -300 Q216 -290 196 -30" fill="none" stroke="${C.ink}" stroke-width="34"/><path d="M-196 -30 Q-216 -290 0 -300 Q216 -290 196 -30" fill="none" stroke="${C.cyan}" stroke-width="14"/>
    <rect x="-236" y="-60" width="66" height="122" rx="26" fill="${C.cyan}" ${O(10)}/><rect x="170" y="-60" width="66" height="122" rx="26" fill="${C.cyan}" ${O(10)}/>
    <path d="M-204 60 Q-196 176 -96 172" fill="none" ${O(12)}/><ellipse cx="-92" cy="172" rx="26" ry="18" fill="${C.ink}"/>
    ${pan || mood === 'puzzled' ? [[-150, -190], [160, -140], [-186, 60]].slice(0, pan ? 3 : 1).map(([x, y], i) => { const d = ((t * 2.4 + i * .37) % 1); return `<path d="M${x} ${y + d * 90} q-26 40 0 54 q26 -14 0 -54Z" fill="#9fe8ff" ${O(7)}/>`; }).join('') : ''}</g>`;
}
// A comic panel: clip, content, thick frame
let clipN = 0;
const panel = (pts, inner, k = 1, dx = 0, dy = 0) => { const id = 'c' + clipN++; return `<g transform="translate(${dx * (1 - k)} ${dy * (1 - k)})"><clipPath id="${id}"><path d="${pts}"/></clipPath><g clip-path="url(#${id})">${inner}</g><path d="${pts}" fill="none" ${O(18)}/></g>`; };
const page = `<rect width="1080" height="1920" fill="${C.paper}"/>`;
const shake = (t, at, inner, z = 34) => { const u = t - at, k = u < 0 ? 0 : z * Math.exp(-u * 6), i = Math.floor(t * POSE); return `<g transform="translate(${(rnd(i) - .5) * 2 * k} ${(rnd(i + 9) - .5) * 2 * k})">${inner}</g>`; };
const lair = t => `<rect x="-60" y="-60" width="1200" height="2040" fill="${C.night}"/>${dots(-40, -40, 1160, 900, '#38207a')}${dots(-40, 1200, 1160, 760, C.pink, 1, 44, 22)}`;
const home = `<rect x="-60" y="-60" width="1200" height="2040" fill="${C.cyan}"/>${dots(-40, 1000, 1160, 940, C.yel, 1)}${dots(-40, -40, 1160, 620, '#0d9cc4')}`;

const scenes = [
  // 0. The phone rings
  [0, .9, (t, u, i) => shake(u, 0, rays(540, 1000, C.pink, '#ff5c9b', i * .09) + dots(-20, 1200, 1120, 760, C.yel, 1) +
    g(540, 1080, 1, (i % 2 ? 9 : -9), g(0, 0, 3.5, 0, phone()) + T(0, -240, 64, 'अनजान') + T(0, -166, 64, 'नंबर')) + boom(300, 520, slam(u, 0), -12, 'ट्रिंग!', 190, C.yel, C.red, i % 2) + boom(790, 1560, slam(u, .3), 9, 'ट्रिंग!', 130, C.white, C.pink, i % 2 + 4), 60)],

  // 1. "बधाई हो अम्मा!"
  [.9, 4.74, (t, u) => shake(u, 0, lair(t) + g(560, 1230, 1.42, -4, thag(t, { mood: 'sly', look: u > 1.4 ? 14 : -10 })) + tag(230, 1770, 'उधर... एक ठग', -4, C.yel, slam(u, .25)) +
    (u < 1.4 ? bubble(u, 540, 400, 900, [['बधाई हो', .02, C.ink, 124], ['अम्मा!', .5, C.pink, 150]], [60, 330])
      : bubble(u, 540, 400, 930, [['आपका 2 लाख का', 1.4, C.ink, 104], ['लोन माफ़!', 2.25, C.red, 168]], [60, 330], { jag: 1 })))],

  // 2. "हाय राम!"
  [4.74, 7.16, (t, u, i) => shake(u, 0, rays(540, 1240, C.yel, C.org, i * .03) + dots(-20, 1300, 1120, 640, C.pink, 1, 44, 20) + g(520, 1230, 1.42, 4, dadi(t, { eyes: 'star' })) +
    bubble(u, 540, 400, 880, [['हाय राम!', .02, C.pink, 160], ['सच में बेटा?', .5, C.ink, 112]], [-40, 330]) + tag(800, 1770, 'इधर... दादी', 4, C.cyan, slam(u, .2)))],

  // 3. The grab: a hand bursts out of the phone
  [7.16, 10.58, (t, u, i) => { const h = slam(u, .55, .3), gr = Math.sin(t * 16) * 12; return shake(u, .5, rays(540, 1100, C.red, '#c40f2a', 0) + speed(540, 1150, i % 5, C.ink, 640) +
    g(540, 1230, 1, 0, `<rect x="-330" y="-560" width="660" height="1200" rx="70" fill="#2b2b3d" ${O(18)}/>`) +
    panel('M250 750 H830 V1650 H250Z', lair(t) + g(540, 1120, 1.02, 0, thag(t, { mood: 'greedy' })), 1) +
    (h ? g(760, 1740, h * 1.2, gr * .4, `<path d="M-100 330 L-84 40 Q-190 -30 -206 -110 Q-190 -150 -150 -120 L-96 -60 L-118 -250 Q-96 -296 -62 -254 L-34 -96 L-22 -290 Q8 -330 34 -286 L36 -96 L72 -262 Q106 -292 124 -246 L102 -70 L150 -170 Q186 -186 190 -140 Q176 10 92 80 L104 330Z" fill="#c98f62" ${O(13)}/><path d="M-120 200 H124 V420 H-120Z" fill="${C.vio}" ${O(13)}/>`) : '') +
    bubble(u, 540, 360, 940, [['बस OTP', .1, C.red, 170], ['जल्दी बताओ!', 2.3, C.ink, 116]], [60, 300], { jag: 1 })); }],

  // 4. Split screen, digit by digit; then the viewer gets a beat to spot the number
  [10.58, 18.9, (t, u, i) => { const at = [11.96, 12.98, 15.94, 16.81], done = t > 17.7, who = t > 13.78 && t < 15.94;
    const k = slam(u, 0, .3);
    return shake(t, at.findLast(x => t >= x) ?? 99, page + panel('M24 24 H1056 V760 L24 900Z', home + g(540, 480, 1.0, -3, dadi(t, { eyes: done ? 'wink' : t > 15.9 ? 'wink' : 'open', look: -8 })), k, -1100) +
      panel('M24 1180 L1056 1040 V1896 H24Z', lair(t) + g(540, 1520, .98, 3, thag(t, { mood: done ? 'puzzled' : 'greedy', look: 0 })), k, 1100) +
      `<path d="M-20 900 L1100 750 V1060 L-20 1210Z" fill="${done ? C.yel : C.pink}" ${O(16)}/>` +
      ['1', '9', '3', '0'].map((d, j) => { const q = slam(t, at[j], .22), x = 180 + j * 240, y = 1012 - j * 32; return g(x, y, 1, -7.6, `<rect x="-88" y="-108" width="192" height="222" rx="22" fill="${C.ink}"/><rect x="-98" y="-120" width="192" height="222" rx="22" fill="${C.white}" ${O(11)}/>${q ? g(-2, 0, q * (done && Math.floor(t * 6) % 4 === j ? 1.16 : 1), 0, T(0, 62, 190, d, done ? C.red : C.vio)) : T(0, 40, 90, '?', '#cbbfd8')}`); }).join('') +
      (u < 1.3 ? bubble(t, 330, 170, 560, [['लिखो बेटा...', 10.62, C.ink, 92]], [160, 150]) : '') + (who ? bubble(t, 300, 1330, 500, [['हाँ हाँ... 1, 9...', 13.8, C.ink, 70]], [120, 130]) : '') +
      (done ? g(540, 1740, slam(t, 17.75), -4, `<rect x="-342" y="-92" width="700" height="200" fill="${C.ink}"/><rect x="-356" y="-108" width="700" height="200" fill="${C.white}" ${O(13)}/>${T(-6, 44, 150, 'पहचाना?', C.pink)}`) : ''), 22); }],

  // 5. The penny drops
  [18.9, 22.42, (t, u, i) => { const pan = u > 1.4; return !pan ? lair(t) + g(540, 1240, mix(1.3, 1.5, p(u, 0, 1.4)), 6, thag(t, { mood: 'puzzled', look: 10 })) + bubble(u, 540, 390, 700, [['1930...?', .05, C.vio, 180]], [60, 320]) + [0, 1, 2].map(j => g(180 + j * 350, 760 + (j % 2) * 120, slam(u, .2 + j * .2), -14 + j * 14, T(0, 0, 200, '?', C.yel, 26))).join('')
    : shake(u, 1.4, rays(540, 1240, C.yel, C.white, i * .2, 22) + speed(540, 1240, i % 5, C.red, 640) + g(540, 1270, 1.36, 0, thag(t, { mood: 'panic' })) +
      (u < 1.95 ? boom(540, 400, slam(u, 1.4), -7, 'अरे!!', 290, C.red, C.ink, 5) : bubble(u, 540, 390, 950, [['ये तो साइबर', 1.95, C.ink, 122], ['हेल्पलाइन है!', 2.35, C.red, 146]], [60, 320], { jag: 1 })), 60); }],

  // 6. Shades on
  [22.42, 26.42, (t, u, i) => { const d = p(u, 1.0, .5), on = u > 1.5; return shake(u, 1.5, rays(540, 1240, on ? C.pink : C.cyan, on ? C.vio : '#0d9cc4', on ? i * .06 : 0) + dots(-20, 1260, 1120, 700, C.yel, 1, 44, 22) + (on ? [...Array(14)].map((_, j) => { const y = (rnd(j) * 1900 + (t * (300 + rnd(j + 5) * 300))) % 2000; return `<rect x="${rnd(j + 20) * 1040}" y="${y}" width="44" height="26" transform="rotate(${(t * 200 + j * 40) % 360} ${rnd(j + 20) * 1040 + 22} ${y + 13})" fill="${[C.yel, C.cyan, C.white][j % 3]}" ${O(6)}/>`; }).join('') : '') +
    g(540, 1250, 1.42, on ? -5 : 3, dadi(t, { eyes: u < .95 ? 'happy' : 'shades', drop: d, laugh: u < 1.6 ? 1 : 0, call: 1 })) +
    (u < 1.6 ? bubble(u, 540, 380, 760, [['हाँ बेटा!', .02, C.pink, 170]], [-40, 320]) : bubble(u, 540, 390, 960, [['लोन तो मैंने', 1.62, C.ink, 116], ['कभी लिया ही नहीं!', 2.5, C.red, 122]], [-40, 330])), 26); }],

  // 7. The lesson: slipper, then the number
  [26.42, 33.94, (t, u, i) => { const hit = 3.38, a = u < 4.4, sw = p(u, hit - .3, .3), h = u > hit;
    if (a) return shake(u, hit, page + panel('M24 24 H1056 V800 L24 700Z', home + dots(0, 0, 1080, 700, C.pink, 0, 44, 20) + T(540, 180, 104, 'याद रखो!', C.yel, 26) + (u > .98 ? T(540, 350, 100, 'माफ़ी के नाम पर', C.white, 24) : '') + (u > 1.7 ? g(540, 500, slam(u, 1.7), 0, T(0, 40, 140, 'OTP या फ़ीस?', C.white, 30, C.red)) : '')) +
      panel('M24 740 L1056 840 V1896 H24Z', rays(540, 1400, h ? C.yel : C.night, h ? C.org : '#38207a', 0) + g(500 + (h ? -60 : 0), 1440, 1.12, h ? -22 : 0, thag(t, { mood: h ? 'panic' : 'greedy', look: 14 })) +
        g(mix(1240, 700, sw), mix(980, 1330, sw), 1.5, mix(70, -30, sw), `<path d="M-190 34 Q-214 -40 -120 -52 Q0 -30 110 -56 Q206 -50 196 20 Q180 60 80 50 Q-60 40 -120 60 Q-170 66 -190 34Z" fill="${C.cyan}" ${O(12)}/><path d="M-60 -36 Q-20 -128 60 -40 M-60 -36 Q-10 -84 60 -40" fill="none" stroke="${C.ink}" stroke-width="26"/><path d="M-60 -36 Q-20 -128 60 -40" fill="none" stroke="${C.pink}" stroke-width="12"/>`)) +
      boom(300, 1010, slam(u, hit), -10, 'चटाक!', 150, C.white, C.red, i % 2) + (h ? g(560, 1730, slam(u, hit + .1), -5, `<rect x="-300" y="-104" width="600" height="170" fill="${C.red}" ${O(14)}/>${T(0, 24, 132, 'वो ठग है!', C.white)}`) : ''), 50);
    return shake(u, 5.55, rays(540, 1130, C.cyan, '#5fdcf5', i * .02) + dots(-20, 1300, 1120, 660, C.vio, 1, 44, 24) + g(540, 330, slam(u, 4.45), -3, T(0, 0, 150, 'पैसा कट जाए?', C.white, 34)) +
      boom(540, 1010, slam(u, 5.75), i % 2 ? 3 : -3, '1930', 270, C.yel, C.red, 7) + g(540, 520, slam(u, 5.5), 2, T(0, 0, 124, 'तुरंत मिलाओ', C.yel, 30)) + g(540, 1560, slam(u, 4.5) * .82, 0, dadi(t, { call: 1 })), 40); }],

  // 8. The cover
  [33.94, 38.41, (t, u, i) => page + panel('M24 24 H1056 V1896 H24Z', rays(540, 1250, C.yel, '#ffe873', i * .02) + dots(0, 1250, 1100, 660, C.pink, 1, 44, 24) + g(540, 1330, 1.26, u > 1 ? -4 : 3, dadi(t, { eyes: u < 1.4 ? 'open' : 'shades', drop: p(u, 1.4, .3) }))) +
    `<path d="M24 24 H1056 V470 L24 560Z" fill="${C.red}" ${O(16)}/>` + g(540, 210, slam(u, 0), -5, T(0, 0, 128, 'लोन माफ़ी का', C.white, 28)) + g(540, 390, slam(u, .5), -5, T(0, 0, 184, 'पूरा सच', C.yel, 34)) +
    g(540, 690, slam(u, 1.35), -2, `<rect x="-462" y="-84" width="948" height="172" fill="${C.ink}"/><rect x="-474" y="-98" width="948" height="172" fill="${C.white}" ${O(12)}/>${T(0, 10, 57, 'taazabhav.com/kisan-credit-card', C.ink)}`) +
    g(540, 1690, slam(u, 2.4) * (1 + (i % 6 < 3 ? .03 : 0)), 3, `<rect x="-396" y="-76" width="800" height="164" fill="${C.ink}"/><rect x="-408" y="-90" width="800" height="164" fill="${C.cyan}" ${O(13)}/>${T(-8, 28, 104, 'अपनी दादी को भेजो!')}`) + `<rect x="24" y="1796" width="1032" height="84" fill="${C.ink}"/><text x="540" y="1852" font-size="38" font-weight="600" fill="#fff" text-anchor="middle">पात्र काल्पनिक · ठगी से बचाव के लिए</text>`],
];

function frame(t0) {
  const i = Math.floor(clamp(t0, 0, DUR - .001) * POSE + 1e-6), t = i / POSE + .0001; clipN = 0;
  const s = scenes.find(([a, b]) => t >= a && t < b) || scenes.at(-1), u = t - s[0];
  return s[2](t, u, i);
}
