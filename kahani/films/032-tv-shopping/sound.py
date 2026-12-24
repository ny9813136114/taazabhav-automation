# One-finger tune on a cheap home keyboard, "bossa" preset on. It stops dead when she asks the real price, then restarts.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 43; B = 60/138
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(32); out = np.zeros((D+4)*R)
T = lambda d: np.arange(int(d*R))/R
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
hz = lambda m: 440*2**((m-69)/12)
def fm(m, d, r=1, k=2.2, dec=4): t = T(d); f = hz(m)*(1+.004*np.sin(2*np.pi*5.8*t)*(t > .12)); p = 2*np.pi*np.cumsum(f)/R; return np.sin(p+k*np.exp(-t*7)*np.sin(p*r))*np.exp(-t*dec)*np.minimum(t*300, 1)*np.clip((d-t)*40, 0, 1)
def brass(m, d): t = T(d); s = sum(np.sin(2*np.pi*hz(m)*k*t*(1+e))/k for k in range(1, 7) for e in (0, .004)); return s*np.minimum(t*30, 1)*np.clip((d-t)*18, 0, 1)
def bass(m, d): t = T(d); return np.sign(np.sin(2*np.pi*hz(m)*t))*np.exp(-t*6)*.5+np.sin(2*np.pi*hz(m)*t)*np.exp(-t*4)
def nz(d, k): t = T(d); n = rng.normal(size=len(t)); return np.diff(n, append=0)*np.exp(-t*k)
def tok(f=900): t = T(.06); return np.sin(2*np.pi*f*t)*np.exp(-t*70)
def kick(): t = T(.18); return np.sin(2*np.pi*(55*t+2.6*(1-np.exp(-t*40))))*np.exp(-t*16)
def gliss(up=1): x = np.zeros(int(1.3*R)); ms = [m for m in range(72, 97) if m % 12 in (0, 2, 4, 5, 7, 9, 11)]; ms = ms if up else ms[::-1]; [x.__setitem__(slice(int(i*.035*R), int(i*.035*R)+int(.5*R)), x[int(i*.035*R):int(i*.035*R)+int(.5*R)]+fm(m, .5, 3.5, 1.2, 7)) for i, m in enumerate(ms)]; return x
def register(): t = T(.9); return sum(np.sin(2*np.pi*f*t) for f in (2093, 2637, 3951))*np.exp(-t*6)*.4+np.pad(nz(.08, 40), (0, len(t)-len(T(.08))))*.8
def static(d): return rng.normal(size=int(d*R))*np.clip((d-T(d))*60, 0, 1)
A0 = 2.45; stop = 17.62; back = 21.08; end = 41.2
ch = [(48, (60, 64, 67)), (45, (60, 64, 69)), (50, (62, 65, 69)), (43, (59, 65, 67))]
tune = [76, 0, 79, 76, 0, 72, 74, 0, 76, 0, 81, 79, 0, 76, 72, 0, 77, 0, 81, 77, 0, 74, 76, 77, 79, 0, 83, 81, 79, 77, 74, 71]
def band(a, b, key=0):
    i = 0
    while (t := a+i*B/2) < b-.05:
        r, c = ch[(i//8) % 4]
        if i % 8 in (0, 3, 6): add(t, bass(r+key-12*(i % 8 == 6)+(12 if i % 8 == 6 else 0), .4), .10); add(t, kick(), .16)
        if i % 8 in (2, 5, 7): [add(t, fm(m+key, .3, 2, 1.4, 9), .028) for m in c]
        add(t, nz(.05, 70), .028)
        if i % 16 in (0, 3, 6, 10, 13): add(t, tok(), .06)
        if i % 8 == 4: add(t, nz(.14, 26), .06)
        n = tune[i % 32]
        if n: add(t, fm(n+key, .42, 1, 2.6, 5), .062); add(t, brass(n+key-12, .2), .008)
        i += 1
# black and white: a tired diesel engine and a sad low tune
t, k = 0.02, 0
while t < 2.3: add(t, np.tanh(3*kick())+.4*nz(.18, 30), .11); t += .115+.05*((k*7) % 3 == 0); k += 1
[add(.1+j*.55, brass(m, .5), .016) for j, m in enumerate((52, 51, 50, 49))]
band(A0, stop); band(back, end, 2)
for a in (2.43, 5.5, 9.5, 13.72, 21.0, 28.83, 34.38): add(a, static(.16), .075)            # channel jolt
for a in (W(1, "सूरज")-.1, W(4, "मुफ़्त")-.3, 37.8): add(a, gliss(), .055)
[add(W(1, "सूरज")+.1, brass(m, .8), .022) for m in (60, 64, 67, 72)]
for a in (W(4, "मुफ़्त")+.1, W(7, "तीस")+.05, W(8, "और")+.05, W(10, "तीस")+.05): add(a, register(), .075)
t = T(.5); add(stop-.05, np.sin(2*np.pi*(700*t-650*t*t))*np.exp(-t*4)*(1+.6*rng.normal(size=len(t))), .13)   # tape stops
for a in (18.0, 19.0, 20.55): [add(a+j*.055, np.sin(2*np.pi*4300*T(.04))*np.sin(np.pi*np.arange(len(T(.04)))/len(T(.04))), .035) for j in range(4)]   # a cricket
for j in range(26): add(28.95+j*.2, tok(1500 if j % 2 else 1200), .03)                      # small print rattles by
[add(41.2+j*.09, fm(m, 1.6-j*.09, 1, 2, 2), .07) for j, m in enumerate((62, 66, 69, 74, 78, 81))]; [add(41.2, brass(m, 1.0), .02) for m in (50, 62, 66, 69)]
finish(H, out[:D*R], music_level=1.0, duck=.45)
