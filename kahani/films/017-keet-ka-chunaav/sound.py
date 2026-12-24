# Election morning: a wobbly village brass band (trumpet, tuba, clarinet) and a dhol. Paste slaps, paper rips, a loudspeaker that squeals and a goat.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 47
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(17); out = np.zeros((D+5)*R)
W = lambda i, w, k=0: [x[0] for x in L[i]["words"] if w in x[1]][k]
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def nz(d, k): return np.convolve(rng.normal(size=int(d*R)), np.ones(k)/k**.5, "same")
def brass(m, d, bright=1., vib=5.5):       # partials open up with loudness, like a real horn; slightly out of tune on purpose
    t = T(d); f = hz(m)*(1+rng.normal()*.0035)*(1-.03*np.exp(-t*45)+.004*np.sin(2*np.pi*vib*t)*np.minimum(t*4, 1)); ph = 2*np.pi*np.cumsum(f)/R
    e = np.minimum(t*28, 1)*np.minimum((d-t)*22, 1)*(.75+.25*np.exp(-t*6)); return sum(np.sin(ph*k)*e**(1+k*.35/bright)/k**.75 for k in range(1, 11))*.55
def reed(m, d): t = T(d); ph = 2*np.pi*np.cumsum(hz(m)*(1+.006*np.sin(2*np.pi*6*t)))/R; return sum(np.sin(ph*k)/k for k in (1, 3, 5, 7, 9))*np.minimum(t*40, 1)*np.minimum((d-t)*25, 1)
def dha(): t = T(.34); return np.sin(2*np.pi*np.cumsum(62+60*np.exp(-t*26))/R)*np.exp(-t*9)*1.2+.25*nz(.34, 6)*np.exp(-t*60)
def tak(): t = T(.09); return (np.sin(2*np.pi*430*t)+.6*np.sin(2*np.pi*790*t)+.7*nz(.09, 2))*np.exp(-t*48)
b = .25                                     # half a beat
quiet = [(W(1, "मतलब")-1.0, W(1, "सँभालूँगा")-.05), (L[5]["s"]-.05, W(5, "पहले")-.1), (L[8]["s"]-.1, L[9]["s"]-.1)]
ok = lambda t: not any(a < t < z for a, z in quiet)
A = "67 0 72 72 74 76 74 72 77 0 76 74 72 0 0 0 67 0 71 71 72 74 72 71 74 0 72 71 72 0 0 0".split()
C2 = "76 76 79 0 77 76 74 0 74 74 77 0 76 74 72 0 72 74 76 77 79 0 81 79 77 74 71 74 72 0 72 0".split()
bas = [48, 43, 48, 43, 53, 48, 48, 43, 43, 50, 43, 50, 48, 43, 48, 43]
for i in range(int((D-1)/b)):
    t = i*b
    if not ok(t): continue
    villain = L[4]["s"]-.4 < t < L[5]["s"]-.4; tr = -3 if villain else 0
    q = i % 8
    if q in (0, 3, 4, 6): add(t, dha(), .2 if q in (0, 4) else .11)
    if q in (1, 2, 5, 7): add(t, tak(), .06)
    if q in (2, 7): add(t+b/2, tak(), .035)
    if i % 2 == 0: add(t, brass(bas[i//2 % 16]-12+tr, b*1.5, .6), .055)
    elif i % 2: [add(t, brass(m+tr, b*.5, .7), .011) for m in (60, 63 if villain else 64, 67)]
    m = int((A if (i//32) % 2 == 0 else C2)[i % 32])
    if m: m += tr - (1 if villain and m % 12 == 4 else 0); add(t, brass(m, b*1.15, 1.1), .032); add(t+.008, reed(m+12, b*.9), .009)
def slap(t): y = T(.12); [add(t+j*.17, nz(.12, 12)*np.exp(-y*34), .16) for j in range(4)]; z = T(.45); add(t-.35, nz(.45, 4)*np.sin(np.pi*z/.45)**2, .035)
def rip(t): d = .55; y = T(d); g = (rng.random(len(y)//260+1) ** 2).repeat(260)[:len(y)]; add(t, np.diff(rng.normal(size=len(y)+1))*g*np.minimum(y*30, 1)*(1-y/d)**.6, .34)
for i, k in ((1, .45), (2, .45), (4, .4), (6, .3), (8, .4)): slap(L[i]["s"]-k+.3)
for i, k in ((3, .45), (5, .4), (7, .4)): rip(L[i]["s"]-k)
y = T(.5); add(0, np.sin(2*np.pi*(2350+90*np.sin(2*np.pi*7*y))*y)*np.sin(np.pi*y/.5)**2, .035)       # loudspeaker squeal
def goat(t): d = .75; y = T(d); ph = 2*np.pi*np.cumsum(330-60*y+16*np.sign(np.sin(2*np.pi*11*y)))/R; x = sum(np.sin(ph*k)*np.exp(-((330*k-1100)/900)**2) for k in range(1, 9)); add(t, x*(.6+.4*np.sin(2*np.pi*11*y))*np.sin(np.pi*np.minimum(y/d*1.1, 1))**.6, .075)
goat(W(1, "मतलब")+.45); goat(L[7]["e"]+.02)
y = T(1.7); f = np.minimum(y*3, 1); add(W(3, "छिड़काव"), np.diff(rng.normal(size=len(y)+1))*f*(1-y/1.7), .035)      # the pump
def boing(t): y = T(.35); add(t, np.sin(2*np.pi*(200+500*y)*y)*np.exp(-y*9), .13)
boing(W(1, "मतलब")+.1); boing(W(5, "पलटो")-.2)
for j in range(3): add(W(5, "दोस्त")-.1+j*.13, tak(), .12)
for j in range(4): add(W(5, "दुश्मन")-.1+j*.13, tak(), .12)
for j, m in enumerate((67, 72, 76, 79)): add(L[7]["s"]-.3+j*.1, brass(m, .45, 1.3), .05)
[add(W(7, "जीत")+.0, brass(m, .8, 1.3), .035) for m in (72, 76, 79, 84)]
for j in range(26): add(L[8]["s"]+j*.14, brass(41+(j % 2), .13, .5), .045)                                     # the frightening one walks in
[add(L[9]["e"]+.3+a, brass(m, d, 1.3), .045) for a, m, d in ((0, 79, .18), (.2, 79, .18), (.4, 84, .9), (.4, 76, .9), (.4, 72, .9), (.4, 48, .9))]; add(L[9]["e"]+.7, dha(), .3)
finish(H, out[:D*R], music_level=.95, duck=.52)
