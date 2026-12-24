# The music itself is played backwards (flute, plucks and drum turned round, swelling into each hit) until the film stops;
# then the same tune runs forwards. The first words are heard reversed too.
import json, re, wave
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 43
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(58)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
STOP, FWD = W(3, "यहीं")+.1, L[4]["s"]-.1
def add(o, t, x, v): i = max(0, int(t*R)); o[i:i+len(x)] += (x*v)[:len(o)-i]
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
sa = 293.66; N = dict(s=1, r=9/8, g=5/4, p=1.5, d=5/3, S=2, R=9/4, G=5/2)
def flute(f, d): t = T(d); v = 1+.007*np.sin(2*np.pi*5.3*t)*np.minimum(t*3, 1); ph = 2*np.pi*np.cumsum(f*v)/R; e = np.minimum(t*14, 1)*np.clip((d-t)*6, 0, 1)*np.exp(-t*.5); return (np.sin(ph)+.28*np.sin(2*ph)+.1*np.sin(3*ph)+.05*noise(d, 5))*e
def dha(): t = T(.5); return np.sin(2*np.pi*(78*t+14*(1-np.exp(-t*30))/3))*np.exp(-t*8)+.35*np.sin(2*np.pi*310*t)*np.exp(-t*26)
def na(): t = T(.22); return (np.sin(2*np.pi*430*t)+.6*np.sin(2*np.pi*655*t))*np.exp(-t*24)
def ek(f, d=.9): t = T(d); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(3+k*1.6))/k for k in range(1, 7))
be = .3; mel = "s2g2p3d1 p2g2r4 g2p2d2S2 d2p2g4 S2d2p2g2 r2g2p4 d2p2g2r2 s4-4".replace(" ", "")
def song(dur, shift=0):
    o = np.zeros(int((dur+2)*R)); t = 0.; seq = re.findall(r"([srgpdSRG-])(\d)", mel); i = shift
    while t < dur-.3:
        c, n = seq[i % len(seq)]; d = int(n)*be; i += 1
        if c != "-": add(o, t, flute(sa*2*N[c], d*.96), .095)
        t += d
    for k in range(int(dur/be)):
        q = k % 8
        if q in (0, 3, 6): add(o, k*be, dha(), .30 if q else .38)
        if q in (2, 4, 5, 7): add(o, k*be, na(), .085)
        if q % 2 == 0: add(o, k*be, ek(sa*[1, 1.5, 1, 1.25][q//2]), .045)
    return o[:int(dur*R)]
out = np.zeros((D+3)*R)
back = song(STOP)[::-1].copy(); back[:2000] *= np.linspace(0, 1, 2000); add(out, 0, back, 1)
# fire crackle, backwards as well, dying out with the match
cr = noise(STOP, 3)*(rng.random(int(STOP*R)//500+1).repeat(500)[:int(STOP*R)] > .955)*np.linspace(.9, .15, int(STOP*R)); add(out, 0, cr, .06)
add(out, 0, noise(STOP, 60)*np.linspace(1, .1, int(STOP*R))*(.7+.3*np.sin(2*np.pi*.6*T(STOP))), .035)
w = wave.open(str(H/"voice.wav")); v = np.frombuffer(w.readframes(w.getnframes()), "<i2")/32768
x = v[int(W(0, "यह")*R):int(L[0]["e"]*R)][::-1]; x = np.interp(np.arange(0, len(x), 1.08), np.arange(len(x)), x); add(out, .05, x, 1.9)
for l in L[1:4]: t = T(.35); add(out, l["s"]-.3, noise(.35, 9)*(t/.35)**3, .10)        # each block turning over
t = T(.55); f = 700*np.exp(-t*5)+40; add(out, STOP-.05, np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*3), .22); add(out, STOP+.2, dha(), .5)   # the tape stops
for c in (0, .12): add(out, FWD-.28+c, na(), .2)
add(out, FWD, song(D-FWD, 0), 1)
for a in (W(4, "या")-.3, L[5]["s"]-.3, W(5, "पाँच")-.3, L[6]["s"]-.3): t = T(.6); add(out, a, noise(.6, 25)*np.sin(np.pi*t/.6), .11)     # the ink roller
for a in (W(5, "आधी")-.3, W(5, "किराया")-.15, W(6, "यहाँ")-.1): add(out, a+.05, dha(), .5)
finish(H, out[:D*R], music_level=.95, duck=.5)
