# Nagada (kettle drums) and shehnai for a village shadow play. PYTHONPATH=. python3 kahani/films/003-ole-raja-ki-chhatri/sound.py
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 47
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1))
rng = np.random.default_rng(3); out = np.zeros(int((D+3)*R))
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = int(t*R); out[i:i+len(x)] += (x*v)[:len(out)-i]
def dha(f=78, d=.5): t = T(d); return np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*28))))*np.exp(-t*8)+.25*rng.normal(size=len(t))*np.exp(-t*90)
def tin(): t = T(.16); return (np.sin(2*np.pi*410*t)+.6*np.sin(2*np.pi*655*t))*np.exp(-t*34)+.3*rng.normal(size=len(t))*np.exp(-t*120)
def sheh(f, d, f0=None):                       # reedy, nasal, slides into the note
    t = T(d); w = f+(f0-f)*np.exp(-t*16) if f0 else f*np.ones(len(t)); w = w*(1+.011*np.sin(2*np.pi*5.6*t)*np.minimum(t*3, 1)); ph = 2*np.pi*np.cumsum(w)/R
    x = sum(a*np.sin(k*ph) for k, a in ((1, .5), (2, .9), (3, 1), (4, .7), (5, .5), (6, .3), (8, .15))); return x*np.minimum(t*30, 1)*np.minimum((d-t)*14, 1)
def tick(): t = T(.05); return rng.normal(size=len(t))*np.exp(-t*160)
def gust(d): t = T(d); return np.convolve(rng.normal(size=len(t)), np.ones(40)/40, "same")*np.sin(np.pi*t/d)*3
sa = 293.7; S = dict(s=1, r=16/15, g=5/4, m=4/3, p=3/2, d=8/5, n=15/8, S=2); note = lambda c: sa*S[c]
b = .27; start9 = L[9]["s"]
for i in range(int((D-1)/b)):                  # a dadra-like six beat; thin while the rule is told
    t = i*b; quiet = L[7]["s"] < t < L[8]["s"]
    if i % 6 == 0: add(t, dha(), .5 if not quiet else .3)
    elif i % 6 in (3, 4) and not quiet: add(t, dha(104, .3), .3)
    if i % 6 in (1, 2, 5): add(t, tin(), .13 if not quiet else .05)
def tune(t, s, v=.05):
    prev = None
    for c, n in re.findall(r"(\w)(\d)", s): d = int(n)*b; add(t, sheh(note(c), d*1.02, note(prev) if prev else None), v); prev = c; t += d
tune(0, "s2g1p3", .06); tune(L[0]["e"]-.1, "d1p1"); tune(L[1]["e"], "g1p1S2"); tune(L[2]["s"], "p1d1n1S4", .028); tune(L[4]["s"], "S2n1d1p2g2", .022); tune(L[6]["s"], "g3m3p6m3g3s4", .022)
tune(L[8]["s"], "r3g3r3s3", .026); tune(start9-.6, "p1d1n1S5n1d1p3g2m2g2s5", .034)
for t in (L[1]["s"], L[5]["s"], L[8]["s"]): add(t, dha(52, 1.), .8)
for t in (L[2]["s"], [w[0] for w in L[2]["words"] if "जादुई" in w[1]][0]): add(t, gust(.5), .35); add(t+.1, dha(60, .8), .6)
hail = [(0.1, L[7]["s"]-7.6, 13)]
for a, z, n in ((.1, L[2]["e"], 14), (L[2]["e"], L[6]["s"], 9)):
    for t in rng.uniform(a, z, int((z-a)*n)): add(t, tick(), rng.uniform(.03, .11))
add([w[0] for w in L[7]["words"] if "नहीं" in w[1]][0], dha(48, 1.2), .9)
finish(H, out[:int(D*R)])
