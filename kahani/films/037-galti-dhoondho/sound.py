# Xylophone nursery tune over a wooden clock; in the seven quiet seconds only the clock and a sparse plink are left.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 42
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(37); out = np.zeros((D+4)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def xyl(f, d=.7): t = T(d); return np.sin(2*np.pi*f*t)*np.exp(-t*7)+.42*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*22)+.15*np.sin(2*np.pi*9.2*f*t)*np.exp(-t*60)
def tick(f): t = T(.09); return np.sin(2*np.pi*f*t)*np.exp(-t*70)+.5*rng.normal(size=len(t))*np.exp(-t*220)
def pluck(f): t = T(.5); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t*6)
def scrib(d):  # pencil going round on paper
    t = T(d); n = np.diff(rng.normal(size=len(t)+1)); return n*(.45+.55*np.abs(np.sin(2*np.pi*4.5*t)))*np.minimum(t*20, 1)*np.minimum((d-t)*20, 1)
def breeze(d): t = T(d); n = np.convolve(rng.normal(size=len(t)), np.ones(60)/60, "same")*4; return n*(.5+.5*np.sin(2*np.pi*.17*t+1))
hz = lambda m: 440*2**((m-69)/12)
add(0, breeze(D), .055)
q0, q1 = L[1]["e"]+.1, L[1]["e"]+7.1
tune = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 83, 79, 76, 0, 77, 81, 84, 81, 79, 76, 72, 76, 74, 77, 74, 71, 72, 79, 72, 0]
be = .25; bass = [48, 43, 48, 43, 53, 48, 43, 48]
for i in range(int((D-1.4)/be)):
    t = i*be
    if q0-.1 < t < q1+.5: continue
    m = tune[i % 32]
    if m: add(t, xyl(hz(m)), .085)
    if i % 4 == 0: add(t, pluck(hz(bass[(i//4) % 8])), .13)
    if i % 4 == 2: add(t, pluck(hz(bass[(i//4) % 8]+7)), .07); add(t, tick(1500), .04)
for k in range(7):                      # the clock, louder and higher towards the end
    add(q0+k, tick(1900), .34+.03*k); add(q0+k+.5, tick(1300), .25)
    add(q0+k, xyl(hz([84, 83, 81, 79, 77, 76, 74][k])), .10)
    if k > 3: add(q0+k+.25, tick(1600), .15); add(q0+k+.75, tick(1600), .15)
for j, m in enumerate((72, 76, 79, 84)): add(q1+j*.07, xyl(hz(m+12), 1.4), .14)
for i in range(4):
    s = L[i+2]["s"]+.35; add(s, scrib(.75), .16)
    if i == 0: add(s+.65, scrib(.75), .16)
    for j, m in enumerate((79, 84)): add(L[i+2]["s"]+1.75+j*.09, xyl(hz(m+12), 1), .10)
for j, m in enumerate((79, 78, 77, 76)): add(L[6]["s"]+.9+j*.2, xyl(hz(m-12)), .12)
for j, m in enumerate((72, 76, 79, 84, 88)): add(L[7]["s"]+1+j*.06, xyl(hz(m), 1.4), .12)
for j, m in enumerate((72, 79, 84)): add(D-1.5+j*.1, xyl(hz(m), 1.5), .15)
finish(H, out[:D*R], music_level=1.15, duck=.6)
