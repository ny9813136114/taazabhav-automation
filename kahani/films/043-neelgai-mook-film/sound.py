# The cinema pianist: a slightly out-of-tune upright, a striding left hand, and a joke on the keys for every joke on the screen. No voice in this film.
import re, wave
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 36; rng = np.random.default_rng(43); out = np.zeros((D+4)*R)
C = eval(re.search(r"const C = (\[.*?\])", (H/"scene.js").read_text(encoding="utf-8")).group(1))
(H/"voice.js").write_text("const LINES=[];\nconst VOICE="+str([0.0]*(D*24))+";\n", encoding="utf-8")
w = wave.open(str(H/"voice.wav"), "wb"); w.setparams((1, 2, R, 0, "NONE", "")); w.writeframes(np.zeros(D*R, "<i2").tobytes()); w.close()
def add(t, x, v=1): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:max(0, len(out)-i)]
def key(m, d=.5, v=1.):
    t = np.arange(int((d+.25)*R))/R; f = 440*2**((m-69)/12); x = 0
    for det in (-.0022, .0026):
        x = x+sum(np.sin(2*np.pi*f*(1+det)*k*(1+.0004*k*k)*t+k)*np.exp(-t*(2.2+k*1.5+f/500))/k**1.15 for k in range(1, 9) if f*k < 12000)
    x += rng.normal(size=len(t))*np.exp(-t*170)*.5
    return x*v*np.minimum(t*700, 1)*np.clip((d+.25-t)*9, 0, 1)*.09
N = {n: i for i, n in enumerate("C Db D Eb E F Gb G Ab A Bb B".split())}
def m(s): return N[s[:-1]]+12*(int(s[-1])+1)
def stride(a, b, prog, beat, v=.8, q=0):       # boom-chick
    t, i = a, 0
    while t < b-.05:
        root, th, fi = prog[(i//4) % len(prog)]; r = root+(7 if i % 4 == 2 else 0)-12
        if i % 2 == 0: add(t, key(r, beat*.8), v); add(t, key(r-12, beat*.8), v*.8)
        else:
            for n in (root+12, root+12+th, root+12+fi): add(t, key(n+q, beat*.45), v*.5)
        t += beat; i += 1
def tune(a, b, notes, beat, v=1, up=0):
    t, i, L = a, 0, notes.split()
    while t < b-.05:
        n, d = L[i % len(L)].split(":"); d = float(d)*beat; i += 1
        if n != "-": add(t, key(m(n)+up, d*.85), v); add(t, key(m(n)+up+12, d*.7), v*.35)
        t += d
def run(t, a, b, d, v=.8):                       # a slide over the keys
    ns = [n for n in range(min(a, b), max(a, b)+1) if n % 12 in (0, 2, 4, 5, 7, 9, 11)]; ns = ns if b > a else ns[::-1]
    for i, n in enumerate(ns): add(t+d*i/len(ns), key(n, .18), v)
def chord(t, ns, d=.7, v=.9):
    for n in ns: add(t, key(n, d), v)
def boom(t, v=1): x = np.arange(int(.35*R))/R; add(t, np.sin(2*np.pi*(95*x-60*x*x))*np.exp(-x*13), .5*v)
c, f, g, am, d7 = 48, 53, 55, 57, 50
I, IV, V, VI, II = (c, 4, 7), (f, 4, 7), (g-12, 4, 10), (am-12, 3, 7), (d7, 4, 10); be = .15
RAG = "E5:1 G5:1 C6:2 A5:1 G5:2 E5:1 D5:1 E5:1 G5:2 E5:1 C5:1 D5:2 F5:1 A5:1 D6:2 B5:1 A5:2 F5:1 E5:1 D5:1 B4:2 G4:1 A4:1 B4:2"
MIN = "G5:3 E5:1 D5:2 E5:2 G5:3 A5:1 G5:4 F5:3 D5:1 C5:2 D5:2 F5:3 G5:1 E5:4"
# 1 the guest dines: a polite, tiptoe minuet; the farmer's chase is always ragtime
run(0, 48, 84, .42, .9); stride(.5, C[0]-.15, [I, I, V, I], .3, .75); tune(.5, C[0]-.15, MIN, .15, .95)
for i, (a, b) in enumerate(((C[0], C[1]), (C[2], C[3]), (C[4], C[5]))):
    chord(a, (48, 60, 64, 67, 72)); chord(a+.3, (48, 61, 66, 70, 75), .3); chord(a+.6, (43, 59, 65, 67, 71+i*2, 79), .6); run(b-.24, 72, 96, .22, .7)
A = C[1]; stride(A, A+1.1, [I, V], be); tune(A, A+1.1, RAG, be); boom(A+.7)
stride(A+1.1, A+2.2, [VI], .26, .6); tune(A+1.1, A+2.2, "A4:2 C5:2 E5:2 C5:2", .13, .8); chord(A+2.25, (57, 60, 64), .3); chord(A+2.5, (55, 59, 65, 74), .3); run(A+2.78, 60, 91, .4, .9); chord(A+3.25, (48, 64, 67, 72, 84), .6, 1); chord(A+3.6, (47, 53, 56, 62), .3, .7)
A = C[3]                                          # the thali beats time and the guest waltzes to it
stride(A, A+2.7, [I, IV, V, I], be, .7); tune(A, A+2.7, "C6:2 B5:1 C6:1 E6:2 C6:2 A5:2 G5:1 A5:1 C6:4 B5:2 A5:1 B5:1 D6:2 B5:2 C6:2 E6:2 G5:4", be, 1)
for i in range(18):
    x = np.arange(int(.3*R))/R; add(A+.02+i*.15, sum(np.sin(2*np.pi*q*x) for q in (1130, 1790, 2710, 3890))*np.exp(-x*15), .05)
run(A+2.75, 84, 40, .55, .9); boom(A+3.3); chord(A+3.35, (36, 48, 51, 54), .5, 1)
A = C[5]                                          # tiptoe, lick, lick, lick, hat
for i in range(13): add(A+i*.15, key((60, 63, 66, 63)[i % 4]-12*(i % 2), .1), .95)
chord(A+2.0, (48, 60, 67, 76), .4)
for k in range(1):
    x = np.arange(int(.32*R))/R; add(A+2.78+k*.9, np.sin(2*np.pi*(330*x+900*x*x))*np.sin(np.pi*x/.32), .22); run(A+2.8+k*.9, 60, 88, .3, .7)
chord(A+3.68, (48, 64, 67, 72, 84), .6, 1); chord(A+4.0, (43, 59, 65, 79), .3, .8)
A = C[6]; stride(A, C[7]-.3, [I, VI, II, V], .3, .75); tune(A, C[7]-.25, "G5:4 E5:2 G5:2 C6:4 B5:2 A5:2", .15, 1); run(C[7]-.28, 60, 84, .26, .8)
A = C[7]; stride(A, C[9], [I, I, V, V, V, V, I, VI, II, V], be, .8); tune(A, C[9], RAG, be, 1.05)
for i in range(9): add(A+.1+i*.155, key(72+2*i, .12), .7); boom(A+.12+i*.155, .55)
for i in range(8): add(C[8]+.12+i*.11, key(91-2*i, .1), .7)
chord(C[8]+2.2, (54, 60, 66), .35, .9)
A = C[9]; stride(A, C[10]-.2, [I, IV, V, I], .24, .75); tune(A, C[10]-.2, MIN, .12, 1, 5)
A = C[10]                                         # The End: hammer the final cadence, then eat it
for i, ns in enumerate(((43, 55, 59, 65, 79), (43, 55, 59, 65, 77), (48, 60, 64, 72, 84))): chord(A+i*.24, ns, .5 if i < 2 else .8, 1)
for b in (1.15, 1.75, 2.35):
    x = np.arange(int(.12*R))/R; add(A+b-.03, np.convolve(rng.normal(size=len(x)), np.ones(5)/2.2, "same")*np.exp(-x*32), .5); add(A+b+.1, np.convolve(rng.normal(size=len(x)), np.ones(5)/2.2, "same")*np.exp(-x*45), .3); add(A+b, key(40, .25), 1); add(A+b+.02, key(41, .25), .8)
for i, n in enumerate((67, 72, 76, 79)): add(A+2.75+i*.13, key(n+12, .4), .9)
chord(A+3.35, (36, 48, 60, 64, 67, 84), .6, 1.1)
# the projector
t = np.arange(len(out))/R; out += np.convolve(rng.normal(size=len(out)), np.ones(9)/3, "same")*(.35+.65*(np.sin(2*np.pi*15*t) > .7))*.007
out = np.tanh(out*1.5)
finish(H, out[:D*R], music_level=1.0, duck=0)
