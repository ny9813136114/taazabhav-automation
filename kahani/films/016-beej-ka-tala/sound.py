# Smoky late-night jazz: walking bass, brushes, a small out-of-hours piano. The presses roll whenever a new page spins in.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 46
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(16); out = np.zeros((D+5)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def noise(d, k): return np.convolve(rng.normal(size=int(d*R)), np.ones(k)/k**.5, "same")
def piano(m, d=1.6):
    t = T(d); f = hz(m); x = sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t)*np.exp(-t*(1.7+k*.9+f/500))/k**1.25 for k in range(1, 9))
    x[:900] += np.convolve(rng.normal(size=900), np.ones(5)/2.24, 'same')*np.linspace(.35, 0, 900); return x*np.minimum(t*400, 1)*np.minimum((d-t)*12, 1)
def bass(m, d=.5): t = T(d); f = hz(m)*(1-.012*np.exp(-t*30)); return (np.sin(2*np.pi*np.cumsum(f)/R)+.5*np.sin(4*np.pi*np.cumsum(f)/R)+.18*np.sin(6*np.pi*np.cumsum(f)/R))*np.exp(-t*3.6)*np.minimum(t*120, 1)*np.minimum((d-t)*30, 1)
def hiss(d, k): n = rng.normal(size=int(d*R)+2); return np.diff(n, 2)*np.exp(-np.arange(int(d*R))/R*k)
b = .44; sw = b*.66
ch = [([60, 63, 67, 70, 74], 36), ([60, 63, 68, 72], 41), ([60, 62, 65, 68], 38), ([59, 65, 68, 71], 43)]        # Cm9, Fm7, Dm7b5, G7b9
walk = [[36, 39, 43, 45], [41, 44, 48, 45], [38, 41, 44, 45], [43, 41, 38, 35]]
lick = [[(0, 79), (sw, 78), (1*b, 77), (1*b+sw, 75), (2*b+sw, 72)], [(b, 80), (b+sw, 79), (2*b+sw, 77), (3*b, 75)], [(sw, 74), (b+sw, 77), (2*b, 80), (3*b+sw, 78)], [(0, 77), (b, 75), (b+sw, 74), (2*b+sw, 71), (3*b, 74)]]
quiet = [(L[3]["e"]-.75, L[4]["s"]-.05), (W(7, "क़ातिल")-1.05, W(7, "क़ातिल")-.1)]      # the band stops when the lock breaks, and before the last question
ok = lambda t: not any(a < t < z for a, z in quiet)
for i in range(int((D-1.2)/b)):
    t = i*b; bar = (i//4) % 4; q = i % 4
    if not ok(t): continue
    add(t, bass(walk[bar][q]), .15); add(t, hiss(.22, 14), .010)
    if q % 2: add(t+sw, hiss(.12, 30), .009); add(t, noise(.16, 9)*np.exp(-T(.16)*22), .035)
    if q == 1 or (q == 3 and i % 8 == 7): [add(t+sw+j*.006, piano(m, .7), .028) for j, m in enumerate(ch[bar][0])]
    if q == 0:
        for dt, m in lick[(i//4*3+i//16) % 4 if i//4 % 2 else bar]:
            if ok(t+dt): add(t+dt, piano(m+(12 if i//16 % 3 == 2 else 0), .9), .05)
def spin(t):          # paper turning through the air, then the slap on the table
    d = .5; x = T(d); w = np.convolve(rng.normal(size=len(x)), np.ones(14)/3.7, "same")*(.5+.5*np.sin(2*np.pi*(4+9*x)*x))*np.sin(np.pi*x/d)
    add(t, w, .11); y = T(.25); add(t+d, (noise(.25, 20)+1.6*np.sin(2*np.pi*(85-90*y)*y))*np.exp(-y*20), .16)
spin(-.05)
for k in range(1, 8): spin(L[(1, 2, 3, 5, 6, 7, 7)[k-1]]["s"]-.4) if k < 7 else None
def stab(t, v=.06): [add(t, piano(m, 2.2), v) for m in (36, 48, 54, 57, 60, 63, 66)]
def thud(t): y = T(.4); add(t, (np.sin(2*np.pi*(95-110*y)*y)+.5*noise(.4, 30))*np.exp(-y*13), .34)
def bell(t, m, v=.05): y = T(1.1); add(t, (np.sin(2*np.pi*hz(m)*y)+.35*np.sin(2*np.pi*hz(m)*2.76*y))*np.exp(-y*5), v)
stab(W(0, "झूठी")-.15); bell(W(2, "नीला"), 91); bell(W(2, "नीला")+.12, 96)
z = W(3, "टूटा")-.1; y = T(.3); add(z, np.sign(noise(.3, 2))*np.exp(-y*30), .16); [add(z+j*.05, np.sin(2*np.pi*(2300+j*430)*y)*np.exp(-y*18), .05) for j in range(5)]; stab(z+.02, .05)
thud(L[4]["s"]+.1); bell(W(5, "सलामत"), 93); bell(W(5, "पक्का"), 88)
for j, a in enumerate((W(6, "टैग"), W(6, "थैली"), [x[0] for x in L[6]["words"] if x[1] == "बिल"][1])): bell(a, 86+j*3)
thud(W(6, "सबूत")); stab(W(7, "क़ातिल")-.1, .07)
for j, m in enumerate((60, 63, 67, 70, 74, 79)): add(L[8]["e"]+.15+j*.09, piano(m, 2.4), .06)
add(L[8]["e"]+.85, bass(36, 1.4), .2)
finish(H, out[:D*R], music_level=.95, duck=.5)
