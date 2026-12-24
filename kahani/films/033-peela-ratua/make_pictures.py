# Renders the leaf, the blurred field and a turning thumb (a small 3D model, no photos) into pictures for scene.js.
# Only needed again if the look changes:  python3 make_pictures.py
import sys   # needs scipy
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates, zoom
H = Path(__file__).parent; rng = np.random.default_rng(33)
sm = lambda x, a, b: (lambda k: k*k*(3-2*k))(np.clip((x-a)/(b-a), 0, 1))
def noise(h, w, s): n = G(rng.normal(size=(h, w)), s, mode="wrap"); return n/n.std()
def save(rgb, a, name, q=88): Image.fromarray((np.clip(np.dstack([rgb, a] if a is not None else [rgb]), 0, 1)*255+.5).astype("u1")).save(H/name, quality=q, method=6)

def field():
    h, w = 640, 380; yy, xx = np.mgrid[0:h, 0:w]
    im = np.zeros((h, w, 3)); im[:] = (.17, .25, .07)
    im += (1-yy/h)[..., None]**1.6*np.array([.55, .52, .30])
    for i in range(150):
        cx, cy, k = rng.uniform(-30, w+30), rng.uniform(150, h+60), rng.uniform(.3, 1); a = rng.normal(0, .35)
        u = (xx-cx)*np.cos(a)+(yy-cy)*np.sin(a); v = -(xx-cx)*np.sin(a)+(yy-cy)*np.cos(a)
        m = np.exp(-(u/rng.uniform(9, 20))**2-(v/rng.uniform(90, 220))**2); c = np.array([.30, .42, .10])*k if i % 3 else np.array([.05, .10, .02])
        im = im*(1-.34*m[..., None])+c*.45*m[..., None]
    im = np.stack([G(im[..., c], 9) for c in range(3)], -1)
    for i in range(26):     # out-of-focus dew
        cx, cy, r = rng.uniform(0, w), rng.uniform(0, h*.75), rng.uniform(9, 24); d = np.hypot(xx-cx, yy-cy); m = (1-sm(d, r-2, r+1))*(.7+.3*sm(d, r*.6, r))*rng.uniform(.05, .2); im += m[..., None]*np.array([1, .95, .6])
    save(im, None, "field.webp", 80)

def leaf():
    w, h = 640, 2700; yy, xx = np.mgrid[0:h, 0:w].astype("f4"); u = (xx-w/2)/(250+18*np.sin(yy/h*3.1)); edge = 1-sm(np.abs(u), .985, 1.0)
    nv = 17; ph = (u*.5+.5)*nv; d = np.abs(ph-np.round(ph)); vein = np.exp(-(d/.13)**2); mid = np.exp(-(u/.035)**2)
    long = lambda s, k: zoom(noise(h//k, w, (1.2, s)), (k, 1), order=1)[:h, :w]
    fib = long(.8, 18); blot = zoom(noise(h//12, w//10, 3), (12, 10), order=1); blot = np.pad(blot, ((0, max(0, h-blot.shape[0])), (0, max(0, w-blot.shape[1]))), "edge")[:h, :w]
    hgt = .9*vein+2.2*mid+.12*fib-1.3*np.abs(u)**2.2*3
    base = np.stack([.24+.03*blot, .43+.035*blot, .11+.012*blot], -1)+.018*fib[..., None]; base += (vein*.07+mid*.12)[..., None]*np.array([.9, 1, .5])
    # rust: rows of tiny blisters between the veins, in broken stripes
    pust = np.zeros((h, w)); chl = np.zeros((h, w)); small = 1
    for k in range(nv):
        if k in (8,) : continue
        cx = lambda y: w/2+((k+.5)/nv*2-1)*(250+18*np.sin(y/h*3.1)); y = rng.uniform(0, 200)
        while y < h:
            L = rng.uniform(260, 900)*(1.1 if k % 3 else .7); y1 = min(h, y+L)
            z = y
            while z < y1:
                x0 = cx(z)+rng.normal(0, 3.2); a, b = rng.uniform(3.8, 6.2), rng.uniform(6.5, 13); r0, r1, c0, c1 = int(max(0, z-24)), int(min(h, z+25)), int(max(0, x0-16)), int(min(w, x0+17))
                if r1 > r0 and c1 > c0: q = ((xx[r0:r1, c0:c1]-x0)/a)**2+((yy[r0:r1, c0:c1]-z)/b)**2; pust[r0:r1, c0:c1] = np.maximum(pust[r0:r1, c0:c1], np.clip(1.25-q, 0, 1)**.6)
                z += b*rng.uniform(1.5, 2.5)
            chl[int(y):int(y1), max(0, int(cx(y))-13):int(cx(y))+13] = 1; y = y1+rng.uniform(60, 420)*(.6 if k % 2 else 1)
    chl = G(chl, (30, 6)); dust = np.clip(G(rng.normal(size=(h, w)), .8)*2.2-.6, 0, 1)*G(pust, 9)*2.2
    def shade(height, col, sp=.35):
        gy, gx = np.gradient(G(height, .7)*3.2); n = np.stack([-gx+.35*u, -gy, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
        l = np.array([-.52, -.42, .74]); l = l/np.linalg.norm(l); hv = l+np.array([0, 0, 1]); hv /= np.linalg.norm(hv); dif = np.clip(n@l, 0, 1)
        s = np.clip(n@hv, 0, 1)**38; return col*(.36+1.0*dif)[..., None]*np.array([1.06, 1.0, .9])+(s*sp)[..., None]*np.array([.9, 1, .85])
    grain = rng.normal(size=(h, w)); ye = np.array([.93, .62, .045]); col = base*(1-.62*chl[..., None])+np.array([.66, .60, .13])*.62*chl[..., None]
    c1 = col*(1-pust[..., None])+(ye*(1+.10*G(grain, 1)[..., None]*3))*pust[..., None]; c1 = c1*(1-.55*np.clip(dust, 0, 1)[..., None])+ye*.55*np.clip(dust, 0, 1)[..., None]
    save(shade(hgt+1.6*pust+.10*grain*pust, c1, .30*1), edge, "leaf.webp", 84)
    # the same leaf after rubbing: blisters burst, powder dragged along the blade
    drag = zoom(noise(h//30, w, (1, 1.6)), (30, 1), order=1); drag = np.pad(drag, ((0, max(0, h-drag.shape[0])), (0, 0)), "edge")[:h]; sme = np.clip(.42+.30*drag, 0, 1)*(1-sm(np.abs(u), .8, 1))
    old = pust*.55; c2 = col*(1-old[..., None])+np.array([.50, .33, .06])*old[..., None]; c2 = c2*(1-.62*sme[..., None])+ye*.96*.62*sme[..., None]
    save(shade(hgt+.25*pust+.06*grain*sme, c2, .16), edge, "leaf-rubbed.webp", 84)

PX, SW, SH = 285, 800, 1340     # one unit = half a thumb's width
tex = noise(1024, 1024, 1.3), noise(1024, 1024, 5), noise(1024, 1024, 26)
def smp(k, a, b, s): return map_coordinates(tex[k], [(a*s) % 1024, (b*s) % 1024], order=1, mode="grid-wrap")
def thumb(deg, powder=True, light=(-.5, -.45, .74), roll=-50):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg)); yy, xx = np.mgrid[0:SH, 0:SW].astype("f4"); X = (xx-SW/2)/PX; Y = (yy-24)/PX
    ip = lambda y, pts: np.interp(y, *zip(*pts))
    ys = np.linspace(-.2, 5, 900); sg = lambda pts: G(ip(ys, pts), 26, mode="nearest")
    A, Bf, Bb = sg([(0, .9), (.8, .98), (1.6, 1.0), (2.5, .91), (3.1, .88), (3.6, .95), (4.2, .90), (5, .86)]), sg([(0, .66), (.9, .82), (1.6, .84), (2.5, .70), (3.1, .60), (3.7, .68), (5, .74)]), sg([(0, .50), (.9, .60), (1.8, .66), (2.6, .66), (3.3, .74), (3.7, .74), (4.3, .64), (5, .62)])
    tip = np.clip(1-np.clip(1-ys/1.12, 0, 1)**2.35, 0, 1)**.5; tip[ys <= 0] = 0
    def F(x, y, z, full=False):
        xo, zo = c*x+s*z, -s*x+c*z+.12*np.clip(1-y/1.5, 0, 1)**2; tp = np.interp(y, ys, tip); a = np.interp(y, ys, A)*tp+1e-3; b = np.where(zo > 0, np.interp(y, ys, Bf), np.interp(y, ys, Bb))*tp+1e-3
        q = (np.abs(xo/a)**2.25+np.abs(zo/b)**2.25)**(1/2.25); f = (q-1)*np.minimum(a, b)
        nx, ny = xo/.70, np.where(y > .95, (y-.95)/.86, (y-.95)/.92); nd = (np.abs(nx)**3.2+np.abs(ny)**3)**(1/3.0); back = zo < -.02
        nail = back*(1-sm(nd, .93, .98)); f = f-.010*nail+.020*back*np.exp(-((nd-1.0)/.05)**2)*sm(y, .25, .6)
        return (f, xo, zo, nail, nd) if full else f
    zs = np.linspace(1.15, -1.15, 70); hit = np.full(X.shape, np.nan, "f4"); prev = F(X, Y, np.full_like(X, zs[0]))
    for z0, z1 in zip(zs, zs[1:]):
        cur = F(X, Y, np.full_like(X, z1)); new = np.isnan(hit) & (cur < 0); hit[new] = (z0+(z1-z0)*(prev/(prev-cur+1e-9)))[new]; prev = cur
    ok = ~np.isnan(hit); Z = np.where(ok, hit, 0)
    for _ in range(3): Z = Z+np.clip(F(X, Y, Z), -.03, .03)*ok*.8
    f, xo, zo, nail, nd = F(X, Y, Z, True); ang = np.arctan2(xo, zo); pad = sm(np.cos(ang), .05, .55); phi = np.where(np.abs(ang) < 1.77, ang, np.sign(ang)*1.77*(np.pi-np.abs(ang))/(np.pi-1.77))   # folded at the back, so no seam
    # fine relief: finger-print loops, joint creases, skin grain
    wx, wy = xo+.035*smp(2, Y, phi, 150), Y+.045*smp(2, phi+9, Y, 150); rd = np.hypot(wx*1.15, np.where(wy < 1.35, (wy-1.35)*.9, (wy-1.35)*.55)); ridge = np.sin(2*np.pi*rd/.062)
    ridge = ridge*pad*(1-sm(Y, 2.5, 3.0)); cre = sum(v*np.exp(-((Y-q-.05*np.cos(phi*1.5)-.012*smp(1, phi, Y*0+k, 90))/wd)**2) for k, (q, v, wd) in enumerate(((3.02, 1, .035), (3.14, .6, .02), (2.88, .35, .014))))*pad
    bk = (1-pad)*(1-nail); kn = sum(v*np.exp(-((Y-q-.10*np.cos(xo*2.2+k)-.018*smp(1, phi, Y*0+k*3, 90))/.017)**2) for k, (q, v) in enumerate(((3.0, .5), (3.16, .8), (3.3, 1), (3.45, .9), (3.6, .8), (3.78, .5), (2.15, .3), (2.3, .25))))*bk
    grain = smp(0, phi*.75, Y, 300)*.5+smp(1, phi*.75, Y, 300)*.6; hgt = .0036*ridge-.050*cre-.022*kn+.0015*grain*(1-nail)*(1-.6*pad)+.0004*smp(1, Y*.05, phi, 420)*nail
    pw = 0
    if powder:
        q = ((xo-.02)/.62)**2+((Y-1.12)/.80)**2; pw = np.clip(1.62-q+.30*smp(2, phi+2.6, Y+1.7, 230)+.20*smp(1, phi, Y, 230), 0, 1)*pad; pw = np.clip(pw*(.72+.34*sm(ridge, -.7, .2)+.16*smp(0, phi, Y, 330)), 0, 1); hgt = hgt+.010*pw+.004*pw*smp(0, Y, phi, 300)
    e = .004; g0 = np.stack([F(X+e, Y, Z)-F(X-e, Y, Z), F(X, Y+e, Z)-F(X, Y-e, Z), F(X, Y, Z+e)-F(X, Y, Z-e)], -1)/(2*e); g0 /= np.linalg.norm(g0, axis=-1, keepdims=True)+1e-6
    hy, hx = np.gradient(np.where(ok, hgt, 0)*PX); n = g0-np.stack([hx, hy, 0*hx], -1)*1.25*sm(g0[..., 2], .05, .5)[..., None]; n /= np.linalg.norm(n, axis=-1, keepdims=True)+1e-6
    ra = np.radians(-roll); L = np.array(light); L = np.array([np.cos(ra)*L[0]-np.sin(ra)*L[1], np.sin(ra)*L[0]+np.cos(ra)*L[1], L[2]]); L /= np.linalg.norm(L); hv = L+np.array([0, 0, 1.]); hv /= np.linalg.norm(hv)
    dl = n@L; soft = g0@L; wrap = lambda d, k: np.clip((d+k)/(1+k), 0, 1); lit = np.stack([wrap(.6*dl+.4*soft, .42)*1.10, wrap(.8*dl+.2*soft, .20), wrap(dl, .12)*.94], -1)
    sk = np.array([.56, .365, .255])*(1-pad[..., None])+np.array([.74, .52, .405])*pad[..., None]; sk = sk*(1+.05*smp(2, phi+3.1, Y+.9, 200)+.035*smp(1, phi, Y, 200))[..., None]; sk *= (1-.42*np.clip(cre+kn*.8, 0, 1))[..., None]; sk *= (1-.10*(ridge < -.35)*pad)[..., None]
    tipred = pad*np.exp(-((Y-.7)/.8)**2); sk = sk*(1+tipred[..., None]*np.array([.06, -.05, -.06]))
    nl = np.array([.80, .62, .54])*(1+.02*smp(2, Y*.1, phi, 400))[..., None]; lun = 1-sm(((xo/.34)**2+((Y-1.78)/.30)**2), .7, 1.2); free = 1-sm(Y-.12*(xo/.7)**2, .20, .27); nl = nl*(1-lun[..., None]*.35)+np.array([.93, .80, .72])*.35*lun[..., None]; nl = nl*(1-free[..., None]*.8)+np.array([.90, .84, .72])*.8*free[..., None]
    col = sk*(1-nail[..., None])+nl*nail[..., None]; col *= (1-.34*(zo < -.02)*np.exp(-((nd-1.0)/.030)**2)*sm(Y, .2, .6))[..., None]
    col = col*(1-np.asarray(pw)[..., None] if powder else 1)+(np.array([.97, .72, .10])*np.asarray(pw)[..., None] if powder else 0)
    spec = np.clip(n@hv, 0, 1); sp = .13*spec**22*(1-np.asarray(pw))+nail*(.30*spec**60+.12*spec**9); fr = (1-np.clip(n[..., 2], 0, 1))**3
    rgb = col*(.20*np.array([.95, 1.0, .85])+1.02*lit)+sp[..., None]*np.array([1, .98, .92])+fr[..., None]*np.array([.10, .13, .05]); rgb = np.where(ok[..., None], rgb, 0)
    rgb = rgb/(1+.10*rgb); al = G(ok.astype("f4"), .9); al = np.clip((al-.35)/.5, 0, 1); fill = np.stack([G(rgb[..., k]*ok, 2)/(G(ok.astype("f4"), 2)+1e-3) for k in range(3)], -1); return np.where(ok[..., None], rgb, fill), al
N = 26
if __name__ == "__main__":
    what = sys.argv[1:] or ["field", "leaf", "thumb"]
    if "field" in what: field()
    if "leaf" in what: leaf()
    if "index" in what or "thumb" in what: r, a = thumb(18, False); save(r*.78, a, "index.webp", 80)
    if "test" in what:
        for d in (165, 90, 8): r, a = thumb(d); bg = np.array([.3, .4, .15]); save(r*a[..., None]+bg*(1-a[..., None]), None, f"../../../engine-out/th{d}.png")
    if "thumb" in what:
        from multiprocessing import Pool
        def one(i): r, a = thumb(168-160*i/(N-1)); save(r, a, f"t{i:02d}.webp", 82)
        with Pool(3) as p: p.map(one, range(N))
