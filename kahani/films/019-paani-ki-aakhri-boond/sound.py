# Synthwave: detuned saws, a galloping bass, gated snare; the well adds sonar pings and water drops.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(19); out = np.zeros((D+4)*R)
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = int(max(t, 0)*R); out[i:i+len(x)] += (x*v)[:len(out)-i]
def low(x, f):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1/R); return np.fft.irfft(X/(1+(q/f)**4), len(x))
def saw(f, d, cut, dec=0, det=.006): t = T(d); x = sum(2*((f*k*t+p) % 1)-1 for k, p in ((1, 0), (1+det, .3), (1-det, .7)))/3; return low(x, cut)*np.exp(-t*dec)*np.minimum(t*80, 1)*np.minimum((d-t)*30, 1)
def pad(ms, d): t = T(d); return sum(saw(hz(m), d, 1500, 0, .004) for m in ms)*np.minimum(t*1.5, 1)*np.minimum((d-t)*1.5, 1)
def kick(): t = T(.28); return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*34))))*np.exp(-t*13)
def snare(): t = T(.26); n = low(rng.normal(size=len(t)), 6500); return n*np.where(t < .17, 1, np.exp(-(t-.17)*60))*.5+np.sin(2*np.pi*190*t)*np.exp(-t*22)*.5
def hat(): t = T(.05); n = rng.normal(size=len(t)); return (n-low(n, 6000))*np.exp(-t*80)
def ping(f=1250, d=1.3): t = T(d); return np.sin(2*np.pi*f*t)*np.exp(-t*4.5)
def plip(f=900): t = T(.22); return np.sin(2*np.pi*(f*t+f*1.7*t*t*2))*np.exp(-t*20)
W = lambda i, w: next((x[0] for x in L[i]["words"] if w in x[1]), L[i]["s"])
b = 60/104; ch = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [55, 60, 64]), (43, [55, 59, 62])]
up, land, end = L[9]["e"]-.1, L[10]["s"]-.15, L[12]["s"]-.25
K, SN, HT = kick(), snare(), hat(); arp = [0, 1, 2, 1, 0, 2, 1, 2]
for bar in range(int(D/(b*4))+1):
    t0 = bar*b*4; root, tri = ch[bar % 4]
    if t0 >= D: break
    calm = L[2]["s"] <= t0 < L[5]["s"]-.4
    add(t0, pad(tri, b*4), .05 if calm else .042)
    for i in range(16):
        t = t0+i*b/4
        if up <= t < land or t > D-.5: continue
        if not calm and i % 4: add(t, saw(hz(root-12), b/4*.9, 620, 5), .3)
        if i % 2 == 0 or t > land: add(t, saw(hz(tri[arp[i % 8]]+12), b/4*1.6, 2600, 9), .06 if calm else .075)
        if i % 4 == 0 and not calm: add(t, K, .42)
        if i in (4, 12) and not calm: add(t, SN, .17)
        if i % 2 and not calm: add(t, HT, .05)
for t in (.05, 2.1, 4.0): add(t, ping(), .10); add(t+.28, ping(1250, .9), .035)
sh = W(2, "चमका")
for j, m in enumerate([76, 81, 88, 93]): add(sh+j*.08, ping(hz(m), 1), .06)
for w in (W(5, "तीस"), W(7, "अस्सी")):
    for j in range(12): add(w-.2+j*.05, plip(500+j*55), .06)
t = T(land-up+.1); n = rng.normal(size=len(t)); f = 90*2**(4.2*t/t[-1]); add(up, (np.sin(2*np.pi*np.cumsum(f)/R)*.4+low(n, 3000)*.6)*(t/t[-1])**1.5, .3)
t = T(1.6); add(land, (np.sin(2*np.pi*(38*t+6*(1-np.exp(-t*9))))+low(rng.normal(size=len(t)), 900)*.7)*np.exp(-t*3), .4)
for j in (0, .5): add(W(11, "टप")+j, plip(760), .3)
for j in range(9): add(end+.3+j*.93, plip(620+(j % 3)*130), .07)
for j, m in enumerate([69, 72, 76, 81, 84]): add(W(12, "जवाब")+j*.09, saw(hz(m), .5, 3200, 5), .09)
finish(H, out[:D*R], music_level=.75, duck=.45)
