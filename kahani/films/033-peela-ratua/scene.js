// "दो उँगलियों की जाँच": one unbroken macro shot. The pictures come from make_pictures.py (a small 3D thumb, a leaf, a blurred field);
// picture(t) places them under one moving camera on the canvas, frame(t) gives the plain white strips on top.
const L = LINES, $ = id => document.getElementById(id), ctx = $('c').getContext('2d');
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pr = (t, a, d) => cl((t - a) / d), io = x => x * x * x * (x * (6 * x - 15) + 10), mix = (a, b, k) => a + (b - a) * k;
const rnd = i => { const x = Math.sin(i * 78.23 + 3.1) * 43758.5453; return x - Math.floor(x); }, W = (i, w) => (L[i].words.find(x => x[1].includes(w)) || [L[i].s])[0];
const IN = 2.35, R0 = 3.35, R1 = 7.35, OFF = 7.45, rad = Math.PI / 180;
// where along the leaf the thumb is: five slow strokes, each a little longer
const rub = t => { const q = pr(t, R0, R1 - R0); return Math.sin(q * 5 * Math.PI) * (110 + 90 * q) * Math.min(1, q * 8); };
const layer = () => { const c = document.createElement('canvas'); c.width = 640; c.height = 2700; return c.getContext('2d'); }, A = layer(), B = layer();
const finger = (g, img, x, y, r, s) => { g.save(); g.translate(x, y); g.rotate(r * rad); g.scale(s, s); g.drawImage(img, -400, -352); g.restore(); };
function picture(t) {
  const enter = io(pr(t, IN, 1)), off = io(pr(t, OFF, 1.9)), roll = io(pr(t, OFF + .25, 1.75)), late = io(pr(t, 9.4, 8.6)), s = rub(t), hand = 2.2 * Math.sin(t * 2.1) + 1.4 * Math.sin(t * 3.7);
  // camera: drifts along the leaf, backs off for the hand, then leans in to the thumb. Never cuts.
  const z = mix(mix(1.62, 1.06, io(pr(t, .2, 3.1))), 1.10, off) + .09 * late, cx = mix(mix(500, 540, io(pr(t, 0, 3.2))), 540, off) + hand, cy = mix(mix(560, 960, io(pr(t, 0, 3.3))), 925, off) + hand * .8, cr = mix(-7, 0, io(pr(t, 0, 3.2))) + .35 * Math.sin(t * 1.3);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.imageSmoothingQuality = 'high';
  const bz = 1.22 + (z - 1) * .25; ctx.drawImage($('field'), 540 - 540 * bz + (540 - cx) * .4 - 14 * Math.sin(t * .6), 960 - 960 * bz + (960 - cy) * .22, 1080 * bz, 1920 * bz);
  ctx.translate(540, 960); ctx.scale(z, z); ctx.rotate(cr * rad); ctx.translate(-cx, -cy);
  // thumb and first finger
  const hov = 1 - enter, px = 548 + hov * 860 + off * 6, py = 955 + hov * 720 + s - 30 * off - 20 * Math.sin(off * Math.PI), lift = Math.max(hov, off), sc = 1 + .10 * hov + .14 * off, k = Math.min(25, Math.round(roll * 25)), th = $('t' + String(k).padStart(2, '0')), rot = -50 + 5 * Math.sin(s / 90) + 6 * hov + 14 * off;
  const ix = 455 + hov * 900 + off * 950, iy = 1085 + hov * 760 + s * .9 + off * 820;
  const lt = 9 + .8 * Math.sin(t * 1.1) - s * .004, lx = 540 + s * .03 - 70 * off, blurF = off * 9;
  if (ix < 1500) { ctx.save(); ctx.filter = 'blur(3px)'; finger(ctx, $('index'), ix, iy, -74, .92); ctx.restore(); }
  // the leaf, its rubbed part, the thumb's shadow on it
  A.globalCompositeOperation = 'copy'; A.globalAlpha = 1; A.filter = 'none'; A.drawImage($('leaf'), 0, 0);
  if (t > R0) { let lo = 0, hi = 0; for (let q = R0; q <= Math.min(t, R1); q += 1 / 48) { const v = rub(q); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    B.globalCompositeOperation = 'copy'; B.drawImage($('leaf-rubbed'), 0, 0); B.globalCompositeOperation = 'destination-in'; const y0 = 1330 + lo - 250, y1 = 1330 + hi + 230, g = B.createLinearGradient(0, y0, 0, y1), f = 130 / (y1 - y0); g.addColorStop(0, '#0000'); g.addColorStop(f, '#000'); g.addColorStop(1 - f, '#000'); g.addColorStop(1, '#0000'); B.fillStyle = g; B.fillRect(0, 0, 640, 2700);
    A.globalCompositeOperation = 'source-over'; A.globalAlpha = cl((t - R0) / 1.6); A.drawImage(B.canvas, 0, 0); }
  if (lift < 1) { A.globalCompositeOperation = 'source-atop'; A.globalAlpha = .62 * (1 - lift) ** .6; A.filter = `brightness(0) blur(${(14 + 50 * lift).toFixed(1)}px)`; A.save(); A.translate(320, 1330); A.rotate(-lt * rad); A.translate(-lx, -955); finger(A, th, px - 26 - 160 * lift, py + 34 + 170 * lift, rot, 1.02); A.restore(); }
  ctx.save(); if (blurF > .3) ctx.filter = `blur(${blurF.toFixed(1)}px)`; ctx.translate(lx, 955); ctx.rotate(lt * rad); ctx.drawImage(A.canvas, -320, -1330); ctx.restore();
  // powder that comes loose
  const dust = (n, front) => { for (let i = 0; i < n; i++) { const t0 = mix(R0 + .3, OFF + 1.1, rnd(i + (front ? 500 : 0))), a = t - t0; if (a < 0 || a > 2.6) continue; const s0 = rub(t0), x = 548 + (rnd(i * 3 + 1) - .62) * 420 + (rnd(i + 7) - .6) * 90 * a + 12 * Math.sin(a * 4 + i), y = 975 + s0 + (rnd(i * 5) - .2) * 200 + 60 * a + 190 * a * a, r = (front ? 3.4 : 2) + 4 * rnd(i + 40) ** 3; ctx.globalAlpha = cl(a * 8) * cl((2.6 - a) * 1.2) * .95; ctx.fillStyle = i % 3 ? '#f2b41c' : '#ffd75a'; ctx.beginPath(); ctx.ellipse(x, y, r, r * (1 + .5 * rnd(i)), i, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
  dust(90, false); if (hov < 1) finger(ctx, th, px, py, rot, sc); dust(70, true);
  // lens: soft dark corners
  ctx.setTransform(1, 0, 0, 1, 0, 0); const v = ctx.createRadialGradient(540, 940, 620, 540, 940, 1220); v.addColorStop(0, '#0000'); v.addColorStop(1, '#000000a0'); ctx.fillStyle = v; ctx.fillRect(0, 0, 1080, 1920);
}
// ---------- plain white strips
const strip = (t, a, b, y, h, s, z, o = {}) => { const k = io(pr(t, a, .28)) * (1 - io(pr(t, b, .25))); return k <= 0 ? '' : `<g opacity="${k.toFixed(2)}" transform="translate(0 ${((1 - k) * 14).toFixed(1)})"><rect x="70" y="${y}" width="900" height="${h}" fill="${o.bg || '#fff'}"/><text x="520" y="${y + h / 2 + z * .33}" font-size="${z}" font-weight="700" text-anchor="middle" fill="#111">${s}</text></g>`; };
function frame(t) {
  const r = W(1, 'यही') - .1;
  return strip(t, -.3, 3.7, 200, 150, 'गेहूँ का पत्ता पीला है?', 84) + strip(t, W(0, 'रगड़') - .1, 7.6, 366, 150, 'रगड़कर देखो', 104) +
    strip(t, 9.25, 99, 180, 140, 'पीला पाउडर लगा?', 92) + strip(t, r, 99, 332, 150, 'पीला रतुआ का निशान!', 86, { bg: '#ffd21f' }) +
    strip(t, 12.7, 99, 1270, 122, 'कृषि विभाग या KVK को दिखाओ', 60) + strip(t, 14.1, 99, 1404, 122, 'हर कुछ दिन में पत्ते देखते रहो', 60) +
    `<text x="520" y="1566" font-size="38" font-weight="700" font-family="Arial,Liberation Sans,DejaVu Sans,sans-serif" text-anchor="middle" fill="#fff" opacity="${pr(t, 15.8, .4)}">taazabhav.com</text>`;
}
