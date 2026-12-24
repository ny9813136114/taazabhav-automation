# A train journey: rail joints (ta-tak ta-tak) and chugging steam carry a harmonium tune; paper crackles at every fold.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 48
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(6); out = np.zeros((D+5)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def rail(v=1): t = T(.16); return v*(np.sin(2*np.pi*(150-300*t)*t)*np.exp(-t*38)+.35*np.sin(2*np.pi*1240*t)*np.exp(-t*70)+.3*noise(.16, 3)*np.exp(-t*60))
def chug(): t = T(.2); return noise(.2, 7)*np.exp(-t*17)*np.minimum(t*90, 1)
def reed(f, d):  # harmonium: two slightly different reeds
    t = T(d); w = sum(np.sin(2*np.pi*f*k*t*(1+e))/k**1.1 for k in range(1, 9) for e in (0, .0028)); return w*np.minimum(t*22, 1)*np.clip((d-t)*12, 0, 1)*(1+.06*np.sin(2*np.pi*5.5*t))
def whistle(d): t = T(d); b = np.minimum(t*9, 1)*np.clip((d-t)*5, 0, 1); f = 1-.05*np.exp(-t*14); return sum(np.sin(2*np.pi*q*np.cumsum(f)/R) for q in (587, 740, 880))*b + noise(d, 3)*.25*b
def paper(d=.5): t = T(d); return np.diff(rng.normal(size=len(t)+1))*(rng.random(len(t)//400+1).repeat(400)[:len(t)]**3)*np.minimum(t*30, 1)*np.exp(-t*4)
def ding(f): t = T(1.2); return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t))*np.exp(-t*4.5)
be = .54; sa = 233.1; N = dict(s=1, r=9/8, g=5/4, m=4/3, p=1.5, d=5/3, n=15/8, S=2)
stop = [(L[4]["s"]-.35, L[4]["e"]+.1)]          # the train stands still when she sees how small the note is
halt = lambda t: any(a < t < b for a, b in stop)
for i in range(int(D/be)):
    t = i*be
    if halt(t): continue
    for q, v in ((0, 1), (.13, .8), (.27, .55), (.40, .5)): add(t+q, rail(v), .10)
    for q in (0, .27): add(t+q, chug(), .045)
    root = "ssmmppss"[(i//4) % 8]
    add(t+.27, reed(sa*N[root]/2, .2), .011); add(t+.27, reed(sa*N[root]*.75, .2), .008)
tune = "s1g1p1p1 d1p1g2 m1g1r1m1 g3-1 p1d1S1S1 n1d1p2 m1g1r1n1 s3-1".replace(" ", "")
t, seq = 0.0, re.findall(r"([srgmpdnS-])(\d)", tune); i = 0
while t < D-1:
    c, n = seq[i % len(seq)]; d = int(n)*be/2; i += 1
    if c != "-" and not halt(t): add(t, reed(sa*N[c]*2, d*.95), .017)
    t += d
add(0, whistle(.75), .05); add(L[9]["s"]-.45, whistle(.4), .045); add(L[9]["s"]+.02, whistle(.6), .035)
for a in (W(1, "मुड़")-.15, W(2, "मोड़")-.1, W(3, "भाड़ा")-.1, W(3, "मंडी")+.4, W(3, "मंडी")+.85, W(3, "सिकुड़")-.35, W(3, "सिकुड़")-.05): add(a, paper(), .34); add(a+.45, rail(1), .22)
for a in (W(6, "भाव"), W(6, "भाड़ा"), W(6, "कटौती"), W(6, "हाथ"), W(7, "भाव"), W(7, "कम")+.1, W(7, "कम")+.5, W(7, "पर")+.15): add(a-.1, paper(.35), .26)
t = T(.5); add(L[4]["s"]-.35, np.sin(2*np.pi*(520*t-420*t*t))*np.exp(-t*3), .11)      # a small sad slide
for k, f in enumerate((932, 1175, 1398)): add(W(7, "बानवे")+.45+k*.1, ding(f), .05); add(W(8, "पैसा")-.05+k*.08, ding(f*1.122), .05)
finish(H, out[:D*R], music_level=.9, duck=.5)
