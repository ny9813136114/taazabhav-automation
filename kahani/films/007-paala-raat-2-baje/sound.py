# Horror by leaving things out: one heartbeat, night air, crickets that stop when the frost comes, ice cracking.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(7); out = np.zeros((D+4)*R)
s = lambda i: L[i]["s"]; e = lambda i: L[i]["e"]; W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def soft(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def lub(f, k): t = T(.4); return np.sin(2*np.pi*(f*t-60*t*t*np.exp(-t*8)))*np.exp(-t*k)*np.minimum(t*200, 1)
def cricket(): t = T(.42); return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*31*t) > .1)*np.sin(np.pi*t/.42)
def crack(): t = T(.09); return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*60)+.7*np.sin(2*np.pi*rng.uniform(2200, 5200)*t)*np.exp(-t*75)
def pad(fs, d, a=.8): t = T(d); return sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*.13*t+i)) for i, f in enumerate(fs))*np.clip(t/a, 0, 1)*np.clip((d-t)/a, 0, 1)/len(fs)
def bell(f, d=2.2): t = T(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*3))*np.exp(-t*2.2)
# night air
w = soft(D, 90); add(0, w*(.55+.45*np.sin(2*np.pi*.11*T(D))), .012)
# heart: slow, faster in fear, calm after the blanket
t = .1
while t < D-1:
    fear = s(1) < t < s(3) or s(4) < t < s(6); bpm = 104 if fear else 74 if t < s(7) else 62
    v = .34 if fear else .24 if t < s(7) else .13
    if not s(3)-.1 < t < s(3)+.9: add(t, lub(58, 13), v); add(t+.19, lub(48, 15), v*.75)
    t += 60/bpm
# crickets: silent while the thief is near
k = .5
while k < D-1:
    if not (s(1)-.3 < k < s(3) or s(4)-.4 < k < s(6) or s(9)-.2 < k < e(9)): add(k, cricket(), .022)
    k += .71+.24*(int(k*7) % 3)
# the thief's cold chord, and ice
for a, b in ((s(1)-.3, s(3)-.1), (s(4)-.3, s(5)+1.4), (s(9)-.2, e(9)+.3)): add(a, pad((73.4, 77.8, 110, 155.6), b-a), .09); add(a, pad((1244, 1318, 1865), b-a, .6), .012)
for i in range(46): add(s(4)+.2+4.6*(i/46)**.8, crack(), .10+.06*(i % 3 == 0))
# jump scare, then the sad little trombone of a scarecrow
t = T(.9); add(s(3)-.12, sum(np.sin(2*np.pi*f*t*(1+.01*np.sin(40*t))) for f in (311, 330, 466, 494, 698))*np.exp(-t*3.2), .13); add(s(3)-.12, soft(.8, 5)*np.exp(-T(.8)*7), .16)
for j, (f, d) in enumerate(((233, .22), (220, .22), (208, .55))): x = T(d); add(s(3)+1.05+j*.24, sum(np.sin(2*np.pi*f*n*x*(1-.03*x*(j == 2)))/n for n in range(1, 7))*np.minimum(x*40, 1)*np.clip((d-x)*14, 0, 1), .05)
for i in range(60): add(s(3)+1+i*.045, crack(), .035)  # teeth
# three signs, three low bells
add(W(6, "पाला")-.08, lub(44, 5), .5)
for w_, f in (("आसमान", 392), ("हवा", 370), ("कड़ाके", 349)): add(W(6, w_)-.1, bell(f), .06)
# water
a = s(8)-.1; b = W(8, "छोटे"); n = soft(b-a, 14)*(.6+.4*np.sin(2*np.pi*7*T(b-a)+4*np.sin(2*np.pi*2.3*T(b-a))))
add(a, n*np.clip(T(b-a)*2, 0, 1)*np.clip((b-a-T(b-a))*4, 0, 1), .03)
for i in range(26): x = T(.07); add(a+.2+i*.17, np.sin(2*np.pi*(500+rng.uniform(0, 500))*x*(1+4*x))*np.exp(-x*40), .06)
def whoosh(d=.5): x = T(d); return soft(d, 20)*np.sin(np.pi*x/d)
for a in (W(8, "छोटे"), W(8, "सुबह")-.05, W(8, "एक")+.35): add(a, whoosh(), .10)
for j, f in enumerate((523, 659, 784)): add(W(8, "सुबह")+j*.12, bell(f, 1.6), .055)       # sunrise
x = T(.9); add(e(9)-.3, np.sin(2*np.pi*(900*x-420*x*x))*np.exp(-x*2.5)*np.minimum(x*30, 1), .06)  # he slips away
for j, f in enumerate((294, 349, 440, 587)): add(s(10)-.1+j*.5, bell(f, 2.5), .05)
g = W(10, "ताज़ा")-.5
for j, f in enumerate((587, 740, 880)): add(g+j*.09, bell(f, 2.6), .06)
finish(H, out[:D*R], music_level=1, duck=.4)
