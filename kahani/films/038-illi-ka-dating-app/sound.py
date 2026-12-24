# Late-night lounge: brushed drums, upright bass, soft electric piano and a breathy saxophone; app pings and swipes on top.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 44
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(38); out = np.zeros((D+5)*R)
B = [l["s"] for l in L]; Z = [l["e"] for l in L]
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:max(0, len(out)-i)]
hz = lambda m: 440*2**((m-69)/12)
def smooth(n, w): return np.convolve(rng.normal(size=n), np.ones(w)/w**.5, "same")
def sax(m, d, slide=-1.2):
    t = T(d); f = hz(m)*2**((slide*np.exp(-t*16)+.18*np.sin(2*np.pi*5.2*t)*np.clip((t-.25)*4, 0, 1))/12); ph = 2*np.pi*np.cumsum(f)/R
    w = sum(a*np.sin(k*ph+k*.3) for k, a in enumerate((1, .75, .6, .42, .3, .2, .13, .08), 1)); w = np.tanh(w*.9)
    return (w+.10*smooth(len(t), 5))*np.minimum(t*22, 1)*np.clip((d-t)*9, 0, 1)*(.8+.2*np.exp(-t*3))
def bass(m, d=.5): t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))*np.exp(-t*3.6)*np.minimum(t*120, 1)*np.clip((d-t)*30, 0, 1)
def rhodes(ms, d): t = T(d); return sum((np.sin(2*np.pi*hz(m)*t+1.1*np.exp(-t*4)*np.sin(2*np.pi*hz(m)*t))) for m in ms)*np.exp(-t*1.6)*np.minimum(t*80, 1)*(1+.18*np.sin(2*np.pi*4.5*t))
def brush(d=.16): t = T(d); return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*20)
def ping(m): t = T(.8); return (np.sin(2*np.pi*hz(m)*t)+.3*np.sin(2*np.pi*hz(m)*2.01*t))*np.exp(-t*8)
def swish(d=.4): t = T(d); return smooth(len(t), 9)*np.sin(np.pi*t/d)**2
be = .60; ch = [(38, (60, 64, 65, 69)), (43, (59, 64, 65, 69)), (36, (59, 62, 64, 67)), (45, (61, 64, 67, 70))]
dark = (B[5]-.3, B[6]-.05)
lick = [(0, 69, 1.4), (1.5, 72, .5), (2, 71, .9), (3, 67, .9), (4, 65, 1.6), (6, 64, .5), (6.5, 65, .5), (7, 67, .9), (8, 71, 1.8), (10, 67, .5), (10.5, 69, .5), (11, 71, .9), (12, 69, 2.2), (14.5, 73, .4), (15, 76, .9)]
for i in range(int((D-1.5)/be)):
    t = i*be
    if dark[0]-.05 < t < dark[1]: continue
    r, c = ch[(i//4) % 4]; q = i % 4
    add(t, bass([r, r+7, r+10, r+11 if (i//4) % 2 else r+5][q]), .19)
    if q == 0: add(t, rhodes(c, 2.0), .024)
    if q == 2: add(t+be*.66, rhodes(c, .9), .018)
    add(t, brush(), .055); add(t+be*.66, brush(.1), .035)
    if q % 2: add(t, brush(.3), .06)
for rep in range(5):
    for b, m, d in lick:
        t = (rep*16+b)*be
        if t > D-2.4 or dark[0]-d*be < t < dark[1]: continue
        add(t, sax(m, d*be), .060 if t < B[7] else .042)
add(.02, ping(88), .15); add(.12, ping(93), .15)
for i in (1, 2): add(Z[i]-.55, sax(52, .3, 1.5), .10); add(Z[i]-.35, swish(.5), .16)
for k in range(8): add(W(3, "ख़ुशबू")-.1+k*.05, ping(76+k*2+k//3), .05)
add(Z[3]-.1, swish(.45), .15)
for k, m in enumerate((72, 76, 79, 84, 88, 91)): add(Z[3]+.28+k*.07, ping(m), .13)
a, b = Z[4]-.15, B[5]-.3
t = T(b-a); add(a, smooth(len(t), 6)*(.4+.6*np.abs(np.sin(2*np.pi*17*t)))*np.minimum(t*6, 1), .11)              # wings
t = T(.4); add(b-.13, np.sin(2*np.pi*(150-170*t)*t)*np.exp(-t*11), .75); add(b-.13, smooth(len(t), 14)*np.exp(-t*16), .3)
t = T(B[6]-B[5]+.2); add(B[5]-.2, np.sin(2*np.pi*58*t)*(1+.4*np.sin(2*np.pi*.8*t))*np.minimum(t*3, 1), .10)                # inside: hollow hum
for k in range(5): add(B[5]+.7+k*.28, ping(60+k), .06)
for k in range(5): add(B[6]-.05+k*.06, ping((84, 88, 91, 86, 93)[k]), .09)
for t0 in (B[7]-.25, B[8]-.1, B[9]-.2): add(t0, swish(.5), .12)
for k in range(17): add(B[8]+.35+k*.07, brush(.06), .16)
add(W(9, "एक")-.1, ping(79), .16); add(W(9, "डिब्बा")-.05, ping(67), .10)
for k, (m, d) in enumerate(((76, .25), (75, .25), (74, .25), (69, 1.3))): add(Z[9]+.1+k*.27, sax(m, d+.05), .10)
finish(H, out[:D*R], music_level=1.1, duck=.55)
