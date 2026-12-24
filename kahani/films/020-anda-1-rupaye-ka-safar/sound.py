# A plucked ukulele (string model), a whistled tune, shaker and thumb-box; squelches and pops for the clay.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(20); out = np.zeros((D+4)*R)
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = int(max(t, 0)*R); out[i:i+len(x)] += (x*v)[:len(out)-i]
def low(x, f):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1/R); return np.fft.irfft(X/(1+(q/f)**4), len(x))
pl = {}
def uke(m, d=.9):
    if m not in pl:   # a plucked string: noise going round a loop that softens it
        n = int(R/hz(m)); buf = low(rng.uniform(-1, 1, n), 5200); y = []
        for _ in range(int(d*R/n)+1): y.append(buf); buf = .5*(buf+np.roll(buf, 1))*.992
        y = np.concatenate(y)[:int(d*R)]; pl[m] = y/np.abs(y).max()*np.exp(-T(d)*3.2)[:len(y)]
    return pl[m]
def strum(t, ms, v, up=False):
    for j, m in enumerate(ms[::-1] if up else ms): add(t+j*.012, uke(m), v)
def whistle(m, d, m0=None):
    t = T(d); f = hz(m)*np.ones(len(t))
    if m0: f = hz(m)+(hz(m0)-hz(m))*np.exp(-t*28)
    f *= 1+.007*np.sin(2*np.pi*5.6*t)*np.minimum(t*5, 1); ph = 2*np.pi*np.cumsum(f)/R
    air = low(rng.normal(size=len(t)), 5000)*.05
    return (np.sin(ph)+.06*np.sin(2*ph)+air)*np.minimum(t*26, 1)*np.minimum((d-t)*18, 1)
def shaker(): t = T(.06); n = rng.normal(size=len(t)); return (n-low(n, 5000))*np.sin(np.pi*t/.06)
def box(f=120): t = T(.14); return np.sin(2*np.pi*(f*t+3*(1-np.exp(-t*40))))*np.exp(-t*24)
def pop(a=300, b=1100, d=.09): t = T(d); return np.sin(2*np.pi*np.cumsum(a+(b-a)*t/d)/R)*np.sin(np.pi*t/d)
def squish(d=.28): t = T(d); return low(rng.normal(size=len(t)), 900)*np.sin(np.pi*t/d)*(1+np.sin(2*np.pi*31*t))*.9
W = lambda i, w: next((x[0] for x in L[i]["words"] if w in x[1]), L[i]["s"])
b = 60/126/2; CH = {"C": [67, 60, 64, 72], "Am": [69, 60, 64, 69], "F": [69, 60, 65, 69], "G": [67, 62, 67, 71]}
prog = ["C", "Am", "F", "G"]; tune = [(0, 79, 2), (2, 76, 1), (3, 79, 1), (4, 84, 3), (8, 81, 2), (10, 79, 1), (11, 76, 1), (12, 74, 3), (16, 77, 2), (18, 81, 1), (19, 77, 1), (20, 76, 3), (24, 74, 1), (25, 76, 1), (26, 77, 1), (27, 74, 1), (28, 72, 4)]
stop = (L[5]["s"]-.15, L[6]["s"]-.15); fear = (L[9]["e"]-.3, L[11]["s"]-.25)
N = int(D/b)
for i in range(N):
    t = i*b
    if stop[0] <= t < stop[1] or fear[0] <= t < fear[1]: continue
    c = CH[prog[i//8 % 4]]; k = i % 8
    if k in (0, 3, 4, 6, 7): strum(t, c, .085 if k in (0, 4) else .06, k in (3, 7))
    if k in (0, 4): add(t, box(), .3)
    add(t, shaker(), .03 if i % 2 else .015)
for r in range(int(N/32)+1):
    for s, m, n in tune:
        t = (r*32+s)*b
        if t > D-.8 or stop[0]-.4 <= t < stop[1] or fear[0]-.4 <= t < fear[1]: continue
        add(t, whistle(m, n*b*.95, m-2 if n > 2 else None), .055)
for j in range(int((fear[1]-fear[0])/.34)): t = fear[0]+j*.34; add(t, uke(45+(j % 2)), .16); add(t+.17, uke(57+(j % 2)), .07)
add(1.35, pop(200, 1300, .16), .3); add(1.69, squish(), .3); add(1.69, box(80), .4)
for i in (1, 2, 3, 4, 7, 8, 9, 11): add(L[i]["s"]-.06, squish(.16), .14); add(L[i]["s"]+.02, pop(), .1)
for x in (L[5]["s"]+.12,): add(x, box(60), .7); add(x, squish(.5), .45)
for j in range(3): add(W(6, "संस्था")-.2+j*.16, pop(300+j*150, 900+j*200), .14)
add(W(6, "सुझाव")-.12, pop(500, 1500), .16); add(W(6, "हुक्म")-.1, box(70), .5)
for j in range(20): add(L[7]["s"]-.1+j*.05, pop(500+j*30, 900+j*30, .04), .06)
for j in range(15): add(W(7, "फिर")+j*.066, pop(600+j*40, 1000+j*40, .04), .07)
t = T(fear[1]-L[10]["s"]+.2); n = rng.normal(size=len(t)); add(L[10]["s"]-.1, (n-low(n, 2500))*(.5+.5*np.sin(2*np.pi*13*t)**2)*np.minimum(t*4, 1)*np.minimum((t[-1]-t)*6, 1), .045)
for j, m in enumerate([72, 76, 79, 84]): add(W(11, "पता")-.1+j*.07, uke(m), .13)
finish(H, out[:D*R]*1.4, music_level=.8, duck=.45)
