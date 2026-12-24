# Katha at the temple steps: conch calls, a mridang that speeds up as the rings turn, stone grinding on stone, finger cymbals, doors of heavy wood.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(23); out = np.zeros((D+5)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def conch(d, f0=311):   # breath, a slide up into the note, slow beating of strong low partials
    t = T(d); f = f0*(1-.16*np.exp(-t*5))*(1+.006*np.sin(2*np.pi*4.6*t)); ph = 2*np.pi*np.cumsum(f)/R
    x = sum(a*np.sin(k*ph+k) for k, a in ((1, 1), (2, .62), (3, .34), (4, .12), (5, .08)))+noise(d, 24)*.12
    return x*np.minimum(t*3.2, 1)*np.clip((d-t)*2.6, 0, 1)
def tham(v=1): t = T(.55); return v*np.sin(2*np.pi*(86*t+1.6*(1-np.exp(-t*30))))*np.exp(-t*7.5)           # left head, wheat-paste bass
def nam(f=392): t = T(.22); return (np.sin(2*np.pi*f*t)+.55*np.sin(2*np.pi*2*f*t)+.3*np.sin(2*np.pi*3.01*f*t))*np.exp(-t*24)+.2*noise(.22, 2)*np.exp(-t*120)
def ta(): t = T(.07); return noise(.07, 5)*np.exp(-t*70)
def cym(d=1.3): t = T(d); return (np.sin(2*np.pi*2637*t)+np.sin(2*np.pi*2655*t)+.5*np.sin(2*np.pi*5290*t))*np.exp(-t*3.6)
def grind(d): t = T(d); return noise(d, 90)*(.6+.4*np.sin(2*np.pi*3.1*t))*np.minimum(t*2, 1)*np.clip((d-t)*2, 0, 1)
def thud(): t = T(.7); return np.sin(2*np.pi*(58*t+2.2*(1-np.exp(-t*20))))*np.exp(-t*6)+.6*noise(.7, 14)*np.exp(-t*26)
# low drone, two open strings that breathe
t = T(D); add(0, sum(np.sin(2*np.pi*f*t+f)*a for f, a in ((77.8, 1), (116.6, .7), (155.6, .45), (233.3, .2)))*(.75+.25*np.sin(2*np.pi*.11*t)), .02)
pat = ["B.nt n.tB n.nt BtnT", "Bnnt BnnB tnnt BnTT"]
turn, mother, out_, ask, end = L[2]["s"], L[3]["s"]-.1, L[7]["s"]-.1, L[8]["s"]-.15, L[10]["s"]-.15
x, n = .2, 0
while x < D-1.2:
    st = .2 if x < turn else max(.118, .2-.0165*(x-turn)) if x < mother else .24 if x < L[5]["s"] else .185 if x < out_ else .135 if x < ask else .27 if x < end else .16
    c = pat[(n//16) % 2].replace(" ", "")[n % 16]; soft = mother <= x < L[5]["s"] or ask <= x < end
    v = .55 if soft else 1
    if c == "B": add(x, tham(), .26*v); add(x, nam(), .035*v)
    elif c == "n": add(x, nam(), .05*v)
    elif c == "T": add(x, nam(466), .06*v)
    elif c == "t": add(x, ta(), .07*v)
    if n % 16 == 0: add(x, cym(), .014)
    x += st; n += 1
add(.0, conch(2.3), .075); add(L[7]["s"]-.2, conch(2.6, 349), .08); add(end+.1, conch(1.4), .05); add(D-3.0, conch(2.6, 349), .07)
add(0, grind(6), .05); add(turn, grind(mother-turn), .085); add(14.4, grind(5), .03); add(21.4, grind(1.1), .09); add(28.1, grind(1.1), .11); add(38, grind(1), .1)
for a in (turn+.02, turn+.3, turn+.55, 22.4, 29.0, 29.2, 39.0): add(a, thud(), .3)
for k in range(6): add(W(6, "तीन")+.35+k*.1, cym(.5), .03)
for a in (W(5, "तीन")-.1, W(6, "सिर्फ़"), 38.75): add(a, cym(1.8), .045)
add(W(8, "निकल"), conch(1.0, 196), .05); add(W(9, "डूबेगी")+.35, thud(), .3)
finish(H, out[:D*R], music_level=.92, duck=.5)
