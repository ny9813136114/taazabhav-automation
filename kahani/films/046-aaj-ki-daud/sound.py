# Race day: a bugle call at the gate, hooves (real gallop: three beats and a gap) that change with the shot, crowd, camera shutter, a small brass band for the result.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 40
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(46); out = np.zeros((D+4)*R)
C1, C2, C3, FR, C5, C6 = L[1]["s"]-.1, L[2]["s"]-.05, L[4]["s"]-.15, L[6]["s"]-.12, L[6]["e"]+.55, L[8]["s"]-.2   # the cuts of scene.js
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); x = x[:len(out)-i]; out[i:i+len(x)] += x*v
def smooth(x, n): return np.convolve(x, np.ones(n)/n**.5, "same")
def hoof(p): t = T(.11); return np.sin(2*np.pi*(p*t-190*t*t))*np.exp(-t*42)+.35*smooth(rng.normal(size=len(t)), 5)*np.exp(-t*65)
def brass(f, d, bright=1.): t = T(d); w = sum(np.sin(2*np.pi*f*k*t+.25*np.sin(2*np.pi*5.3*t)*np.minimum(t*2, 1))/k**(1.25/bright)*np.minimum(1, t*(40-3*k)) for k in range(1, 10)); return w*np.minimum(t*45, 1)*np.clip((d-t)*14, 0, 1)
def drum(): t = T(.4); return np.sin(2*np.pi*(95*t-60*t*t))*np.exp(-t*11)
def snare(): t = T(.13); return smooth(rng.normal(size=len(t)), 2)*np.exp(-t*32)
def shutter(): t = T(.05); c = rng.normal(size=len(t))*np.exp(-t*120); return np.concatenate([c, np.zeros(int(.06*R)), c*.8])
def whoosh(d=.42): t = T(d); return smooth(rng.normal(size=len(t)), 9)*np.sin(np.pi*t/d)**2
# crowd: low noise that swells at the start, in the straight and at the result
n = np.arange(len(out))/R
swell = np.interp(n, [0, .5, 2, C2, C3, FR-1, FR+.4, C5, C5+1, C6, D], [.5, 1, .55, .3, .6, 1, 1.25, .4, .8, .3, .5])
crowd = smooth(rng.normal(size=len(out)), 40)*(1+.35*np.sin(2*np.pi*.9*n)*np.sin(2*np.pi*.37*n)); out += crowd*swell*.017
# hooves, 2.35 strides a second like the drawing: many horses in the wide shots, one big one in the close-ups
def run(a, b, horses, v, p, rate=2.35):
    t = a
    while t < b:
        for h in range(horses):
            o = (h*.37/rate) % (1/rate)
            for q, w in ((0, 1), (.13, .8), (.27, 1.1)): add(t+o+q+rng.uniform(-.008, .008), hoof(p+rng.uniform(-18, 18)), v*w)
        t += 1/rate
run(.52, C2, 5, .075, 150); run(C2, C3, 1, .26, 125); run(C3, FR-.75, 5, .085, 150); run(FR-.7, FR-.1, 2, .1, 120, 1.3); run(C6, D-.4, 3, .055, 165, 1.7)
# the bugle
G = 392.0; N = dict(g=G/2*1.0, c=G*2/3, e=G*5/6, G=G, C=G*4/3)
for i, (k, d) in enumerate((("g", .1), ("c", .1), ("e", .1), ("G", .28))): add(.02+i*.12, brass(N[k]*2, d), .035)
bpm = .1064*2  # half a stride
def tune(a, b, notes, v, low=True):
    t, i = a, 0
    while t < b-.1:
        k, l = notes[i % len(notes)]; i += 1
        if k != "-": add(t, brass(N[k]*2, min(l*bpm*.92, b-t)), v)
        t += l*bpm
ride = [("c", 1), ("c", 1), ("e", 2), ("G", 2), ("e", 2), ("G", 1), ("G", 1), ("C", 2), ("G", 2), ("-", 2)]
tune(C1, C2, ride, .016); tune(C3, FR-.75, ride, .019)
for a, b, v in ((C1, C2, .14), (C2, C3, .12), (C3, FR-.75, .15)):
    t, i = a, 0
    while t < b:
        add(t, drum(), v if i % 4 == 0 else v*.55 if i % 4 == 3 else 0); add(t, snare(), v*.3 if i % 2 else v*.12); t += bpm; i += 1
seg = (C3-C2)/6
for i in range(6): add(C2+i*seg-.03, drum(), .2)
for a in (C1, C2, C3, C5, C6): add(a-.2, whoosh(), .09)
t = FR-.75
for i in range(14): add(t+i*.052, snare(), .02+.006*i)                 # roll into the finish
add(FR, shutter(), .5); add(FR+.22, shutter(), .3); add(FR, drum(), .5)
for i in range(6): add(FR+.5+i*.16, drum(), .16); add(C5+.12+i*.13, snare(), .1)
for k, l, a in (("c", .16, 0), ("c", .16, .18), ("c", .16, .36), ("G", .5, .54), ("e", .22, 1.08), ("G", .9, 1.32)):   # the result
    add(C5+.1+a, brass(N[k]*2, l), .032); add(C5+.1+a, brass(N[k], l), .026)
march = [("c", 2), ("G", 2), ("e", 2), ("G", 2), ("c", 2), ("G", 2), ("C", 3), ("-", 1)]
def soft(a, b, v):
    t, i = a, 0
    while t < b:
        k, l = march[i % len(march)]; i += 1
        if k != "-": add(t, brass(N[k], l*bpm*.8, .8), v)
        add(t, drum(), .1); add(t+bpm, snare(), .025); t += l*bpm
soft(C5+2.5, C6-.2, .013); soft(C6, D-1.1, .015)
for i, k in enumerate("ceGC"): add(D-1.15+i*.1, brass(N[k]*2, .6 if k == "C" else .1), .03)
finish(H, out[:D*R], music_level=.95, duck=.5)
