# Heist funk: slapped bass, a wah guitar, finger snaps and brushes. Everything stops dead when the rat hits the floor.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = json.loads((H/"film.json").read_text())["seconds"]
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(12); out = np.zeros((D+4)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v):
    i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
hz = lambda m: 440*2**((m-69)/12)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
def bass(m, d, slap=0):
    x = T(d); f = hz(m); y = sum(np.sin(2*np.pi*f*k*x)*np.exp(-x*(3+k*(2.2 if slap else 4)))/k**(.8 if slap else 1.2) for k in range(1, 12)); y = np.tanh(y*1.5)
    if slap: y[:900] += rng.normal(size=900)*np.linspace(.5, 0, 900)
    return y*np.minimum(1, (d-x)*50)*np.minimum(1, x*400)
def wah(ms, d, up=1):
    x = T(d); s = sum(2*((hz(m)*x) % 1)-1 for m in ms)/len(ms); c = 500+1500*(np.sin(np.pi*x/d) if up else np.exp(-x*14)); lo = bd = 0.; y = np.empty(len(x)); g = 2*np.sin(np.pi*c/R)
    for i, v in enumerate(s): lo += g[i]*bd; hi = v-lo-.28*bd; bd += g[i]*hi; y[i] = bd
    return y/np.abs(y).max()*np.exp(-x*7)*np.minimum(1, (d-x)*60)
def band(n, lo, hi): z = np.fft.rfft(rng.normal(size=n)); q = np.fft.rfftfreq(n, 1/R); z[(q < lo) | (q > hi)] = 0; y = np.fft.irfft(z, n); return y/np.abs(y).max()
def hat(o=0): d = .16 if o else .04; return band(int(d*R), 6500, 15000)*np.exp(-T(d)*(18 if o else 95))
def snap(): x = T(.12); return band(len(x), 1400, 3800)*np.exp(-x*48)+.5*np.r_[np.zeros(500), band(len(x)-500, 1200, 3000)*np.exp(-x[500:]*40)]
def kick(): x = T(.22); return np.sin(2*np.pi*np.cumsum(48+110*np.exp(-x*45))/R)*np.exp(-x*15)
HATS = [[hat() for _ in range(4)], hat(1)]; SN = [snap() for _ in range(3)]; K = kick()
W1 = {k: wah(v, .2, u) for k, (v, u) in {"a": ((64, 67, 71, 74), 1), "b": ((64, 69, 73, 76), 1), "c": ((64, 67, 71, 74), 0)}.items()}
s16 = 60/104/4; NIGHT = L[4]["e"]+.15; hit = L[5]["s"]-.05; back = L[6]["s"]-.1; boss = W(8, "पर")-.1; end = D-1.3
LINE = {0: 28, 3: 40, 4: 38, 6: 28, 7: 31, 10: 33, 11: 34, 12: 35, 14: 38}; LINE2 = {0: 33, 3: 45, 4: 43, 6: 33, 8: 31, 10: 28, 11: 31, 13: 33, 14: 35}
i = 0; t = 0.
while t < end:
    j, bar = i % 16, i//16; sneak = NIGHT <= t < hit; quiet = t < 1.3 or L[8]["s"] <= t < boss
    if hit-.02 <= t < back: i += 1; t = i*s16; continue
    ln = LINE2 if bar % 4 == 3 else LINE
    if sneak:
        if j % 2 == 0: add(t, bass(40+(j//2 % 4), .12), .16)
        if j % 4 == 0: add(t, SN[0], .1)
    else:
        if j in ln: add(t, bass(ln[j], .34 if j in (0, 6, 14) else .17, j in (3, 4, 14)), .17 if quiet else .24)
        if j in (4, 12): add(t, SN[bar % 3], .2)
        if not quiet:
            if j in (0, 7, 10): add(t, K, .3)
            add(t, HATS[1] if j == 14 else HATS[0][i % 4], .05 if j % 4 == 2 else .03)
            if j in (2, 5, 9, 13): add(t, W1["b" if bar % 4 == 3 else "a" if j in (2, 9) else "c"], .1)
    i += 1; t = i*s16
def whoosh(t, d=.55): x = T(d); add(t, band(len(x), 300, 3000)*np.sin(np.pi*x/d)**2, .09)
for c in (L[1]["s"]-.1, L[2]["s"]-.2, L[4]["s"]-.25, NIGHT, L[6]["s"]-.2, L[7]["s"]-.2, L[8]["s"]-.4, boss, L[9]["s"]-.2): whoosh(c)
dig = W(1, "नीचे")-.3
for k in range(14): x = T(.07); add(dig+k*.12, band(len(x), 500, 2600)*np.exp(-x*40), .1)
for k in range(12): x = T(.09); add(L[3]["s"]+.5+k*.17, np.sin(2*np.pi*np.cumsum(420+k*45+900*x/.09)/R)*np.exp(-x*30), .07)   # damp rising, drop by drop
x = T(1.0); add(hit, np.sin(2*np.pi*np.cumsum(90+260*np.exp(-x*30))/R)*np.exp(-x*7), .5); add(hit, band(len(x), 200, 3500)*np.exp(-x*30), .3)
for k in range(5): x = T(.12); add(hit+.45+k*.2, np.sin(2*np.pi*(1500+300*(k % 2))*x)*np.exp(-x*22), .05)
for k in (0, .28): x = T(.24); add(L[7]["s"]-.15+k, np.sign(np.sin(2*np.pi*np.cumsum(620+260*np.sin(2*np.pi*4*x))/R))*np.minimum(1, (.24-x)*30), .035)
add(W(8, "गए")-.2, K, .6); add(W(8, "गए")-.2, band(R//5, 150, 1800)*np.exp(-T(.2)*24), .3)
for k, m in enumerate((28, 40)): add(end+k*.18, bass(m, .9-k*.1, 1), .28)
add(end+.18, W1["a"], .16); add(end+.18, SN[0], .2)
finish(H, out[:D*R], music_level=.5, duck=.3)
