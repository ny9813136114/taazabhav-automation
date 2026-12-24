# An office at work: typewriter keys keep the time, a bell and carriage end each line, a plucked bass and a cheeky clarinet play over it.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 42
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(25); out = np.zeros((D+3)*R)
W = lambda i, w: next((x[0] for x in L[i]["words"] if w in x[1]), L[i]["s"])
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def key(f=1.):
    t = T(.07); n = rng.normal(size=len(t)); return n*np.exp(-t*140)+.8*np.sin(2*np.pi*2100*f*t)*np.exp(-t*110)+.9*np.sin(2*np.pi*310*f*t)*np.exp(-t*70)
def bell(f=2350): t = T(1.1); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.41*t))*np.exp(-t*5)
def carriage(): t = T(.38); return np.diff(rng.normal(size=len(t)+1))*(.35+.65*(np.sin(2*np.pi*46*t) > .2))*np.minimum(t*30, 1)*np.exp(-t*2)
def bass(f, d=.3): t = T(d); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+3*k))/k for k in (1, 2, 3, 4))
def clar(f, d): t = T(d); return sum(np.sin(2*np.pi*f*k*t+.05*np.sin(2*np.pi*5*t))/k for k in (1, 3, 5, 7))*np.minimum(t*45, 1)*np.clip((d-t)*30, 0, 1)
def thud(): t = T(.3); return np.sin(2*np.pi*(120*t-130*t*t))*np.exp(-t*13)+.4*rng.normal(size=len(t))*np.exp(-t*60)
def cluck(t0, v=.05):
    for q, f in ((0, 520), (.12, 560), (.24, 900)): t = T(.09); add(t0+q, np.sin(2*np.pi*(f*t+f*2*t*t))*np.sin(np.pi*t/.09), v)
b = .2; pat = [1, .5, .7, 0, 1, .6, 0, .8, 1, .5, .7, .6, 1, 0, .9, 0]
bas = [48, 0, 55, 0, 52, 0, 55, 0, 45, 0, 52, 0, 50, 0, 55, 47]
tune = [72, 0, 76, 0, 79, 78, 79, 0, 76, 0, 72, 0, 74, 0, 0, 0, 69, 0, 72, 0, 76, 75, 76, 0, 74, 0, 71, 0, 67, 0, 0, 0]
q0, q1 = W(5, "पचहत्तर")-1.0, W(5, "पचहत्तर")-.1
for i in range(int((D-.8)/b)):
    t = i*b
    if pat[i % 16]: add(t, key(1+.12*(i*7 % 5-2)), .075*pat[i % 16])
    if q0 < t < q1: continue
    if bas[i % 16]: add(t, bass(hz(bas[i % 16]-12)), .10)
    if tune[i % 32] and (i//32) % 2 == 0: add(t, clar(hz(tune[i % 32]), .17), .022)
    if i % 32 == 30: add(t, bell(), .035); add(t+.12, carriage(), .10)
cluck(.02, .10); cluck(L[2]["s"]-.3); cluck(L[7]["s"]-.3); cluck(L[10]["s"]-.3); cluck(D-1.6, .08)
add(.3, thud(), .2)
for c in (L[4]["s"]-.4, L[7]["s"]+.25, L[10]["s"]-.4): add(c, carriage(), .22); add(c+.55, thud(), .18)
for i in range(16): t0 = L[5]["s"]-.55+i*.11; add(t0, key(.6+.05*(i % 4)), .13)       # the machine chews
for k in range(3): add(W(5, "पचहत्तर")+.25+k*.45, thud(), .26); add(W(5, "पचहत्तर")+.25+k*.45, bell(1175*(1+.125*k)), .04)
add(W(5, "लगे")+.35, thud(), .2)
for i in range(26): add(L[7]["s"]+.7+i*.19, key(2.2+.2*(i % 3)), .02)                  # grains falling
add(W(8, "बिल")-.1, carriage(), .25); add(W(8, "बिल")+.25, bell(), .06)
add(W(10, "रुपये"), thud(), .18); add(L[11]["s"]-.15, bell(1760), .08); add(L[11]["s"], bell(2349), .08)
for j, m in enumerate([72, 76, 79, 84]): add(D-2.0+j*.16, clar(hz(m), .2), .04)
finish(H, out[:D*R], music_level=.95, duck=.5)
