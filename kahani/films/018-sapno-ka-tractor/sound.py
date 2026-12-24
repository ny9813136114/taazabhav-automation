# A seventies love theme: a wall of violins, santoor ripples, a bansuri and a lazy dholak in keherwa. The villain gets brass and thunder; two flowers get a bell.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(18); out = np.zeros((D+6)*R)
W = lambda i, w, k=0: [x[0] for x in L[i]["words"] if w in x[1]][k]
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def low(x, k): return np.convolve(x, np.ones(k)/k, "same")
def strings(m, d, a=.35):      # five players who never quite agree
    t = T(d); x = np.zeros(len(t))
    for j in range(5):
        f = hz(m)*(1+rng.normal()*.0025)*(1+.0055*np.sin(2*np.pi*(5+j*.23)*t+j)*np.minimum(t*2, 1)); x += 2*((np.cumsum(f)/R+j*.2) % 1)-1
    return low(low(x/5, 7), 5)*np.minimum(t/a, 1)*np.minimum((d-t)/.3, 1)
def santoor(m, d=1.5): t = T(d); f = hz(m); return sum(np.sin(2*np.pi*f*k*(1+e)*t)*np.exp(-t*(3+k*1.6))/k for k in (1, 2, 3, 5) for e in (0, .0018))*.5*np.minimum(t*900, 1)*np.minimum((d-t)*20, 1)
def flute(ms, b):              # one breath, gliding from note to note
    f = np.concatenate([np.full(int(q*b*R), hz(m)) for m, q in ms]); k = int(.07*R); f = np.convolve(np.pad(f, k, "edge"), np.ones(k)/k, "same")[k:-k]; t = np.arange(len(f))/R; d = len(f)/R
    ph = 2*np.pi*np.cumsum(f*(1+.007*np.sin(2*np.pi*5.2*t)*np.minimum(t, 1)))/R; br = low(rng.normal(size=len(f)), 4)*.10
    return (np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+br)*np.minimum(t*9, 1)*np.minimum((d-t)*6, 1)
def dho(lo): t = T(.42); return np.sin(2*np.pi*np.cumsum((70 if lo else 210)+(75*np.exp(-t*18) if lo else 40*np.exp(-t*50)))/R)*np.exp(-t*(8 if lo else 22))+low(rng.normal(size=len(t)), 3)*np.exp(-t*90)*.5
def brass(ms, d): t = T(d); return sum(np.sin(2*np.pi*hz(m)*k*t)/k**.7*np.minimum(t*(30/k**.4), 1) for m in ms for k in range(1, 9))*np.exp(-t*1.5)*np.minimum((d-t)*10, 1)/len(ms)
def thunder(d=2.6): t = T(d); x = low(low(rng.normal(size=len(t)), 90), 60)*28; return (x+np.sin(2*np.pi*46*t)*.5)*np.exp(-t*1.6)*(1+.6*np.sin(2*np.pi*7*t+3*np.sin(5*t)))
b = .36; vil = (L[4]["s"]-.3, L[5]["s"]-.35); flo = (L[3]["e"]+.05, L[4]["s"]-.3); gasp = (L[8]["s"]-.12, L[9]["s"]-.35)
love = lambda t: not any(a <= t < z for a, z in (vil, flo, gasp))
CH = [(57, 60, 64), (55, 59, 62), (53, 57, 60), (52, 56, 59)]          # Am G F E: the sunset chords
for i in range(int((D-1.5)/b)):
    t = i*b; q = i % 8; bar = (i//8) % 4
    if not love(t): continue
    if q == 0: [add(t, strings(m+(12 if j == 2 else 0), b*8.3), .05) for j, m in enumerate(CH[bar])]; add(t, strings(CH[bar][0]-12, b*8.2, .15), .06)
    if q in (0, 3, 6): add(t, dho(True), .17 if q == 0 else .1)
    if q in (1, 2, 4, 5, 7): add(t, dho(False), .05)
    m = (CH[bar]+tuple(x+12 for x in CH[bar]))[[0, 2, 3, 5, 4, 3, 2, 1][q]]+12; add(t, santoor(m), .045); add(t+b/2, santoor(m), .022)
A = [(76, 2), (77, 1), (76, 1), (74, 1), (72, 1), (71, 1), (69, 3)]; C = [(72, 1), (74, 1), (76, 2), (81, 2), (79, 1), (77, 1), (76, 3)]
for t, ph in ((.1, A), (L[1]["e"]-3.3, C), (L[2]["e"]-1.4, A[:4]), (L[5]["s"]+.4, C), (L[6]["s"]+.2, A), (L[9]["s"]-.1, C)): add(t, flute(ph, b), .055)
for t in (W(0, "किसान")-.2, W(0, "ट्रैक्टर")-.2): [add(t+j*.045, santoor(m), .05) for j, m in enumerate((69, 72, 76, 81, 84, 88))]
add(W(0, "किस्त")-.15, brass((45, 52, 57, 60), 1.4), .13)
# two flowers: everything stops, a shimmer, one shy bell
[add(flo[0]+.1+j*.06, santoor(m, 2), .035) for j, m in enumerate((69, 71, 72, 76, 77, 81, 83, 84, 88, 89, 93))]; t = T(1.8); add(flo[0]+1.05, sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f, k in ((1760, 2.5), (2637, 4), (4700, 7)))*.5, .09)
# interest enters
add(vil[0], thunder(), .32); add(vil[0], brass((38, 45, 50, 53), 1.8), .17)
for j in range(int((vil[1]-vil[0]-1.4)/.42)): t0 = vil[0]+1.4+j*.42; add(t0, brass((38+(j % 4 == 3), 45), .4), .07); add(t0, dho(True), .15)
[add(vil[0]+.6+j*.9, strings(74+j % 2, 1., .1), .022) for j in range(5)]
for j in range(9): add(W(4, "ढाई")-.55+j*.11, santoor(84+j, .5), .05)
[add(W(5, "सत्तर")-.1+j*.06, santoor(m), .06) for j, m in enumerate((76, 81, 84, 88))]
# shock: three stings, as the camera would have zoomed
[add(gasp[0]+j*.42, brass((44+j*3, 50+j*3, 56+j*3), .7), .15) for j in range(3)]; t = T(.5); add(gasp[0], (np.sin(2*np.pi*(1500-2100*t)*t))*np.exp(-t*5), .05)
[add(L[9]["e"]+.2+j*.07, santoor(m, 2), .06) for j, m in enumerate((69, 72, 76, 81, 84, 88))]; [add(L[9]["e"]+.1, strings(m, 2.1), .055) for m in (57, 64, 69, 73)]
finish(H, out[:D*R], music_level=.95, duck=.5)
