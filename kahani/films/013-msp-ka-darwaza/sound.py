# Quiz-show band: walking bass, vibraphone, brass stabs, a ticking clock, a drum roll and one offended goat.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45; L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1))
rng = np.random.default_rng(13); out = np.zeros((D+3)*R)
def put(t, x, v):
    i = int(t*R); n = min(len(x), len(out)-i)
    if n > 0: out[i:i+n] += x[:n]*v
ax = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def vibe(m, d=.9): t = ax(d); f = hz(m); return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*4*f*t)*np.exp(-t*9))*np.exp(-t*4)*(1+.25*np.sin(2*np.pi*6*t))*np.minimum(t*300, 1)
def bass(m, d=.33): t = ax(d); f = hz(m); return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t))*np.exp(-t*5)*np.minimum(t*200, 1)*np.minimum((d-t)*40, 1)
def brass(ms, d=.3):
    t = ax(d); x = 0
    for m in ms:
        f = hz(m)*(1-.03*np.exp(-t*30)); p = 2*np.pi*np.cumsum(f)/R; x = x + sum(np.sin(k*p)/k*np.exp(-t*(k-1)*1.3) for k in range(1, 8))
    return x/len(ms)*np.minimum(t*60, 1)*np.minimum((d-t)*18, 1)
def hat(d=.05): t = ax(d); n = rng.standard_normal(len(t)); return np.diff(n, prepend=0)*np.exp(-t*70)
def snare(d=.16): t = ax(d); return (rng.standard_normal(len(t))*.7+np.sin(2*np.pi*190*t))*np.exp(-t*24)
def tick(f): t = ax(.05); return np.sin(2*np.pi*f*t)*np.exp(-t*110)
def bleat(d=.85): t = ax(d); f = 395-50*t+14*np.sin(2*np.pi*9*t); p = 2*np.pi*np.cumsum(f)/R; x = sum(a*np.sin(k*p) for k, a in ((1, .5), (2, .9), (3, 1), (4, .55), (5, .35), (7, .2))); return x*(.55+.45*np.sign(np.sin(2*np.pi*11*t)))*np.minimum(t*20, 1)*np.minimum((d-t)*7, 1)
def whoosh(d=.6): t = ax(d); n = np.convolve(rng.standard_normal(len(t)), np.ones(24)/24, "same"); return n*np.sin(np.pi*t/d)**2*3
W = lambda i, k: L[i]["words"][k][0]
beat = 60/138; sus = (L[2]["e"], 16.8); roots = [(48, 0), (45, 1), (50, 1), (43, 0)]
n = 0; t = 0.
while t < D-.8:
    root, minor = roots[(n//4) % 4]; walk = [0, 4-minor, 7, 9][n % 4]
    quiet = sus[0] < t < sus[1] or L[9]["s"]+1.2 < t < L[10]["s"]-.2
    if quiet:
        put(t, tick(2100 if n % 2 else 1500), .35)
        if n % 4 == 0: put(t, bass(36, .6), .2)
    elif not 16.8 <= t < 18.0:
        put(t, bass(root-12+walk), .26); put(t, hat(), .05); put(t+beat*.66, hat(), .035)
        if n % 2: put(t, snare(), .045)
        ch = [root+12, root+16-minor, root+19, root+21]
        for j, q in ((0, 0), (1, .66)) if n % 4 in (0, 3) else ((2, .66),): put(t+q*beat, vibe(ch[(n+j) % 4]+12), .085)
        if n % 8 == 6: put(t+beat*.66, brass([root+12, root+16-minor, root+19]), .13)
    n += 1; t += beat
for i, a in enumerate((60, 64, 67, 72)): put(.02+i*.09, brass([a, a+4, a+7], .22 if i < 3 else .5), .2)
for k in range(9): put(k*.42+.1, whoosh(.4), .05)
put(W(0, 9)-.2, bleat(.5), .1)
put(W(2, 2), vibe(84), .16); put(W(2, 2)+.1, vibe(79), .16)
put(W(3, 3)+.02, snare(.2), .16); put(W(3, 3)+.02, bass(40, .3), .3)
q = 15.95
while q < 16.85: put(q, snare(.07), .03+.09*(q-15.95)); q += .042
put(16.8, whoosh(.5), .14); put(17.2, bleat(), .2)
for i, m in enumerate((58, 57, 56, 55)): put(18.0+i*.2, brass([m-12, m], .24), .1)
f = W(6, 5)
put(f-.2, whoosh(.5), .12)
for i, m in enumerate((67, 67, 67, 72)): put(f+[0, .13, .26, .39][i], brass([m-12, m-8, m-5, m], .12 if i < 3 else .9), .22)
for i in range(16): put(f+.4+i*.07, vibe(84+[0, 4, 7, 12][i % 4]+12*(i//8)), .05)
put(L[8]["s"]-.1, whoosh(.9), .13)
h = W(9, 2); t = ax(.55); put(h-.1, (np.sign(np.sin(2*np.pi*311*t))+np.sign(np.sin(2*np.pi*392*t)))*np.minimum((.55-t)*20, 1)*np.minimum(t*80, 1), .045)
for i, m in enumerate((72, 76, 79, 84)): put(L[10]["s"]+.7+i*.08, vibe(m), .16)
put(L[10]["e"]+.15, brass([60, 64, 67, 72], .2), .2); put(L[10]["e"]+.5, brass([60, 64, 67, 72, 76], 1.1), .22)
finish(H, out*1.35)
