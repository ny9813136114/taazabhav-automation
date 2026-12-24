# Heavy show drums and a nervous bass, all made here: door slam, chain ratchet, sub hits on every cut, a held heartbeat before the third chair, plates bolted on, a stamp.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 50
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(56); out = np.zeros((D+4)*R)
S = lambda i: L[i]["s"]
E = lambda i: L[i]["e"]
def W(i, w): return next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
lp = lambda x, n: np.convolve(x, np.ones(n)/n, "same")
hz = lambda m: 440*2**((m-69)/12)
def boom(f=44, d=1.8): t = T(d); return np.sin(2*np.pi*(f*t+f*1.6*(1-np.exp(-t*22))/22))*np.exp(-t*3)*np.minimum(t*400, 1)+lp(rng.normal(size=len(t)), 24)*2.2*np.exp(-t*18)
def drum(f=78, d=.5): t = T(d); return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*30))/30))*np.exp(-t*9)+lp(rng.normal(size=len(t)), 6)*1.1*np.exp(-t*34)
def metal(f=310, d=1.4, q=4): t = T(d); return sum(a*np.sin(2*np.pi*f*r*t+k)*np.exp(-t*q*(1+k*.5)) for k, (r, a) in enumerate(((1, 1), (1.47, .8), (2.09, .7), (2.56, .5), (3.91, .4), (5.3, .25))))*.4+rng.normal(size=len(t))*np.exp(-t*60)*.6
def bass(m, d): t = T(d); w = sum(np.sin(2*np.pi*hz(m)*h*t)/h for h in range(1, 9)); return np.tanh(w*(.9+.5*np.sin(2*np.pi*5.5*t)))*np.minimum(t*60, 1)*np.clip((d-t)*14, 0, 1)
def pad(ms, d): t = T(d); return sum(np.sin(2*np.pi*hz(m)*q*t+m)*(.7+.3*np.sin(2*np.pi*.35*t+m)) for m in ms for q in (.996, 1, 1.005))/len(ms)*np.minimum(t*2, 1)*np.clip((d-t)*2, 0, 1)
def riser(d): t = T(d); return lp(rng.normal(size=len(t)), 5)*(t/d)**2.4+.35*np.sin(2*np.pi*(90*t+190*t**2/d))*(t/d)**2
def click(): t = T(.12); return rng.normal(size=len(t))*np.exp(-t*90)
A1 = E(0)+.02; A2 = S(2)-.18; A3 = S(3)-.1; A4 = S(4)-.12; A5 = E(4)+.28; A6 = S(5)-.1; A7 = S(7)-.12; A8 = S(8)-.12; A9 = S(9)-.2; LIGHT = A5+.42
# doors
add(.42, boom(40, 2.2), .55); add(.42, metal(150, 2.4, 2.2), .22)
o0 = W(0, "यहाँ")-.1
for i in range(15): add(o0+i*.095, metal(520+(i % 2)*70, .12, 25), .06)
t = T(1.5); add(o0, lp(rng.normal(size=len(t)), 40)*4*np.sin(np.pi*t/1.5), .16)
add(A1-.55, riser(.55), .16)
# the pulse: bass and low toms, darker for each guest
def pulse(a, b, root, v=1, busy=1):
    s, k = .3, 0
    while a+k*s < b-.05:
        x = a+k*s; m = root+(0, 0, 0, 3, 0, 0, -2, 1)[k % 8]
        add(x, bass(m, .24), .055*v)
        if k % 4 == 0: add(x, drum(62), .3*v)
        if busy and k % 8 in (3, 6, 7): add(x, drum(105, .3), .15*v)
        if k % 2: add(x, click(), .02*v)
        k += 1
    add(a, pad((root+24, root+27, root+31), b-a), .035*v)
add(A1, boom(48), .4); pulse(A1, A2, 33, .8, 0)
add(A2, boom(46), .45); pulse(A2, A3, 34); add(W(2, "छेद"), metal(1250, .5, 9), .12)
add(A3, boom(42), .4); add(A3, pad((46, 49, 52, 58), A4-A3), .07)
for i in range(5): x = T(.35); add(A3+.15+i*.47, np.sin(2*np.pi*(900*x+900*x**2*2))*np.exp(-x*18), .11)
add(A4, boom(48), .42); pulse(A4, E(4)-.7, 36, .9)
# silence, two heartbeats, then the third light
for x in (E(4)+.05, E(4)+.27): add(x, boom(50, .6), .3)
add(LIGHT-.4, riser(.4), .14); add(LIGHT, metal(210, 2.2, 2.4), .3); add(LIGHT, boom(36, 2.6), .62); add(LIGHT+.05, metal(880, .4, 12), .1)
for i in range(6): add(LIGHT+.3+i*.075, drum(90-i*4, .3), .1+.03*i)
add(A6, pad((33, 45, 52, 57), S(6)-A6), .09); add(W(5, "कृषि")-.1, boom(40, 2.2), .5)
pulse(S(6)-.1, A7, 33, .75, 0)
for w in ("तीन", "दो", "सात"): x = W(6, w)-(.3 if w == "सात" else .1); add(x, metal(330, 1.1, 5), .2); add(x, boom(55, .9), .32)
add(A7, pad((57, 61, 64, 69), A8-A7), .06)
add(A8, boom(38, 2), .5); st = W(8, "लोन")-.08; add(st+.03, boom(52, 1.4), .6); add(st+.03, metal(130, .9, 7), .3)
pulse(st+.6, A9, 31, .7)
for w in ("किसे", "नया"): add(W(8, w)-.1, metal(330, 1.1, 5), .2); add(W(8, w)-.1, boom(55, .9), .3)
add(A9, boom(44, 1.6), .42); pulse(A9+.1, W(9, "ताज़ा")-.3, 33, .7)
a = W(9, "ताज़ा")-.15; add(a-.3, riser(.3), .1); add(a, boom(40, 2.4), .5); add(a, pad((45, 52, 57, 61, 64), D-a), .1); pulse(a+.6, 48.4, 33, .6, 0)
add(48.6, boom(38, 1.4), .5); add(48.6, metal(196, 1.4, 3), .2)
finish(H, out[:D*R], music_level=1, duck=.55)
