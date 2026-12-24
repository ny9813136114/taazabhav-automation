# News-headline bed: urgent string arpeggio, timpani, telex ticks, a logo hit on every camera cut, one long moo.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45; L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1))
rng = np.random.default_rng(1962); mix = np.zeros((D+4)*R)
def lay(t, x, v): i = int(max(t, 0)*R); mix[i:i+len(x)] += x[:len(mix)-i]*v
s = lambda d: np.arange(int(d*R))/R
F = lambda m: 440*2**((m-69)/12)
def lowp(x, k): return np.convolve(x, np.ones(k)/k, "same")
def string(m, d): t = s(d); x = sum(2*((F(m)*q*t) % 1)-1 for q in (.996, 1, 1.004))/3; return lowp(x, 9)*np.minimum(t*90, 1)*np.exp(-t*6)
def pad(ms, d): t = s(d); return lowp(sum(2*((F(m)*q*t) % 1)-1 for m in ms for q in (.997, 1.003))/len(ms)/2, 28)*np.minimum(t*1.5, 1)*np.minimum((d-t)*2, 1)
def timp(m, d=.9): t = s(d); f = F(m)*(1+.25*np.exp(-t*28)); return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*5)+.25*rng.standard_normal(len(t))*np.exp(-t*60)
def bell(m, d=1.6): t = s(d); return sum(a*np.sin(2*np.pi*F(m)*k*t)*np.exp(-t*q) for k, a, q in ((1, 1, 2.5), (2.76, .5, 4), (5.4, .25, 7)))
def swish(d=.35): t = s(d); return np.diff(rng.standard_normal(len(t)+1))*np.sin(np.pi*t/d)**2
def moo(d=1.5): t = s(d); f = 118+34*np.sin(np.pi*np.minimum(t/d*1.15, 1))-18*(t/d)**3; p = 2*np.pi*np.cumsum(f)/R; x = sum(a*np.sin(k*p) for k, a in ((1, .9), (2, 1), (3, .8), (4, .7), (5, .35), (6, .2), (8, .1))); return x*np.minimum(t*7, 1)*np.minimum((d-t)*4, 1)
b = 60/126/2; ch = [(50, 53, 57), (46, 50, 53), (53, 57, 60), (48, 52, 55)]
calm = [(L[2]["s"]-.15, L[2]["e"]+.35), (L[8]["s"]-.3, L[8]["e"])]
i = 0; t = 0.
while t < D-.9:
    c = ch[(i//16) % 4]; hush = any(a <= t < z for a, z in calm)
    if not hush:
        lay(t, string(c[[0, 1, 2, 1][i % 4]]+12+(12 if i % 8 > 5 else 0), .24), .13)
        if i % 8 == 0: lay(t, timp(c[0]-12), .32)
        if i % 8 in (5, 6): lay(t, timp(c[0]-12, .4), .13)
        if i % 16 == 0: lay(t, pad([c[0], c[1], c[2], c[0]+12], b*16+.3), .16)
    elif i % 4 == 0: lay(t, bell(74, .5), .02)
    if i % 2: q = s(.03); lay(t, np.sin(2*np.pi*2900*q)*np.exp(-q*200), .05)
    i += 1; t += b
for k, m in enumerate((74, 74, 81)): lay(.02+k*.17, bell(m), .13)
for k in range(1, 11):
    a = L[k]["s"]-.15; lay(a-.12, swish(), .07); lay(a, timp(38, .7), .22); lay(a, bell(69 if k % 2 else 74, .9), .06)
lay(L[1]["words"][7][0]+.05, bell(91, .5), .16); q = s(.35); lay(L[1]["words"][7][0]+.05, rng.standard_normal(len(q))*np.exp(-q*22), .08)
lay(9.3, moo(.6), .05); lay(L[7]["e"]+.02, moo(.55), .07)
w = L[9]["words"][6][0]
for k in range(3):
    q = s(.4); lay(w+.1+k*.6, np.sin(2*np.pi*(950+140*np.sign(np.sin(2*np.pi*22*q)))*q)*np.minimum((.4-q)*30, 1), .035)
lay(L[10]["e"]+.1, moo(1.35), .15); lay(L[10]["e"]+.1, timp(38, 1.4), .3)
finish(H, mix*1.25)
