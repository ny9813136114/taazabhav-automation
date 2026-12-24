# Tick-tock suspense: a wall clock is the drummer, an upright bass creeps under it, a muted vibraphone asks questions. Camera shutters on every photo.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(29); mix = np.zeros((D+6)*R)
def w(i, s, n=0): return [x[0] for x in L[i]["words"] if s in x[1]][n]
def tt(d): return np.arange(int(d*R))/R
def put(t, x, v): a = max(0, int(t*R)); mix[a:a+len(x)] += (x*v)[:len(mix)-a]
def hz(m): return 440*2**((m-69)/12)
def hiss(d): return rng.normal(size=int(d*R))
def low(x, n): return np.convolve(x, np.ones(n)/n, "same")*n**.5
def tick(hi): t = tt(.05); return (np.sin(2*np.pi*(2900 if hi else 2100)*t)+.6*np.sin(2*np.pi*(4700 if hi else 3600)*t))*np.exp(-t*150)
def bass(m, d=.5): t = tt(d); f = hz(m)*(1-.012*np.exp(-t*30)); q = 2*np.pi*np.cumsum(f)/R; return (np.sin(q)+.55*np.sin(2*q)*np.exp(-t*6)+.3*np.sin(3*q)*np.exp(-t*11))*np.exp(-t*4.5)*np.minimum(t*300, 1)
def vibe(m, d=1.4): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*4*f*t)*np.exp(-t*9))*np.exp(-t*2.6)*(1+.3*np.sin(2*np.pi*5.2*t))*np.minimum(t*200, 1)
def shutter(): x = np.zeros(int(.22*R)); a = hiss(.03)*np.exp(-tt(.03)*110); b = hiss(.05)*np.exp(-tt(.05)*70); x[:len(a)] += a; o = int(.085*R); x[o:o+len(b)] += b*.8; return x
def caw(): t = tt(.34); f = 620-260*t/.34; q = 2*np.pi*np.cumsum(f)/R; return np.sign(np.sin(q))*(.5+.5*np.sin(2*np.pi*68*t))*np.sin(np.pi*t/.34)**.6
def drip(): t = tt(.12); return np.sin(2*np.pi*(700*t+5200*t*t))*np.exp(-t*34)
def whoosh(d=.5): t = tt(d); return low(hiss(d), 8)*np.sin(np.pi*t/d)**2
def brass(ms, d): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*t+.3*np.sin(2*np.pi*5*t))/k**1.2 for m in ms for k in range(1, 7))*np.minimum(t*30, 1)*np.clip((d-t)*7, 0, 1)
beat = .42; line = [38, 0, 41, 40, 38, 0, 36, 37, 38, 0, 43, 41, 44, 43, 41, 40]
stops = [(w(1, "पकड़ूँ")-.05, L[1]["e"]+.1), (L[8]["s"]-.1, L[9]["s"]-.05), (w(9, "आख़िरी")-.1, L[9]["e"])]   # only the clock goes on
i = 0
while i*beat < D-1.4:
    t = i*beat; calm = any(a < t < b for a, b in stops); put(t, tick(i % 2 == 0), .055 if calm else .034)
    if not calm:
        m = line[i % 16]
        if m: put(t, bass(m), .10); 
        if i % 4 == 3: put(t+beat/2, bass(line[(i+1) % 16] or 38, .25), .05)
        if i % 2: put(t, low(hiss(.12), 2)*np.exp(-tt(.12)*40), .016)
        if i % 16 in (2, 5, 11): put(t+beat/2, vibe({2: 65, 5: 68, 11: 64}[i % 16]+(12 if (i//16) % 2 else 0)), .030)
    i += 1
put(0, caw(), .07); put(.12, vibe(50, 2.4), .06); put(L[2]["s"]-.3, caw(), .05)
for k in range(7): put(1.7+k*.33, drip(), .07)
for a in (w(2, "पूरा"), w(3, "टूटी"), w(4, "ओले"), w(5, "ज़मीन")): put(a-.14, shutter(), .20); put(a-.62, whoosh(), .06)
for a in (L[1]["s"]-.45, L[6]["s"]-.5, L[7]["s"]-.1, L[8]["s"]-.4, w(9, "अब")-.45, L[10]["s"]-.5): put(a, whoosh(.55), .06)
for a in (w(7, "बीमा", 1), w(7, "या")): put(a-.06, bass(50, .3), .12); put(a-.05, vibe(74, .7), .045)
k = w(9, "राजा"); put(k-.12, brass((50, 57, 62, 66), .22), .028); put(k+.14, brass((55, 62, 67, 71), .9), .030); put(k-.02, bass(31, .8), .16)
for q in range(5): put(w(9, "आख़िरी")+q*.24, vibe(62+q*3, .8), .03)
e = L[10]["e"]; put(e+.25, bass(38, 1), .13); put(e+.25, brass((50, 57, 62, 65), .3), .022); put(e+.75, vibe(74, 1.8), .05); put(e+1.0, vibe(77, 1.6), .04)
finish(H, 1.5*mix[:D*R], music_level=.95, duck=.5)
