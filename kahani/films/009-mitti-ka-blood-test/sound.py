# Tiptoeing pizzicato: short plucked strings in a silly walk, a bassoon that waddles along, and paper that lands with a pop.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 44
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(9); out = np.zeros((D+4)*R)
s = lambda i: L[i]["s"]; e = lambda i: L[i]["e"]
def W(i, w, n=0): return [x[0] for x in L[i]["words"] if w in x[1]][n]
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
hz = lambda m: 440*2**((m-69)/12)
def pizz(m, d=.42): t = T(d); f = hz(m); return sum(np.sin(2*np.pi*f*h*t*(1+.0004*h*h)+h)*np.exp(-t*(8+h*4.5))/h**.8 for h in range(1, 9))*np.minimum(t*500, 1)+.25*np.convolve(rng.normal(size=len(t)), np.ones(6)/2.4, "same")*np.exp(-t*170)
def bassoon(m, d): t = T(d); f = hz(m); return sum(a*np.sin(2*np.pi*f*h*t) for h, a in enumerate((.5, 1, .8, .5, .35, .2, .12), 1))*np.minimum(t*45, 1)*np.clip((d-t)*30, 0, 1)
def noise(d, n=4): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def pop(f=420): t = T(.11); return np.sin(2*np.pi*(f*t+1500*t*t))*np.exp(-t*32)
def paper(d=.22): t = T(d); return np.diff(noise(d, 2), append=0)*np.exp(-t*11)
def slide(a, b, d): t = T(d); return np.sin(2*np.pi*np.cumsum(a+(b-a)*t/d)/R)*np.sin(np.pi*t/d)**.6
be = .235                                      # an eighth
MEL = [67, 0, 71, 0, 74, 73, 74, 0, 72, 0, 69, 0, 66, 67, 69, 0, 67, 0, 71, 0, 76, 75, 76, 0, 74, 72, 71, 69, 67, 0, 62, 0]
SAD = [64, 0, 0, 63, 0, 0, 62, 0, 60, 0, 0, 59, 0, 0, 0, 0]
CH = [(43, 50), (48, 45), (43, 40), (50, 43)]
quiet = lambda t: s(6)-.12 < t < s(6)+.95 or s(2)-.1 < t < s(3)-.2
i = 0
while i*be < D-1.4:
    t = i*be+(.03 if i % 2 else 0); sad = s(1)-.1 < t < s(2); up = t > s(9)
    if not quiet(t):
        m = SAD[i % 16] if sad else MEL[i % 32]
        if m: add(t, pizz(m+(12 if up and (i//32) % 2 else 0)), .085); add(t+.012, pizz(m-12), .04)
        lo, hi = CH[(i//8) % 4]
        if not sad and i % 4 == 0: add(t, bassoon(lo, .17), .045)
        if not sad and i % 4 == 2: add(t, bassoon(hi, .13), .035); add(t, pizz(hi+12, .25), .05); add(t, pizz(hi+16, .25), .04)
        if up and i % 2: add(t, noise(.05, 1)*np.exp(-T(.05)*90), .025)
    i += 1
# paper lands: every new picture and label
for k in range(1, 12):
    for j in range(5): add(s(k)-.12+j*.075, pop(300+70*j), .085)
    add(s(k)-.2, paper(), .20)
for t in (W(1, "फसल"), W(3, "नाश्ते"), W(3, "खाने"), W(4, "पहले"), W(5, "खाद"), W(6, "किसी")-.3, W(7, "टेढ़ा"), W(7, "कई"), W(8, "सब"), W(8, "छाया"), W(10, "फिर")): add(t-.12, paper(), .18); add(t-.02, pop(), .10)
for j in range(4): add(.05+j*.36, slide(620, 930, .18), .055); add(.23+j*.36, slide(930, 620, .18), .055)       # paper ambulance
for n in range(3): t = T(.3); add(W(3, "यूरिया", n)+.1, np.sin(2*np.pi*(95*t-60*t*t))*np.exp(-t*14), .34)          # thud, a bag
add(W(4, "ब्लड")-.1, slide(400, 1500, .5), .05); add(W(4, "टेस्ट")+.2, pop(900), .14)
add(s(6)-.1, slide(900, 220, .7), .09)                                                                                # oh no
for j, w in enumerate(("ढेर", "पेड़", "मेड़")): add(W(7, w), bassoon(41, .16), .10); add(W(7, w)+.17, bassoon(38, .2), .10)   # three times no
for j in range(7): add(W(7, "टेढ़ा")-.05+j*2.6/6, pizz(67+[0, 4, 2, 5, 4, 7, 12][j], .5), .12)
t0 = s(8)+.3; add(t0, np.convolve(noise(.5, 3), np.ones(20)/20, "same")*np.sin(np.pi*T(.5)/.5), .5)                    # trowel
for j, m in enumerate((67, 71, 74, 79, 83)): add(s(10)-.05+j*.07, pizz(m, .7), .13)
for j in (.35, .7, 1.0): add(s(11)-.16+j, pop(520), .16)
g = W(11, "ताज़ा")-.5
for j, m in enumerate((62, 67, 71, 74, 79)): add(g+j*.075, pizz(m, .8), .13)
for j, m in enumerate((74, 71, 67)): add(D-1.45+j*.2, pizz(m, .5), .12)
add(D-.85, bassoon(43, .3), .08); add(D-.85, pizz(55, .8), .16)
finish(H, out[:D*R], music_level=.9, duck=.45)
