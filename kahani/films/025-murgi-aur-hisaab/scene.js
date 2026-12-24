// "मुर्गी का दफ़्तर": a toy farm built only from blocks in isometric view. Everything moves like a machine: in clicks along a belt.
// World axes: x runs down-right, y runs down-left, z up. Four stations stand along one belt; the camera steps from one to the next.
const L = LINES, C = { floor: '#8fd6c4', floor2: '#a5e0d1', belt: '#3f4a63', roll: '#6d7a99', hen: '#fffdf6', comb: '#ef4b4b', beak: '#ffb02e', desk: '#ff9a62', chair: '#3d6fe0', skin: '#c98556', kurta: '#7a5be0', dhoti: '#fff3d9', turban: '#f3487e', grain: '#ffc93d', mach: '#ef5f6b', ink: '#23284a', rest: '#4fa8f0', cream: '#fff6e0' };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), p = (t, a, d) => cl((t - a) / d), io = x => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const snap = x => { x = cl(x); return x < .8 ? 1.08 * io(x / .8) : 1.08 - .08 * io((x - .8) / .2); };            // overshoot, then lock
const click = (t, every, move = .45) => { const n = Math.floor(t / every); return n + io(cl((t / every - n) / move)); };  // move, stop, move, stop
const W = (i, w) => { const h = L[i].words.find(x => x[1].includes(w)); return h ? h[0] : L[i].s; };
const amp = (t, who) => L.some(l => l.who === who && t >= l.s && t <= l.e) ? VOICE[Math.min(VOICE.length - 1, Math.floor(t * 24))] || 0 : 0;
const n1 = x => (+x).toFixed(1);
const iso = (x, y, z) => [(x - y) * .866, (x + y) * .5 - z];
const tone = (c, k) => { const v = parseInt(c.slice(1), 16), f = s => Math.round(cl(((v >> s) & 255) * (k > 1 ? 1 : k) + (k > 1 ? (255 - ((v >> s) & 255)) * (k - 1) : 0), 0, 255)); return `rgb(${f(16)},${f(8)},${f(0)})`; };
const face = (a, c) => { const d = 'M' + a.map(q => { const s = iso(...q); return n1(s[0]) + ' ' + n1(s[1]); }).join('L') + 'Z'; return `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`; };
const box = (x, y, z, w, d, h, c, top) => face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], tone(c, .88)) + face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], tone(c, .7)) + face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top || tone(c, 1.22));
// draw flat art on the left-hand side (looks along +y), right-hand side (looks along +x) or the top; (0,0) = its upper left corner
const onL = (x, y, z, b) => { const s = iso(x, y, z); return `<g transform="matrix(.866 .5 0 1 ${n1(s[0])} ${n1(s[1])})">${b}</g>`; };
const onR = (x, y, z, b) => { const s = iso(x, y, z); return `<g transform="matrix(.866 -.5 0 1 ${n1(s[0])} ${n1(s[1])})">${b}</g>`; };
const shadow = (x, y, w, d) => { const a = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]].map(q => iso(...q, 0).map(n1).join(' ')); return `<path d="M${a.join('L')}Z" fill="#3f8f80" opacity=".45" stroke="#3f8f80" stroke-width="16" stroke-linejoin="round"/>`; };
const T = (s, x, y, z, c = C.ink, a = 'middle', w = 900) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${c}">${s}</text>`;
const rr = (x, y, w, h, r, c, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${e}/>`;
const egg = (x, y, z, s = 1, crack = 0) => { const q = iso(x, y, z); return `<g transform="translate(${n1(q[0])} ${n1(q[1])}) scale(${s})"><ellipse cx="0" cy="2" rx="26" ry="12" fill="#1c2540" opacity=".3"/><path d="M0 -68C22 -68 31 -38 31 -22C31 -4 17 4 0 4S-31 -4 -31 -22C-31 -38 -22 -68 0 -68Z" fill="#fff1dc"/><path d="M0 -68C22 -68 31 -38 31 -22C31 -4 17 4 0 4C22 -8 20 -44 0 -68Z" fill="#e9c7a0"/><ellipse cx="-11" cy="-40" rx="6" ry="11" fill="#fff"/></g>`; };

// eyes on a face 100 wide; look -1..1, blink on a clock
const eyes = (t, y, gap, r, mood = 0, off = 0) => { const b = (t + off) % 3.1 < .12 ? .12 : 1; return [-1, 1].map(k => `<ellipse cx="${50 + k * gap}" cy="${y}" rx="${r}" ry="${r * 1.12 * b}" fill="#fff"/><circle cx="${50 + k * gap + 2}" cy="${y + 2}" r="${r * .52 * Math.max(b, .3)}" fill="${C.ink}"/><path d="M${50 + k * gap - r} ${y - r * 1.5 - (k < 0 ? mood * -7 : mood * 7) * k}L${50 + k * gap + r} ${y - r * 1.5 + (k < 0 ? mood * 7 : mood * -7)}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" fill="none"/>`).join(''); };
// the hen looks along +x (her face is on the right-hand side of the blocks)
const hen = (t, x, y, z, o = {}) => { const v = amp(t, 'murgi'), nod = Math.round(v * 3) / 3 * 9, wing = (o.wing || 0) * 46 + v * 16, bob = Math.floor(t * 2.4) % 2 * 5, Z = z + 34 + (o.hop || 0);
  return (o.sit ? '' : box(x + 40, y + 22, z, 18, 18, 36, C.beak) + box(x + 40, y + 82, z, 18, 18, 36, C.beak)) +
    box(x - 44, y + 34, Z + 74, 60, 52, 66, '#f1e6d2') +                       // tail
    box(x, y, Z, 124, 120, 122, C.hen) +
    onR(x + 124, y + 120, Z + 122, `<path d="M60 4L42 20L60 34L78 20Z" fill="${C.chair}"/><path d="M60 34L44 92L60 112L76 92Z" fill="${C.chair}"/>`) +          // tie
    box(x + 12, y + 120, Z + 34 + wing, 84, 20, 60, '#efe3cd') +              // wing
    box(x + 34, y + 10, Z + 122 + bob + nod, 100, 100, 100, C.hen) +
    onR(x + 134, y + 110, Z + 222 + bob + nod, eyes(t, 40, 23, 15, o.mood || 0) + `<path d="M8 40H4M92 40H96M46 38Q50 34 54 38" stroke="${C.comb}" stroke-width="6" fill="none"/><circle cx="27" cy="40" r="20" fill="none" stroke="${C.comb}" stroke-width="6"/><circle cx="73" cy="40" r="20" fill="none" stroke="${C.comb}" stroke-width="6"/>`) +
    box(x + 134, y + 44, Z + 144 + bob + nod - v * 20, 26, 32, 10, '#e08a12') +
    box(x + 134, y + 42, Z + 158 + bob + nod, 34, 36, 16, C.beak) +
    box(x + 134, y + 50, Z + 122 + bob + nod - v * 16, 10, 20, 20, C.comb) +
    [0, 1, 2].map(i => box(x + 40 + i * 30, y + 48, Z + 222 + bob + nod, 24, 22, [22, 36, 24][i], C.comb)).join(''); };
// the owner looks along +y (face on the left-hand side)
const man = (t, x, y, z, o = {}) => { const v = amp(t, 'malik'), bob = Math.round(v * 3) / 3 * 8, sad = o.mood || 0, arm = (o.arm || 0) * 70;
  return box(x + 14, y + 20, z, 40, 46, 70, C.dhoti) + box(x + 72, y + 20, z, 40, 46, 70, C.dhoti) + box(x + 10, y + 62, z, 48, 26, 16, '#8a4b2a') + box(x + 68, y + 62, z, 48, 26, 16, '#8a4b2a') +
    box(x - 26, y + 22, z + 84 + arm, 28, 40, 90, C.kurta) + box(x, y, z + 70, 126, 84, 118, C.kurta) +
    onL(x, y + 84, z + 188, `<path d="M63 0V60" stroke="#fff" stroke-width="5"/><circle cx="63" cy="20" r="6" fill="#ffd64f"/><circle cx="63" cy="44" r="6" fill="#ffd64f"/>`) +
    box(x + 124, y + 22, z + 84 + arm, 28, 40, 90, C.kurta) + (arm > 30 ? box(x + 126, y + 26, z + 172 + arm, 24, 30, 24, C.skin) + box(x - 24, y + 26, z + 172 + arm, 24, 30, 24, C.skin) : '') +
    box(x + 13, y - 4, z + 190 + bob, 100, 96, 92, C.skin) +
    onL(x + 13, y + 92, z + 282 + bob, eyes(t, 34, 22, 13, -sad, 1.3) + `<path d="M50 46v14" stroke="#9c5f38" stroke-width="10" stroke-linecap="round"/><path d="M50 60Q30 52 12 66Q32 76 50 68Q68 76 88 66Q70 52 50 60Z" fill="${C.ink}"/><rect x="38" y="70" width="24" height="${5 + v * 15}" rx="5" fill="#7d2030"/>`) +
    box(x + 4, y - 12, z + 282 + bob, 118, 112, 30, C.turban) + box(x + 18, y, z + 312 + bob, 90, 88, 22, '#ff6f9d') + box(x + 50, y + 88, z + 306 + bob, 26, 16, 34, '#ffd64f'); };
const bird = (t, x, y, k) => { const q = Math.floor(t * 5 + k) % 3 === 0 ? 1 : 0, c = ['#5b8def', '#ff8b5c', '#5b8def'][k % 3]; return shadow(x, y, 40, 34) + box(x, y, 6, 44, 34, 30, c) + box(x + 26, y + 3, q ? 14 : 36, 30, 28, 28, c) + box(x + 56, y + 11, q ? 18 : 42, 14, 12, 8, C.beak) + onR(x + 56, y + 31, q ? 42 : 64, `<circle cx="7" cy="8" r="4" fill="#fff"/><circle cx="21" cy="8" r="4" fill="#fff"/>`) + box(x - 18, y + 12, 22, 20, 12, 10, c); };
const grainPile = (x, y, n, s) => [...Array(n)].map((_, i) => { const a = i * 2.4, r = 9 * Math.sqrt(i) * s; return box(x + Math.cos(a) * r, y + Math.sin(a) * r, 0, 11, 11, 9, i % 3 ? C.grain : '#f09a2a'); }).join('');
// belt from x0 to x1 at y; ribs travel in clicks
const belt = (t, x0, x1, y, k = 1) => { const m = click(t, .8) * 60 * k; let s = shadow(x0, y, x1 - x0, 120); for (let x = x0 + 20; x < x1; x += 150) s += box(x, y + 90, 0, 24, 24, 60, '#f2f4ff'); s += box(x0, y, 58, x1 - x0, 116, 30, C.roll, C.belt); for (let x = x0 + (m % 60); x < x1 - 6; x += 60) s += face([[x, y + 4, 90], [x + 7, y + 4, 90], [x + 7, y + 112, 90], [x, y + 112, 90]], '#59678a'); return s; };
const gear = (t, x, y, r, c, dir = 1) => { const a = click(t, .4) * 30 * dir; return `<g transform="translate(${x} ${y}) rotate(${n1(a)})">` + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${-r * .17}" y="${-r * 1.22}" width="${r * .34}" height="${r * .5}" rx="4" fill="${c}" transform="rotate(${i * 60})"/>`).join('') + `<circle r="${r}" fill="${c}"/><circle r="${r * .4}" fill="${C.ink}"/></g>`; };

// ---------- timeline
const t1 = L[4].s - .1, t2 = L[7].s + .55, t3 = L[9].s - .15, t4 = L[10].s - .1, t5 = L[11].s - .15;
const ST = [[60, 60], [1560, 60], [3060, 60], [4560, 60]];                      // station centres in the world
const stations = [
  // 0: the hen sits in the owner's chair
  t => { const enter = 1 - snap(p(t, .0, .55)); return [
    [0, face([[-330, -330, 0], [330, -330, 0], [330, 330, 0], [-330, 330, 0]], C.floor2)],
    [1, belt(t, -760, 700, -320) + [0, 1, 2, 3, 4, 5].map(i => { const x = -760 + (i * 240 + click(t, .8) * 60) % 1440; return egg(x + 20, -262, 90, 1.05); }).join('')],
    [2, shadow(-250, 0, 190, 190) + box(-250, 0, 0, 170, 180, 70, C.chair) + box(-270, 0, 0, 34, 180, 330, C.chair) + hen(t, -210, 34, 40, { sit: 1, wing: t < 1 ? 1 : (t > L[2].s && t < L[2].e ? Math.floor(t * 3) % 2 : 0), mood: t < 3 ? .4 : 1 })],
    [3, `<g transform="translate(0 ${n1(-enter * 500)})">` + shadow(170, -160, 130, 90) + man(t, 170, -160, 0, { mood: t > L[3].s ? -1 : .6, arm: t > L[3].s && t < L[3].e ? 1 : 0 }) + '</g>'],
    [4, shadow(0, 40, 150, 290) + box(-10, 40, 0, 140, 280, 104, C.desk) + box(-20, 26, 104, 160, 308, 22, '#ffc08f') +
        onR(130, 320, 92, rr(20, 0, 240, 78, 10, '#fff') + T('साहब: मुर्गी', 140, 55, 44)) +
        box(20, 230, 126, 90, 70, 16 + 12, '#3aa58f') + box(26, 236, 154, 78, 58, 10, '#ffffff') + egg(70, 90, 126, 1.1) + egg(70, 150, 126, 1.1) + (Math.floor(t * 2) % 2 ? box(48, 196, 126, 24, 24, 22, C.comb) : box(48, 196, 146, 24, 24, 22, C.comb))]]; },
  // 1: the cost machine
  t => { const a = L[4].s + .9, go = L[5].s - .5, vs = [W(5, 'पचहत्तर') - .1, W(5, 'पचहत्तर') + .35, W(5, 'पचहत्तर') + .8], four = W(5, 'लगे'), shake = t > go && t < L[5].s + 1.2 ? Math.floor(t * 12) % 2 * 6 : 0, q = snap(p(t, a, .8)); const names = ['दाना', 'दाना', 'दाना', 'बाक़ी'];
    const blk = i => { const s = i < 3 ? vs[i] : four, k = snap(p(t, s, .45)); if (t < s) return ''; const z = 8 + (i < 3 ? (i + 1) * 112 : 0) + (1 - k) * 420; const c = i < 3 ? C.grain : C.rest; return box(260, 90, z, 200, 200, 106, c) + onL(260, 290, z + 106, T(names[i], 100, 72, 62)) + onR(460, 290, z + 106, T('₹25', 100, 74, 66)); };
    return [[0, face([[-330, -330, 0], [560, -330, 0], [560, 330, 0], [-330, 330, 0]], C.floor2)],
      [1, belt(t, -860, -160, -150)],
      [2, [0, 1].map(i => { const x = -760 + i * 200 + click(t, .8) * 60 % 200; return x < -200 ? egg(x, -90, 90, 1) : ''; }).join('')],
      [3, `<g transform="translate(${shake} 0)">` + shadow(-190, -220, 330, 300) + box(-190, -220, 0, 330, 300, 400, C.mach) +
        onL(-190, 80, 400, rr(26, 34, 278, 130, 14, C.ink) + T(t < go ? '1 अंडा' : t < four ? ['·', '· ·', '· · ·'][Math.floor(t * 5) % 3] : 'लागत ₹100', 165, 120, t < four ? 74 : 54, '#7dffb0') + gear(t, 96, 262, 48, '#ffd64f') + gear(t, 208, 296, 40, '#fff', -1)) +
        onR(140, 80, 400, rr(30, 40, 240, 120, 14, '#fff3d9') + T('हिसाब', 150, 96, 60) + T('मशीन', 150, 146, 50) + rr(50, 210, 200, 170, 12, C.ink)) +
        box(-90, -120, 400, 130, 120, 60, '#ffd64f') + box(-120, -150, 460, 190, 180, 26, '#ffe48a') +
        (t < a + .8 ? egg(-25, -60, 486 + (1 - q) * 460 - q * 40, 1.7) : '') +
        [0, 1, 2].map(i => { const k = (t * .9 + i / 3) % 1; return t > go && t < L[6].s ? (() => { const s = iso(-150, -190, 420 + k * 170); return `<circle cx="${n1(s[0])}" cy="${n1(s[1])}" r="${n1(16 + k * 34)}" fill="#fff" opacity="${n1(.8 - k * .8)}"/>`; })() : ''; }).join('') + '</g>'],
      [4, (t > four - .1 ? shadow(260, 90, 200, 200) : '') + [3, 0, 1, 2].map(blk).join('')],
      [5, shadow(-200, 200, 130, 90) + man(t, -200, 200, 0, { mood: t > L[6].s ? 1 : -.6, arm: t > L[6].s || (t > vs[0] && t < vs[2]) ? Math.floor(t * 4) % 2 : 0 })]]; },
  // 2: the feeder that overflows
  t => { const s2 = L[8].s, fixed = t > L[9].s, n = Math.floor(cl((t - t2) * 14, 0, fixed ? 90 : 90)); const bill = snap(p(t, W(8, 'बिल') - .15, .5));
    return [[0, face([[-330, -330, 0], [420, -330, 0], [420, 420, 0], [-330, 420, 0]], C.floor2)],
      [1, shadow(-330, 10, 170, 130) + hen(t, -330, 10, 0, { wing: t < L[8].s ? 1 : 0, mood: .7 })],
      [2, shadow(60, -330, 130, 90) + man(t, 60, -330, 0, { mood: fixed ? .4 : -1, arm: fixed ? 1 : 0 })],
      [3, shadow(-60, -40, 330, 130) + box(0, -40, 0, 26, 120, 90, '#f2f4ff') + box(190, -40, 0, 26, 120, 90, '#f2f4ff') + box(-70, -50, 80, 350, 140, 60, '#3aa58f', fixed ? '#ffd970' : C.grain) + (fixed ? '' : [...Array(15)].map((_, i) => box(-56 + i % 5 * 64, -36 + Math.floor(i / 5) * 38, 140, 44, 30, 16 + (i * 7) % 20, i % 2 ? C.grain : '#f5b52e')).join('')) +
        box(40, -30, 220, 110, 100, 190, '#ff9a62') + onL(40, 70, 410, T('दाना', 55, 80, 50, '#fff')) + box(72, 0, 140, 44, 40, 82, '#ffc08f') + (fixed ? '' : [0, 1, 2, 3].map(i => { const k = (t * 1.6 + i / 4) % 1; return box(60 + i * 55, 96, 130 * (1 - k), 14, 14, 12, C.grain); }).join(''))],
      [4, grainPile(100, 220, Math.min(n, fixed ? Math.max(8, 90 - Math.floor((t - L[9].s) * 70)) : 90), 1.5)],
      [5, fixed ? [0, 1, 2].map(k => { const f = p(t, L[9].s, 1.6); return `<g transform="translate(${n1(f * 700 * (k - 1.4))} ${n1(-f * 1300)})">${bird(t * 2, -40 + k * 110, 180 + k * 40, k)}</g>`; }).join('') : bird(t, -60, 170, 0) + bird(t + .3, 120, 290, 1) + bird(t + .15, 240, 170, 2)],
      [6, t > W(8, 'बिल') - .2 && !fixed ? `<g transform="translate(20 ${n1(60 + (1 - bill) * 700)}) rotate(-5)">` + rr(0, 0, 330, 250, 14, '#fff', 'stroke="#23284a" stroke-width="7"') + T('बिल', 165, 78, 72, C.comb) + T('खाया + गिराया', 165, 148, 48) + `<path d="M34 176H296" stroke="${C.ink}" stroke-width="6" stroke-dasharray="14 12"/>` + T('दोनों आपके!', 165, 226, 52) + '</g>' : '']]; },
  // 3: the question
  t => { const up = snap(p(t, L[10].s + .3, .5)), kg = t > W(10, 'रुपये') - .1; const j = Math.floor(t * 2.4) % 2;
    return [[0, face([[-400, -400, 0], [420, -400, 0], [420, 420, 0], [-400, 420, 0]], C.floor2)],
      [1, belt(t, -900, 900, -330) + [0, 1, 2, 3, 4, 5, 6].map(i => egg(-900 + (i * 240 + click(t, .8) * 60) % 1680 + 20, -272, 90, 1.05)).join('')],
      [2, shadow(-240, -130, 170, 150) + box(-260, -140, 0, 190, 180, 90, C.desk) + hen(t, -230, -110, 90, { wing: t > t5 ? j : 0, mood: .3, hop: t > t5 ? j * 16 : 0 })],
      [3, shadow(150, -230, 130, 90) + man(t, 150, -230, 0, { mood: -.4, arm: 0 })],
      [4, shadow(-20, 90, 220, 220) + box(-20, 90, 0, 220, 220, 34, '#6d7a99') + box(60, 170, 34, 60, 60, 110, '#6d7a99') + box(-20, 90, 144 - (kg ? 12 : 0), 220, 220, 18, '#e8ecff') + box(20, 130, 162 - (kg ? 12 : 0), 140, 140, 130, C.grain) + onL(20, 270, 292 - (kg ? 12 : 0), T('दाना', 70, 82, 56)) + onR(160, 270, 292 - (kg ? 12 : 0), T(kg ? '+₹2' : '1 kg', 70, 84, 56, kg ? '#b3122b' : C.ink))],
      [5, up > 0 ? egg(320, 300, 40 + (1 - up) * 900, 2.6 * up + .01) + (() => { const s = iso(320, 300, 100); return `<text x="${n1(s[0])}" y="${n1(s[1]) - 4}" font-size="110" font-weight="900" text-anchor="middle" fill="${C.comb}">?</text>`; })() : '']]; }
];
const crate = (x, y, n) => shadow(x, y, 150, 150) + [...Array(n)].map((_, i) => box(x, y, i * 46, 150, 150, 40, i % 2 ? '#ffb070' : '#ffc98f')).join('') + [0, 1, 2, 3].map(i => egg(x + 40 + (i % 2) * 66, y + 44 + (i >> 1) * 66, n * 46, .85)).join('');
const plant = (t, x, y) => shadow(x, y, 80, 80) + box(x, y, 0, 80, 80, 60, '#f3487e') + box(x + 32, y + 32, 60, 16, 16, 70, '#2f9e6b') + box(x + 6, y + 14, 110 + Math.floor(t * 2.4) % 2 * 6, 68, 54, 50, '#4cc98a') + box(x + 20, y + 24, 160 + Math.floor(t * 2.4) % 2 * 6, 40, 34, 40, '#6fe0a4');
const props = [t => plant(t, 60, 500) + crate(330, 330, 1), t => '', t => crate(280, 500, 1) + plant(t, 60, 520), t => plant(t, -20, 470)];
const CAPS = [[0, 'मुर्गी बनी साहब!', 1], [L[1].s, 'मुर्गी मुझसे<br>हिसाब लेगी?'], [L[2].s, 'अंडा मैं दूँ,<br>बेचो आप!'], [W(2, 'रोज़'), 'और कहो…<br>“कुछ नहीं बचता”'], [L[3].s, 'पता नहीं पैसा<br>कहाँ जाता है!'], [L[4].s, '1 अंडे की<br>पूरी लागत?'], [L[5].s, 'लागत ₹100 मानो…'], [W(5, 'पचहत्तर') - .1, '₹75 सिर्फ़ दाना!', 1], [L[6].s, 'सारा पैसा<br>तू खा गई!'], [t2 - .3, 'दावत तो चिड़िया<br>उड़ा रही है!'], [L[8].s, 'गिरा दाना,<br>बिल आपका'], [L[9].s, 'पहले दाने का<br>हिसाब!', 1], [L[10].s, 'दाना ₹2 किलो<br>महँगा हुआ…'], [W(10, 'एक') - .1, 'तो 1 अंडा कितना<br>महँगा पड़ेगा?', 1], [t5, '']];
const cap = t => { let i = CAPS.length - 1; while (i > 0 && t < CAPS[i][0]) i--; const [s, txt, hot] = CAPS[i]; if (!txt) return ''; const l = txt.split('<br>'), k = i ? snap(p(t, s, .3)) : 1, h = l.length * 112 + 56;
  return `<g transform="translate(${n1((1 - k) * -1100)} 0)">` + rr(60, 164, 200, 90, 18, C.ink) + T('हिसाब', 160, 214, 42, '#fff') + rr(60, 226, 900, h, 26, hot ? '#ffd64f' : '#fff', `stroke="${C.ink}" stroke-width="9"`) + l.map((x, j) => T(x, 510, 226 + 112 + j * 112, l.length > 1 || x.length > 14 ? 100 : 112)).join('') + '</g>'; };
function frame(t) {
  const cut = [t1, t2, t4], k = cut.map(c => snap(p(t, c - .3, .7))), pos = k[0] + k[1] + k[2], w = Math.round(cl(pos, 0, 3));
  let world = '';
  for (let i = 0; i < 4; i++) { const off = (i - pos) * 1300; if (Math.abs(off) > 1250) continue; const parts = stations[i](t); world += `<g transform="translate(${n1(540 + off * .866)} ${n1([1180, 1210, 1180, 1190][i] + (i === 3 ? 150 * snap(p(t, t5, .5)) : 0) + off * .5)}) scale(1.2)">` + parts.map(x => x[1]).join('') + props[i](t) + '</g>'; }
  // floor tiles slide with the camera
  const fx = (-pos * 1300 * .866) % 208, fy = (-pos * 1300 * .5) % 120; let grid = '';
  for (let i = -12; i < 26; i++) grid += `M${n1(fx - 200)} ${n1(fy + i * 120 - 115)}l1700 981M${n1(fx - 200)} ${n1(fy + i * 120)}l1700 -981`;
  const e = snap(p(t, t5, .5)), beat = Math.floor(t * 2.4) % 2;
  const end = t < t5 ? '' : `<g transform="translate(0 ${n1((1 - e) * -900)})">` + rr(50, 176, 930, 452, 34, C.ink) + rr(66, 192, 898, 420, 24, '#ffd64f') + T('1 अंडा कितना महँगा?', 515, 292, 86) + T('जवाब यहाँ खोलो:', 515, 372, 60, '#8a3b12') +
    rr(96, 410, 838, 164, 26, beat ? '#e8353f' : C.comb) + `<text x="515" y="520" font-size="84" font-weight="700" font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" text-anchor="middle" fill="#fff" textLength="780" lengthAdjust="spacingAndGlyphs">taazabhav.com/25</text></g>`;
  const src = t > L[5].s && t < t2 - .3 ? rr(50, 1424, 440, 124, 20, '#ffffff') + T('RBI अध्ययन, सर्वे 2022', 270, 1474, 40, C.ink, 'middle', 500) + T('लागत का 75% = दाना', 270, 1528, 42) : '';
  return `<rect width="1080" height="1920" fill="${C.floor}"/><path d="${grid}" stroke="#7fcab7" stroke-width="5" fill="none"/>` + world + cap(t) + end + src;
}
