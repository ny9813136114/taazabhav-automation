# Old Hindi film orchestra: a weeping violin with slides, tremolo strings under suspicion, brass-and-drum "dhadaam" stings, thunder, a creaking door, and the projector running all the time.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 46
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(47); out = np.zeros((D+6)*R)
W = lambda i, w, n=0: [x[0] for x in L[i]["words"] if w in x[1]][n]
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def lp(x, n): return np.convolve(x, np.ones(n)/n, "same")
def noise(d, n): return lp(rng.normal(size=int(d*R)), n)*n**.5
hz = lambda m: 440*2**((m-69)/12)
def violin(notes, vib=.011):
    # notes: (midi, seconds); one bow stroke that slides from note to note
    f = np.concatenate([np.full(int(d*R), hz(m)) for m, d in notes]); k = int(.075*R)
    f = np.exp(np.convolve(np.pad(np.log(f), (k, k), "edge"), np.hanning(2*k)/np.hanning(2*k).sum(), "same")[k:-k]); t = np.arange(len(f))/R
    f = f*(1+vib*np.sin(2*np.pi*5.8*t+.6*np.sin(t*2))*np.minimum(t*2.5, 1)); ph = 2*np.pi*np.cumsum(f)/R
    w = sum(np.sin(h*ph)*a for h, a in ((1, 1), (2, .62), (3, .5), (4, .34), (5, .3), (6, .16), (7, .12), (8, .07)))
    e = np.concatenate([.72+.28*np.sin(np.pi*np.linspace(0, 1, int(d*R))) for m, d in notes]); w = w*e*np.minimum(t*7, 1)*np.clip((t[-1]-t)*4, 0, 1)+noise(len(f)/R+.01, 2)[:len(f)]*.035
    return w
def strings(ms, d, trem=0):
    t = T(d); w = sum(sum(np.sin(2*np.pi*hz(m)*h*t*(1+q)+h)/h**1.25 for h in range(1, 7)) for m in ms for q in (-.0022, .0026))/len(ms)
    return w*np.minimum(t*3, 1)*np.clip((d-t)*3, 0, 1)*(1-(.6*(.5+.5*np.sign(np.sin(2*np.pi*trem*t))) if trem else 0))
def dhadaam(big=1):
    t = T(2.2); b = sum(sum(np.sin(2*np.pi*hz(m)*h*t)/h for h in range(1, 10)) for m in (43, 50, 55, 58, 61))*np.exp(-t*2.6)*np.minimum(t*90, 1)/5
    k = np.sin(2*np.pi*(46*t+34*(1-np.exp(-t*16))/16*2))*np.exp(-t*4.2)
    return (b*.75+k*1.5+lp(rng.normal(size=len(t)), 9)*2.2*np.exp(-t*9))*big
def thunder(d=2.6): t = T(d); return lp(noise(d, 60), 60)*3.2*np.exp(-t*1.5)*(1+.6*np.sin(t*23)*np.exp(-t))*np.minimum(t*40, 1)+noise(d, 3)*np.exp(-t*16)*.6
def rip(d=.55): t = T(d); return np.diff(rng.normal(size=len(t)+1))*(rng.random(len(t)//220+1).repeat(220)[:len(t)]**2)*np.minimum(t*40, 1)*np.exp(-t*3)
def creak(d=1.2): t = T(d); f = 210+70*np.sin(t*4)+40*t; return np.sign(np.sin(2*np.pi*np.cumsum(f)/R))*(.5+.5*np.sin(2*np.pi*(19+9*t)*t))**4*np.sin(np.pi*t/d)*.5
def swish(d=.5): t = T(d); return noise(d, 6)*np.sin(np.pi*t/d)**2
def projector(): 
    x = np.zeros(D*R); tk = np.diff(rng.normal(size=260))*np.exp(-np.arange(259)/50)
    for i in range(D*16): a = int(i*R/16); x[a:a+259] += tk[:len(x)-a]*(1 if i % 2 else .6)
    return x+rng.normal(size=len(x))*.05
add(0, projector(), .035)
A, V, N = L, .085, .035
C = [(0, (45, 52, 57, 60), 3.9), (3.6, (50, 57, 62, 65), 2.9), (6.0, (45, 52, 57, 60), 2.8), (8.6, (43, 50, 55, 59), 2.7)]
for t, m, d in C: add(t, strings(m, d+.6), N)
add(.25, rip(), .5); add(.3, dhadaam(.7), .16)
add(1.0, violin([(76, .7), (77, .35), (76, .9), (72, .7)]), V*.7)                                     # apart
for k in range(5):                                                                                  # the fair: a toy waltz
    for j, m in enumerate((69, 74, 77)): t = T(.4); add(3.75+k*.42+j*.14, np.sin(2*np.pi*hz(m+12-(k % 2)*2)*t)*np.exp(-t*9), .06)
add(6.2, violin([(69, .5), (72, .5), (76, 1.1), (74, .35), (72, .35), (71, 1.0), (72, .4), (69, .9)]), V)   # mother
add(11.0, strings((56, 57, 63), 3.6, 11), N*1.1); add(11.1, creak(.9), .12)
add(L[2]["e"]+.05, thunder(), .3); add(L[2]["e"]+.05, dhadaam(), .24)
add(L[3]["s"]-.35, swish(), .16); add(L[3]["s"]+.18, rip(.2), .35); add(L[3]["s"]+.2, dhadaam(.5), .16)
for a, b in ((L[3]["e"], L[5]["s"]-.1), (L[5]["e"]+1.1, L[7]["s"])):                                    # detective walk: plucked bass
    t0, k = a, 0
    while t0 < b: t = T(.5); m = (33, 40, 45, 40, 36, 40, 44, 40)[k % 8]; add(t0, (np.sin(2*np.pi*hz(m+12)*t)+.4*np.sin(4*np.pi*hz(m+12)*t))*np.exp(-t*7), .13); t0 += .36; k += 1
    add(a, strings((57, 63), b-a+.2, 9), N*.7)
ping = lambda f: np.sin(2*np.pi*f*T(.7))*np.exp(-T(.7)*6)
add(W(4, "दो")-.15, ping(1319), .06); add(W(6, "लाल")-.25, dhadaam(.6), .2)
for k, a in enumerate((0, .3, .6)): add(L[5]["e"]+.02+a, dhadaam(.75+k*.2), .25)
add(W(7, "नहीं")-.1, swish(.7), .12); add(W(7, "गुल्ली")-.05, dhadaam(1.2), .27); add(W(7, "गुल्ली")-.02, thunder(3), .3)
add(L[8]["s"]-.95, creak(1.3), .16); add(L[8]["s"]-1.0, strings((44, 50, 56, 59), 3.6, 12), N*1.3); add(L[8]["s"]-.25, thunder(2.2), .26)
add(L[9]["s"]-.2, strings((45, 51, 57, 60), 4.7, 8), N); add(L[9]["s"]+.4, violin([(81, .5), (80, .5), (81, .6), (84, .9), (83, .6), (80, 1.0)]), V*.45)
add(L[10]["s"]-.15, swish(), .14); add(L[10]["s"], strings((45, 52, 57, 60, 64), 5.2), N*1.1); add(L[10]["s"]+.1, violin([(76, .6), (77, .3), (76, .7), (72, .6), (71, .7), (72, .4), (69, 1.8)]), V*.6)
add(44.45, dhadaam(1), .2)
finish(H, out[:D*R], music_level=1.05, duck=.5)
