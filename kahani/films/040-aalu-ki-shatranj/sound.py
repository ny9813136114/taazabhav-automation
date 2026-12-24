# A chess hall at night: one clock ticking, single piano notes, wood on wood. Blight plays in the low strings, the potato answers high.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 43
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(40); out = np.zeros((D+6)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def piano(f, d=3.2):                      # stretched partials, bright strings die first, felt knock at the start
    t = T(d); w = sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t*(1+e))*np.exp(-t*(.9+.42*k))/k**1.15 for k in range(1, 11) for e in (-.0006, .0007))
    return w*np.minimum(t*400, 1)*np.clip((d-t)*3, 0, 1)*.5 + noise(d, 24)*np.exp(-t*55)*.5
def tick(hi): t = T(.06); return (np.sin(2*np.pi*(2900 if hi else 2150)*t)+.6*np.sin(2*np.pi*4700*t)+noise(.06, 2)*.5)*np.exp(-t*110)
def clack(): t = T(.3); return np.sin(2*np.pi*(175-120*t)*t)*np.exp(-t*24)+.7*np.sin(2*np.pi*640*t)*np.exp(-t*60)+.5*noise(.3, 5)*np.exp(-t*80)
def slide(d): t = T(d); return noise(d, 11)*np.sin(np.pi*t/d)*(.7+.3*np.sin(2*np.pi*31*t))
def button(): t = T(.22); return clack()[:len(t)]*.6 + np.sin(2*np.pi*1480*t)*np.exp(-t*30)*.5
def drone(f, d): t = T(d); return sum(np.sin(2*np.pi*f*k*t+.6*np.sin(2*np.pi*.23*k*t))/k**1.4 for k in range(1, 7))*np.minimum(t*1.2, 1)*np.clip((d-t)*1.5, 0, 1)
n = lambda m: 440*2**((m-69)/12)
M = dict(cold=W(1, "ठंड")-.1, leaf=L[2]["s"]-.02, damp=W(3, "नमी")-.12, drain=W(4, "पानी")-.1, cloud=W(5, "बादल")-.05, check=W(5, "शह"), kvk=W(6, "कृषि")-.15, last=L[8]["s"], days=W(8, "आठ"), url=W(8, "ताज़ा")-.15)
# the clock: twice as fast while the king is in check, silent for one breath after "shah"
t, k = .1, 0
while t < 40.4:
    tense = M["cloud"] < t < M["kvk"]
    if not M["check"]-.05 < t < M["check"]+.5: add(t, tick(k % 2), .2 if tense else .14)
    t += .25 if tense else .5; k += 1
low = [(0, 38), (.0, 45), (2.3, 37), (M["cold"], 33), (M["cold"], 40), (M["damp"], 34), (M["damp"], 41), (M["cloud"], 32), (M["cloud"]+.5, 33), (L[7]["s"], 33), (L[7]["s"]+1.1, 32)]
for a, m in low: add(a, piano(n(m), 4), .15)
for a, m in ((M["leaf"], 69), (M["leaf"]+.25, 72), (9.7, 76), (10.7, 74), (11.7, 68), (12.5, 69), (13.4, 65), (14.3, 64), (L[4]["s"], 69), (L[4]["s"]+.5, 71), (M["drain"], 72), (M["drain"]+.25, 76), (M["drain"]+.5, 81), (L[6]["s"], 64), (L[6]["s"]+.6, 65), (L[6]["s"]+1.2, 69), (M["kvk"]+.5, 72), (M["kvk"]+.75, 77), (M["kvk"]+1, 81)): add(a, piano(n(m)), .1)
for a, d, f in ((0, 7, 55), (M["damp"]-.4, 2.4, 49), (M["cloud"], M["kvk"]-M["cloud"], 46), (L[7]["s"]-.3, 3, 49)): add(a, drone(f, d), .05)
for m in (32, 39, 44, 45, 51): add(M["check"], piano(n(m), 5), .16)
for a, d in ((M["cold"], .5), (M["leaf"], .5), (M["damp"], .5), (M["drain"], .36), (M["cloud"], .45), (M["kvk"], .5)): add(a, slide(d), .05); add(a+d, clack(), .5)
add(M["drain"]+.42, clack(), .35); add(M["drain"]+.95, clack(), .3)
for a in (L[2]["s"]-.62, L[2]["e"]+.02, L[4]["s"]-.5, L[5]["s"]-.46, L[6]["e"]+.04): add(a+.06, button(), .5)
d = 2.7; t = T(d); add(M["drain"]+.2, noise(d, 14)*(.6+.4*np.sin(2*np.pi*7*t+3*np.sin(2*np.pi*2.3*t)))*np.minimum(t*5, 1)*np.clip(d-t, 0, 1), .06)
for i in range(16): u = T(.09); f = 420+500*rng.random(); add(M["drain"]+.3+i*.14, np.sin(2*np.pi*(f*u+2600*u*u))*np.exp(-u*30), .06)
for i in range(8): add(M["days"]-.15+i*.15, piano(n([57, 60, 64, 65, 69, 72, 76, 77][i]), 2.4), .1); add(M["days"]-.1+i*.15, clack(), .1)
for a, c in ((M["last"], (57, 64)), (M["last"]+1.6, (53, 60)), (M["url"], (55, 62, 67)), (L[8]["e"]+.2, (48, 55, 64, 72))): [add(a+j*.03, piano(n(m), 4), .1) for j, m in enumerate(c)]
wet = out.copy()                          # the hall answers
for dl, g in ((.031, .3), (.047, .26), (.083, .2), (.131, .15), (.211, .1), (.337, .06)): q = int(dl*R); wet[q:] += out[:-q]*g
finish(H, wet[:D*R], music_level=1.0, duck=.45)
