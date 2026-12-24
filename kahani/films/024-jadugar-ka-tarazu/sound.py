# The magician's music box: a sly little waltz in a minor key on glass bells, sleigh bells, card riffles, a rubber-stamp thump, a wrong-answer buzz.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 48
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(24); out = np.zeros((D+5)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
S = lambda i: L[i]["s"]
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
N = {n: 440*2**((i-9)/12) for i, n in enumerate("c C d D e f F g G a A b".split())}
def hz(s): return N[s[0]]*2**(int(s[1])-4)
def bell(f, d=1.4): t = T(d); return (np.sin(2*np.pi*f*t)*np.exp(-t*3.2)+.5*np.sin(2*np.pi*2.756*f*t)*np.exp(-t*7)+.22*np.sin(2*np.pi*5.404*f*t)*np.exp(-t*13))*np.minimum(t*900, 1)
def pizz(f): t = T(.3); return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t))*np.exp(-t*13)
def sleigh(): t = T(.16); return sum(np.sin(2*np.pi*q*t+q) for q in (5100, 6240, 7350, 8120))*np.exp(-t*26)
def riffle(d=.4, n=16):
    x = np.zeros(int(d*R)+900)
    for k in range(n): i = int((k/n)**.8*d*R); c = noise(.012, 2)*np.exp(-T(.012)*330); x[i:i+len(c)] += c*(.5+.5*k/n)
    return x
def slap(): t = T(.16); return noise(.16, 6)*np.exp(-t*42)+.8*np.sin(2*np.pi*150*t)*np.exp(-t*34)
def thump(): t = T(.5); return np.sin(2*np.pi*(64*t+2.4*(1-np.exp(-t*24))))*np.exp(-t*9)+.7*noise(.5, 10)*np.exp(-t*38)
def shimmer(up=1, n=14): return [(k*.045, bell(1047*2**((k if up else n-k)*2/12), .7)) for k in range(n)]
be = .3                                            # one beat of the waltz
tune = "a5 - c6 | b5 - G5 | a5 e5 c5 | e5 - - | f5 - a5 | G5 - e5 | a5 c6 e6 | - - - | d6 - f6 | e6 - c6 | b5 d6 b5 | G5 - - | a5 b5 c6 | b5 G5 e5 | a5 - - | - e5 -".replace("|", " ").split()
bass = "a2 e2 a2 e2 d3 e2 a2 e2 d3 a2 e2 e2 a2 e2 a2 e2".split()
ch = {"a": ("e4", "c5"), "e": ("G4", "d5"), "d": ("f4", "d5")}
hush = [(S(4)-.2, S(4)+.75), (S(8)-.05, S(8)+1.0), (S(9)-.1, W(9, "ग़ायब")+.1)]     # the music stops when he is caught
n = 0
while n*be < D-1.5:
    t = n*be; quiet = any(a < t < b for a, b in hush); b = n % 3; ask = S(10) < t < S(11)-.2
    if not quiet:
        c = bass[(n//3) % 16]
        if b == 0: add(t, pizz(hz(c)*2), .13)
        else: [add(t, pizz(hz(q)), .03) for q in ch[c[0]]]
        if b == 0 or n % 6 == 5: add(t, sleigh(), .012)
        q = tune[n % len(tune)]
        if q != "-" and not (ask and b): add(t+.01*(n % 2), bell(hz(q)), .046)
    n += 1
cards = [S(1)-.3, S(2)-.3, S(3)-.35, S(5)-.35, S(6)-.35, S(7)-.35, S(8)-.3, S(9)-.25, S(10)-.4, S(11)-.35]
for a in cards: add(a, riffle(.3, 11), .16); add(a+.36, slap(), .17)
for j in range(3): add(W(2, "पहले")+.3+j*.22, slap(), .16)
for a in (.75, W(0, "दो")): [add(a+d, x, .022) for d, x in shimmer(1)]
add(W(0, "दो")+.1, thump(), .2); add(W(3, "दिखाए")+.05, bell(1319, 1), .08); add(W(3, "दिखाए")+.17, bell(1760, 1.2), .08)
t = T(.6); buzz = np.sign(np.sin(2*np.pi*98*t))*.5+np.sign(np.sin(2*np.pi*104*t))*.5; add(S(4)-.12, np.convolve(buzz, np.ones(30)/30, "same")*np.clip((.6-t)*9, 0, 1), .06)
add(W(5, "मुहर")-.05, thump(), .5); add(W(5, "मुहर")-.05, slap(), .3)
for k in range(12): add(W(6, "हर")-.5+k*1.25/12, bell(hz("a4")*2**([0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17, 19][k]/12), .5), .04)
t = T(.8); add(W(8, "वो")-.2, np.sin(2*np.pi*(330*t+260*t*t))*np.exp(-t*3)*np.minimum(t*30, 1), .05)       # the hat goes up
b = W(9, "ग़ायब")+.1; add(b, thump(), .32); add(b, riffle(.8, 34), .2); [add(b+d, x, .024) for d, x in shimmer(0)]; add(b+.5, thump(), .26)
for k in range(30): add(W(10, "तीस")-.5+k*1.7/30, slap(), .05+.002*k)
h = W(11, "पलटो")-.25; add(h, riffle(.5, 20), .2); [add(h+.5+d, x, .028) for d, x in shimmer(1, 18)]
for q in ("a4", "c5", "e5", "a5"): add(D-1.7, bell(hz(q), 1.6), .05)
finish(H, out[:D*R], music_level=1.5, duck=.5)
