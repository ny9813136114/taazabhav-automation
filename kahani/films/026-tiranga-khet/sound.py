# Sarangi: a bowed string with many small partials, slides between notes and a breathing bow, over a tanpura. A needle ticks through cloth, scissors snip at each division.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(26); out = np.zeros((D+6)*R)
W = lambda i, w: next((x[0] for x in L[i]["words"] if w in x[1]), L[i]["s"])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
sa = 146.8; N = dict(n=15/16, s=1, r=9/8, g=5/4, m=4/3, p=3/2, d=5/3, N=15/8, S=2, R=9/4)
def phrase(t0, notes, v=.05):  # [(note, seconds)...] one bow line that slides from note to note
    f = np.concatenate([np.full(int(d*R), sa*2*N[c]) for c, d in notes]); k = int(.07*R); f = np.convolve(np.pad(f, k, "edge"), np.hanning(2*k)/np.hanning(2*k).sum(), "same")[k:-k]
    t = np.arange(len(f))/R; vib = 1+.007*np.sin(2*np.pi*5.4*t)*np.minimum(t*1.5, 1); ph = 2*np.pi*np.cumsum(f*vib)/R
    form = lambda q: np.exp(-((q-620)/420)**2)+.75*np.exp(-((q-1500)/500)**2)+.35*np.exp(-((q-2900)/700)**2)+.12
    fm = float(np.median(f)); x = sum(np.sin(h*ph+h*h*.7)*form(h*fm)/h**.35 for h in range(1, 18))
    bow = np.convolve(rng.normal(size=len(t)), np.ones(5)/5, "same")*.25
    edges = np.cumsum([0]+[d for _, d in notes]); env = np.ones(len(t))
    for e in edges[1:-1]: env *= 1-.35*np.exp(-((t-e)/.05)**2)
    x = (x+bow)*env*np.minimum(t*5, 1)*np.clip((t[-1]-t)*3, 0, 1); add(t0, x, v); add(t0+.09, x, v*.25); add(t0+.21, x, v*.15)
def pluck(f, d=3.2): t = T(d); return sum(np.sin(2*np.pi*f*h*t*(1+.00012*h*h))*np.exp(-t*(1.1+.22*h))*(.5+.5*np.sin(h*1.9))/h**.55 for h in range(1, 20))*np.minimum(t*200, 1)
for i in range(int(D/.78)): add(i*.78, pluck([sa*.75, sa, sa, sa/2][i % 4]), .022)
def tick(v): t = T(.05); add_ = rng.normal(size=len(t))*np.exp(-t*170)+.7*np.sin(2*np.pi*3100*t)*np.exp(-t*140); return add_*v
for i in range(int((D-1)/.195)): add(i*.195, tick(1 if i % 4 == 0 else .55), .022)
def dhol(f, d=.4): t = T(d); return np.sin(2*np.pi*f*t*(1+.35*np.exp(-t*30)))*np.exp(-t*9)
phrase(0, [("p", .5), ("m", .3), ("g", .8), ("r", .4), ("s", 1.3), ("r", .5), ("g", 1.0)])
phrase(L[1]["s"], [("s", .5), ("g", .5), ("p", 1.3), ("d", .4), ("p", 1.2)])
phrase(L[2]["s"], [("p", .4), ("m", .5), ("g", .7), ("r", .5), ("n", .6), ("s", 1.0)])  # each cut sinks a little lower
phrase(L[3]["s"], [("g", .4), ("r", .4), ("s", 1.4)])
phrase(L[6]["s"]-.4, [("s", .6), ("r", .5), ("g", .8), ("r", .4), ("n", .5), ("s", 1.4)], .062)
phrase(L[7]["s"], [("s", .5), ("g", .5), ("m", .4), ("p", 1.1), ("d", .5), ("N", .5), ("S", .9)], .058)
phrase(L[8]["s"], [("S", .6), ("N", .3), ("d", .5), ("p", .9), ("d", .5), ("N", .5), ("S", 1.6)], .055)
phrase(L[9]["s"], [("s", .5), ("r", .4), ("g", .8), ("m", .4), ("p", 1.3), ("m", .4), ("g", .9), ("p", .6), ("d", .5), ("S", 1.5), ("N", .4), ("d", .4), ("p", .9), ("g", .5), ("s", 1.2)], .052)
b = .39
for i in range(int((D-1.5-L[7]["s"])/b)): add(L[7]["s"]+i*b, dhol(82 if i % 4 in (0, 3) else 150), .10 if i % 4 == 0 else .05)
def snip(t0):  # two blades closing: a rising scrape and a click
    t = T(.13); x = rng.normal(size=len(t))*np.sin(np.pi*t/.13)**2*(.4+t*5); add(t0, np.diff(x, prepend=0), .05); q = T(.06); add(t0+.12, np.sin(2*np.pi*3900*q)*np.exp(-q*90)+.6*np.sin(2*np.pi*5700*q)*np.exp(-q*120), .06)
snip(W(0, "कैंची")); snip(W(0, "कैंची")+.28)
for c in (L[1]["words"][7][0], L[2]["words"][2][0], L[2]["words"][7][0]): [snip(c+k*.21) for k in range(3)]
def motor(t0, d, v): t = T(d); f = 34+8*np.minimum(t*1.5, 1); ph = 2*np.pi*np.cumsum(f)/R; x = sum(np.sin(h*ph)/h**.5 for h in range(1, 14))*(.6+.4*np.sin(ph/2)); add(t0, x*np.minimum(t*4, 1)*np.clip((d-t)*2.5, 0, 1), v)
motor(L[4]["s"]-.2, L[6]["s"]-L[4]["s"]-.5, .014); motor(W(8, "ट्रैक्टर")-.7, 2.0, .014)
def ghungroo(t): [add(t+k*.02, np.sin(2*np.pi*f*T(.5))*np.exp(-T(.5)*13), .018) for k, f in enumerate((4200, 5100, 3700, 4700))]
for q in (W(3, "रूमाल")-.1, W(5, "बाहर"), W(7, "काम"), W(8, "ज़मीन")-.1, W(9, "ताज़ा")-.4): ghungroo(q); ghungroo(q+.14)
finish(H, out[:D*R], music_level=1.0, duck=.5)
