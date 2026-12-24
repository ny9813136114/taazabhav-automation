// "श्रीमान नीलगाय": a silent comedy of the 1920s. Black and white, hand-cranked (12 poses a second), title cards, an iris, and no speech at all.
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), ss = x => x * x * (3 - 2 * x), e = (t, a, d) => ss(p(t, a, d)), mix = (a, b, k) => a + (b - a) * k;
const S = Math.sin, PI = Math.PI, rnd = n => { const x = S(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
const G = (x, y, s, r, b, sx = s) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(+r).toFixed(1)}) scale(${sx} ${s})">${b}</g>`;
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, Ln = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const El = (x, y, a, b, f, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${r ? `transform="rotate(${r} ${x} ${y})"` : ''}/>`;
const T = (s, x, y, z, c = '#f3efe4', x2 = '') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" text-anchor="middle" fill="${c}" ${x2}>${s}</text>`;
const K = '#121211', W = '#f0ece0', INK = `stroke="${K}" stroke-width="7" stroke-linejoin="round"`;

// ---------- the guest ----------
const hat = (x, y, r = 0, s = 1) => G(x, y, s, r, P('M-92,0C-60,22 60,22 92,0C70,-14 -70,-14 -92,0Z', '#2a2927', INK) + P('M-54,-6C-60,-84 -40,-98 0,-92C40,-98 60,-84 54,-6C30,8 -30,8 -54,-6Z', '#35332f', INK) + P('M-56,-28C-20,-16 20,-16 56,-28L55,-6C30,8 -30,8 -54,-6Z', '#cfc9b8'));
const leg = (x, y, a, b, c, f) => { const r = PI / 180, kx = x + S(a * r) * 128, ky = y + Math.cos(a * r) * 128, fx = kx + S(b * r) * 118, fy = ky + Math.cos(b * r) * 118;
  return Ln(`M${x},${y}L${kx},${ky}`, K, f + 12) + Ln(`M${kx},${ky}L${fx},${fy}`, K, 36) + Ln(`M${x},${y}L${kx},${ky}`, c, f) + Ln(`M${kx},${ky}L${fx},${fy}`, c, 24) +
    Ln(`M${mix(kx, fx, .72)},${mix(ky, fy, .72)}L${mix(kx, fx, .84)},${mix(ky, fy, .84)}`, W, 25, 'style="stroke-linecap:butt"') + G(fx, fy, 1, 0, P('M-19,-8L17,-8L27,20L-21,20Z', K)); };
// neck and head stand on their own origin; o: head (turn), jaw 0..1, lid 0 open..1 shut, hat, bib, look, tongue
const headG = o => G(96, -236, 1, o.head || 0,
  P('M-28,-34C-86,-70 -118,-62 -126,-46C-104,-14 -62,-4 -24,-6Z', '#9b9688', INK) + P('M-38,-32C-76,-56 -98,-54 -106,-46C-88,-26 -60,-18 -34,-18Z', '#c9c3b3') +
  Ln('M-6,-52C-10,-88 -2,-108 14,-126', K, 24) + Ln('M-6,-52C-10,-88 -2,-108 14,-126', '#4a4843', 11) + Ln('M26,-54C28,-88 38,-104 54,-118', K, 24) + Ln('M26,-54C28,-88 38,-104 54,-118', '#5c5952', 11) +
  P(`M30,34C70,44 116,${52 + 26 * (o.jaw || 0)} 158,${52 + 34 * (o.jaw || 0)}C178,${54 + 30 * (o.jaw || 0)} 176,${34 + 12 * (o.jaw || 0)} 160,28L40,10Z`, '#7a766b', INK) +
  (o.tongue ? P(`M128,44C150,60 ${176 + 90 * o.tongue},${40 - 40 * o.tongue} ${190 + 100 * o.tongue},${20 - 70 * o.tongue}C${214 + 100 * o.tongue},${40 - 60 * o.tongue} 190,86 134,64Z`, '#d9d3c5', INK) : '') +
  P('M-46,-26C-30,-66 28,-72 66,-46C104,-26 146,-20 178,0C200,16 196,40 172,44C130,48 70,50 24,42C-24,38 -58,12 -46,-26Z', '#9b9688', INK) +
  P('M140,-14C160,-10 186,0 190,20C190,38 170,42 152,40C140,24 136,2 140,-14Z', '#33312e') + El(172, 10, 7, 5, '#000') + El(70, 26, 17, 12, W) + El(34, 30, 11, 9, W) +
  El(44, -16, 23, 20, W) + El(46 + 7 * (o.look || 0), -12, 13, 14, K) + El(50 + 7 * (o.look || 0), -17, 4, 4, W) +
  P(`M18,${-40}C34,-50 60,-46 72,-26L72,${-20 + 34 * (o.lid ?? .3)}C54,${-24 + 36 * (o.lid ?? .3)} 34,${-24 + 36 * (o.lid ?? .3)} 18,${-18 + 24 * (o.lid ?? .3)}Z`, '#7a766b') + Ln(`M18,${-18 + 24 * (o.lid ?? .3)}C34,${-24 + 36 * (o.lid ?? .3)} 54,${-24 + 36 * (o.lid ?? .3)} 72,${-20 + 34 * (o.lid ?? .3)}L82,${-26 + 34 * (o.lid ?? .3)}`, K, 7) +
  (o.sprig ? Ln('M166,40C196,60 206,30 236,34', '#d8d2c0', 8) + [0, 1, 2, 3].map(i => El(206 + i * 12, 40 - i * 5 + (i % 2 ? 9 : -9), 9, 5, '#d8d2c0', i % 2 ? 30 : -30)).join('') : '') +
  (o.hat ? hat(12, -66 - 30 * (o.lift || 0), -8 - 20 * (o.lift || 0), 1) : ''));
const gai = (o = {}) => { const w = o.walk ? o.step * 2 * PI : 0, sw = (ph, k = 26) => o.walk ? S(w + ph) * k : 0, bend = ph => o.walk ? Math.max(0, S(w + ph + 1.4)) * 44 : 0, L = o.legs || [0, 0, 0, 0];
  const c1 = '#5d5950', c2 = '#8a8578';
  return leg(-150, -262, sw(0) + L[0], sw(0) - bend(0) + L[0] - 6, c1, 40) + leg(120, -262, sw(PI) + L[1], sw(PI) - bend(PI) + L[1], c1, 36) +
    Ln(`M-222,-366C-262,-330 ${-262 + 16 * S((o.t || 0) * 5)},-260 ${-250 + 30 * S((o.t || 0) * 5)},-196`, K, 20) + El(-250 + 30 * S((o.t || 0) * 5), -182, 14, 32, K) +
    P('M-228,-356C-222,-428 -120,-436 -40,-446C40,-458 90,-496 146,-486C206,-474 232,-380 208,-306C190,-244 120,-222 60,-226C-20,-222 -100,-240 -164,-240C-222,-244 -240,-300 -228,-356Z', '#9b9688', INK) +
    P('M-200,-300C-150,-262 -20,-262 60,-258C120,-256 170,-280 196,-320C190,-250 120,-230 60,-234C-20,-230 -100,-246 -164,-248C-190,-250 -204,-276 -200,-300Z', '#7a756a') + P('M-190,-392C-120,-420 0,-420 90,-452C40,-420 -60,-396 -186,-370Z', '#b8b2a3') +
    leg(-172, -258, sw(PI) + L[2], sw(PI) - bend(PI) + L[2] - 6, c2, 44) + leg(150, -262, sw(0) + L[3], sw(0) - bend(0) + L[3], c2, 38) +
    El(-176, -296, 40, 44, '#918c7f') + El(150, -300, 36, 42, '#918c7f') +
    G(150, -424, 1, o.neck || 0, P('M-66,14C-34,-70 14,-160 62,-262C96,-280 132,-256 134,-226C124,-150 106,-50 62,64C20,84 -50,66 -66,14Z', '#9b9688', INK) +
      Ln('M-56,-14C-30,-90 14,-172 56,-254', K, 18, 'stroke-dasharray="3 22"') + P('M120,-196C134,-170 124,-130 108,-104C92,-120 98,-172 120,-196Z', W) + P('M96,-84C112,-60 112,-24 94,6C84,-18 82,-60 96,-84Z', K) +
      (o.bib ? P('M22,-150C60,-126 100,-126 132,-150C150,-90 120,-10 72,24C40,-20 18,-90 22,-150Z', W, INK) + P('M128,-152L176,-168L170,-122Z', W, INK) + [0, 1, 2].map(i => El(66 + i * 14, -96 + i * 34, 7, 7, '#a59f90')).join('') : '') + headG(o)); };
const Gai = (x, y, s, o, flip) => G(x, y, s, o.tilt || 0, gai(o), flip ? -s : s);

// ---------- the farmer: h1/h2 hands, f1/f2 feet (from the point between his feet) ----------
const man = (o = {}) => { const { h1 = [-120, -250], h2 = [120, -250], f1 = [-44, 0], f2 = [44, 0], y = 0, mouth = 0, eye = 0, up = 0, brow = 0, wild = 0, lean = 0 } = o;
  const arm = (sx, h, k) => { const sy = -372 + y, mx = (sx + h[0]) / 2 + k, my = (sy + h[1]) / 2 + 34; return Ln(`M${sx},${sy}Q${mx},${my} ${h[0]},${h[1]}`, K, 52) + Ln(`M${sx},${sy}Q${mx},${my} ${h[0]},${h[1]}`, W, 38) + `<circle cx="${h[0]}" cy="${h[1]}" r="21" fill="#dcd6c6" ${INK}/>`; };
  const lg = (x, f) => Ln(`M${x},${-180 + y}Q${(x + f[0]) / 2 + (x < 0 ? -26 : 26)},${(-150 + f[1]) / 2} ${f[0]},${f[1] - 22}`, K, 62) + Ln(`M${x},${-180 + y}Q${(x + f[0]) / 2 + (x < 0 ? -26 : 26)},${(-150 + f[1]) / 2} ${f[0]},${f[1] - 22}`, '#e2dccc', 48) + P(`M${f[0] - 26},${f[1] - 26}C${f[0]},${f[1] - 40} ${f[0] + 54},${f[1] - 22} ${f[0] + 58},${f[1]}L${f[0] - 28},${f[1]}Z`, K);
  return lg(-34, f1) + lg(34, f2) + (o.back ? arm(-64, h1, -40) : '') + G(0, 0, 1, lean, P(`M-84,${-392 + y}C-40,${-416 + y} 40,${-416 + y} 84,${-392 + y}C96,${-300 + y} 92,${-220 + y} 88,${-160 + y}C40,${-134 + y} -40,${-134 + y} -88,${-160 + y}C-92,${-220 + y} -96,${-300 + y} -84,${-392 + y}Z`, W, INK) +
      P(`M-84,${-392 + y}L-22,${-404 + y}L-14,${-206 + y}L-90,${-214 + y}C-96,${-290 + y} -92,${-340 + y} -84,${-392 + y}Z M84,${-392 + y}L22,${-404 + y}L14,${-206 + y}L90,${-214 + y}C96,${-290 + y} 92,${-340 + y} 84,${-392 + y}Z`, '#2b2a28') + [0, 1, 2].map(i => El(28, -360 + y + i * 50, 6, 6, W)).join('') +
      G(0, -470 + y, 1, o.head || 0, P('M-86,-30C-92,60 -52,96 0,98C52,96 92,60 86,-30C80,-90 -80,-90 -86,-30Z', '#f7f4ea', INK) + El(-92, 8, 15, 24, '#e6e0d0') + El(92, 8, 15, 24, '#e6e0d0') +
        [-34, 34].map(x => El(x, -2, 27, 25 + 8 * up, '#8d887b') + El(x, -2, 20, 20 + 8 * up, '#fff') + El(x + 9 * eye, 0, 9, 10, K) + Ln(`M${x - 26},${-40 - 14 * up + (x < 0 ? 1 : -1) * 12 * brow * -1}L${x + 26},${-40 - 14 * up + (x < 0 ? 1 : -1) * 12 * brow}`, K, 13)).join('') +
        El(0, 26, 13, 17, '#dcd6c6') + (mouth ? El(0, 72, 22 + 8 * mouth, 8 + 18 * mouth, K) : Ln('M-20,72Q0,84 20,72', K, 6)) +
        P(wild ? 'M0,40C-30,26 -60,10 -96,-26C-88,30 -40,66 0,58C40,66 88,30 96,-26C60,10 30,26 0,40Z' : 'M0,38C-28,30 -56,40 -84,24C-78,60 -34,68 0,56C34,68 78,60 84,24C56,40 28,30 0,38Z', K) +
        (o.hat ? hat(0, -66, 4, 1.12) : P('M-98,-36C-110,-104 -40,-140 10,-130C70,-134 112,-96 98,-36C50,-62 -50,-62 -98,-36Z', '#cbc5b5', INK) + Ln('M-88,-58C-30,-104 40,-100 88,-66 M-70,-92C-20,-126 50,-122 78,-92', '#827d70', 7) + P('M86,-60C130,-60 136,-10 124,30C108,20 96,-10 84,-34Z', '#cbc5b5', INK)))) +
    (o.back ? '' : arm(-70, h1, -34)) + arm(70, h2, 34); };
const Man = (x, y, s, o, flip) => G(x, y, s, 0, man(o), flip ? -s : s);
const putla = (withHat, r = 0) => G(0, 0, 1, r, Ln('M0,10L0,-520', K, 26) + Ln('M0,10L0,-520', '#8d877a', 14) + Ln('M-190,-372L190,-372', K, 26) + Ln('M-190,-372L190,-372', '#8d877a', 14) +
  P('M-170,-398L170,-398L176,-330L92,-326L104,-150L62,-172L30,-140L-8,-170L-46,-138L-98,-158L-90,-326L-176,-330Z', '#a7a192', INK) + P('M20,-300l56,-6l6,54l-58,6Z', '#5d5a52', INK) + Ln('M-186,-372l-34,-22M-186,-372l-40,4M-186,-372l-30,26M186,-372l34,-22M186,-372l40,4M186,-372l30,26', '#ddd7c6', 7) +
  El(0, -480, 78, 82, '#4b4842') + El(-6, -486, 66, 70, '#6e6a61') + El(-30, -492, 14, 17, W) + El(26, -492, 14, 17, W) + Ln('M-34,-446l14,12l14,-12l14,12l14,-12l14,12', W, 7) + (withHat ? hat(0, -548, -6, 1.1) : Ln('M-20,-560l6,-26M4,-562l0,-30M24,-558l10,-24', '#ddd7c6', 6)));

// ---------- places ----------
const sky = t => `<rect width="1080" height="1920" fill="url(#sk)"/>` + [...Array(26)].map((_, i) => El(rnd(i) * 1080, 160 + rnd(i + 50) * 700, 3 + 2 * rnd(i + 9), 3 + 2 * rnd(i + 9), W)).join('') + `<circle cx="790" cy="560" r="230" fill="#fff" opacity=".10"/><circle cx="790" cy="560" r="150" fill="#f2eee2"/>` + El(745, 520, 30, 24, '#d2ccbc') + El(830, 600, 40, 30, '#d8d2c3') + El(815, 490, 16, 13, '#d2ccbc') +
  P('M0,1130C160,1040 320,1090 470,1060C640,1020 860,1080 1080,1010L1080,1400L0,1400Z', '#35342f') + P('M60,1120l0,-120M40,1010c-60,-10 -50,-90 10,-90c10,-60 90,-50 80,10c50,20 30,80 -30,80Z', '#262522', 'stroke="#262522" stroke-width="16"');
const wheat = (x, y, h, sw, c) => Ln(`M${x},${y}Q${x + sw * .3},${y - h * .5} ${x + sw},${y - h}`, c, 7) + [0, 1, 2, 3].map(i => El(x + sw * (1 - i * .1) + (i % 2 ? 9 : -9), y - h + i * 17, 8, 14, c, i % 2 ? 28 : -28)).join('');
const row = (y, h, c, t, a = -20, b = 1100, d = 44, n = 0) => { let s = ''; for (let x = a, i = 0; x < b; x += d, i++) s += wheat(x + 14 * rnd(i + n), y + 12 * rnd(i + n + 7), h * (.85 + .3 * rnd(i + n + 3)), 10 * S(t * 2.4 + i * .7 + n), c); return s; };
const field = t => sky(t) + P('M0,1220C300,1190 760,1200 1080,1215L1080,1920L0,1920Z', 'url(#gr)') + row(1270, 150, '#8c877a', t, -20, 1100, 40, 1) + row(1330, 170, '#a8a294', t, -20, 1100, 46, 30);
const front = t => row(1700, 190, '#cfc9b8', t, -20, 1100, 58, 60) + row(1850, 240, '#e6e0cf', t, -20, 1100, 70, 90);
const cactus = (x, y, k, n) => G(x, y, k, 0, (n % 2 ? Ln('M0,0L0,-250M0,-90C-70,-90 -72,-120 -72,-176M0,-130C60,-130 64,-160 64,-214', K, 74) + Ln('M0,0L0,-250M0,-90C-70,-90 -72,-120 -72,-176M0,-130C60,-130 64,-160 64,-214', '#7f7b6f', 58) + Ln('M-10,-6L-10,-246M12,-6L12,-246M-72,-120L-72,-172M64,-160L64,-208', '#55524a', 5)
  : El(0, -60, 62, 72, K) + El(0, -60, 54, 64, '#8f8a7d') + El(-44, -158, 50, 62, K, -22) + El(-44, -158, 42, 54, '#9d9789', -22) + El(48, -164, 48, 60, K, 24) + El(48, -164, 40, 52, '#87826f', 24)) +
  [...Array(9)].map((_, i) => { const a = rnd(i + n * 9) * 90 - 45, b = -30 - rnd(i + n * 5 + 2) * 170; return Ln(`M${a},${b}l-7,-11M${a},${b}l9,-9`, W, 3.5); }).join('') + (n % 2 ? El(0, -290, 16, 12, W) : El(-60, -218, 13, 10, W)));
const chilli = (x, y, k, t, n) => G(x, y, k, 3 * S(t * 3 + n), Ln('M0,0L0,-96M0,-50L-36,-94M0,-60L34,-108', '#55524a', 8) + [[-40, -104], [0, -118], [38, -116], [-18, -80], [20, -84]].map(([a, b], i) => El(a, b, 25, 13, i % 2 ? '#8f8a7d' : '#6f6b60', i * 40)).join('') + [[-34, -84], [4, -92], [34, -90]].map(([a, b]) => P(`M${a - 8},${b}C${a - 10},${b + 30} ${a},${b + 48} ${a + 12},${b + 58}C${a + 14},${b + 30} ${a + 12},${b + 10} ${a + 8},${b}Z`, W, `stroke="${K}" stroke-width="4"`)).join(''));
const lemon = (x, y, k, t, n) => G(x, y, k, 0, [...Array(11)].map((_, i) => { const a = (i - 5) * 22; return Ln(`M${a * .2},0Q${a * .4},-120 ${a + 8 * S(t * 3 + n + i)},${-190 + Math.abs(i - 5) * 16}`, i % 2 ? '#bdb7a6' : '#96917f', 9); }).join(''));

// ---------- cards ----------
const frameCard = (w = 0) => `<rect width="1080" height="1920" fill="#0b0b0a"/>` + G(540, 860, 1, w, `<rect x="-470" y="-520" width="940" height="1040" fill="none" stroke="${W}" stroke-width="7"/><rect x="-446" y="-496" width="892" height="992" fill="none" stroke="${W}" stroke-width="2.5"/>` +
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `<g transform="translate(${a * 446} ${b * 496}) scale(${-a} ${-b})">` + P('M0,0L150,0C120,8 96,24 92,52C70,40 44,44 42,70C16,72 8,110 0,150Z', W) + El(58, 58, 12, 12, W) + '</g>').join('') + Ln('M-150,330C-90,300 -50,360 0,330C50,300 90,360 150,330', W, 6) + El(0, 330, 12, 12, W));
const card = (a, b, z = 118) => frameCard() + T(a, 540, 700, 70) + Ln('M430,760L650,760', W, 4) + (Array.isArray(b) ? b : [b]).map((x, i) => T(x, 540, 920 + i * z * 1.35, z)).join('');
const strip = (n, rows, k) => k <= 0 ? '' : G(540, 330, 1, 0, `<rect x="-480" y="-165" width="960" height="330" fill="#0b0b0a" stroke="${W}" stroke-width="6"/><rect x="-462" y="-147" width="924" height="294" fill="none" stroke="${W}" stroke-width="2"/>` + T(rows[0], 0, -28, 68) + T(rows[1], 0, 92, 56, '#d9d3c2'), cl(k * 1.6));
const iris = (x, y, r) => P(`M-20,-20H1100V1940H-20ZM${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`, '#050505', 'fill-rule="evenodd"');
const note = (x, y, k) => G(x, y, k, 0, El(0, 0, 26, 19, W, -18) + Ln('M24,-6L24,-110C40,-80 74,-84 66,-44', W, 9));
const drop = (x, y) => P(`M${x},${y - 24}C${x + 20},${y} ${x + 14},${y + 20} ${x},${y + 20}C${x - 14},${y + 20} ${x - 20},${y} ${x},${y - 24}Z`, W, `stroke="${K}" stroke-width="4"`);

// ---------- scenes ----------
const C = [3.4, 4.7, 8.7, 9.9, 13.7, 15.0, 19.4, 22.0, 25.4, 29.0, 32.0];   // cuts; the piano reads them too
const sGuest = q => { const jaw = .5 + .5 * S(q * 13), look = q > 2.3 ? 1 : 0; return field(q) + Gai(430, 1640, 1.18, { t: q, head: 6, neck: 8, jaw: q > 2.3 ? 0 : jaw, lid: q > 2.3 ? .05 : .5, look, bib: 1, sprig: 1 }) + front(q); };
const sPutla = u => { const run = p(u, 0, .7), away = p(u, 1, .4), walk = p(u, 1.1, 1.1), bow = e(u, 2.2, .3) * (1 - e(u, 2.8, .25)), took = p(u, 2.75, .45), mx = away > 0 ? mix(300, -190, away) : mix(-200, 330, run);
  const gx = mix(1330, 800, walk), hx = mix(300, 0, took); let s = field(u);
  s += u > .7 ? G(300, 1620, 1.12, u < 1 ? S(u * 60) * 5 : 0, putla(took <= 0)) : '';
  s += u < 1.4 ? Man(mx, 1630, 1.02, { h1: [-150, -430], h2: [110, -430], f1: [-70 * S(u * 26), -30 * Math.max(0, S(u * 26))], f2: [70 * S(u * 26), -30 * Math.max(0, -S(u * 26))], brow: 1, mouth: .3 }, away > 0) + (u < .7 ? G(mx - 20, 1240, 1.12, 88, putla(true)) : '') : '';
  s += Gai(gx, 1640, 1.1, { t: u, walk: walk > 0 && walk < 1, step: u * 1.9, bib: 1, neck: 4 + 52 * bow, head: 4 + 24 * bow, tilt: -5 * bow, lid: bow > .4 ? 1 : .35, hat: took >= 1 ? 1 : 0, lift: took >= 1 ? 1 - p(u, 3.2, .2) : 0 }, true);
  if (took > 0 && took < 1) s += hat(mix(300, 560, took), mix(1000, 850, took) - 220 * S(took * PI), 360 * took, 1.15);
  s += front(u); if (u > 2.9) s += Man(170, 1960, 1, { up: 1, mouth: 1, eye: 1, h1: [-90, -430], h2: [96, -430] }); return s; };
const sThali = u => { const bang = S(u * 42), tired = e(u, 2.75, .3), sway = S(u * 5.2); let s = field(u);
  s += Gai(690, 1640 - 26 * Math.abs(S(u * 5.2)), 1.1, { t: u * 2, bib: 1, hat: 1, lid: 1, neck: 6 + 9 * sway, head: 12 * sway, legs: [16 * sway, -22 * Math.max(0, sway), -10 * sway, -34 * Math.max(0, -sway)], tilt: 2.5 * sway }, true);
  const h = tired > .5; s += Man(230, 1650, 1.04, h ? { h1: [-150, -120], h2: [150, -110], y: 60, head: 16, brow: -1, mouth: .5, f1: [-90, 0], f2: [90, 0] } : { h1: [-60, -330], h2: [70 + 40 * bang, -380 + 50 * bang], brow: 1, mouth: .8, head: 5 * bang, eye: 1 });
  s += h ? G(400, 1660, 1, 70, El(0, 0, 100, 100, '#dcd6c6') + El(0, 0, 76, 76, '#8f8a7d')) : G(180, 1310, 1, 0, El(0, 0, 112, 112, K) + El(0, 0, 104, 104, '#dcd6c6') + El(0, 0, 80, 80, '#a39d8e') + El(-24, -26, 24, 16, '#f4f0e5', -30)) + Ln(`M${300 + 42 * bang},${1255 + 50 * bang}L${230 + 34 * bang},${1262 + 40 * bang}`, K, 20);
  if (!h) [0, 1, 2].forEach(i => { const k = (u * 2.6 + i / 3) % 1; s += `<circle cx="180" cy="1310" r="${130 + 230 * k}" fill="none" stroke="${W}" stroke-width="8" opacity="${((1 - k) * .7).toFixed(2)}"/>`; });
  [0, 1, 2].forEach(i => { const k = (u * .55 + i / 3) % 1; s += note(560 + i * 130 + 30 * S(u * 4 + i * 2), 900 - 280 * k, (1 - k) * 1.2 + .1); }); return s + front(u); };
const sKhud = u => { const w = p(u, .7, 1.1), nap = p(u, 2.0, .35), lick = u > 2.75 && u < 3.19 ? Math.max(0, S((u - 2.75) * 7)) : 0, hatOn = p(u, 3.35, .3), wet = u > 3.0; let s = field(u);
  s += Ln('M330,1640L330,1130', K, 34) + Ln('M330,1640L330,1130', '#8d877a', 20);
  s += Man(330, 1640, 1.1, { h1: [-250, -372 + 4 * S(u * 50)], h2: [250, -372 + 4 * S(u * 46)], eye: S(u * 9) > 0 && u < 1.9 ? 1 : u < 1.9 ? -1 : 1, up: 1, mouth: wet ? .7 : 0, wild: wet, hat: hatOn >= 1, head: wet ? -7 : 0 });
  [0, 1, 2].forEach(i => { const k = (u * 1.3 + i / 3) % 1; s += drop(330 + [-130, 126, -110][i], 1010 + 170 * k); });
  s += Gai(mix(1400, 835, w), 1640, 1.1, { t: u, walk: w > 0 && w < 1, step: u * 1.9, bib: nap <= 0, hat: hatOn <= 0, neck: 5 + 13 * e(u, 2.3, .3) * (1 - e(u, 3.2, .15)), head: 5 + 13 * e(u, 2.3, .3) * (1 - e(u, 3.2, .15)), lid: .4, tongue: lick, jaw: lick }, true);
  const nx = mix(650, 560, nap), ny = mix(1010, 1236, nap); if (nap > 0) s += G(nx, ny, 1.15, nap < 1 ? 40 * S(nap * 9) : 4 * S(u * 6), P('M-52,-8C-20,4 20,4 52,-8L44,150C16,136 -14,166 -46,148Z', W, INK) + El(-8, 60, 8, 8, '#a59f90') + El(14, 96, 8, 8, '#a59f90'));
  if (hatOn > 0 && hatOn < 1) s += hat(mix(600, 330, hatOn), mix(850, 1000, hatOn) - 160 * S(hatOn * PI), -360 * hatOn, 1.15); return s + front(u); };
const hedge = (t, k) => [...Array(9)].map((_, i) => { const a = p(k, i * .09, .16), b = a < 1 ? a * (1.35 - .35 * a) : 1; return a > 0 ? cactus(60 + i * 122, 1440 + 14 * (i % 3), 1.05 * b, i) : ''; }).join('');
const wide = (t, k, man0) => sky(t) + P('M0,1220C300,1190 760,1200 1080,1215L1080,1920L0,1920Z', 'url(#gr)') + row(1250, 170, '#a8a294', t, -20, 1100, 40, 1) + man0 + row(1330, 190, '#d6d0bf', t, -20, 1100, 46, 30) + P('M0,1420C300,1404 700,1412 1080,1420L1080,1920L0,1920Z', 'url(#gr)') + hedge(t, k) + [...Array(26)].map((_, i) => G(rnd(i + 200) * 1080, 1640 + rnd(i + 230) * 260, .8 + rnd(i + 260), 0, Ln('M0,0l-16,-26M0,0l0,-34M0,0l16,-24', '#8c877a', 5))).join('');
const sBaad = u => { const x = u < 1.7 ? 60 + 980 * p(u, .1, 1.6) : 230, step = S(u * 28), done = u > 1.75, w = p(u, 1.3, 1.1);
  return wide(u, p(u, .1, 1.7) * 1.02, Man(x, 1400, .92, done ? { hat: 1, h1: [40, -300], h2: [-40, -290], brow: 0, eye: 1, head: -4 } : { hat: 1, h1: [-40, -420 + 60 * step], h2: [120, -300 - 90 * step], f1: [-60 * step, 0], f2: [60 * step, 0], brow: 1 })) +
    Gai(mix(1420, 905, w), 1830, .98, { t: u, walk: w > 0 && w < 1, step: u * 1.9, neck: 6, lid: u > 2.6 ? .02 : .4, hat: 0, head: u > 2.6 ? -4 : 4, jaw: u > 2.6 ? .4 : 0 }, true) + strip(1, ['कैक्टस की जीवित बाड़', 'झटका नहीं, चोट नहीं'], p(u, .1, .3)); };
const plants = (u, t) => [...Array(8)].map((_, i) => { const a = p(u, .1 + i * .11, .22), b = a * (1.4 - .4 * a); return a > 0 ? (i % 2 ? lemon : chilli)(70 + i * 134, 1590 + 16 * (i % 3), (i % 2 ? .95 : 1.25) * b, t, i) : ''; }).join('');
const sMirch = u => { const sniff = e(u, 1.2, .3) * (1 - e(u, 2.05, .2)), no = e(u, 2.15, .2);
  return wide(u + 4, 2, Man(230, 1400, .92, { hat: 1, h1: [40, -300], h2: [-40, -290], eye: 1, head: -4 + 3 * S(u * 8) })) + plants(u, u) +
    Gai(905, 1830, .98, { t: u, neck: 6 + 40 * sniff - 14 * no, head: 4 + 14 * sniff - 26 * no + (no ? 5 * S(u * 20) : 0), lid: no > .5 ? 1 : .1 }, true) + strip(2, ['किनारे मिर्च, लेमनग्रास, खस', 'जानवरों को ये नहीं भातीं'], p(u, .05, .3)); };
const sVida = u => { const bow = e(u, .1, .3) * (1 - e(u, .65, .2)), took = p(u, .95, .4), go = p(u, 1.5, 1.5), wave = S(u * 14), sad = took > 0;
  return wide(u + 8, 2, Man(230, 1400, .92, sad ? { h1: [-110, -520 + 14 * wave], h2: [110, -520 - 14 * wave], eye: 1, up: 1, mouth: 1, hat: 0 } : { hat: 1, h1: [-60, -300], h2: [150 + 30 * wave, -560], eye: 1, head: 5 * wave })) + plants(3, u) +
    Gai(mix(905, 1560, go), 1830, .98, { t: u, walk: go > 0, step: u * 1.9, neck: 4 + 50 * bow, head: 4 + 22 * bow - 5 * go, tilt: -5 * bow, lid: bow > .3 ? 1 : .3, look: 1, hat: took >= 1 }, go <= 0 || took < 1) +
    (took > 0 && took < 1 ? hat(mix(230, 700, took), mix(880, 1130, took) - 260 * S(took * PI), 360 * took, 1.05) : ''); };
const sEnd = u => { const X = [286, 520, 748], L3 = ['स', 'मा', 'प्त'], bite = [2.35, 1.75, 1.15]; let s = `<rect width="1080" height="1920" fill="#050505"/>`; const hx = u < .7 ? 1500 : u < 2.7 ? [0, 1, 2].reduce((x, i) => { const b = [1.15, 1.75, 2.35][i]; return mix(x, X[2 - i] + 150, e(u, b - .4, .32)); }, 1300) : mix(436, 520, e(u, 2.8, .3));
  L3.forEach((c, i) => { if (u < bite[i]) s += T(c, X[i], 900, 260); else [...Array(6)].forEach((_, j) => { const k = (u - bite[i]) / .55; if (k < 1) s += El(X[i] + (rnd(j + i * 7) - .5) * 260 * k, 820 + 200 * k * k + (rnd(j + 30) - .5) * 90, 9, 7, W); }); });
  const chomp = bite.some(b => u > b - .14 && u < b) ? 1 : u > 2.4 ? .5 + .5 * S(u * 15) : .15; if (u > .7) s += G(hx + 60, 1150, 1.3, 0, P('M-760,60C-420,20 -70,-60 34,-262C66,-292 132,-270 134,-226C124,-20 -80,260 -340,420L-760,420Z', '#9b9688', INK) + Ln('M-560,28C-330,0 -60,-70 26,-250', K, 18, 'stroke-dasharray="3 22"') + P('M120,-196C134,-170 124,-130 108,-104C92,-120 98,-172 120,-196Z', W) + headG({ jaw: chomp, lid: u > 2.6 ? .5 : .2, hat: 1, look: u > 3 ? -1 : 0 }), -1.3);
  return s + (u > 1.9 ? T('taazabhav.com', 290, 1400, 56, '#d9d3c2', `font-family="Arial" opacity="${p(u, 1.9, .3)}"`) : ''); };

const DEFS = `<defs><linearGradient id="sk" x2="0" y2="1"><stop offset="0" stop-color="#171716"/><stop offset=".5" stop-color="#5b5851"/><stop offset=".68" stop-color="#8b8679"/></linearGradient><linearGradient id="gr" x2="0" y2="1"><stop offset="0" stop-color="#57544c"/><stop offset="1" stop-color="#1f1e1c"/></linearGradient><radialGradient id="vg" cx=".5" cy=".48" r=".72"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".8"/></radialGradient></defs>`;
// dust, scratches, flicker and the unsteady gate: all counted from the frame number, never random
const film = (t, b, calm) => { const n = Math.floor(t * 15), m = Math.floor(t * 5); let s = '';
  for (let i = 0; i < 9; i++) if (rnd(n * 3 + i) > .45) s += El(rnd(n + i * 11) * 1080, rnd(n * 2 + i * 5) * 1920, 2 + 6 * rnd(n + i), 2 + 4 * rnd(n + i + 4), i % 3 ? W : K);
  for (let i = 0; i < 3; i++) if (rnd(m * 5 + i) > .4) { const x = rnd(m + i * 17) * 1080; s += Ln(`M${x},0L${x + 8 * rnd(n)},1920`, i % 2 ? K : W, 2.5, 'opacity=".26"'); }
  if (rnd(n * 7) > .8) s += Ln(`M${rnd(n) * 900},${rnd(n + 1) * 1500}q40,${60 * rnd(n + 2)} 90,10`, W, 3);
  return DEFS + G(1.5 * S(n * 2.3), 4 * S(n * 1.7) * rnd(n), 1, 0, b) + `<filter id="g" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="1" seed="${n % 97}"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .47 1.6 0 0 0 -.62"/></filter><rect width="1080" height="1920" filter="url(#g)" opacity="${calm ? .35 : .55}"/>` + s + `<rect width="1080" height="1920" fill="url(#vg)"/><rect width="1080" height="1920" fill="#fff" opacity="${(.05 * rnd(n + 77)).toFixed(3)}"/>`; };

function frame(t) { const q = Math.floor(t * 12 + .001) / 12; let b, calm = 0;
  if (t < C[0]) { b = sGuest(q) + G(540, 330, 1, 0, `<rect x="-480" y="-165" width="960" height="330" fill="#0b0b0a" stroke="${W}" stroke-width="6"/>` + T('रात, खेत और बिन बुलाए', 0, -30, 66) + T('श्रीमान नीलगाय', 0, 98, 104)); if (t < .5) b += iris(620, 1100, 260 + 1500 * e(t, 0, .5)); }
  else if (t < C[1]) b = card('किसान का उपाय नं. 1', 'पुतला!', 170), calm = 1;
  else if (t < C[2]) b = sPutla(q - C[1]);
  else if (t < C[3]) b = card('उपाय नं. 2', ['थाली', 'बजाओ!'], 150), calm = 1;
  else if (t < C[4]) b = sThali(q - C[3]);
  else if (t < C[5]) b = card('उपाय नं. 3', ['ख़ुद पुतला', 'बन जाओ!'], 140), calm = 1;
  else if (t < C[6]) b = sKhud(q - C[5]);
  else if (t < C[7]) b = frameCard() + T('“बाड़ लगा लेते,', 540, 690, 108) + T('भाई साहब!”', 540, 850, 118) + T('श्रीमान नीलगाय', 540, 1040, 60, '#cfc9b8'), calm = 1;
  else if (t < C[8]) b = sBaad(q - C[7]);
  else if (t < C[9]) b = sMirch(q - C[8]);
  else if (t < C[10]) { b = sVida(q - C[9]); if (t > C[10] - .6) b += iris(700, 1150, 1500 * (1 - e(t, C[10] - .6, .58)) + 1); }
  else b = sEnd(q - C[10]), calm = 1;
  return film(t, b, calm); }
