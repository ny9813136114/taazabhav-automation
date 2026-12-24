# A terrace on Uttarayan: Gujarati dhol in the six-beat hinch, dandiya sticks, manjira, a plucked banjo tune, wind in the paper.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 47
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(22); out = np.zeros((D+4)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def dhol(): t = T(.5); return np.sin(2*np.pi*(72*t+3.2*(1-np.exp(-t*26))))*np.exp(-t*8)+.25*noise(.5, 9)*np.exp(-t*60)
def tili(): t = T(.09); return (noise(.09, 2)*.7+np.sin(2*np.pi*410*t))*np.exp(-t*62)
def stick(): t = T(.07); return (np.sin(2*np.pi*1900*t)+.6*np.sin(2*np.pi*2870*t))*np.exp(-t*85)
def manj(): t = T(.5); return sum(np.sin(2*np.pi*f*t) for f in (4210, 5630, 6890))*np.exp(-t*9)
def pluck(f, d=.7):
    n = int(R/f); b = rng.uniform(-1, 1, n); b = np.convolve(b, np.ones(3)/3, "same"); o = np.empty(int(d*R)); p = b.copy()
    for i in range(0, len(o), n): o[i:i+n] = p[:len(o)-i]; p = .994*(.5*p+.5*np.roll(p, 1))
    return o
be = .158; sa = 293.7; N = dict(s=1, r=9/8, g=5/4, p=1.5, d=5/3, S=2, G=2.5, R=2.25)
lo, hi = L[9]["s"]-.1, L[10]["e"]+.2     # the laddu moment: only sticks and a cheeky pluck
q0, q1 = L[11]["s"], L[12]["s"]-.05        # the question: the drum holds its breath
tune = "s-gp-g d-pg-r s-gp-d S--d-p S-RS-d p-gd-p g-rg-p s-----".replace(" ", "")
n = 0; t = 0.0
while t < D-.8:
    b = n % 6; quiet = lo < t < hi; hold = q0 < t < q1
    if not quiet and not hold:
        if b in (0, 3) or (b == 5 and n % 24 > 17): add(t, dhol(), .3 if b == 0 else .2)
        if b in (2, 4, 5): add(t, tili(), .085)
        if b == 0: add(t, manj(), .012)
    if b in (0, 2, 3) and not hold: add(t, stick(), .035)
    if hold and b == 0: add(t, dhol(), .16)
    c = tune[n % len(tune)]
    if c != "-" and not hold: add(t, pluck(sa*N[c]*(1 if not quiet else 2)), .085 if not quiet else .05)
    n += 1; t += be
w = noise(D, 60)*(.5+.5*np.sin(2*np.pi*.17*T(D)))**2; add(0, w, .028)
def swish(d=.45): t = T(d); return np.diff(noise(d, 2), prepend=0)*np.sin(np.pi*t/d)**2
def snap(): t = T(.3); return np.sin(2*np.pi*(1500*t-2100*t*t))*np.exp(-t*16)+.6*noise(.3, 2)*np.exp(-t*45)
for i, k in ((3, "ब्याज"), (4, "गोदाम"), (5, "सूखत")): add(L[i]["s"]-.35, swish(.7), .13); add(W(i, k)+.1, snap(), .12)
def cheer(d=1.5): t = T(d); return sum(np.sin(2*np.pi*np.cumsum(f*(1+.06*np.sin(2*np.pi*(5+k)*t+k)))/R+k)*(1+.5*np.sin(2*np.pi*f*2*t)) for k, f in enumerate((310, 390, 465, 540, 620)))*np.sin(np.pi*np.minimum(t/d, 1))**.7
add(L[6]["s"]+.1, cheer(), .013); add(W(8, "चढ़े")-.3, swish(.6), .14)
for k, f in enumerate((587, 740, 880, 1175)): add(28.2+k*.08, pluck(f, 1.2), .1); add(L[12]["s"]+1.25+k*.09, pluck(f, 1.3), .1)
t = T(.16); add(W(10, "चोरी")+.7, sum(noise(.16, 3)*0+np.sin(2*np.pi*240*t)*np.exp(-t*30) for _ in (0,)), .08)
add(L[12]["s"]+.95, cheer(1.8), .012)
finish(H, out[:D*R], music_level=.95, duck=.5)
