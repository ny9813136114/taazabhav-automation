# Chiptune: two pulse waves, a triangle bass and noise drums, like an old game cartridge.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45; txt = (H/"voice.js").read_text()
L = json.loads(re.search(r"LINES=(.*?);\n", txt).group(1)); rng = np.random.default_rng(8); out = np.zeros((D+3)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = int(t*R); out[i:i+len(x)] += (x*v)[:len(out)-i]
hz = lambda m: 440*2**((m-69)/12)
def pulse(f, d, w=.25, dec=5): t = T(d); return np.where((f*t) % 1 < w, 1., -1.)*np.exp(-t*dec)*np.minimum((d-t)*60, 1)
def tri(f, d): t = T(d); return (2*np.abs(2*((f*t) % 1)-1)-1)*np.minimum((d-t)*60, 1)
def nz(d, k, hold=6): n = int(d*R); return np.repeat(rng.choice([-1., 1.], n//hold+1), hold)[:n]*np.exp(-np.arange(n)/R*k)
def slide(a, b, d, w=.5): t = T(d); f = a*(b/a)**(t/d); return np.sign(np.sin(2*np.pi*np.cumsum(f)/R))*np.minimum((d-t)*40, 1)
b = .125; W = lambda i, w: next((x[0] for x in L[i]["words"] if w in x[1]), L[i]["s"])
A = [72, 0, 76, 79, 0, 76, 84, 0, 83, 79, 76, 0, 74, 76, 79, 0]; Bm = [69, 0, 72, 76, 0, 75, 76, 0, 77, 76, 72, 0, 71, 0, 68, 0]
bassA = [48, 48, 55, 48, 53, 53, 55, 55]; bassB = [45, 45, 52, 45, 41, 41, 40, 40]
end = L[11]["s"]
for i in range(int((D-.6)/b)):
    t = i*b; boss = any(L[k]["s"] <= t < L[k]["e"]+.2 for k in (1, 4, 7))
    if L[10]["s"] <= t < end: continue
    m = (Bm if boss else A)[i % 16] + (12 if t > end and i//16 % 2 else 0)
    if m: add(t, pulse(hz(m), b*1.4), .05); add(t, pulse(hz(m-12), b*1.2, .125), .03)
    if i % 2 == 0: add(t, tri(hz((bassB if boss else bassA)[i//2 % 8]-12*(i % 4 == 2)), b*1.8), .15)
    if i % 4 == 0: add(t, slide(180, 50, .09), .13)
    if i % 8 == 4: add(t, nz(.12, 28), .09)
    if i % 2: add(t, nz(.03, 90, 2), .045)
def coin(t): add(t, pulse(988, .07, .5, 0), .09); add(t+.07, pulse(1319, .35, .5, 7), .09)
def hit(t): add(t, nz(.35, 9, 14), .22); add(t, slide(400, 60, .3), .12)
coin(.1); add(.5, slide(200, 900, .3), .06)
for t in (L[1]["s"]+1.9, L[4]["s"]+2.6): hit(t)
for t in (W(3, "छियासठ")+.5, L[3]["e"]-.1, L[6]["e"]-.15): hit(t); coin(t+.15)
for k in (2, 5, 8): [add(L[k]["s"]-.15+j*.07, pulse(hz(60+j*4), .1, .5, 0), .08) for j in range(5)]
for i in range(2, 6): add(L[4]["s"]+1.2+i*1.35+.4, slide(260, 760, .2), .07)
for i in range(13): add(L[9]["s"]+.2+i*.12, nz(.05, 40, 3), .07)
for j in range(9): add(L[10]["s"]+j*.1, nz(.3, 8, 20), .16)
for j, m in enumerate([72, 76, 79, 84, 79, 84, 88]): add(end-.3+j*.11, pulse(hz(m), .2, .5, 4), .1)
finish(H, out[:D*R], music_level=.7, duck=.42)
