# Two tablas argue: the low one (elder) and the high one (younger) answer each other over a plucked drone, and play together for the mother.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 44
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(88); out = np.zeros((D+4)*R)
s = lambda i: L[i]["s"]; e = lambda i: L[i]["e"]; W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def nz(d, n=3): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def dayan(f, k=9, ring=1): t = T(.55); return ring*sum(a*np.sin(2*np.pi*f*h*t)*np.exp(-t*(k+i*4)) for i, (h, a) in enumerate(((1, 1), (2, .55), (3, .4), (4, .16))))+.5*nz(.55, 2)*np.exp(-t*150)
def ta(f): return dayan(f, 14)
def tin(f): return dayan(f, 7)
def tk(f): t = T(.08); return nz(.08, 4)*np.exp(-t*60)+.3*np.sin(2*np.pi*f*1.5*t)*np.exp(-t*60)
def ge(up=1): t = T(.6); f = 72+34*up*(1-np.exp(-t*7)); return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*6)*np.minimum(t*300, 1)+.25*nz(.6, 12)*np.exp(-t*90)
def pluck(f, d=1.6):
    n = int(R/f); b = rng.uniform(-1, 1, n); y = np.zeros(int(d*R)); y[:n] = b
    for i in range(n, len(y), n): m = min(n, len(y)-i); prev = y[i-n:i]; y[i:i+m] = (.996*.5*(prev+np.roll(prev, 1)))[:m]
    return y
LOW, HIGH = 233.1, 349.2; be = .34
def bol(t, w, f, v):
    if w in "Dd": add(t, ge(.7 if f == LOW else 1.3), v*1.5); add(t, tin(f), v)
    elif w == "n": add(t, ta(f), v)
    elif w == "i": add(t, tin(f), v*.9)
    elif w == "k": add(t, tk(f), v*.8)
    elif w == "g": add(t, ge(1), v*1.4)
who = lambda t: next((l["who"] for l in reversed(L) if t >= l["s"]-.15), "maa")
A = "D kkn kgn kkn k "; Bq = "Dkikn iknkgk Dkkn"; M = "D nn iD nn in kkk"
i, t = 0, .0
while t < D-1.2:
    w = who(t)
    if t > .9 and not (W(5, "दो")-.1 < t < W(5, "बची")-.1) and not s(9)-.4 < t < s(9):
        for h in (0, 1):
            tt = t+h*be/2; k = (2*i+h)
            if w == "bada": bol(tt, A[k % 16], LOW, .12)
            elif w == "chhota": bol(tt, Bq[k % 16], HIGH, .10)
            else: bol(tt, M[k % 16], LOW if (k//4) % 2 else HIGH, .09)
    if i % 4 == 0: add(t, pluck([116.5, 174.6, 116.5, 155.6][(i//4) % 4]), .10)
    if i % 4 == 2: add(t, pluck(233.1, 1.2), .05)
    i += 1; t += be
def whoosh(d=.35): x = T(d); return nz(d, 8)*np.sin(np.pi*x/d)**2
for k in range(1, 10): add(s(k)-.2, whoosh(), .13)                       # the cut moves
x = T(.35); add(.5, nz(.35, 2)*np.exp(-x*22), .30); add(.5, sum(np.sin(2*np.pi*f*x) for f in (2100, 3170, 4400))*np.exp(-x*9), .05); add(.62, ge(.2), .3)   # knife on the board
for j in range(10): add(W(0, "दस")-.25+j*.07, tk(HIGH*(1+j*.05)), .16)
for j in range(5): x = T(.5); add(W(3, "चैन")+j*.0+.2, x*0, 0)
for j in range(3): x = T(.22); add(s(4)+.2+j*.3, np.sin(2*np.pi*(300*x+900*x*x+j*80*x))*np.sin(np.pi*x/.22), .06)   # sprouts
for j in range(2): x = T(.4); add(W(5, "दो")-.05+j*.22, np.sin(2*np.pi*(620*x-560*x*x))*np.exp(-x*6), .10)       # two bags go
for j, f in enumerate((466, 587, 698, 932)): add(W(6, "सवाया")-.1+j*.08, pluck(f, 1), .14)
for a in (W(7, "गोदाम")+.08, W(7, "कर्ज़")+.08): add(a, ge(.1), .45); add(a, tk(200), .3)                         # rubber stamps
for a in (W(8, "बची")-.1, W(8, "गिनो")-.1, W(8, "रोकने")-.1, e(8)-.55): add(a, ge(.5), .2); add(a, ta(HIGH), .12)
g = W(9, "ताज़ा")-.45
for j in range(3):                                                       # tihai: three times, landing on the address
    for q, w in enumerate("nkD"): bol(g-1.35+j*.45+q*.15, w, HIGH if j % 2 else LOW, .10)
bol(g, "D", LOW, .2); bol(g, "D", HIGH, .15)
for f in (233, 349, 466): add(g, pluck(f, 2.4), .08); add(D-1.5, pluck(f, 1.5), .07)
finish(H, out[:D*R], music_level=.85, duck=.45)
