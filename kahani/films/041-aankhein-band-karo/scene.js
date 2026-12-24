// "आँखें बंद करके सुनो": a radio play. The only picture is one living line. It is a shut eyelid, then rain on water,
// a worried voice, a phone, and at the very end the eye that opens. Its height comes from the real sound (wave.js). frame(t) -> SVG.
const L = LINES, CY = 800, X0 = 110, X1 = 970;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k, f1 = x => (+x).toFixed(1);
const COL = { kahani: '#f3eee2', kisan: '#ffb155', beti: '#ff8f86', phone: '#62e0d4', none: '#8fa6bf', ring: '#ffe15a' };
const hash = n => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], cl(k))).toString(16).padStart(2, '0')).join(''); };
const T = (s, x, y, z, c, o = 1, w = 400, e = '') => o <= 0 ? '' : `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" text-anchor="middle" fill="${c}" opacity="${o.toFixed(2)}" ${e}>${s}</text>`;
// smoothed bands: fast up, slow down
const lv = (A, t, i) => { let m = 0; for (let k = 0; k < 7; k++) { const r = A[Math.max(0, Math.min(A.length - 1, Math.floor(t * 24) - k))]; m = Math.max(m, (r[i] / 99) * (1 - k * .15)); } return m; };
const who = t => { const l = L.find(q => t >= q.s - .08 && t <= q.e + .12); return l ? l.who : 'none'; };
const colour = t => { let c = COL.none; for (const l of L) { const k = p(t, l.s - .15, .25) * (1 - p(t, l.e + .1, .5)); if (k > 0) c = blend(COL.none, COL[l.who], k); } const r = p(t, CUE.dial - .1, .2) * (1 - p(t, CUE.pick, .3)); if (r > 0) c = blend(c, COL.ring, r); const o = p(t, CUE.open - 1.2, 1); return blend(c, '#ffe9b8', o); };
// how each one moves: [wave numbers used, spread, travel speed, softness]
const WAY = { kahani: [.8, 1.1, 1.2], kisan: [.55, 1.35, 2.2], beti: [1.5, .95, 5], phone: [1.1, .8, 3.4], none: [1, 1, 1.5] };
const lid = t => Math.max(1 - io(p(t, 1.2, 3)), 0), openK = t => io(p(t, CUE.open - .55, 1.1));
const wave = (t, x, sgn = 1) => { const u = (x - X0) / (X1 - X0), win = Math.sin(Math.PI * cl(u)) ** .8, w = WAY[who(t)]; let v = 0, a = 0;
  for (let i = 0; i < 16; i++) { const e = lv(WV, t, i); if (e > .02) v += e * Math.sin(6.283 * u * (1.2 + i * 1.35) * w[0] + (i % 2 ? 1 : -1) * t * (w[2] + i * .55) + i * 1.9) / (1 + i * .16); }
  for (let i = 0; i < 16; i++) { const e = lv(AV, t, i); if (e > .05) a += e * Math.sin(6.283 * u * (3 + i * 2.6) + (i % 2 ? 1 : -1) * t * (3 + i) + i) / (1 + i * .3); }
  if (who(t) === 'phone') v = Math.max(-1.15, Math.min(1.15, v * 1.5));                     // the thin, clipped phone line
  let y = v * 118 * w[1] * win + a * 24 * win;
  const rk = cl(p(t, CUE.ring, .1) * (1 - p(t, CUE.pick, .1))), on = [0, .6, 1.5].some(q => t > CUE.ring + q && t < CUE.ring + q + .42); if (rk && on) y += 96 * win * win * Math.sin(u * 150) * Math.cos(t * 157) ;
  // he sleeps: the whole line breathes
  for (const [q, d, s] of [[CUE.snore, .75, -1], [CUE.snore + .82, .6, 1]]) if (t > q && t < q + d) { const k = Math.sin(Math.PI * (t - q) / d); y += s * k * win * (110 + 16 * Math.sin(u * 60 - t * 60)); }
  // the shut lid at the start, the opening eye at the end
  y = 300 * Math.tanh(y / 300) ;
  const arch = Math.sin(Math.PI * cl(u)); y = mix(y, y * .35 + 95 * arch, lid(t)); const o = openK(t); return mix(y, y * .22 + sgn * -262 * arch ** .82, o); };
const path = (t, sgn = 1, dy = 0, k = 1) => { let d = ''; for (let i = 0; i <= 172; i++) { const x = X0 + (X1 - X0) * i / 172; d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(CY + dy + k * wave(t, x, sgn)); } return d; };
const glow = (d, c, w, o) => [[w * 9, .05], [w * 5, .09], [w * 2.6, .2], [w, 1]].map(q => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(q[0])}" stroke-linecap="round" stroke-linejoin="round" opacity="${(q[1] * o).toFixed(3)}"/>`).join('') + `<path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(w * .35)}" stroke-linecap="round" opacity="${(.75 * o).toFixed(2)}"/>`;
// rain seen from the side: a drop falls on the line, two rings leave it
const rainAt = t => { const P = [[0, 0], [.5, .8], [4, 1], [11, 1], [16, .7], [21, .45], [37, .4], [38.5, .75], [41, .5], [45, .28], [48, .08], [50, 0], [60, 0]]; for (let i = 0; i < P.length - 1; i++) if (t < P[i + 1][0]) return mix(P[i][1], P[i + 1][1], (t - P[i][0]) / (P[i + 1][0] - P[i][0])); return 0; };
const rain = t => { let s = ''; const n = 34; for (let i = 0; i < n; i++) { const T0 = .95 + .5 * hash(i), c = Math.floor((t + hash(i + 9) * T0) / T0), a = (t + hash(i + 9) * T0) / T0 - c, id = i * 31 + c * 7, x = X0 + 20 + (X1 - X0 - 40) * hash(id); if (hash(id + 2) > rainAt(t)) continue; const y1 = CY + wave(t, x) - 8;
    if (a < .42) { const y = y1 - (1 - a / .42) * 520; s += `<path d="M${f1(x)} ${f1(y - 34)}V${f1(y)}" stroke="#9fc0e0" stroke-width="3" stroke-linecap="round" opacity="${f1(.12 + .5 * (a / .42) ** 2)}"/>`; }
    else { const k = (a - .42) / .58; s += `<path d="M${f1(x - 6 - 34 * k)} ${f1(y1 - 16 * k)}l-3 -6M${f1(x + 6 + 34 * k)} ${f1(y1 - 16 * k)}l3 -6" stroke="#b9d5ee" stroke-width="4" stroke-linecap="round" opacity="${f1(.7 * (1 - k))}"/>`; } } return s; };
// lashes of the shut eye
const lashes = t => { const o = lid(t), q = openK(t); if (o <= 0 && q <= 0) return ''; let s = ''; for (let i = 0; i < 11; i++) { const u = .1 + .08 * i, x = X0 + (X1 - X0) * u, y = CY + wave(t, x, 1), a = (u - .5) * 1.5, sg = q > 0 ? -1 : 1, l = q > 0 ? 58 * q : 74 * o; s += `<path d="M${f1(x)} ${f1(y)}q${f1(l * Math.sin(a) * .3)} ${f1(sg * l * .6)} ${f1(l * Math.sin(a))} ${f1(sg * l * Math.cos(a))}" fill="none" stroke="${q > 0 ? '#ffe9b8' : '#cfd6de'}" stroke-width="7" stroke-linecap="round" opacity="${f1(q > 0 ? q : o)}"/>`; } return s; };
// words: only what is being said now, quiet, in the speaker's colour
const subs = t => { let s = ''; for (const l of L) { if (t < (l === L[0] ? -1 : l.s - .1) || t > l.e + .35 || l === L[8] && t > CUE.open + .1) continue; const parts = l.text.match(/[^।?!…]+[।?!…]*/g).map(x => x.trim()).filter(Boolean); let n = 0, cur = parts[0]; const cnt = l.words.length, len = l.text.length;
    let c = 0; for (const q of parts) { const first = q.split(' ')[0].replace(/[।?!…,]/g, ''), est = l.s + c / len * (l.e - l.s), hit = l.words.filter(x => x[1].replace(/[।?!…,]/g, '') === first).sort((a, b) => Math.abs(a[0] - est) - Math.abs(b[0] - est))[0]; if (c && t >= (hit ? hit[0] : est) - .06) cur = q; c += q.length + 1; }
    const rows = []; let r = ''; for (const w of cur.split(' ')) if ((r + ' ' + w).length > 22) { rows.push(r); r = w; } else r = r ? r + ' ' + w : w; rows.push(r); const o = (l === L[0] ? 1 : p(t, l.s - .1, .2)) * (1 - p(t, l.e + .1, .25)), big = l.who === 'kahani';
    s += rows.map((q, i) => T(q, 540, 1290 + i * 92, big ? 78 : 66, COL[l.who], .94 * o, big ? 700 : 400)).join(''); } return s; };
const cue = (t, a, d, s) => T(s, 540, 1290, 50, '#9db1c6', .85 * p(t, a, .25) * (1 - p(t, a + d, .3)), 400, 'font-style="normal"');
const digits = t => { const N = '1800-180-1551'; let k = 0, s = '', o = 1 - p(t, CUE.pick + .5, .5); if (t < CUE.dial - .05 || o <= 0) return ''; [...N].forEach((c, i) => { const a = CUE.dial + (c === '-' ? k - .4 : k) * .165; if (c !== '-') k++; const q = p(t, a, .06), hot = 1 - p(t, a + .05, .5); if (q > 0) s += T(c, 135 + i * 67.5, 480 - 12 * hot, 104 + 14 * hot, blend('#ffe15a', '#ffffff', hot), q * o, 700); }); return s; };
const DEF = `<defs><radialGradient id="ir"><stop offset="0" stop-color="#fff1c4"/><stop offset=".45" stop-color="#ffc861"/><stop offset=".8" stop-color="#b8681c"/><stop offset="1" stop-color="#3a1a05"/></radialGradient><radialGradient id="ng" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#0d1420"/><stop offset="1" stop-color="#020305"/></radialGradient><radialGradient id="wm"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".34"/><stop offset="1" stop-color="#ffb040" stop-opacity="0"/></radialGradient></defs>`;
function frame(t) {
  const c = colour(t), o = openK(t), up = path(t, 1), wsum = [2, 4, 6, 8].reduce((a, i) => a + lv(WV, t, i), 0) / 4;
  let s = DEF + `<rect width="1080" height="1920" fill="#020305"/><rect width="1080" height="1920" fill="url(#ng)" opacity="${f1(.7 + .3 * wsum)}"/>`;
  const fl = Math.max(...[3.2, L[5].e + .1].map(q => p(t, q - .25, .05) * (1 - p(t, q - .12, .35)))); if (fl > 0) s += `<rect width="1080" height="1920" fill="#7f9cc8" opacity="${(.16 * fl).toFixed(3)}"/>`; // distant lightning, just before its thunder
  if (o > 0) s += `<ellipse cx="540" cy="${CY}" rx="700" ry="620" fill="url(#wm)" opacity="${f1(o)}"/>`;
  else s += `<g opacity=".5" transform="translate(0 ${2 * CY + 60}) scale(1 -1)"><path d="${path(t, 1)}" fill="none" stroke="${c}" stroke-width="5" opacity=".16"/></g>` + rain(t);
  if (o > 0) { const dn = path(t, -1); s += `<path d="${up}L${dn.slice(1).split('L').reverse().join('L')}Z" fill="#120a04" opacity="${f1(o)}"/>` + glow(dn, c, 9, o); }
  const wd = 7 + 7 * wsum + (who(t) === 'kisan' ? 3 : 0); s += (who(t) === 'phone' ? `<g stroke-dasharray="26 15">${glow(up, c, wd, 1)}</g>` : glow(up, c, wd, 1)) + lashes(t) + digits(t);
  if (o > .25) { const q = p(t, CUE.open - .2, .5), b = 1 - .012 * Math.sin(t * 3);
    s += `<g opacity="${f1(q)}">` + T('किसान कॉल सेंटर', 540, 735, 62, '#ffe9b8') + `<g transform="translate(540 868) scale(${b})"><text font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" font-size="112" font-weight="700" text-anchor="middle" fill="#fff" textLength="720" lengthAdjust="spacingAndGlyphs">1800-180-1551</text></g>` + T('मुफ़्त', 540, 960, 66, '#ffc861', 1, 700) + `</g>` +
      T('रोज़ सुबह 6 से रात 10 बजे', 540, 1250, 70, '#ffe9b8', p(t, CUE.open + .7, .4), 700) + T('22 भाषाओं में', 540, 1345, 70, '#ffe9b8', p(t, CUE.open + 1.1, .4), 700) + T('taazabhav.com', 540, 1500, 46, '#c9b68c', p(t, 52, .3), 700, 'font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif"'); }
  s += T('(ईयरफ़ोन हो तो लगा लो)', 540, 1410, 54, '#9db1c6', .9 * (1 - p(t, 3.4, .4))) + subs(t) + cue(t, CUE.ring + .05, 1.7, '(घंटी जा रही है)') + cue(t, L[5].e + .3, 1.4, '(बारिश धीमी हो रही है)') + cue(t, CUE.snore - .1, 1.2, '(खर्राटे)');
  return s + (t > 53.6 ? `<rect width="1080" height="1920" fill="#020305" opacity="${f1(p(t, 53.6, .4) * .5)}"/>` : '');
}
