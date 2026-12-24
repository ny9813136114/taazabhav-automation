# A fairground organ: rows of reedy pipes in a fast waltz with a tremolo, bass drum on one, cymbal on two and three. The coaster clicks up its chain and roars down.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 44
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(27); out = np.zeros((D+4)*R)
W = lambda i, w: next((x[0] for x in L[i]["words"] if w in x[1]), L[i]["s"])
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def pipe(m, d, bright=1.):
    t = T(d); f = hz(m); tr = 1+.18*np.sin(2*np.pi*6.6*t); s = sum(np.sin(2*np.pi*f*k*t*(1+e))*a for k, a in ((1, 1), (2, .7*bright), (3, .35), (4, .4*bright), (6, .2*bright), (8, .15*bright)) for e in (-.0025, .003))
    n = np.convolve(rng.normal(size=len(t)), np.ones(6)/6, "same")*np.exp(-t*30); return (s*tr+n)*np.minimum(t*60, 1)*np.clip((d-t)*35, 0, 1)
def drum(): t = T(.28); return np.sin(2*np.pi*(95*t-90*t*t))*np.exp(-t*14)
def cym(d=.12): t = T(d); return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*34)
def bell(f, d=1.4): t = T(d); return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*2.76*t)+.3*np.sin(2*np.pi*f*5.4*t))*np.exp(-t*3.6)
def roar(d): t = T(d); n = np.convolve(rng.normal(size=len(t)), np.ones(40)/40**.5, "same"); return n*(.6+.4*np.sin(2*np.pi*(17+9*t)*t))*np.sin(np.pi*np.clip(t/d, 0, 1))
def sweep(a, b, d): t = T(d); f = a*(b/a)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/R)*np.minimum(t*20, 1)*np.clip((d-t)*12, 0, 1)
q = .2; bar = 3*q
ch = [(48, (64, 67, 72)), (48, (64, 67, 72)), (43, (62, 67, 71)), (43, (62, 65, 71)), (43, (62, 65, 71)), (43, (62, 67, 71)), (48, (64, 67, 72)), (48, (64, 67, 72)), (53, (65, 69, 72)), (53, (65, 69, 72)), (48, (64, 67, 72)), (45, (64, 69, 72)), (50, (62, 66, 72)), (43, (62, 67, 71)), (48, (64, 67, 72)), (48, (64, 67, 72))]
mel = [[79, 78, 79], [84, 0, 79], [77, 76, 77], [83, 0, 77], [74, 73, 74], [79, 0, 77], [76, 79, 84], [88, 0, 0], [81, 80, 81], [84, 0, 81], [79, 78, 79], [84, 0, 76], [74, 78, 81], [79, 77, 74], [72, 76, 79], [84, 0, 0]]
c0, c1 = L[3]["s"]-.2, L[4]["e"]            # the climb: the waltz rises a step at a time, then holds its breath
f0, f1 = L[5]["s"]-.1, L[6]["s"]-.2
n = 0; t = 0.
while t < D-1.2:
    if c1-.9 < t < f1: t += bar; continue
    b, c = ch[n % 16]; up = int(max(0, min(4, (t-c0)/.7))) if c0 < t < c1 else 0
    add(t, pipe(b-12+up, .22, .5), .05); add(t, pipe(b+up, .22, .5), .03); add(t, drum(), .16)
    for k in (1, 2): add(t+k*q, cym(), .03); [add(t+k*q, pipe(m+up, .13, .6), .011) for m in c]
    for k, m in enumerate(mel[n % 16]):
        if m: d = q*(1.9 if k == 0 and mel[n % 16][1] == 0 else 2.8 if mel[n % 16][1:] == [0, 0] and n % 16 in (7, 15) else .92); add(t+k*q, pipe(m+up, d), .021); add(t+k*q, pipe(m+up-12, d, .4), .012)
    n += 1; t += bar
for i in range(int((c1-c0-.5)/.11)): x = T(.035); add(c0+.1+i*.11, (rng.normal(size=len(x))+2*np.sin(2*np.pi*900*x))*np.exp(-x*160), .05)      # chain clicks
add(L[4]["s"], sweep(700, 1100, .9), .02); add(f0, sweep(1500, 190, 1.5), .06); add(f0, roar(f1-f0+.5), .20); add(f1-.3, drum(), .4); add(f1-.3, cym(.6), .12)
for a, v, f in ((W(7, "तीन")-.25, .09, 1568), (W(7, "पंद्रह")-.25, .07, 784)): add(a, sweep(200, 900 if f > 1000 else 520, .5), .06); add(a+.5, bell(f), v); add(a-.02, drum(), .35)
add(W(8, "आधा")-.2, cym(.5), .12); add(W(8, "आधा")-.2, drum(), .3)
for a in (W(9, "दो")-.2, W(9, "तारीख")-.5): add(a, sweep(300, 1200, .22), .05); add(a+.2, bell(1319, .6), .05)
add(L[10]["s"]-.1, sweep(400, 1500, .5), .035); add(L[11]["s"]-.2, roar(.6), .1); add(L[11]["s"]+.4, sweep(900, 420, .4), .04)
for k, m in enumerate((72, 76, 79, 84)): add(L[12]["s"]+1.1+k*.08, bell(hz(m+12), 1.), .045)
finish(H, out[:D*R], music_level=.95, duck=.52)
