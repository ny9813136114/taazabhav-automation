# An airport lounge: the "tun-tun" chime before every announcement, a light jazz trio (vibraphone, walking bass, brushes), the rattle of the flap board, bees as jet engines.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 48
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(48); out = np.zeros((D+5)*R)
W = lambda i, w, n=0: [x[0] for x in L[i]["words"] if w in x[1]][n]
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
hz = lambda m: 440*2**((m-69)/12)
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def chime(f, d=1.7): t = T(d); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*3)+.12*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*12))*np.exp(-t*2.3)*np.minimum(t*200, 1)
def tuntun(a, ms=(79, 76, 72, 79), v=.12):
    for k, m in enumerate(ms): add(a+k*.2, chime(hz(m)), v)
def vib(m, d=1.1): t = T(d); return (np.sin(2*np.pi*hz(m)*t)*(1+.28*np.sin(2*np.pi*5.5*t))+.22*np.sin(2*np.pi*4*hz(m)*t)*np.exp(-t*9))*np.exp(-t*3)*np.minimum(t*300, 1)
def bass(m, d=.42): t = T(d); return (np.sin(2*np.pi*hz(m)*t)+.5*np.sin(4*np.pi*hz(m)*t)*np.exp(-t*8)+.2*np.sin(6*np.pi*hz(m)*t)*np.exp(-t*14))*np.exp(-t*3.6)*np.minimum(t*120, 1)*np.clip((d-t)*25, 0, 1)
def brush(d=.2, k=16): t = T(d); return np.diff(noise(d+1/R, 2))[:len(t)]*np.exp(-t*k)*np.minimum(t*120, 1)
def rattle(d):
    x = np.zeros(int(d*R)+900)
    for a in np.sort(rng.random(int(d*46)))*d: n = 500; i = int(a*R); x[i:i+n] += np.diff(rng.normal(size=n+1))*np.exp(-np.arange(n)/70)*rng.uniform(.4, 1)
    return x
def buzz(d, f0, f1, k=1.0):
    t = T(d); f = f0+(f1-f0)*(t/d)**k+5*np.sin(2*np.pi*7*t); ph = 2*np.pi*np.cumsum(f)/R
    return sum(np.sin(h*ph)/h for h in range(1, 9))*np.minimum(t*4, 1)*np.clip((d-t)*3, 0, 1)
def alarm(d): t = T(d); return np.sign(np.sin(2*np.pi*np.where((t*4).astype(int) % 2, 660, 880)*t))*.35*np.clip((d-t)*20, 0, 1)
run, win, warn = W(0, "उड़ान")+.35, L[1]["s"]-.15, L[4]["s"]
# jazz: Cmaj7 Am7 Dm7 G7, stops for the safety notice
b = .43; ch = [(48, (64, 67, 71, 74)), (45, (64, 67, 69, 72)), (50, (62, 65, 69, 72)), (43, (62, 65, 71, 76))]; walk = [(0, 4, 7, 9), (0, 3, 7, 10), (0, 3, 7, 6), (0, 4, 7, 5)]
tune = [(0, 79), (1.5, 76), (2, 74), (3.5, 71), (4, 72), (5.5, 76), (8, 77), (9, 76), (10.5, 74), (12, 71), (13.5, 74), (14.5, 77), (16, 76), (18.5, 79), (20, 81), (21.5, 79), (24, 77), (25, 74), (26.5, 72), (28, 74), (29.5, 71)]
quiet = lambda t: warn-1.0 < t < L[5]["s"]-.45
i = 0
while .8+i*b < D-1.2:
    t, bar, q = .8+i*b, (i//4) % 4, i % 4; i += 1
    if quiet(t): continue
    root, m = ch[bar]; add(t, bass(root-12+walk[bar][q]), .2); add(t, brush(), .055 if q % 2 else .03); add(t+b*.66, brush(.09, 34), .03)
    if q in (0, 2):
        for k, x in enumerate(m): add(t+(b*.66 if q == 2 else 0)+k*.006, vib(x, .8), .026)
    for a, x in tune:
        if int(a) == (i-1) % 32: add(t+(a % 1)*b*1.32, vib(x), .06)
tuntun(.08); add(0, rattle(2.1), .3); add(W(0, "तैयार")-.5, rattle(.5), .25)
add(.15, buzz(1.6, 170, 150), .05); add(run, buzz(win-run+.3, 120, 255, 1.6), .075); add(run, noise(win-run+.3, 9)*np.linspace(.1, 1, int((win-run+.3)*R))**2, .05)
add(win, buzz(L[1]["e"]-win+.2, 205, 200), .02)
add(L[2]["s"]-.25, buzz(.5, 210, 160), .03); add(W(2, "पराग")+.1, chime(1568, .5), .07); add(W(2, "पराग")+.22, chime(2093, .6), .07)
map0, pod0 = W(2, "एक")-.1, L[3]["s"]-.1
for k in range(1, 4): add(map0+(pod0-map0)*k/3.15-.02, chime(hz(72+k*4), .6), .07)
add(map0, buzz(pod0-map0, 185, 215), .035)
for k in range(7): add(pod0+.45+k*.2, chime(hz(72+[0, 2, 4, 7, 9, 12, 16][k]), .5), .035)
add(warn-.95, alarm(.8), .1); add(warn-.7, rattle(.6), .22); add(W(4, "छिड़काव")-.1, rattle(.7), .22); add(W(4, "छिड़काव")-.1, bass(31, .8), .25)
add(warn, buzz(W(4, "ज़रूरी", 1)-warn, 190, 185), .02); add(W(4, "शाम")-.6, rattle(.5), .22); add(W(4, "शाम")-.7, buzz(1.6, 190, 110), .03)
for k, m in enumerate((60, 64, 67, 71)): add(W(4, "शाम")+.1+k*.09, vib(m+12, 1.6), .05)
tuntun(L[5]["s"]-.55, (76, 79), .09); add(W(5, "शहद")-.55, bass(36, .5), .2); add(W(5, "कृषि")-.1, chime(1319, .5), .05)
tuntun(L[6]["s"]-.45, (72, 76), .09); add(L[6]["s"]-.2, noise(.5, 6)*np.sin(np.pi*T(.5)/.5)**2, .06)
for k in range(3): add(W(6, "काम")-.5+k*.28, brush(.12, 25), .1); add(W(6, "काम")-.5+k*.28, chime(hz(76+k*3), .4), .05)
tuntun(W(6, "ताज़ा")-.35, (72, 76, 79, 84), .06); tuntun(46.45, (79, 76, 72), .1)
finish(H, out[:D*R], music_level=1.1, duck=.6)
