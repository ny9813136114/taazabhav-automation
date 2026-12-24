# Ghungroo: ankle bells dance a six-beat dadra, a small dholak answers, a plucked ektara hums. Powder trickles when the hand draws.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(30); buf = np.zeros((D+5)*R)
at = lambda i, w, n=0: [x[0] for x in L[i]["words"] if w in x[1]][n]
ax = lambda d: np.arange(int(d*R))/R
def lay(t, x, v): i = max(0, int(t*R)); buf[i:i+len(x)] += (x*v)[:len(buf)-i]
def jingle(n=9, d=.28, spread=.035):  # many tiny brass bells, never quite together
    x = np.zeros(int((d+spread+.02)*R))
    for _ in range(n):
        t = ax(d); f = rng.uniform(3800, 7600); o = int(rng.random()*spread*R); b = (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.47*t))*np.exp(-t*rng.uniform(22, 38)); x[o:o+len(b)] += b*rng.uniform(.4, 1)
    return x/n**.5
JI = [jingle() for _ in range(8)]
def dhol(kind):
    t = ax(.34)
    if kind == "g": return np.sin(2*np.pi*(78*t+26*(1-np.exp(-t*16))/16*4))*np.exp(-t*10)
    return (np.sin(2*np.pi*330*t)+.6*np.sin(2*np.pi*523*t))*np.exp(-t*34)+.3*rng.normal(size=len(t))*np.exp(-t*120)
def pluck(f, d=1.1):  # Karplus-Strong string
    n = int(R/f); s = rng.uniform(-1, 1, n); m = int(d*R)//n+1; out = []
    for _ in range(m): out.append(s); s = .4975*(s+np.roll(s, 1))
    x = np.concatenate(out)[:int(d*R)]; return x*np.exp(-ax(d)[:len(x)]*1.8)
def trickle(d): t = ax(d); return np.diff(rng.normal(size=len(t)+1))*(rng.random(len(t)//260+1).repeat(260)[:len(t)]**2)*np.sin(np.pi*t/d)**.5
def gong(f, d=2.2): t = ax(d); return sum(np.sin(2*np.pi*f*r*t)*np.exp(-t*(1.6+r)) for r in (1, 2.02, 2.76, 4.1))
be = .205; sa = 293.66; S = dict(s=1, r=9/8, g=5/4, m=4/3, p=1.5, d=5/3, n=15/8); base = {1: 1, 5: .84}
tune = "g-p-d- p-g-r- s-r-g- p---g- d-S-d- p-g-p- r-g-r- s-----".replace(" ", "")
hush = [(L[4]["s"]-.15, L[4]["s"]+.75), (L[8]["s"]-.25, L[8]["s"]+.9), (at(8, "तोता")-.3, L[8]["e"]+.1)]
for i in range(int((D-1.8)/be)):
    t = i*be; b = i % 6; quiet = any(a < t < z for a, z in hush)
    lay(t, JI[i % 8], (.05, .018, .026, .042, .018, .03)[b]*(.6 if quiet else 1))
    if quiet: continue
    if b in (0,): lay(t, dhol("g"), .17)
    if b in (2, 3, 5): lay(t, dhol("t"), .05 if b != 3 else .075)
    if b == 4: lay(t, dhol("g"), .08)
    c = tune[i % len(tune)]
    if c != "-": lay(t, pluck(sa*(2 if c == "S" else S[c])), .10)
    if b == 0: lay(t, pluck(sa/2, 1.3), .10)
lay(0, gong(587), .05); lay(.02, jingle(30, .6, .3), .10)
for i, d in ((0, 2.8), (3, 3.8), (5, 1.5)): lay(L[i]["s"], trickle(d), .035)
for i in (1, 2): lay(L[i]["s"]-.2, jingle(24, .5, .25), .10)
lay(at(1, "भाव"), gong(880, 1), .03); lay(at(2, "भाव"), gong(988, 1), .03)
t = ax(1.3); lay(L[4]["s"]+.1, np.sin(2*np.pi*(900*t-300*t*t)+2*np.sin(2*np.pi*7*t))*np.exp(-t*1.6), .06)          # feathers fall
for k in range(10): lay(L[4]["s"]+.1+k*.1, JI[k % 8], .06)
lay(at(6, "बाईस")-.05, jingle(40, .7, .3), .12); lay(at(7, "असली")-.05, gong(1175, 1.4), .04)
for k in range(4): lay(L[8]["s"]-.1+k*.26, dhol("g"), .42-.06*k)                                                    # an elephant walks in
tr = ax(.8); f = 340+260*np.minimum(tr*4, 1)-120*tr; lay(L[8]["s"]+.02, np.tanh(3*np.sin(2*np.pi*np.cumsum(f*(1+.03*np.sin(2*np.pi*22*tr)))/R))*np.minimum(tr*14, 1)*np.clip((.8-tr)*6, 0, 1), .05)
for k in range(8): lay(at(8, "तोता")+k*.2, dhol("t"), .05+.012*k)                                                  # who will win
e = L[9]["e"]; lay(L[9]["s"]-.1, gong(587), .05); lay(e+.2, jingle(50, .9, .5), .14); lay(e+.25, dhol("g"), .3); lay(e+.25, pluck(sa, 1.6), .16); lay(e+.25, pluck(sa*1.5, 1.6), .12); lay(e+.6, gong(1175, 1.4), .04)
finish(H, 1.45*buf[:D*R], music_level=.95, duck=.5)
