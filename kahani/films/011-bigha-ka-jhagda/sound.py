# The tarpa: a droning double reed with a gourd horn, over a village dhol and ankle bells. Six beats, for the ring dance.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = json.loads((H/"film.json").read_text())["seconds"]
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(11); out = np.zeros((D+4)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v):
    i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
hz = lambda m: 440*2**((m-69)/12)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
def band(x, lo, hi): f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1/R); f *= np.exp(-((q-(lo+hi)/2)/((hi-lo)/2))**4); return np.fft.irfft(f, len(x))
def reed(ms, ds, v=1.):
    """one breath: notes slide into each other, two reeds slightly out of tune, coloured by the horn"""
    f = np.concatenate([np.full(int(d*R), hz(m)) for m, d in zip(ms, ds)]); k = int(.05*R); f = np.convolve(np.pad(f, (k, k), "edge"), np.ones(k)/k, "same")[k:-k]
    t = np.arange(len(f))/R; f = f*(1+.006*np.sin(2*np.pi*5.6*t)*np.minimum(1, t*2)); y = 0
    for det in (1, 1.007): ph = np.cumsum(f*det)/R; y = y+2*(ph % 1)-1
    y = band(y, 150, 1500)+1.1*band(y, 700, 1100)+.5*band(y, 2100, 2900); g = .85+.15*np.sin(2*np.pi*11*t)
    return y/np.abs(y).max()*g*np.minimum(1, t*18)*np.minimum(1, (t[-1]-t)*9)*v
def dha(d=.4, f0=74): x = T(d); return np.sin(2*np.pi*np.cumsum(f0+90*np.exp(-x*38))/R)*np.exp(-x*9)
def ta(): x = T(.12); n = band(rng.normal(size=len(x)), 700, 3600); return (n/np.abs(n).max()*.7+np.sin(2*np.pi*410*x)*.6)*np.exp(-x*36)
def bells(): x = T(.16); return sum(np.sin(2*np.pi*q*x+i) for i, q in enumerate((4100, 5230, 6370, 7450)))/4*np.exp(-x*30)
def knock(t): x = T(.3); add(t, (np.sin(2*np.pi*190*x)+.7*np.sin(2*np.pi*430*x)+.3*np.sin(2*np.pi*910*x))*np.exp(-x*26), .3); add(t, ta(), .2)
b = 60/168; stop = [(L[6]["s"]-.05, W(6, "एक")-.1), (L[7]["e"]+.05, L[8]["s"]+.5), (L[3]["s"]-.35, L[3]["s"])]; quiet = lambda t: any(a <= t < c for a, c in stop)
tune = [([57, 60, 62], [2, 1, 3]), ([64, 62, 60], [1, 1, 4]), ([62, 64, 67], [2, 1, 3]), ([64, 62, 60, 57], [1, 1, 1, 3])]
bar = 0; t = .15
while t < D-1:
    sec = L[4]["s"]-.9 <= t < L[6]["s"] or W(7, "राज्य") <= t < L[8]["s"] or t > L[9]["s"]
    if not quiet(t):
        ms, ds = tune[bar % 4]; add(t, reed([m+(12 if sec and bar % 8 > 3 else 0) for m in ms], [d*b for d in ds]), .1)
        add(t, reed([45], [6*b]), .055)
    for j in range(6):
        u = t+j*b
        if quiet(u) or u > D-1: continue
        if j in (0, 3): add(u, dha(), .3 if j == 0 else .2)
        if j in (2, 5) or (sec and j == 4): add(u, ta(), .13)
        if sec: add(u+b/2, ta(), .06)
        add(u, bells(), .05); add(u+b/2, bells(), .025)
    t += 6*b; bar += 1
for q in (W(0, "शुरू"), W(0, "शुरू")+.35, L[3]["s"]+.35, W(3, "लाओ")+.3, L[8]["s"]+.1, L[8]["s"]+.42): knock(q)
def rope(t, d): x = T(d); n = band(rng.normal(size=len(x)), 500, 2600); add(t, n/np.abs(n).max()*np.abs(np.sin(2*np.pi*7*x)), .09)
rope(L[4]["s"]-.35, 1.05); rope(L[5]["s"], .95)
x = T(.5); add(W(7, "बीघा")-.1, dha(.9, 55), .5); add(W(7, "बीघा")-.1, reed([45, 57], [.12, .6]), .16)
for q in (W(7, "राज्य"), W(7, "नाप")): y = T(.35); add(q, np.sin(2*np.pi*np.cumsum(260+420*np.sin(np.pi*y/.35))/R)*np.sin(np.pi*y/.35), .08)  # the bigha stretches
add(D-1.2, dha(.8, 62), .4); add(D-1.2, reed([57, 69], [.15, .8]), .13); [add(D-1.2+i*.07, bells(), .06) for i in range(9)]
finish(H, out[:D*R], music_level=.75, duck=.48)
