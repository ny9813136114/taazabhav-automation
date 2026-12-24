# A clock ticks in the dark, then a plucked guitar (Karplus-Strong strings) takes over its beat. Page turns and pencil scratches.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = json.loads((H/"film.json").read_text())["seconds"]
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(10); out = np.zeros((D+5)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v):
    i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
hz = lambda m: 440*2**((m-69)/12)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
cache = {}
def string(m, d=2.6, bright=.5):
    if (m, bright) in cache: return cache[m, bright]
    n = int(R/hz(m)); b = rng.uniform(-1, 1, n); b = np.convolve(np.r_[b, b], np.ones(3)/3, "same")[:n]; N = int(d*R); y = np.zeros(N+n+1); y[:n] = b
    for i in range(n, N, n-1):  # one period at a time
        k = min(n-1, N-i); y[i:i+k] = .996*(bright*y[i-n:i-n+k]+(1-bright)*y[i-n+1:i-n+1+k])
    y = y[:N]*np.minimum(1, (d-T(d))*8); cache[m, bright] = y/np.abs(y).max(); return cache[m, bright]
def noise(d, lo, hi): f = np.fft.rfft(rng.normal(size=int(d*R))); q = np.fft.rfftfreq(int(d*R), 1/R); f[(q < lo) | (q > hi)] = 0; x = np.fft.irfft(f, int(d*R)); return x/np.abs(x).max()
def tick(t, hi=True): x = T(.05); add(t, np.sin(2*np.pi*(2300 if hi else 1650)*x)*np.exp(-x*160)+.5*noise(.05, 2500, 9000)*np.exp(-x*220), .2)
def flip(t): x = T(.42); add(t, noise(.42, 900, 7000)*np.sin(np.pi*x/.42)**2*(1+.6*np.sin(2*np.pi*23*x)), .2); add(t+.36, noise(.06, 200, 1800)*np.exp(-T(.06)*60), .22)
def scratch(t, d): x = T(d); add(t, noise(d, 2500, 6500)*np.abs(np.sin(2*np.pi*5*x))*np.minimum(1, (d-x)*20), .05)
def chime(t, m, v=.08): x = T(2.2); add(t, sum(np.sin(2*np.pi*hz(m)*k*x)*np.exp(-x*(2+k))/k for k in (1, 2.76, 5.4)), v)
G = L[2]["s"]; tum = L[6]["s"]; gap = L[5]["e"]
for i in range(int(D*2)):                                   # the clock never quite stops
    t = i*.5
    if t < G or gap-.2 < t < tum-.1: tick(t, i % 2 == 0)
chime(.02, 62, .1); chime(.6, 57, .07)
for t in np.arange(.4, G, 2): add(t, string(38, 2.6, .5), .16)
CH = [(43, 50, 55, 59, 62, 67), (40, 47, 52, 55, 59, 64), (36, 43, 48, 52, 55, 64), (38, 45, 50, 57, 62, 66)]
PAT = [0, 3, 4, 5, 3, 4, 5, 4]; q = .25; t, i = G, 0
while t < gap-.1:                                          # walking picking, two beats of the clock per half bar
    c = CH[(i//8) % 4]; s = PAT[i % 8]; add(t, string(c[s]), .2 if s == 0 else .11)
    if i % 2 == 0: tick(t, i % 4 == 0)
    if i % 4 == 2: x = T(.09); add(t, np.sin(2*np.pi*110*x)*np.exp(-x*45), .1)
    t += q; i += 1
i = 0; t = tum
while t < D-1.2:                                           # full, warm strumming from "tum" on
    c = CH[(i//8) % 4]
    if i % 8 in (0, 3, 6): [add(t+j*.014, string(m, 2.6, .5), .11) for j, m in enumerate(c)]
    elif i % 2: add(t, string(c[3+(i//2) % 3]+12), .08)
    if i % 4 == 2: add(t, noise(.05, 1500, 8000)*np.exp(-T(.05)*70), .07)
    if i % 4 == 0: x = T(.14); add(t, np.sin(2*np.pi*(80+40*np.exp(-x*40))*x)*np.exp(-x*22), .2)
    t += q; i += 1
for j, m in enumerate(CH[0]): add(D-1.3+j*.03, string(m, 2.6, .5), .13)
cuts = [L[1]["s"]-.3, G-.32, W(2, "खाद")-.3, W(2, "पानी")-.3, W(2, "ट्रैक्टर")-.3, L[3]["s"]-.25, L[4]["s"]-.1, tum-.5, L[7]["s"]-.4, L[8]["s"]-.3, L[9]["s"]-.25]
for c in cuts: flip(c)
for c in cuts[2:5]+[G-.32]: scratch(c+.45, .7)
scratch(W(8, "मेरी"), 1.1); chime(tum, 79); chime(tum+.12, 83); chime(W(9, "खोलो")-.05, 86); chime(W(9, "खोलो")+.1, 91)
finish(H, out[:D*R], music_level=.8, duck=.5)
