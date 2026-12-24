# A slow nylon guitar (plucked strings), a ringtone made of the same notes, and the hiccups of a line that crosses thirty-four years.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 51
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text(encoding="utf-8")).group(1)); rng = np.random.default_rng(60); out = np.zeros((D+5)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1]); T = lambda d: np.arange(int(d*R))/R
def add(t, x, v=1): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:max(0, len(out)-i)]
memo = {}
def pluck(m, d=1.8):                                  # Karplus-Strong, one period at a time
    if (m, d) in memo: return memo[m, d]
    n = int(R/(440*2**((m-69)/12))); b = rng.normal(size=n); b = (b+np.roll(b, 1)+np.roll(b, 2)+np.roll(b, 3))/4; b -= b.mean(); ys = []
    for _ in range(int(d*R/n)+1): ys.append(b); b = .996*(.5*b+.5*np.roll(b, 1))
    x = np.concatenate(ys)[:int(d*R)]; x *= np.clip((d-np.arange(len(x))/R)*6, 0, 1); memo[m, d] = x/np.abs(x).max(); return memo[m, d]
def bell(f, d=.9): t = T(d); return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*2.01*f*t))*np.exp(-t*6)
def static(d): t = T(d); return rng.normal(size=len(t))*(np.sin(2*np.pi*31*t) > .2)*np.sin(np.pi*t/d)
for r in range(2):                                     # ring, ring
    for i, m in enumerate((76, 79, 83, 86, 83, 79)): add(.02+r*.84+i*.1, pluck(m, .7), .34); add(.02+r*.84+i*.1, bell(440*2**((m-57)/12)/2, .4), .07)
add(1.6, bell(880, .3), .2); add(1.7, bell(1318, .4), .2); add(1.9, static(.4), .07)
CH = [(40, 47, 52, 55, 59, 64), (48, 52, 55, 60, 64, 67), (43, 47, 50, 55, 59, 67), (38, 45, 50, 54, 57, 66)]     # Em C G D
MEL = [(71, 0), (74, 1.5), (76, 2), (79, 0), (76, 1), (74, 2), (74, 0), (71, 1), (69, 2), (69, 0), (71, 1), (66, 2)]
be = .62; t = 2.3; i = 0; stop = (L[10]["s"]-.1, L[11]["s"]+.1); frz = L[13]["e"]
while t < D-1.6:
    c = CH[i % 4]
    for q, s in enumerate((0, 3, 4, 5, 4, 3)):
        a = t+q*be/1.5
        if stop[0] < a < stop[1] or frz-.05 < a < L[14]["e"]: continue
        add(a, pluck(c[s], 2.2 if s == 0 else 1.6), .30 if s == 0 else .17)
    for m, b in MEL[(i % 4)*3:(i % 4)*3+3]:
        a = t+b*be*1.33
        if i % 8 > 1 and not (stop[0] < a < stop[1] or frz-.05 < a < L[14]["e"]): add(a, pluck(m, 1.9), .24)
    t += 4*be; i += 1
for a in (W(5, "अठारह"), W(5, "ज़मीन"), W(6, "पचपन"), L[7]["s"]): add(a-.1, bell(1046, .5), .10); add(a-.02, bell(1568, .5), .08)
for k, m in enumerate((64, 67, 71, 76, 79, 83)): add(W(8, "तीन")-.12+k*.05, pluck(m, 1.6), .3); add(W(8, "तीन")+k*.07, bell(1318*1.12**k, .5), .05)
x = stop[0]; k = 0                                      # the tea fades: a nervous tremolo that climbs
while x < stop[1]: add(x, pluck(52+(k//4) % 12, .25), .24); add(x, static(.05), .05); x += .11; k += 1
for k in range(8): add(L[12]["s"]-.25+k*.05, bell(784*1.09**k, .6), .07)
add(frz, static(.45), .13); add(frz+.4, bell(330, .5), .14); add(frz+.62, bell(262, .7), .14)
for k in range(3): add(L[14]["s"]+.5+k*.7, bell(523, .2), .06)
for k, m in enumerate((55, 62, 67, 71, 74, 79)): add(W(15, "ताज़ा")-.3+k*.045, pluck(m, 2.2), .3)
for k, m in enumerate((43, 55, 59, 62, 67, 79)): add(D-1.45+k*.05, pluck(m, 1.5), .32)
out = np.tanh(out*1.5)*.7
finish(H, out[:D*R], music_level=.75, duck=.42)
