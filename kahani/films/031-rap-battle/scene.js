// "यूरिया बनाम गोबर": a night wall being sprayed on the beat. The verse itself is the picture: every letter is its own
// bubble and jumps with the drum; below it two murals trade lines. frame(t) -> SVG.
const L = LINES, BT = 60 / 90, DK = '#0d0818';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pr = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const f1 = x => (+x).toFixed(1);
const beat = t => { const b = (t / BT) % 1; return Math.exp(-b * 5); };                      // 1 on every beat, then falls
const snare = t => { const b = t / BT; return Math.floor(b) % 2 ? Math.exp(-(b % 1) * 5) : 0; };
const amp = (t, who) => L.some(l => l.who[0] === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const g = (x, y, r, s, b, e = '') => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${(+r).toFixed(2)}) scale(${(+s).toFixed(3)})" ${e}>${b}</g>`;
const P = (d, f, s = DK, w = 12, e = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${e}/>`;
const C = (x, y, r, f, s = DK, w = 0) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}" ${w ? `stroke="${s}" stroke-width="${w}"` : ''}/>`;

// ---------- letters
const seg = new Intl.Segmenter('hi', { granularity: 'grapheme' }), cv = document.createElement('canvas').getContext('2d'), wid = {};
const width = s => { if (!document.fonts.check('100px "Bakbak One"', 'अ')) return s.length * 50; if (wid[s]) return wid[s]; cv.font = '100px "Bakbak One"'; return wid[s] = cv.measureText(s).width; };
const PAL = { u: ['#ffffff', '#38e1ff', '#1b62ff', '#ff2fa0'], g: ['#fff36b', '#ff9d1c', '#f0402b', '#8dff3a'], b: ['#ffffff', '#c9ff3d', '#20c464', '#ff2fa0'] };
// one row: every letter drops in when its word is spoken, then bounces on the beat
function row(t, line, y, max, pal, hot) {
  const txt = line.text.replace(/,$/, ''), full = width(txt) / 100, z = Math.min(max, 876 / full), words = txt.split(' '); let x = 512 - full * z / 2, back_ = '', mid = '', top = '', n = 0;
  const sp = width('अ अ') - width('अअ');
  words.forEach((w, wi) => {
    const t0 = (line.words[Math.min(wi, line.words.length - 1)] || [line.s])[0] - .08, ls = [...seg.segment(w)].map(q => q.segment); let pre = '';
    ls.forEach((ch, k) => {
      const dx = width(pre) / 100 * z, cw = width(ch) / 100 * z; pre += ch;
      const q = pr(t, t0 + k * .035, .2); n++; if (q <= 0) return;
      const j = beat(t - .02 * (n % 4)), s = mix(2.1, 1, back(q)) * (1 + .07 * j), up = -26 * j * (n % 2 ? 1 : .35) , rot = (n % 2 ? 1 : -1) * (2.2 + 2.6 * j);
      const at = (ox, oy, a) => `<text transform="translate(${f1(x + dx + cw / 2 + ox)} ${f1(y + up + oy)}) rotate(${f1(rot)}) scale(${f1(s * 100) / 100})" text-anchor="middle" font-size="${f1(z)}" ${a}>${ch}</text>`, o = cl(q * 4);
      const O = `opacity="${o.toFixed(2)}" stroke-linejoin="round"`;
      back_ += [18, 12, 6].map(d => at(d, d + 4, `${O} fill="${pal[3]}" stroke="${pal[3]}" stroke-width="${f1(z * .16)}"`)).join('');
      mid += at(0, 0, `${O} fill="${DK}" stroke="${DK}" stroke-width="${f1(z * .17)}"`);
      top += at(0, 0, `${O} fill="url(#f${hot})"`) ;
    });
    x += width(w) / 100 * z + sp / 100 * z;
  });
  return back_ + mid + top;
}
const grad = (id, p) => `<linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="${p[0]}"/><stop offset=".62" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>`;
const plain = (s, x, y, z, c, e = '') => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" fill="${c}" ${e}>${s}</text>`;

// ---------- wall
const bricks = (() => { let o = ''; for (let r = 0; r < 23; r++) for (let c = -1; c < 7; c++) { const k = rnd(r * 9 + c), x = c * 172 + (r % 2 ? 86 : 0); o += `<path d="M${x + 5} ${r * 72 + 5}h162v62h-162z" fill="${k > .8 ? '#33264a' : k > .4 ? '#281d3c' : '#221834'}"/>`; } return o; })();
const drips = (x0, x1, y, c, n, sd, t, t0) => [...Array(n)].map((_, i) => { const x = mix(x0, x1, rnd(sd + i)), h = (40 + 130 * rnd(sd + i + 50)) * io(pr(t, t0 + rnd(sd + i + 9) * .7, 1.6)); return h < 2 ? '' : `<path d="M${f1(x)} ${y}v${f1(h)}" stroke="${c}" stroke-width="${f1(7 + 6 * rnd(sd + i + 3))}" stroke-linecap="round"/>`; }).join('');
const spray = (cx, cy, r, c, sd, o = 1) => `<g fill="${c}" opacity="${o}">` + [...Array(46)].map((_, i) => { const a = rnd(sd + i) * 6.283, d = r * (.72 + .5 * rnd(sd + i + 90) ** 2); return `<circle cx="${f1(cx + d * Math.cos(a))}" cy="${f1(cy + d * .8 * Math.sin(a))}" r="${f1(2 + 5 * rnd(sd + i + 200) ** 2)}"/>`; }).join('') + '</g>';
const halo = (x, y, rx, ry, c, o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#h${c})" opacity="${o}"/>`;
const hgrad = (id, c) => `<radialGradient id="h${id}"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".55" stop-color="${c}" stop-opacity=".34"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;

// ---------- murals, both about 620 tall, feet at 0,0
const arm = (x, y, x1, y1, bx, by, c, hand = 'fist') => { const d = `M${x} ${y}Q${f1(bx)} ${f1(by)} ${f1(x1)} ${f1(y1)}`; return `<path d="${d}" fill="none" stroke="${DK}" stroke-width="58" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="36" stroke-linecap="round"/>` + C(x1, y1, 42, c, DK, 11) + (hand === 'point' ? g(x1, y1, x1 > 0 ? -28 : 28, 1, P('M-17 -30L-22 -78H22L17 -30Z', '#4b4b60', DK, 9) + C(0, -106, 40, '#c9ccd8', DK, 10) + `<path d="M-34 -118H34M-38 -98H38M-14 -142V-72M14 -142V-72" stroke="#6d7084" stroke-width="6"/><path d="M-20 20h40l-5 62h-30z" fill="#4b4b60" stroke="${DK}" stroke-width="9"/><path d="M-38 -18h76M-40 2h80M-36 22h72" stroke="${DK}" stroke-width="6" stroke-linecap="round"/>`) : `<path d="M${f1(x1 - 20)} ${f1(y1 - 22)}v26M${f1(x1)} ${f1(y1 - 26)}v28M${f1(x1 + 20)} ${f1(y1 - 22)}v26" stroke="${DK}" stroke-width="7" stroke-linecap="round"/>`); };
function urea(t, v, o = {}) {
  const j = beat(t), nod = 7 * j, mo = 12 + v * 62, sad = o.sad || 0;
  const A = o.shake ? [205, -300 + nod, 290, -250, 270, -330] : [205, -300, 330 + 22 * Math.sin(t * 4.7), -470 - 50 * j, 345, -300], Bq = [-205, -300, -320 - 16 * Math.sin(t * 4.7), -250 + 60 * j, -350, -330];
  return arm(...Bq, '#e9fbff') + g(0, 0, 0, 1,
    P('M-205 -30Q-232 -300 -196 -560Q-100 -604 0 -582Q104 -604 196 -560Q232 -300 205 -30Q100 10 0 -8Q-100 10 -205 -30Z', '#f4fdff', DK, 16) +
    `<path d="M120 -582Q160 -590 196 -560Q232 -300 205 -30Q160 -12 128 -6Q170 -300 120 -582Z" fill="#8fdcf2"/><path d="M-196 -560Q-100 -604 0 -582Q104 -604 196 -560L200 -520Q90 -556 0 -540Q-96 -556 -201 -520Z" fill="#1b62ff"/><path d="M-190 -536q24 -12 44 -13m22 -4q24 -3 44 0m24 2q24 2 48 -1m24 -5q26 -4 46 0m24 5q20 2 40 10" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>` +
    `<path d="M-207 -176H207L205 -44H-205Z" fill="#1b62ff"/>` + plain('यूरिया', 0, -76, 120, '#fff') + P('M-205 -30Q-232 -300 -196 -560Q-100 -604 0 -582Q104 -604 196 -560Q232 -300 205 -30Q100 10 0 -8Q-100 10 -205 -30Z', 'none', DK, 16)) +
    g(0, nod, sad ? 6 : 0, 1,
      P(`M-150 -470Q-150 -500 -120 -500H-14L0 -482L14 -500H120Q150 -500 150 -470Q148 -392 86 -392Q28 -392 14 -452H-14Q-28 -392 -86 -392Q-148 -392 -150 -470Z`, '#ff2fa0', DK, 12) + `<path d="M-118 -478l38 0l-44 50zM42 -478h28l-40 44z" fill="#fff" opacity=".85"/>` +
      (sad ? `<path d="M-60 -290Q0 ${-322} 60 -290" fill="none" stroke="${DK}" stroke-width="16" stroke-linecap="round"/>` : P(`M-88 -336Q0 -306 92 -350Q86 ${f1(-318 + mo)} 0 ${f1(-306 + mo)}Q-78 ${f1(-310 + mo)} -88 -336Z`, '#5b0f2f', DK, 12) + `<path d="M-74 -330Q0 -304 80 -340L77 -322Q0 -286 -70 -312Z" fill="#fff"/><path d="M14 -316l26 -4l2 20l-26 5z" fill="#ffd21f"/>`)) +
    `<path d="M-128 -276Q0 ${f1(-206 + 10 * j)} 128 -276" fill="none" stroke="${DK}" stroke-width="26"/><path d="M-128 -276Q0 ${f1(-206 + 10 * j)} 128 -276" fill="none" stroke="#ffd21f" stroke-width="15" stroke-dasharray="17 7"/>` + g(0, -226 + 8 * j, 5 * Math.sin(t * 9), .82, P('M-40 0L0 -44L40 0L0 44Z', '#ffd21f', DK, 9) + plain('N', 0, 20, 56, DK)) +
    arm(...A, '#e9fbff', o.shake ? 'fist' : 'point');
}
function gobar(t, v, o = {}) {
  const j = beat(t + BT / 2), nod = 8 * j, mo = 8 + v * 56, bl = (t % 3.1) < .12 ? .1 : 1;
  const A = o.shake ? [-215, -250, -212, -250, -290, -330] : [-215, -250, -330 - 22 * Math.sin(t * 4.7), -450 - 40 * j, -350, -280], Bq = [215, -250, 330 + 12 * Math.sin(t * 4.7), -230 + 50 * j, 350, -300];
  return arm(...Bq, '#c98242') +
    `<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="12" stroke-linecap="round">` + [-110, 20, 130].map((x, i) => { const u = (t * .5 + i * .33) % 1; return `<path d="M${x} ${f1(-600 - u * 90)}q24 -26 0 -52t0 -52" opacity="${f1(1 - u)}"/>`; }).join('') + '</g>' +
    g(0, nod, 0, 1, P('M-228 -170Q-262 -262 -176 -300Q-196 -386 -108 -412Q-104 -500 -14 -524Q24 -584 66 -574Q46 -536 90 -508Q144 -470 126 -410Q206 -380 184 -300Q262 -262 228 -170Z', '#8a5226', DK, 16) +
      `<path d="M126 -410Q206 -380 184 -300Q262 -262 228 -170H120Q190 -260 110 -300Q150 -370 60 -412Q100 -450 90 -508Q144 -470 126 -410Z" fill="#5f3415"/><path d="M-176 -300Q-60 -262 70 -290M-108 -412Q-40 -390 40 -404" stroke="#5f3415" stroke-width="12" fill="none" stroke-linecap="round"/><g stroke="#e8c25a" stroke-width="8" stroke-linecap="round"><path d="M-188 -214l34 -14M150 -226l30 16M-60 -250l26 8M-20 -496l24 -6"/></g>` +
      P('M-122 -420Q0 -476 128 -424L136 -372Q0 -424 -132 -366Z', '#e8223a', DK, 11) + [-84, -40, 6, 52, 98].map((x, i) => C(x, -408 - 16 + Math.abs(x) * .12, 8, '#fff')).join('') + P('M130 -400l58 -34l6 40l-48 20l44 34l-34 24l-32 -52z', '#e8223a', DK, 9) +
      [-66, 62].map(x => `<ellipse cx="${x}" cy="-324" rx="46" ry="${f1(38 * bl)}" fill="#fff" stroke="${DK}" stroke-width="10"/>` + C(x + 8 * Math.sin(t * 1.3), -316, 17 * Math.max(bl, .3), DK) + `<path d="M${x - 52} -336Q${x} ${o.shake ? -392 : -350} ${x + 52} -336L${x + 50} -372H${x - 50}Z" fill="#8a5226"/><path d="M${x - 52} -334Q${x} ${o.shake ? -390 : -346} ${x + 52} -334" stroke="${DK}" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('') +
      P(`M-62 -246Q0 -226 66 -254Q62 ${f1(-226 + mo)} 0 ${f1(-218 + mo)}Q-56 ${f1(-222 + mo)} -62 -246Z`, '#c81e4a', DK, 11) + `<path d="M-46 -239Q0 -225 50 -246L47 -232Q0 -214 -42 -227Z" fill="#fff"/>` +
      [-190, 192].map(x => `<circle cx="${x}" cy="${f1(-232 + 8 * j)}" r="34" fill="none" stroke="${DK}" stroke-width="20"/><circle cx="${x}" cy="${f1(-232 + 8 * j)}" r="34" fill="none" stroke="#ffd21f" stroke-width="10"/>`).join('')) +
    P('M-282 -176H282Q262 -22 170 0H-170Q-262 -22 -282 -176Z', '#9fb0bd', DK, 16) + `<path d="M150 -168H274Q254 -22 166 -8H60Q140 -40 150 -168Z" fill="#647887"/><path d="M-270 -152H270" stroke="#e6eef3" stroke-width="12"/>` + plain('गोबर खाद', -10, -46, 96, '#fff', `stroke="${DK}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"`) +
    arm(...A, '#c98242', o.shake ? 'fist' : 'point');
}
const glow = (b, c) => `<g filter="url(#ol${c})">${b}</g>`;      // sprayed white edge round a mural

// ---------- props thrown in by the words
const fly = (x, y, t, i) => g(x + 70 * Math.sin(t * 5 + i * 2.1), y + 50 * Math.cos(t * 6.3 + i * 1.7), 20 * Math.sin(t * 7 + i), 1.5, `<ellipse cx="-12" cy="-12" rx="15" ry="${8 + 5 * Math.sin(t * 60 + i)}" fill="#dff" opacity=".8"/><ellipse cx="12" cy="-12" rx="15" ry="${8 + 5 * Math.cos(t * 60 + i)}" fill="#dff" opacity=".8"/><ellipse rx="13" ry="17" fill="#111" stroke="#8dff3a" stroke-width="3"/>`);
const wave = (t, x) => { let d = ''; for (let k = 0; k <= 22; k++) d += `L${k * 55 - 60} ${f1(1330 + 34 * Math.sin(k * .9 - t * 9) + 18 * Math.sin(k * 1.7 + t * 6))}`; return `<g opacity="${x}"><path d="M-60 1700${d}L1200 1700Z" fill="#1b62ff" stroke="#bdf3ff" stroke-width="14"/><path d="M-60 1700${d}L1200 1700Z" transform="translate(30 60) scale(1 .96)" fill="#38a8ff" opacity=".55"/></g>`; };
const cracked = (t, k) => g(300, 1500, 0, back(k), P('M-230 60Q-250 -60 -120 -90Q20 -120 150 -84Q250 -50 226 66Z', '#a5764a', DK, 14) + `<path d="M-120 -90l30 60l-50 50l20 40M20 -106l-20 70l60 40l-20 60M150 -84l-30 50l40 50" stroke="${DK}" stroke-width="10" fill="none" stroke-linejoin="round"/>` + [-60, 70].map(x => `<path d="M${x - 24} -40l40 34m0 -34l-40 34" stroke="#fff" stroke-width="13" stroke-linecap="round"/>`).join('') + `<path d="M-40 40q20 -26 44 0t44 0" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>` + g(110, 24, -24, 1, P('M-12 -110h24v110a26 26 0 1 1 -24 0z', '#fff', DK, 9) + `<path d="M0 ${f1(-60 - 30 * beat(t))}V14" stroke="#ff2b2b" stroke-width="12" stroke-linecap="round"/>` + C(0, 18, 15, '#ff2b2b')));
const report = (t, k, st) => g(300, 1400, -7, back(k), P('M-200 -250H200V262H-200Z', '#fffdf0', DK, 14) + plain('जाँच रिपोर्ट', 0, -170, 62, DK) + plain('50 साल', 0, -56, 104, '#1b62ff') + plain('एक ही खेत,', 0, 28, 52, DK) + plain('सिर्फ़ यूरिया', 0, 86, 58, DK) + `<path d="M-140 130H140" stroke="#b9b39a" stroke-width="10"/>` + (st > 0 ? g(16, 188, -6, mix(2.6, 1, back(st)), `<rect x="-190" y="-66" width="380" height="122" rx="16" fill="#fffdf0" fill-opacity="1" stroke="#e8223a" stroke-width="14"/>` + plain('मिट्टी को नुक़सान', 0, 14, 53, '#e8223a')) : ''));
const wheat = (x, h, k, t) => { const H = h * io(k), s = 10 * Math.sin(t * 2.2 + x); return H < 20 ? '' : g(x, 1660, s * .3, 1, `<path d="M0 0Q${f1(s)} ${f1(-H / 2)} ${f1(s)} ${f1(-H)}" stroke="${DK}" stroke-width="22" fill="none"/><path d="M0 0Q${f1(s)} ${f1(-H / 2)} ${f1(s)} ${f1(-H)}" stroke="#20c464" stroke-width="11" fill="none"/>` + [0, 1, 2, 3, 4].map(i => [-1, 1].map(d => `<ellipse cx="${f1(s + d * 15)}" cy="${f1(-H + i * 24)}" rx="11" ry="19" transform="rotate(${d * 24} ${f1(s + d * 15)} ${f1(-H + i * 24)})" fill="#ffd21f" stroke="${DK}" stroke-width="6"/>`).join('')).join('')); };
const boom = t => { const j = beat(t), cone = x => C(x, -72, 58, '#191919', '#ff2fa0', 8) + C(x, -72, 34 + 9 * j, '#3a3a4a', '#c9ff3d', 6) + C(x, -72, 12, '#c9ff3d'); return g(540, 1860, 0, 1 + .02 * j, P('M-130 -190V-232H130V-190', 'none', '#6b6b80', 16) + P('M-250 -176H250V24H-250Z', '#2b2b3b', DK, 12) + cone(-160) + cone(160) + `<rect x="-78" y="-150" width="156" height="60" rx="8" fill="#0b2a2a"/>` + [...Array(8)].map((_, i) => { const h = 8 + 38 * Math.abs(Math.sin(t * 7 + i * 1.9)) * (.4 + .6 * j); return `<rect x="${-70 + i * 18}" y="${f1(-94 - h)}" width="13" height="${f1(h)}" fill="#c9ff3d"/>`; }).join('') + `<path d="M-70 -56h30v30h-30zM-15 -56h30v30h-30zM40 -56h30v30h-30z" fill="#6b6b80"/>`); };
const can = (x, y, r, c) => g(x, y, r, 1, P('M-34 0V-120Q-34 -146 -16 -150H16Q34 -146 34 -120V0Z', c, DK, 9) + P('M-14 -150V-178H14V-150Z', '#fff', DK, 8) + `<path d="M-34 -84H34V-44H-34Z" fill="#fff" opacity=".85"/>`);

// ---------- film
const PAIRS = []; for (let i = 1; i < L.length; i += 2) PAIRS.push([L[i], L[i + 1]]);
const E1 = 12, E2 = 22.67, E3 = 28, AD = 30.6;
function frame(t) {
  const who = t < 1.25 ? 'b' : t < E1 - .05 ? 'u' : t < E2 - .05 ? 'g' : 'b', H = who, j = beat(t), k = snare(t);
  let o = `<defs>${grad('u', PAL.u)}${grad('g', PAL.g)}${grad('b', PAL.b)}${hgrad('u', '#1b62ff')}${hgrad('p', '#ff2fa0')}${hgrad('g', '#ff7a1c')}${hgrad('l', '#5dd52c')}<filter id="olw" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="11"/><feFlood flood-color="#fff"/><feComposite operator="in" in2="SourceAlpha" result="x"/><feMorphology in="SourceAlpha" operator="dilate" radius="11" result="m"/><feFlood flood-color="#fff"/><feComposite in2="m" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="1080" height="1920" fill="#150e22"/>`;
  const col = who === 'u' ? ['u', 'p'] : who === 'g' ? ['g', 'l'] : ['p', 'l'], big = .8 + .2 * j;
  let w = bricks + halo(240, 500, 620, 520, col[0], big) + halo(880, 1200, 640, 620, col[1], .75 * big) + halo(280, 1320, 520, 480, col[0], .55);
  w += spray(540, 480, 540, who === 'g' ? '#ffd21f' : '#7ff0ff', 7, .7) + spray(560, 1230, 470, who === 'u' ? '#ff8ccb' : '#c9ff3d', 77, .7);
  // old tags on the wall
  w += `<g opacity=".32">` + g(150, 860, -14, 1, plain('ताल', 0, 0, 120, 'none', 'stroke="#fff" stroke-width="7"')) + g(930, 900, 12, 1, plain('मिट्टी', 0, 0, 100, 'none', 'stroke="#fff" stroke-width="7"')) + '</g>';
  w += `<path d="M0 1650H1080V1920H0Z" fill="#0f0a1a"/><path d="M0 1650H1080" stroke="#4a3a68" stroke-width="10"/>` + can(130, 1850, -5, '#38e1ff') + can(222, 1868, 6, '#ff2fa0') + can(910, 1858, 4, '#ffd21f') + `<g>${boom(t)}</g>`;
  // murals
  let m = '';
  const U = (x, y, s, oo, v = amp(t, 'u')) => glow(g(x, y, (oo && oo.r) || 0, s, urea(t, v, oo)), 'w'), G = (x, y, s, oo) => glow(g(x, y, 0, s, gobar(t, amp(t, 'g'), oo)), 'w');
  if (t < 1.25) { const a = back(pr(t, -.1, .3)), v = Math.max(0, amp(t, 'm')); m = U(mix(-300, 285, a), 1640, .92, {}, .3 * v) + G(mix(1380, 790, a), 1640, .92); if (t < 1.3) m += g(538, 1210, -8 + 5 * k, back(pr(t, .32, .25)) * (1 + .1 * j), P('M-40 -150L70 -150L18 -40L84 -40L-50 160L-14 20L-78 20Z', '#ffd21f', DK, 16)); }
  else if (t < E1) { const a = back(pr(t, 1.2, .3)); m = drips(150, 700, 1560, '#38e1ff', 7, 20, t, 1.4) + G(870, 1650, mix(.92, .56, io(pr(t, 1.2, .3)))) + U(mix(285, 390, a), 1645, mix(.92, 1.22, a));
    if (t > 7.85) m += [...Array(7)].map((_, i) => fly(870 + 110 * Math.sin(i * 2.4), 1340 + 90 * Math.cos(i * 1.9), t, i)).join('');
    if (t > 10.6) m += g(870, 1240, 8 * Math.sin(t * 8), back(pr(t, 10.6, .25)), P('M-150 -58H150V40H20L0 78L-20 40H-150Z', '#fff', DK, 11) + plain('हा हा!', 0, 18, 76, '#1b62ff')); }
  else if (t < E2) { const a = back(pr(t, E1 - .05, .3)), wash = io(pr(t, 13.3, 1.3)), late = t > 17.2;
    m = drips(400, 960, 1560, '#ff9d1c', 7, 60, t, 12.2);
    if (t < 14.75) m += U(mix(230, -330, wash), 1650 - 60 * Math.sin(wash * 3.1), .56, { sad: t > 12.6, r: -50 * wash }).replace(/<text/g, '<text data-free="1"');
    if (t > 13.1 && t < 14.8) m += wave(t, Math.min(pr(t, 13.1, .2), 1 - pr(t, 14.5, .3)));
    m += G(mix(790, late ? 730 : 620, late ? io(pr(t, 17.2, .3)) : a), 1645, mix(.92, late ? 1.1 : 1.22, a));
    if (t > 14.6 && t < 17.25) { const r = io(pr(t, 14.7, 1.3)); m += `<g fill="none" stroke-linecap="round">` + [-380, -240, -90, 60, 220, 360].map((x, i) => { const d = `M${620 + x * .55} 1650q${f1(x * .1)} ${f1(60 * r)} ${f1(x * .3)} ${f1(110 * r)}t${f1(x * .14)} ${f1(120 * r)}`; return `<path d="${d}" stroke="${DK}" stroke-width="30"/><path d="${d}" stroke="#ffd21f" stroke-width="15"/>`; }).join('') + '</g>'; }
    if (late && t < 19.95) m += cracked(t, Math.min(pr(t, 17.4, .25), 1)); 
    if (t >= 19.95) m += report(t, pr(t, 19.95, .25), pr(t, 21.33, .22)); }
  else { const a = back(pr(t, E2 - .05, .35)), end = t > AD, y = 1645, sh = t > 23.6, S = .84;
    const hit = 24 + BT, cx = 540, near = io(pr(t, 23.9, .75));
    m = [...Array(9)].map((_, i) => wheat(60 + i * 120, 330 + 130 * rnd(i + 4), pr(t, 25.3 + (i % 4) * .15, 1.2), t)).join('') +
      G(mix(1300, mix(830, 792, near), a), y, S, { shake: sh }) + U(mix(-260, mix(250, 288, near), a), y, S, { shake: sh });
    const q = pr(t, hit, .55); if (t > hit && q < 1) m += [...Array(12)].map((_, i) => `<path d="M${cx + 60} 1435" />` + g(540, 1435, i * 30, 1, `<path d="M0 ${f1(-60 - 190 * io(q))}v${f1(-90 * (1 - q))}" stroke="${i % 2 ? '#ffd21f' : '#fff'}" stroke-width="20" stroke-linecap="round"/>`)).join(''); }
  // words
  let x = '';
  if (t < 1.33) x = g(0, 0, 0, 1, row(t, { ...L[0], text: 'यूरिया', words: [[-.4]] }, 370, 250, PAL.u, 'u') + g(512, 480, -6, back(pr(t, .1, .2)), plain('बनाम', 0, 24, 100, '#fff', `stroke="${DK}" stroke-width="22" paint-order="stroke" stroke-linejoin="round"`)) + row(t, { ...L[0], text: 'गोबर!', words: [[-.3]] }, 720, 270, PAL.g, 'g'));
  PAIRS.forEach(([a, b], i) => { const e = i + 1 < PAIRS.length ? PAIRS[i + 1][0].s : 99; if (t < a.s - .05 || t >= e - .05 || i === 11 || t >= AD) return; const c = a.who[0], p = H === 'b' ? 'b' : c;
    x += g(0, 0, 0, 1, row(t, a, 350, 185, PAL[p], p) + row(t, b, 620, 215, PAL[p], p)); });
  if (t >= AD) { const a = back(pr(t, AD, .3)), s = pr(t, AD + .1, .9);
    x += g(512, 262, -2, 1 + .03 * j, plain('कितनी बोरी? कौन सी खाद?', 0, 0, 84, '#fff', `stroke="${DK}" stroke-width="24" paint-order="stroke" stroke-linejoin="round"`)) +
      g(512, 440, -2, a * (1 + .015 * j), `<path d="M-470 -96L462 -110L476 92L-458 106Z" fill="#c9ff3d" stroke="${DK}" stroke-width="16"/>` + drips(-420, 430, 96, '#c9ff3d', 9, 90, t, AD + .2) + `<text x="0" y="38" font-size="112" font-weight="700" font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" textLength="872" lengthAdjust="spacingAndGlyphs" text-anchor="middle" fill="${DK}">taazabhav.com/31</text>`) +
      g(512, 690, -2, back(pr(t, 32.3, .3)), plain('फ़सल और एकड़ डालो,', 0, -20, 80, '#ffd21f', `stroke="${DK}" stroke-width="24" paint-order="stroke" stroke-linejoin="round"`) + plain('मुफ़्त हिसाब निकालो', 0, 80, 80, '#ffd21f', `stroke="${DK}" stroke-width="24" paint-order="stroke" stroke-linejoin="round"`)); }
  const src = t >= 20 && t < E2 ? g(540, 806, 0, 1, `<rect x="-452" y="-42" width="904" height="62" rx="10" fill="${DK}" opacity=".85"/>` + plain('स्रोत: ICAR के लंबे खाद परीक्षण (PIB, 2021)', 0, 4, 40, '#fff')) : t >= 26.6 && t < E3 ? g(540, 806, 0, 1, `<rect x="-420" y="-46" width="840" height="70" rx="10" fill="${DK}" opacity=".85"/>` + plain('मात्रा: मिट्टी की जाँच देखकर', 0, 6, 54, '#c9ff3d')) : '';
  const z = 1 + .022 * k + .05 * Math.max(0, 1 - pr(t, 21.33 + BT * .5, .5)) * (t > 21.33 + BT * .5) , flash = Math.max(...[1.28, E1 - .05, E2 - .05, E3 - .03].map(s => t >= s ? 1 - pr(t, s, .16) : 0));
  o += `<g transform="translate(540 960) scale(${z.toFixed(4)}) rotate(${(k * .5 * (Math.floor(t / BT) % 4 < 2 ? 1 : -1)).toFixed(2)}) translate(-540 -960)"><g transform="translate(-20 -30) scale(1.037)">${w}</g>${m}${x}${src}</g>`;
  if (flash > 0) o += `<rect width="1080" height="1920" fill="#fff" opacity="${(flash * .8).toFixed(2)}"/>`;
  return o;
}
