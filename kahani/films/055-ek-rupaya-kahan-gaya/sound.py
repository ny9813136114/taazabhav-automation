# Everything here is a coin: struck silver (bent-bar partials), rolled on its edge, spun until it settles, cut by a shear. The beat is coins too.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 42
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(55); out = np.zeros((D+4)*R)
S = lambda i: L[i]["s"]
E = lambda i: L[i]["e"]
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def clink(f=2100, d=1.1, bright=1):
    t = T(d); x = sum(a*np.sin(2*np.pi*f*r*t+k)*np.exp(-t*q) for k, (r, a, q) in enumerate(((1, 1, 5), (1.006, .7, 5.5), (2.32, .6*bright, 9), (4.25, .35*bright, 15), (6.63, .2*bright, 24))))
    return x*np.minimum(t*2500, 1)+np.exp(-t*900)*rng.normal(size=len(t))*.5
def low(f=110, d=1.6): t = T(d); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*3)+.12*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*5))*np.exp(-t*2.1)*np.minimum(t*200, 1)
def settle(d=1.3, f0=7, f1=34):   # a coin rattling flat, faster and faster
    x, t = np.zeros(int((d+.6)*R)), 0.0
    while t < d: k = t/d; c = clink(1500+500*k, .22, .6)*(1-.75*k); i = int(t*R); x[i:i+len(c)] += c[:len(x)-i]; t += 1/(f0+(f1-f0)*k**2)
    return x
def roll(d, f=300): t = T(d); n = rng.normal(size=len(t)); n = np.convolve(n, np.ones(14)/14, "same")*3; return n*(.6+.4*np.sin(2*np.pi*9*t))*np.sin(np.pi*np.clip(t/d, 0, 1))**.5+.25*np.sin(2*np.pi*(1750+40*np.sin(2*np.pi*6*t))*t)*np.sin(np.pi*t/d)
def shear(): t = T(.5); return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*13)*np.minimum(t*300, 1)*.8
hz = lambda m: 440*2**((m-69)/12)
SW0 = E(1)+.1; SW1 = SW0+2.75; CUT = S(2)-.12; ROWS = S(4)-.25; RIB = E(4)+.05; ROLL = S(5)-.15; POT = S(7)-.5
# the fall
add(.48, clink(1900, 1.6), .2); add(.9, clink(2050), .12); add(1.2, settle(.9), .06); add(.5, low(82), .25)
# the beat of coins, with a warm low string under it (it stops for the needle and before the last question)
B = .5; ch = [(45, 57, 64, 72), (41, 57, 60, 69), (48, 55, 64, 72), (43, 55, 62, 71)]
def groove(a, b, full=1):
    k = 0
    while a+k*B/2 < b:
        t = a+k*B/2; c = ch[(k//16) % 4]
        if k % 8 == 0: add(t, low(hz(c[0]), 2.2), .3)
        if k % 8 == 5: add(t, low(hz(c[0]+7), 1.2), .17)
        if k % 2 == 0 or (full and k % 8 in (3, 7)): add(t, clink(hz(c[1+(k*3//2) % 3]+36), .5, .5), .035 if k % 4 else .055)
        if full and k % 4 == 2: add(t, clink(3400, .12, 1), .05)
        k += 1
groove(1.75, SW0-.1, 0); groove(CUT+.55, POT-.1); groove(POT+.55, D-.6, 0)
# the needle: a tick every 5 paise, rising
for i in range(20): add(SW0+(SW1-SW0)*i/20, clink(1300+i*55, .16, .8), .11+.003*i)
for i in range(9): add(SW1+(CUT-SW1)*(i/9)**.8, clink(2500-i*110, .1, .8), .07)
add(CUT, shear(), .55); add(CUT+.05, clink(1650, 2), .22); add(CUT+.05, low(65, 2.2), .4)
for i in range(4): add(ROWS+.35*i+.62, clink([1568, 1760, 1976, 2349][i], .9), .13)
for w, f in (("भाड़ा", 2093), ("शुल्क", 2349), ("दुकान", 2637), ("सब", 3136)): add(W(4, w), clink(f, .5, .5), .07)
add(RIB+.55, clink(2349, .7), .1); add(RIB+.62, clink(1568, .9), .1)
add(ROLL-.1, roll(3.7), .10); add(ROLL+1.97, clink(2093, 1.2), .15); add(ROLL+1.97, low(98), .2)
add(POT+.05, clink(1760, 1.4), .13)
for i in range(16): add(POT+.3+i*.483, clink(2900+200*(i % 2), .2, .5), .035)     # the last coin will not fall
add(S(8)-.15, clink(1568, 1.8), .16); add(S(8)-.05, clink(2349, 1.8), .12); add(S(8)-.15, low(65, 2.4), .35)
add(40.6, clink(1568, 1.4), .14); add(40.75, clink(2093, 1.3), .13); add(40.9, clink(3136, 1.2), .12)
finish(H, out[:D*R], music_level=.95, duck=.5)
