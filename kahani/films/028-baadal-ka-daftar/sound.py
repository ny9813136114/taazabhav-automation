# Rain on leaves and a santoor: two light hammers on many strings, in a lazy office trot. Stamps, thunder and a desk bell come from the picture.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(28); out = np.zeros((D+6)*R)
W = lambda i, w: [x[0] for x in L[i]["words"] if w in x[1]]
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def smooth(x, n): return np.convolve(x, np.ones(n)/n**.5, "same")
def string(f, d=1.5):  # each santoor note is three slightly mistuned strings hit by a wooden hammer
    t = T(d); w = sum(np.sin(2*np.pi*f*k*(1+e+.00035*k*k)*t+k)*np.exp(-t*(2.2+k*1.5))/k**.9 for k in range(1, 8) for e in (-.0011, 0, .0013))
    w[:260] += rng.normal(size=260)*np.linspace(1.2, 0, 260); return w
def tremble(t0, f, d, v):  # hammers bouncing on one string
    n = int(d*15)
    for i in range(n): add(t0+i/15, string(f, .8), v*(.45+.55*i/n))
def thud(): t = T(.4); return np.sin(2*np.pi*(95-90*t)*t)*np.exp(-t*16)+.35*smooth(rng.normal(size=len(t)), 5)*np.exp(-t*50)
def bell(f=1760): t = T(1.6); return sum(a*np.sin(2*np.pi*f*r*t) for r, a in ((1, 1), (2.41, .5), (3.9, .25)))*np.exp(-t*4)
def unit(x): return x/np.sqrt(np.mean(x**2))
def thunder(d=3.2): t = T(d); return unit(np.convolve(smooth(rng.normal(size=len(t)), 260), np.ones(90)/90, "same"))*np.exp(-t*1.4)*(1+.7*np.sin(9*t+3*np.sin(4*t)))
# rain: hiss that swells when it really rains, plus single drops
def rainlevel(t): return np.interp(t, [0, 4.4, 5.2, 24.7, 25, 26.8, 27.3, 38.6, 45], [1, 1, .22, .22, .8, .8, .16, .1, .14])
n = rng.normal(size=D*R); hiss = np.diff(smooth(n, 4), prepend=0); out[:D*R] += hiss*rainlevel(np.arange(D*R)/R)*.055
for _ in range(620):
    a = rng.random()*D
    if rng.random() < rainlevel(a): t = T(.05); f = rng.uniform(900, 2600); add(a, np.sin(2*np.pi*(f+3500*t)*t)*np.exp(-t*95), .035)
sa = 261.63; deg = [1, 9/8, 5/4, 45/32, 3/2, 5/3, 15/8]; note = lambda k: sa*deg[k % 7]*2.0**(k//7)
tune = "0.2.4.5.4.2.1.2. 4.5.7.5.4...2.. 9.8.7.5.4.5.7.. 2.4.1.2.0......".replace(" ", ""); be = .19
quiet = [(W(3, "लंच")[0]-.1, L[4]["s"]+.1), (L[8]["s"]+.9, L[8]["s"]+1.4)]
for i in range(int((D-1.6)/be)):
    t = i*be
    if any(a < t < b for a, b in quiet): continue
    c = tune[i % len(tune)]
    if c != ".": add(t, string(note(int(c)+(7 if (i//len(tune)) % 2 else 0))), .032)
    if i % 8 == 0: add(t, string(sa/2, 2.4), .05)
    if i % 8 == 4: add(t, string(sa*.75, 1.8), .036)
    if i % 4 == 2: add(t, string(sa*2, .3), .010)
add(0, thunder(), .22); add(0.02, thud(), .3); add(L[4]["s"]+.1, thunder(1.6), .08)
add(L[1]["s"]-.3, bell(), .07); add(L[1]["s"]-.12, bell(), .05)                       # ring for service
for w in ("एक", "दो", "तीन"): add(W(3, w)[0]-.42, bell(1320), .045)
for i in range(3): add(W(3, "लंच")[0]-.12+i*.13, thud(), .24)                           # three shutters drop
for i in range(9): add(L[4]["s"]+.2+i*.3, string(note(i), .5), .05)                     # one rung, one note
add(W(5, "ड्यूटी")[0]-.2, smooth(rng.normal(size=int(.6*R)), 9)*np.sin(np.pi*T(.6)/.6), .05); tremble(W(5, "मौसम")[0]-.2, note(11), .7, .05)
for a in W(6, "रुको"): add(a-.02, thud(), .42)
t = T(1.5); add(W(6, "हवा")[0]-.2, smooth(rng.normal(size=len(t)), 14)*np.sin(np.pi*t/1.5)**2*(1+.5*np.sin(14*t)), .07)
add(W(7, "छिड़को")[0]-.03, thud(), .42)
for k, q in enumerate((7, 9, 11, 14)): add(W(7, "छिड़को")[0]+.08+k*.09, string(note(q)), .07)
add(W(8, "सुबह")[0]-.1, smooth(rng.normal(size=len(t)), 14)*np.sin(np.pi*t/1.5)**2, .06)
add(L[9]["s"]-.2, bell(), .06)
for k, q in enumerate((4, 7, 9, 11, 14, 16)): add(L[9]["e"]+.15+k*.12, string(note(q), 2), .05)
tremble(L[9]["e"]+.95, note(14), .7, .04)
finish(H, out[:D*R], music_level=.9, duck=.5)
