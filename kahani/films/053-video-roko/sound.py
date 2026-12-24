# Fast funk, 118 beats a minute: slapped bass, scratchy clavinet, tight drums, brass stabs; the wheel's pegs tick under it while cards run.
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
D = 23; b = 60/118; rng = np.random.default_rng(53); out = np.zeros((D+3)*R)
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def saw(f, d, k, n=14): t = T(d); return sum(np.sin(2*np.pi*f*h*t)/h*np.exp(-t*k*h*.35) for h in range(1, n))*np.minimum(t*500, 1)*np.clip((d-t)*60, 0, 1)
def slap(m, d=.2, pop=0): x = saw(hz(m), d, 9 if pop else 6); n = 260; x[:n] += rng.normal(size=n)*np.exp(-np.arange(n)/60)*(.8 if pop else .35); return np.tanh(x*1.6)
def clav(m, d=.09): t = T(d); return sum(np.sign(np.sin(2*np.pi*hz(m+k)*t))*.3+np.sin(2*np.pi*hz(m+k)*3*t)*.3 for k in (0, 3, 10))*np.exp(-t*30)
def kick(): t = T(.22); return np.sin(2*np.pi*(48*t+7*(1-np.exp(-t*30))))*np.exp(-t*15)
def snare(): t = T(.17); return (np.diff(rng.normal(size=len(t)+1))*.6+np.sin(2*np.pi*190*t)*.7)*np.exp(-t*24)
def hat(d=.035): t = T(d); return np.diff(np.diff(rng.normal(size=len(t)+2)))*np.exp(-t*110)*.4
def brass(ms, d=.22): return sum(saw(hz(m), d, 2.5, 9) for m in ms)
def tick(): t = T(.03); return np.sin(2*np.pi*1900*t)*np.exp(-t*180)
def ding(m): t = T(.9); return (np.sin(2*np.pi*hz(m)*t)+.4*np.sin(2*np.pi*hz(m)*2.76*t)*np.exp(-t*9))*np.exp(-t*5)
E1, S2, E2 = 200/24, 266/24, 364/24
bass = {0: (28, 0), 3: (28, 0), 4: (40, 1), 6: (38, 1), 7: (28, 0), 10: (31, 0), 11: (33, 0), 12: (40, 1), 14: (26, 0), 15: (27, 0)}
s16 = b/4; i = 0
while i*s16 < D-.9:
    t = i*s16; k = i % 16; run = 3.4 < t < E1 or S2 < t < E2; brk = E1 <= t < S2-.05 or E2 <= t < 15.9
    if not brk:
        if k in (0, 3, 6, 10) if run else k in (0, 10): add(t, kick(), .55)
        if k in (4, 12): add(t, snare(), .24)
        if run and k in (7, 9, 15): add(t, snare(), .06)
        if k in bass: m, pp = bass[k]; add(t, slap(m+(5 if (i//32) % 2 and run else 0), pop=pp), .2)
        if run or k % 4 in (2, 3): add(t, clav(64 if (i//16) % 2 == 0 else 62), .07 if k % 4 != 1 else .035)
    elif k in (0, 8): add(t, slap(28, .3), .16)
    add(t, hat(.09 if k == 14 else .035), .13 if k % 2 == 0 else .07)
    i += 1
for a, e in ((3.4, E1), (S2, E2)):
    t = a
    while t < e: add(t, tick(), .05); t += 1/12
    add(a-.12, brass((52, 59, 64, 67)), .07)
for t in (E1+.02, E2+.05): add(t, brass((50, 57, 62, 66), .4), .08); add(t, kick(), .5)
for k, m in enumerate((76, 79, 83, 88)): add(15.25+k*.07, ding(m), .07)
for k in range(16): add(18.2+k*.05, ding(64+[0, 3, 5, 7, 10][k % 5]+12*(k//5 % 2)), .03)
e = int(21.9/s16/4)*s16*4
add(21.55, brass((52, 59, 64, 67), .16), .08); add(21.8, brass((52, 59, 64, 68, 71), .7), .09); add(21.8, kick(), .6)
finish(Path(__file__).parent, np.tanh(out*1.3)[:D*R], music_level=.8, duck=.58)
