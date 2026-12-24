// "तस्वीर में 5 ग़लतियाँ": one page of a children's picture book, coloured pencils on cream paper.
// Everything lives in ONE picture (0..1080 x 0..1920); the camera only leans in, a red pencil draws on top.
const L = LINES, END = 42;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), P = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const pop = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3) * Math.cos(x * 7);
const n1 = x => (+x).toFixed(1), h = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const G = (x, y, s, b, r = 0, e = '') => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${s})" ${e}>${b}</g>`;
// pencil shape: flat colour, pencil grain, two loose outlines in a darker tone of the same colour
const C = (d, f, k, w = 5, g = 'g1') => `<path d="${d}" fill="${f}"/>` + (g ? `<path d="${d}" fill="url(#${g})"/>` : '') + `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${k}" stroke-width="${w * .4}" stroke-linejoin="round" opacity=".55" transform="translate(${w * .7} ${-w * .5})"/>`;
const E = (x, y, a, b) => `M${n1(x - a)} ${n1(y)}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const S = (d, k, w = 5, o = 1) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const T = (s, x, y, z, c = '#3a2a22', a = 'middle', w = 700) => `<text x="${n1(x)}" y="${n1(y)}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${c}">${s}</text>`;
const AR = (s, x, y, z, c, w) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" textLength="${w}" lengthAdjust="spacingAndGlyphs" text-anchor="middle" fill="${c}">${s}</text>`;
const grain = (id, a, c, w, g, o) => `<pattern id="${id}" width="${g}" height="${g * 5}" patternUnits="userSpaceOnUse" patternTransform="rotate(${a})"><path d="M${g * .3} 0V${g * 3.6}M${g * .8} ${g * 1.4}V${g * 5}" stroke="${c}" stroke-width="${w}" opacity="${o}"/></pattern>`;
const SKIN = '#d79a6a', SK = '#8a4f2c', RED = '#d8232a', INK = '#3a2a22';

const DEFS = `<defs>${grain('g1', 38, '#fff', 2.4, 9, .28)}${grain('g2', 52, '#1f5a2a', 2.2, 11, .22)}${grain('g3', 30, '#7a4a20', 2.2, 10, .2)}${grain('g4', 44, '#fff', 3, 14, .34)}
<g id="tuft">${C('M0 0Q-26 -34 -46 -44Q-20 -52 -4 -22Q-8 -66 4 -92Q16 -60 8 -22Q26 -56 50 -46Q28 -30 4 0Z', '#5fae4a', '#2f6f2c', 4, null)}</g>
<g id="mus">${C('M0 0Q-22 -26 -36 -30Q-14 -42 -2 -18Q-4 -60 0 -104Q8 -60 4 -20Q18 -42 38 -34Q20 -22 2 0Z', '#6fb64c', '#3c7a2c', 4, null)}${[[-10, -104], [12, -110], [0, -124], [-14, -84], [16, -88]].map(q => C(E(q[0], q[1], 9, 9), '#ffd23a', '#c98b12', 2.6, null)).join('')}</g></defs>`;

const cloud = (x, y, s) => G(x, y, s, C('M-120 30Q-160 20 -140 -14Q-120 -44 -84 -30Q-66 -78 -14 -66Q30 -92 62 -44Q112 -54 122 -10Q142 28 100 32Z', '#fffdf4', '#a9c3cf', 5, null));
const tree = (x, y, s, t, c = '#4f9a48', k = '#2b6330') => { const w = Math.sin(t * 2.1 + x) * 5 - 14; return G(x, y, s, C('M-20 0Q-10 -90 -26 -170H26Q12 -90 26 0Z', '#a56b3c', '#6b3f1f', 6, 'g3') + G(w, -170, 1, C('M-150 10Q-196 -40 -140 -90Q-150 -160 -70 -160Q-30 -220 40 -180Q120 -200 132 -120Q190 -80 146 -20Q130 40 60 24Q0 60 -60 24Q-120 50 -150 10Z', c, k, 7, 'g2') + S('M-90 -60q-20 -24 6 -40M-20 -110q-22 -14 -2 -36M60 -70q-24 -18 0 -38M20 -20q-26 -10 -10 -32', k, 5, .6), w * .3)); };

// ---- far part of the picture
const far = t => { let s = `<rect width="1080" height="1920" fill="#bfe3ee"/><rect width="1080" height="800" fill="url(#g4)"/>`;
  // noon sun, straight overhead
  s += G(790, 468, 1, [...Array(14)].map((_, i) => { const a = i * 25.714 + t * 5, l = 128 + 16 * Math.sin(t * 3 + i * 2); return `<path d="M-13 -92L0 ${-l}L13 -92Z" transform="rotate(${n1(a)})" fill="#ff9d2e" stroke="#d96a12" stroke-width="4" stroke-linejoin="round"/>`; }).join('') + C(E(0, 0, 84, 84), '#ffcf33', '#d98a12', 6) + S('M-40 -8q12 -14 24 0M16 -8q12 -14 24 0', '#a5570c', 6) + S('M-26 26q26 22 52 0', '#a5570c', 6) + `<circle cx="-46" cy="18" r="11" fill="#ff8a4a" opacity=".7"/><circle cx="46" cy="18" r="11" fill="#ff8a4a" opacity=".7"/>`);
  s += cloud(1010 - t * 2, 400, .62) + cloud(240 - (t * 7) % 160, 420, .8);
  s += C('M-20 700Q160 580 330 650Q520 560 720 640Q900 570 1100 650V860H-20Z', '#a9cf86', '#6d9c55', 5, 'g4') + C('M-20 760Q240 690 520 740Q800 690 1100 750V940H-20Z', '#c6dd83', '#86a84c', 5, 'g4');
  // school with a clock that says twelve
  const f = (k, y) => 9 * Math.sin(t * 7 - k * .9 + y);
  let fl = 'M0 0'; for (let k = 1; k <= 6; k++) fl += `L${-k * 17} ${n1(f(k, 0) + 3)}`; for (let k = 6; k >= 0; k--) fl += `L${-k * 17} ${n1(f(k, 0) + 48)}`;
  s += G(250, 790, 1, C('M-170 0V-140H170V0Z', '#f6d9a2', '#a8703a', 6, 'g3') + C('M-196 -136L-150 -206H150L196 -136Z', '#d9654a', '#8c3222', 6) + C('M-50 -200V-292H50V-200Z', '#f6d9a2', '#a8703a', 6, null) + C('M-62 -290L0 -340L62 -290Z', '#d9654a', '#8c3222', 6) +
    C(E(0, -246, 35, 35), '#fffdf4', '#5a3a22', 6, null) + [0, 1, 2, 3].map(i => `<circle cx="${n1(26 * Math.sin(i * 1.571))}" cy="${n1(-246 - 26 * Math.cos(i * 1.571))}" r="3" fill="${INK}"/>`).join('') + S('M0 -246V-266', INK, 7) + S(`M0 -246L${n1(2 + t * .06)} -274`, RED, 4) +
    C('M-28 0V-86H28V0Z', '#7a4b2a', '#4d2c16', 5, null) + [-120, 78].map(x => C(`M${x} -44V-94H${x + 48}V-44Z`, '#8fcbe0', '#5a3a22', 5, null) + S(`M${x + 24} -44V-94M${x} -69H${x + 48}`, '#5a3a22', 4)).join('') + T('स्कूल', 0, -106, 32, '#7a2f1c') +
    S('M130 -190V-330', '#6b3f1f', 7) + G(128, -330, 1, C(fl + 'Z', '#5cc2b8', '#1f6e66', 4, null)));
  // washing on a line, blown to the left
  s += S('M470 660V790M700 650V790', '#6b3f1f', 8) + S('M470 672Q585 700 700 662', '#6b3f1f', 4);
  s += [['#e35d8a', '#93284f', 500], ['#4aa3c7', '#1f5f7d', 566], ['#f3c13a', '#a87812', 630]].map(([c, k, x], i) => { const w = -34 + 10 * Math.sin(t * 6 + i); return C(`M${x} 682H${x + 48}Q${n1(x + 40 + w * .6)} 730 ${n1(x + 46 + w)} 768L${n1(x + w - 4)} 760Q${n1(x + w * .5)} 720 ${x} 682Z`, c, k, 5); }).join('');
  s += C('M-20 800Q300 770 560 806Q820 780 1100 800V1000H-20Z', '#9cc65a', '#5f8f35', 5, 'g2');
  // haystack and a ladder
  s += G(150, 950, 1, `<ellipse cx="0" cy="0" rx="130" ry="18" fill="#4c7f33" opacity=".5"/>` + C('M-112 0Q-120 -70 -70 -120Q-30 -160 4 -176Q50 -150 84 -110Q124 -60 112 0Z', '#f0cf6a', '#a87c26', 7, 'g3') + S('M-80 -20l14 -50M-40 -10l8 -70M0 -20l0 -80M40 -14l-8 -60M78 -20l-14 -52M-30 -110l18 -30M34 -104l-12 -34', '#a87c26', 5, .7) + S('M4 -176v-26', '#6b3f1f', 8));
  // shade tree with a panting dog
  s += `<ellipse cx="930" cy="942" rx="150" ry="24" fill="#4c7f33" opacity=".55"/>` + tree(960, 940, 1.05, t);
  s += G(850, 960, .95, C('M-60 0Q-74 -50 -30 -58H26Q52 -50 48 0Z', '#e2a35a', '#8d5420', 6) + G(-52, -62, 1, C('M-40 6Q-46 -44 0 -46Q42 -44 38 6Q20 34 0 34Q-24 34 -40 6Z', '#e9b06a', '#8d5420', 6) + C('M-36 -34q-26 0 -22 40q16 4 24 -16ZM34 -34q26 0 22 40q-16 4 -24 -16Z', '#b3712f', '#8d5420', 5) + `<circle cx="-14" cy="-10" r="5.5" fill="${INK}"/><circle cx="14" cy="-10" r="5.5" fill="${INK}"/>` + C(E(0, 6, 10, 7), INK, INK, 2, null) + C(`M-9 18q0 ${n1(30 + 7 * Math.sin(t * 15))} 9 ${n1(30 + 7 * Math.sin(t * 15))}t9 ${n1(-30 - 7 * Math.sin(t * 15))}Z`, '#ff7f8f', '#b8394b', 4, null)) + S(`M46 -20q30 -8 ${n1(28 + 6 * Math.sin(t * 8))} -40`, '#8d5420', 10));
  return s; };

const rows = (t, y0, y1, id, st = 0) => { let s = ''; for (let y = y0, r = st; y < y1; r++) { const k = .55 + (y - 960) / 950, dx = 118 * k; for (let x = -20 + (r % 2) * dx / 2; x < 1110; x += dx) { const w = -13 + 6 * Math.sin(t * 3.2 + x * .02 + r); s += `<use href="#${id}" transform="translate(${n1(x + 8 * h(r * 31 + x))} ${n1(y)}) skewX(${n1(-w)}) scale(${n1(k * 1.02)})"/>`; } y += 62 * k; } return s; };

// ---- people
const boot = (x, y, d = 1) => C(`M${x - 20} ${y - 74}H${x + 20}V${y - 26}Q${x + 20 + d * 34} ${y - 22} ${x + 20 + d * 30} ${y}H${x - 20}Z`, '#3f8f6b', '#1d4f39', 6);
const man = t => { const b = Math.sin(t * 2.4) * 3, pump = Math.sin(t * 5.5) * 13, bl = t % 3.4 < .12;
  return `<ellipse cx="6" cy="4" rx="86" ry="17" fill="#2f5a22" opacity=".5"/>` + boot(-40, 0) + boot(44, 0) + C('M-72 -72L-62 -250H70L76 -72H14L4 -190L-14 -72Z', '#c9a66b', '#7a5a2c', 7, 'g3') +
    G(0, b, 1, C('M-176 -430Q-176 -462 -146 -462H-78Q-52 -462 -52 -430V-236Q-52 -212 -78 -212H-146Q-176 -212 -176 -236Z', '#f2c230', '#94690b', 7) + C('M-140 -462V-484H-92V-462Z', '#3b6fa0', '#1d3f63', 6) + S('M-162 -380H-66M-162 -300H-66', '#94690b', 5) +
      C('M-74 -236L-66 -400Q-58 -440 0 -440Q64 -440 76 -400L88 -236Z', '#4a86c9', '#1f4b80', 7) + S('M-50 -430Q-26 -330 -52 -252', '#4b3018', 13) + S('M8 -436V-240', '#1f4b80', 4) +
      // arm on the pump lever
      S(`M-150 -236L-40 ${n1(-216 + pump)}`, '#7c8790', 12) + C(`M-70 -404Q-122 -330 -72 ${n1(-236 + pump)}L-34 ${n1(-250 + pump)}Q-68 -320 -28 -380Z`, '#4a86c9', '#1f4b80', 7) + C(E(-46, n1(-226 + pump), 24, 21), SKIN, SK, 6) +
      // lance and the front arm
      S('M-110 -222Q-20 -150 96 -262', '#4b3018', 9) + S('M84 -270L276 -344', '#7c8790', 13) + S('M276 -344l26 -22', '#d8462f', 18) +
      C('M46 -412Q98 -396 118 -330L170 -330L166 -284L96 -284Q56 -320 34 -360Z', '#4a86c9', '#1f4b80', 7) + C('M160 -334q34 -10 46 8q10 26 -14 40q-28 8 -36 -8Z', SKIN, SK, 6) + S('M176 -330l24 8M172 -314l28 6M172 -300l22 4', SK, 4) +
      // head: bare face
      C('M-24 -446H26V-418Q0 -400 -24 -418Z', SKIN, SK, 6) + G(4, -500, 1, C('M-64 -20Q-70 58 0 64Q70 58 66 -20Q60 -70 0 -70Q-58 -70 -64 -20Z', SKIN, SK, 7) + C('M-62 -4q-24 -4 -20 20q6 22 26 16Z', SKIN, SK, 6) + [-20, 32].map(x => C(E(x, -8, 13, bl ? 2 : 15), '#fff', INK, 4, null) + (bl ? '' : `<circle cx="${x + 4}" cy="-6" r="7" fill="${INK}"/>`)).join('') + S('M-38 -32q16 -12 32 -2M18 -34q16 -10 30 2', INK, 7) + S('M8 -4q16 20 -2 22', SK, 5) + C('M6 26Q-22 14 -40 34Q-18 42 6 34Q32 42 52 32Q32 14 6 26Z', INK, INK, 3, null) + S('M-10 46q16 10 34 0', '#8a2f22', 6) + `<circle cx="-40" cy="20" r="10" fill="#e06a4a" opacity=".5"/><circle cx="52" cy="18" r="9" fill="#e06a4a" opacity=".5"/>` +
        C('M-112 -36Q-60 -66 0 -64Q64 -66 116 -34Q60 -22 0 -26Q-60 -22 -112 -36Z', '#f3d484', '#a87c26', 7, 'g3') + C('M-54 -56Q-52 -118 0 -118Q54 -118 56 -56Q0 -46 -54 -56Z', '#f3d484', '#a87c26', 7, 'g3') + S('M-54 -62Q0 -50 56 -62', RED, 10), Math.sin(t * 1.7) * 1.6)); };
// the spray leaves the lance to the right and the wind throws it back over him
const spray = t => { let s = ''; for (let k = 0; k < 84; k++) { const u = (t * .42 + k / 84) % 1, a = h(k) - .5, b = h(k + 200) - .5; const q = [[302, -368], [500, -470 + a * 130], [330, -640 + a * 90], [-20 + b * 120, -520 + a * 170], [-330 + b * 90, -470 + a * 240]]; let p = q; while (p.length > 1) p = p.slice(1).map((z, i) => [mix(p[i][0], z[0], u), mix(p[i][1], z[1], u)]); const o = cl(u * 9) * cl((1 - u) * 3); s += `<ellipse cx="${n1(p[0][0])}" cy="${n1(p[0][1])}" rx="${n1(7 + u * 15)}" ry="${n1(6 + u * 10)}" fill="${k % 3 ? '#b9f0c8' : '#e9fff0'}" stroke="#3f9d70" stroke-width="2.6" opacity="${(o * .85).toFixed(2)}"/>`; } return s; };
const child = t => { const j = Math.abs(Math.sin(t * 4.2)) * 13, b = t % 2.9 < .12; return `<ellipse cx="0" cy="4" rx="54" ry="11" fill="#2f5a22" opacity=".5"/>` + G(0, -j, 1, S('M-16 -70V-10M18 -70L30 -14', SK, 17) + S('M-16 -8h-14M30 -12h14', '#7a2f1c', 15) + C('M-40 -62L-32 -100H34L42 -62H8L2 -84L-6 -62Z', '#7a5bb0', '#43306b', 6) + C('M-38 -92L-34 -176Q0 -194 36 -176L40 -92Z', '#ff8a5c', '#b0431f', 6) + S('M-34 -128H38M-36 -150H36', '#fff4d8', 7) +
  S('M-34 -164Q-66 -140 -58 -108', SKIN, 17) + S('M34 -166Q64 -190 70 -226', SKIN, 17) + S('M70 -200V-318', '#8a5a2c', 7) + G(70, -318, 1, [0, 1, 2, 3].map(i => `<path d="M0 0L46 -10L30 -46Z" transform="rotate(${i * 90})" fill="${['#ff5d73', '#ffd23a', '#4ab7e0', '#7ac74f'][i]}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join('') + `<circle r="7" fill="${INK}"/>`, -t * 420) +
  G(0, -226, 1, C('M-52 -8Q-54 50 0 54Q54 50 52 -8Q48 -52 0 -52Q-48 -52 -52 -8Z', '#e0a676', SK, 6) + C('M-54 -4Q-62 -66 0 -68Q62 -66 54 -4Q36 -34 0 -34Q-34 -34 -54 -4Z', '#33231c', '#1b110c', 5, null) + S('M-6 -66q-4 -16 10 -20', '#1b110c', 7) + [-18, 20].map(x => b ? S(`M${x - 8} 2h16`, INK, 5) : `<circle cx="${x}" cy="2" r="7.5" fill="${INK}"/><circle cx="${x + 2.5}" cy="-1" r="2.6" fill="#fff"/>`).join('') + C('M-14 22Q2 28 18 22Q14 42 2 42Q-10 42 -14 22Z', '#a3262e', '#6b1218', 4, null) + `<circle cx="-34" cy="20" r="9" fill="#ff7a5c" opacity=".6"/><circle cx="38" cy="20" r="9" fill="#ff7a5c" opacity=".6"/>`, 4 * Math.sin(t * 4.2))); };
// helper on the bund: gloves on, mask pulled down, blowing through a nozzle
const helper = t => { const v = .5 + .5 * Math.sin(t * 5), c = 4 * v; return `<ellipse cx="10" cy="6" rx="130" ry="18" fill="#5c3a1c" opacity=".45"/>` + C('M-104 0Q-110 -30 -74 -34L10 -46Q70 -50 78 -110L120 -108Q122 -20 60 -6Q0 4 -104 0Z', '#59697e', '#2c3848', 7) + C('M-104 2v-40h-34q-22 4 -20 40Z', '#3f8f6b', '#1d4f39', 6) + C('M-8 -60L4 -210Q50 -236 104 -206L120 -60Q60 -40 -8 -60Z', '#c25b8e', '#7a2b54', 7) +
  G(38, -274, 1, C(`M-58 -14Q${-66 - c} 54 0 60Q62 54 60 -14Q54 -62 0 -62Q-54 -62 -58 -14Z`, '#b97a4c', '#6d3e20', 7) + C('M-56 -22Q-62 -78 6 -78Q70 -76 64 -10Q54 -36 26 -40Q-20 -44 -56 -22Z', '#2a1c16', '#120b08', 5, null) + S('M-40 -10q10 -9 22 0M4 -10q10 -9 22 0', INK, 6) + S('M-42 -30l22 6M28 -30l-20 6', INK, 7) + C(`M-52 ${n1(20)}Q${n1(-70 - c * 1.5)} 34 -44 44Q-20 52 -18 30Q-24 14 -52 20Z`, '#cf8c60', '#6d3e20', 5) + C('M-44 60Q0 78 44 58L36 88Q0 102 -34 90Z', '#e8f3f5', '#7a98a3', 5) + S('M44 58L58 8M-44 60L-56 40', '#7a98a3', 4), -7 + c) +
  // nozzle at the lips, held by gloved hands
  G(-34, -238, 1, C('M-66 -12H-30V-20H-8V16H-30V8H-66Z', '#ef8a2c', '#8c4508', 5, null) + C('M-90 -16H-66V12H-90Z', '#9aa4ab', '#4c565d', 5, null) + [0, 1, 2].map(i => S(`M${-100 - 26 * ((v + i * .33) % 1)} ${-14 + i * 12}q-16 -6 -28 2`, '#fff', 6, .9 - ((v + i * .33) % 1) * .7)).join('')) +
  C('M100 -196Q136 -140 84 -128Q10 -130 -42 -190L-62 -168Q-10 -86 92 -84Q170 -100 128 -200Z', '#c25b8e', '#7a2b54', 7) + C('M-40 -200Q-84 -236 -78 -208Q-96 -196 -78 -180Q-66 -158 -42 -162Q-26 -178 -40 -200Z', '#fff', '#5a7f8c', 6, null); };

const wind = t => { let s = ''; for (let k = 0; k < 7; k++) { const u = (t * .3 + k * .37) % 1, x = 1160 - u * 1400, y = [600, 980, 720, 1180, 880, 1420, 1080][k]; s += S(`M${n1(x)} ${y}q-60 -20 -120 0t-110 0q-34 -10 -28 -32q14 -16 26 0`, '#fff', 7, (.85 * Math.sin(u * 3.14)).toFixed(2)); }
  for (let k = 0; k < 6; k++) { const u = (t * .24 + k * .29) % 1; s += G(1120 - u * 1240, 640 + k * 130 + 40 * Math.sin(u * 14 + k), 1, C('M0 0Q14 -18 34 -4Q16 14 0 0Z', '#e9a13a', '#9a5f12', 3, null), t * 200 + k * 60); } return s; };

const soil = () => C('M-20 975Q300 940 560 972Q820 944 1100 975V1960H-20Z', '#a8c65c', '#6f9a35', 6, 'g2') + [1070, 1190, 1310, 1430, 1560, 1700, 1840].map((y, i) => S(`M-20 ${y}Q270 ${y - 22} 540 ${y}T1100 ${y}`, '#8a6a34', 9 + i * 2, .35)).join('');
const world = t => far(t) + soil() + rows(t, 985, 1290, 'tuft') + G(215, 1310, .98, child(t)) + G(500, 1330, 1.02, man(t)) + G(500, 1330, 1.02, spray(t)) +
  C('M560 1530Q700 1440 1100 1450V1640H500Z', '#c98f55', '#7d5024', 7, 'g3') + G(850, 1500, 1.06, helper(t)) + rows(t, 1430, 1470, 'mus', 1).replace(/<use[^>]*translate\((5[0-9]|[6-9]\d|1\d\d)\d[^>]*>/g, '') +
  rows(t, 1640, 1990, 'mus', 6) + G(690, 1560, 1, C('M-70 6L14 -12L18 4L-66 24Z', '#4ab7e0', '#1f5f7d', 5) + C('M14 -16L50 -24L56 6L20 12Z', '#fff', '#5a7f8c', 5) + S('M24 -16l5 22M36 -19l5 22', '#5a7f8c', 4), -6) + wind(t);

// ---- camera and red pencil. rings: [centre x, y, radius x, y]
const RING = [[[506, 806, 112, 124], [694, 1012, 62, 56]], [[770, 776, 176, 140]], [[232, 1160, 128, 190]], [[812, 1236, 122, 100]]];
const CAM = [[560, 900, 1.62], [720, 830, 1.42], [330, 1125, 1.46], [790, 1300, 1.7]];
const cam = t => { let c = [540, 960, 1]; const to = (q, a, d = .7) => { const k = io(P(t, a, d)); c = c.map((v, i) => mix(v, q[i], k)); }; CAM.forEach((q, i) => to(q, L[i + 2].s - .25)); to([540, 960, 1], L[6].s - .15, .8);
  const x = cl(c[0], 540 / c[2], 1080 - 540 / c[2]), y = cl(c[1], 960 / c[2], 1920 - 960 / c[2]); return [x, y, c[2]]; };
const ringPt = (r, u, j) => { const a = -2.1 + u * 6.9, k = 1 + .05 * Math.sin(a * 2 + j) + u * .05; return [r[0] + r[2] * k * Math.cos(a), r[1] + r[3] * k * Math.sin(a)]; };
const ring = (r, k, j, pen) => { if (k <= 0) return ''; let d = '', q; const n = Math.ceil(56 * k); for (let i = 0; i <= n; i++) { q = ringPt(r, Math.min(k, i / 56), j); d += (i ? 'L' : 'M') + n1(q[0]) + ' ' + n1(q[1]); }
  return S(d, RED, 13, .95) + S(d, '#ff7a72', 4, .7) + (pen && k < 1 ? G(q[0], q[1], .9, C('M0 0L14 -40L44 -26Z', '#f1cf9d', '#7a4a20', 4, null) + C('M14 -40L104 -226L134 -212L44 -26Z', RED, '#7f0f14', 5) + `<path d="M0 0L5 -14L15 -9Z" fill="${RED}"/>` + C('M104 -226L112 -242L142 -228L134 -212Z', '#f2b6c0', '#7f0f14', 4, null), 8) : ''); };

// paper card
const card = (x, y, w, hh, b, k = 1, r = 0) => k <= 0 ? '' : G(x, y, 1, `<g transform="scale(${n1(k * 100) / 100})"><path d="M${-w / 2 + 10} ${-hh / 2 + 14}H${w / 2 + 12}V${hh / 2 + 14}H${-w / 2 + 6}Z" fill="#5a3a22" opacity=".28"/><path d="M${-w / 2} ${-hh / 2 + 4}L${w / 2 - 6} ${-hh / 2 - 3}L${w / 2} ${hh / 2 - 5}L${-w / 2 + 5} ${hh / 2 + 3}Z" fill="#fff8e6" stroke="#5a3a22" stroke-width="6" stroke-linejoin="round"/>${b}</g>`, r);
const TICK = S('M-26 2L-6 24L32 -26', '#2e9a45', 15);
const ICON = [ // the right way, one small drawing each
  t => G(-52, 0, .95, C('M-50 -26Q0 -48 50 -26Q50 30 0 36Q-50 30 -50 -26Z', '#cfeaf2', '#33748c', 6) + S('M-50 -20Q-76 -10 -48 14M50 -20Q76 -10 48 14M-32 -6Q0 -18 32 -6M-32 12Q0 2 32 12', '#33748c', 5)) + G(62, 0, .9, C('M-26 50V4L-36 -20Q-34 -34 -22 -24L-18 -14V-50Q-10 -60 -4 -50V-22V-56Q4 -66 10 -56V-22L12 -48Q20 -56 26 -46V-16Q30 -34 38 -26V10L28 50Z', '#ffb12e', '#a5670c', 6)),
  t => S('M70 -34q-60 -20 -110 0M80 2q-60 -20 -130 0', '#6bb4cc', 9) + S('M66 36H-60M-34 14L-62 36L-34 58', '#2e9a45', 13),
  t => C('M-70 0L0 -56L70 0Z', '#d9654a', '#8c3222', 6) + C('M-54 0H54V52H-54Z', '#f6d9a2', '#a8703a', 6) + G(0, 30, .36, C(E(0, 0, 54, 54), '#e0a676', SK, 9) + C('M-54 -4Q-58 -62 0 -62Q58 -62 54 -4Q30 -30 0 -30Q-30 -30 -54 -4Z', '#33231c', '#1b110c', 5, null) + S('M-20 18q20 20 40 0', INK, 8)),
  t => G(6 * Math.sin(t * 14), 0, 1, C('M-74 10L20 -14L26 6L-68 32Z', '#4ab7e0', '#1f5f7d', 6) + C('M20 -20L66 -32L74 4L30 14Z', '#fff', '#5a7f8c', 6) + S('M34 -22l8 32M48 -26l8 32', '#5a7f8c', 4))];
const TXT = [['मास्क + दस्ताने', 'दोनों पहनो'], ['हवा जिधर जाए', 'उधर छिड़को'], ['बच्चे दूर', 'छिड़काव के समय'], ['पुराना ब्रश', 'मुँह से कभी नहीं']];

function frame(t) {
  const c = cam(t), scr = (x, y) => [540 + (x - c[0]) * c[2], 960 + (y - c[1]) * c[2]];
  let s = DEFS + `<g transform="translate(540 960) scale(${c[2].toFixed(4)}) translate(${n1(-c[0])} ${n1(-c[1])})" data-free="1">` + world(t);
  RING.forEach((R, i) => { const a = L[i + 2].s + .35; R.forEach((r, j) => { s += ring(r, io(P(t, a + j * .65, .75)), i + j, true); }); });
  s += '</g>';
  // cream page border with a pencil edge
  s += `<path d="M0 0H1080V1920H0ZM22 24L1056 18L1062 1900L18 1896Z" fill="#fff8e6" fill-rule="evenodd"/>` + S('M22 24L1056 18L1062 1900L18 1896Z', '#5a3a22', 5);
  const t0 = L[1].e + .1, T1 = t0 + 7;
  if (t < t0 + .2) s += card(540, 232, 900, 190, T('तस्वीर में ' + `<tspan fill="${RED}">5 ग़लतियाँ</tspan>`, 0, -6, 78) + T(t < L[1].s ? 'ढूँढ सकते हो?' : '7 सेकंड, शुरू!', 0, 72, 60, '#2f6f2c'), t < .1 ? 1 : 1 + .03 * Math.sin(t * 6), -1);
  else if (t < L[2].s - .15) { const left = cl(T1 - t, 0, 7), n = Math.max(0, Math.ceil(left)), f = 1 - (left % 1 || 1);
    s += card(540, 226, 900, 172, (n ? T('ढूँढो!', -330, 26, 70, '#2f6f2c') : T('मिली? अब देखो...', 0, 24, 72, RED)) + (n ? [...Array(7)].map((_, i) => { const on = i < n, x = -160 + i * 56, last = i === n - 1; return G(x, 0, 1, C('M-15 46V-26L0 -56L15 -26V46Z', on ? ['#e8433f', '#f28a2c', '#f2c230', '#6fb64c', '#3fa7c9', '#5a6fc4', '#b05bb0'][i] : '#eadfc6', on ? INK : '#cdbf9f', 5, on ? 'g1' : null), last ? 10 * Math.sin(t * 22) * f : 0); }).join('') + G(332, 0, 1 + .25 * Math.max(0, 1 - f * 5), T(n, 0, 44, 128, RED)) : ''), 1, 1); }
  for (let i = 0; i < 4; i++) { const a = L[i + 2].s, b = L[i + 3].s - .2; if (t < a - .1 || t > b) continue; const k = pop(P(t, a - .1, .45)) * (1 - io(P(t, b - .18, .18))), k2 = pop(P(t, a + 1.7, .45));
    s += card(540, 1420, 940, 250, G(-352, 0, 1, C(E(0, 0, 72, 72), '#fff', RED, 9, null) + T(i + 1, 0, 34, 100, RED)) + (k2 > 0 ? T(TXT[i][0], -258, -14, i ? 78 : 66, '#2f6f2c', 'start') + T(TXT[i][1], -258, 74, 58, INK, 'start') + G(326, 4, k2 * .92, ICON[i](t)) + G(436, -96, .9 * k2, TICK) : T(['चेहरा और हाथ खुले', 'हवा उल्टी है!', 'खेत में बच्चा!', 'मुँह से फूँक!'][i], -258, 28, 72, RED, 'start')), k, i % 2 ? .8 : -.8); }
  if (t > L[6].s - .1) { const q = L[7].s, a = q + 1.0; s += card(540, 232, 900, 180, T('4 मिल गईं। ' + `<tspan fill="${RED}">5वीं कहाँ है?</tspan>`, 0, 26, 74), pop(P(t, L[6].s + .1, .5)), 1);
    if (t < a) for (let i = 0; i < 3; i++) { const u = P(t, L[6].s + .8 + i * .35, .5); s += G([190, 540, 880][i], 1490 + 14 * Math.sin(t * 5 + i), pop(u), T('?', 0, 0, 190, RED).replace('<text', '<text stroke="#fff8e6" stroke-width="22" paint-order="stroke"')); }
    s += card(540, 1370, 970, 330, T('जवाब यहाँ मिलाओ', 0, -64, 72, INK) + AR('taazabhav.com/37', 0, 58, 104, RED, 880) + S(`M-436 104Q-120 ${n1(88 + 6 * Math.sin(t * 3))} 0 104T${n1(-436 + 872 * io(P(t, a + .5, .9)))} 100`, RED, 9), pop(P(t, a, .5)), -1); }
  return s;
}
