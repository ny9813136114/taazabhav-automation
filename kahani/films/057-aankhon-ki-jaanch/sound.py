# A slow waltz on a soft celesta and cello, with the clack of trial lenses dropping into the frame.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 44
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(57); out = np.zeros((D+4)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
hz = lambda m: 440*2**((m-69)/12)
def cel(m, d=1.6): t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t*9)+.12*np.sin(2*np.pi*2*f*t))*np.exp(-t*2.6)*np.minimum(t*300, 1)
def cello(m, d): t = T(d); f = hz(m)*(1+.004*np.sin(2*np.pi*5*t)); ph = 2*np.pi*np.cumsum(f)/R; return sum(np.sin(k*ph)/k**1.5 for k in range(1, 7))*np.minimum(t*7, 1)*np.clip((d-t)*5, 0, 1)
def clack(): t = T(.13); return rng.normal(size=len(t))*np.exp(-t*160)*.8+np.sin(2*np.pi*1850*t)*np.exp(-t*75)+.8*np.sin(2*np.pi*620*t)*np.exp(-t*55)
def whirr(d=.4): t = T(d); return rng.normal(size=len(t))*(np.sin(2*np.pi*34*t) > .75)*np.sin(np.pi*t/d)
def chord(b): return {"C": (48, 64, 67, 72), "a": (45, 64, 69, 72), "F": (41, 65, 69, 72), "G": (43, 65, 67, 71), "d": (50, 65, 69, 74), "E": (40, 64, 68, 71)}[b]
be = .47; bars = "C a F G C a d G a E F C d G C C".split(); tune = [76, 79, 84, 83, 79, 76, 77, 76, 74, 71, 74, 79, 76, 72, 76, 81, 79, 76, 77, 74, 71, 72, 72, 79]
tense = (L[2]["s"], L[3]["s"]+1.2)
for i in range(int((D-1)/be)):
    t = i*be; c = chord(bars[(i//3) % len(bars)])
    if tense[0]-.2 < t < tense[1]:
        if i % 2 == 0: add(t, cello(40, .5), .05)
        continue
    if i % 3 == 0: add(t, cello(c[0], be*2.8), .06)
    else: [add(t, cel(m, .7), .028) for m in c[1:]]
    if i % 3 != 1 or i % 9 == 1: add(t, cel(tune[i % len(tune)]+(0 if i < 60 else 0)), .062)
Z = [.7, 1.5, 2.4, 3.3, 4.4, 5.4, 6.4, L[1]["s"]+1.1, L[2]["s"], W(2, "यही")-.1, W(2, "छोड़"), L[4]["s"]+.15] + [W(4, w)-.1 for w in ("लाल", "पीला", "नीला", "हरा")] + [L[5]["s"]-.1, W(5, "तारीख़"), L[6]["s"]-.1, W(6, "याददाश्त")-.1, W(6, "कौन")+.7]
for z in Z: add(z, clack(), .30); add(z+.09, clack(), .16); add(z-.22, whirr(.26), .05)
add(L[3]["s"]-.3, whirr(.9), .10)
for k, m in enumerate((60, 63, 66, 72)): add(W(3, "कीटनाशक")-.05+k*.05, cel(m, 2.2), .07)
t = T(.3); add(W(5, "निकल"), np.sin(2*np.pi*(120-160*t)*t)*np.exp(-t*14), .5)
for k, m in enumerate((72, 76, 79, 84)): add(L[6]["s"]+.1+k*.09, cel(m), .09)
finish(H, out[:D*R], music_level=1.0, duck=.5)
