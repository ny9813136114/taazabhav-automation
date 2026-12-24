# Bus-stand band: dhol (bass skin + stick skin), a bulb horn, a multi-tone pressure horn, shehnai-like reed tune, engine rattle.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45; L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1))
rng = np.random.default_rng(15); O = np.zeros((D+3)*R)
def at(t, x, v):
    if t < 0: return
    i = int(t*R); x = x[:max(0, len(O)-i)]; O[i:i+len(x)] += x*v
A = lambda d: np.arange(int(d*R))/R
N = lambda m: 440*2**((m-69)/12)
smooth = lambda x, k: np.convolve(x, np.ones(k)/k, "same")
def dha(d=.42): t = A(d); f = 62+58*np.exp(-t*26); return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*8)+.25*smooth(rng.standard_normal(len(t)), 5)*np.exp(-t*70)
def ghe(d=.38): t = A(d); f = 70+46*t/d; return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*9)*np.minimum(t*90, 1)
def ta(d=.12): t = A(d); return (np.sin(2*np.pi*430*t)+.6*np.sin(2*np.pi*705*t))*np.exp(-t*42)+.6*rng.standard_normal(len(t))*np.exp(-t*110)
def reed(m, d, bend=0): t = A(d); f = N(m)*2**(bend*np.exp(-t*16)/12)*(1+.006*np.sin(2*np.pi*5.6*t)*np.minimum(t*4, 1)); q = 2*np.pi*np.cumsum(f)/R; return sum(a*np.sin(k*q) for k, a in ((1, .6), (2, 1), (3, .7), (4, .45), (5, .3), (6, .16)))/2*np.minimum(t*35, 1)*np.minimum((d-t)*22, 1)
def bhonpu(d=.32, f0=265): t = A(d); f = f0*(1+.16*np.sin(np.pi*np.minimum(t/d, 1))); q = 2*np.pi*np.cumsum(f)/R; return np.tanh(2.6*np.sin(q)+1.2*np.sin(2*q))*np.minimum(t*30, 1)*np.minimum((d-t)*18, 1)
def press(ms, d): t = A(d); return sum(np.tanh(2*np.sin(2*np.pi*N(m)*t)) for m in ms)/len(ms)*np.minimum(t*50, 1)*np.minimum((d-t)*25, 1)
def cluck(): t = A(.09); return np.sin(2*np.pi*np.cumsum(900-3800*t)/R)*np.exp(-t*30)
b = 60/104/4
pat = "D.tDtG.tD.tDG.tt"; tune = [67, 0, 70, 72, 0, 74, 72, 70, 67, 0, 65, 67, 70, 0, 67, 0, 74, 0, 75, 74, 0, 72, 70, 72, 70, 67, 65, 0, 67, 0, 0, 0]
stops = [(st+.05, en) for st, en in ((L[2]["s"], L[2]["e"]), (L[4]["s"], L[4]["e"]), (L[7]["s"], L[7]["e"]))]
i = 0; t = 0.
while t < D-.8:
    hush = any(a <= t < z for a, z in stops); ch = pat[i % 16]; sw = b*.12*(i % 2)
    if not hush:
        if ch == "D": at(t+sw, dha(), .42)
        if ch == "G": at(t+sw, ghe(), .34)
        if ch in "tD": at(t+sw, ta(), .075 if ch == "t" else .05)
        m = tune[(i//2) % 32] if i % 2 == 0 else 0
        talk = any(l["s"] <= t <= l["e"] for l in L)
        if m: at(t, reed(m, b*2.1, -1 if i % 8 == 0 else 0), .055 if talk else .11)
        if i % 4 == 2: at(t+sw, smooth(rng.standard_normal(int(.03*R)), 2)*np.exp(-A(.03)*120), .1)
    elif i % 8 == 0: at(t, ta(), .07)
    i += 1; t += b
q = np.arange(len(O))/R; idle = smooth(rng.standard_normal(len(O)), 60)*(.6+.4*np.sign(np.sin(2*np.pi*13*q))); O += idle*.10*(q < L[10]["e"])
for k in range(4): at(.02+k*.13, press([70, 74, 77] if k % 2 else [67, 71, 74], .12), .13)
for a in (L[1]["e"]+.02, 20.12, 23.95, 27.92): at(a, bhonpu(.17), .13); at(a+.2, bhonpu(.24, 300), .13)
for a in (20.0, 23.85, 27.78):
    x = A(.4); at(a, np.sin(2*np.pi*np.cumsum(420+900*x)/R)*np.minimum((.4-x)*20, 1)*np.minimum(x*30, 1), .05); at(a+.38, dha(.3), .3)
for a in (1.3, 1.5, 4.9, 11.0, 18.5, 35.15, 36.9, 37.1): at(a, cluck(), .07)
w = L[7]["words"][5][0]; x = A(1.1); at(w, np.sin(2*np.pi*np.cumsum(520*np.exp(-x*1.5))/R)*np.minimum((1.1-x)*6, 1), .07)
for k in range(3): at(L[8]["words"][5][0]+k*.4, reed(74+k*2+(k == 2), .22), .12)
for k in range(5): at(L[9]["e"]+.05+k*.085, press([67+k*2, 71+k*2, 74+k*2], .08), .11)
e = L[10]["e"]+.08
for k, m in enumerate((67, 70, 72, 74)): at(e+k*.11, reed(m, .16), .13)
at(e+.46, press([67, 71, 74, 79], .5), .16)
for k in (0, .11, .22, .33, .46, .72, .85): at(e+k, dha(), .45); at(e+k, ta(), .1)
finish(H, O*1.15)
