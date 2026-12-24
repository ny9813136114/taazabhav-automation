# A TV horoscope tune: plucked sitar with its buzzing strings, a tanpura drone, one deep bell for every sign, glassy star notes.
# The caller cuts it dead; when the cloth sky drops, birds, wind and a bright, plain strum take over.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45; rng = np.random.default_rng(54); out = np.zeros((D+6)*R)
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1))
W = lambda i, k: L[i]["words"][k][0]
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def sitar(m, d=1.5, bend=0):
    t = T(d); f = hz(m)*2**(bend/12*np.exp(-t*9)); ph = 2*np.pi*np.cumsum(f)/R
    x = sum(np.sin(h*ph+.6*h*np.sin(ph*.5)*np.exp(-t*4))*np.exp(-t*(1.6+.28*h))/h**.75 for h in range(1, 15))
    return np.tanh(x*.8)*np.minimum(t*900, 1)*np.clip((d-t)*8, 0, 1)
def bell(m, d=3.2): t = T(d); return sum(a*np.sin(2*np.pi*hz(m)*r*t)*np.exp(-t*k) for r, a, k in ((1, 1, 1.1), (2.0, .6, 1.6), (2.76, .5, 2.4), (5.4, .25, 5), (.5, .5, .9)))*np.minimum(t*800, 1)*np.clip((d-t)*3, 0, 1)
def glass(m, d=.9): t = T(d); return (np.sin(2*np.pi*hz(m)*t)+.3*np.sin(6*np.pi*hz(m)*t)*np.exp(-t*12))*np.exp(-t*5)*np.minimum(t*500, 1)
def tan(m, d=3.4): t = T(d); return sum(np.sin(2*np.pi*hz(m)*h*t)/h**.8*np.exp(-t*.5)*(.5+.5*np.sin(2*np.pi*(.35+.13*h)*t+h)) for h in range(1, 11))*np.minimum(t*9, 1)*np.clip((d-t)*1.5, 0, 1)
CUT, FALL, TOOL = L[8]["s"]-.1, W(9, 2)-.75, L[10]["s"]-.15
i = 0
while i*.85 < CUT-.6: add(i*.85, tan([43, 48, 48, 36][i % 4], min(3.4, CUT-i*.85)), .034); i += 1
signs = [0, L[2]["s"]-.35, L[4]["s"]-.35, L[6]["s"]-.35]
scale = [60, 61, 64, 65, 67, 68, 71, 72, 73, 76]
runs = ([0, 2, 4, 6, 7], [7, 5, 4, 2, 4], [2, 4, 5, 7, 8], [9, 7, 6, 4, 2])
for k, s in enumerate(signs):
    add(s+.02, bell(48+[0, 5, 7, 0][k]), .13)
    for j, n in enumerate(runs[k]): add(s+.12+j*.12, sitar(scale[n], 1.4, 1 if j == 4 else 0), .10)
    for j in range(11): add(s+j*.1, glass(84+[0, 4, 7, 11, 12][j % 5]), .022)
    e = (signs+[CUT])[k+1]; j = 0; t = s+2.0
    while t < e-.5: add(t, sitar(scale[[4, 3, 1, 0, 2, 4, 6, 7, 5, 4, 2, 1][(j+3*k) % 12]], 1.2, 1 if j % 3 == 2 else 0), .06); t += [.5, .25, .25, .75][j % 4]; j += 1
# what the stars act out
a = L[1]["s"]-.1; d = signs[1]-a; n = noise(d, 26); t = T(d); add(a, n*(.5+.5*np.sin(2*np.pi*.45*t-1))*np.clip(t*2, 0, 1)*np.clip((d-t)*2, 0, 1), .06)
add(W(1, 7)-.05, sitar(43, 1.4, 9), .16)
for k in range(8): add(W(3, 5)+k*.13, glass(52-k, .25), .05)
for k in range(46): t0 = W(5, 3)+k*.085; add(t0, glass(88+(k*5) % 9, .1), .02)
add(L[7]["s"]-.05, glass(48, .4), .2)
def tweet(f0, f1, d=.13): t = T(d); return np.sin(2*np.pi*np.cumsum(np.linspace(f0, f1, len(t))+260*np.sin(2*np.pi*28*t))/R)*np.sin(np.pi*t/d)
for t0 in (W(7, 5)+.75, W(7, 5)+.95, W(7, 5)+1.6): add(t0, tweet(2600, 3700), .07)
# the caller: ring, silence. The host's one guilty pluck. The cloth falls.
for k in range(2): t = T(.09); add(CUT-.27+k*.13, np.sign(np.sin(2*np.pi*480*t))*np.exp(-t*8), .05)
add(L[9]["s"]-.35, sitar(49, .9, -3), .12)
t = T(1.1); add(FALL, noise(1.1, 14)*np.sin(np.pi*t/1.1)**1.5, .22); add(FALL+.95, np.sin(2*np.pi*(60*T(.4)))*np.exp(-T(.4)*9), .45)
for k, m in enumerate((48, 55, 60, 64, 67, 72)): add(W(9, 4)-.08+k*.03, sitar(m, 2.2), .09)
add(W(9, 4)-.05, bell(60), .08)
n = noise(D-FALL, 40); add(FALL+.4, n*(.6+.4*np.sin(np.arange(len(n))/R*1.3)), .014)
for k in range(11): add(FALL+1.2+k*.83+.2*rng.random(), tweet(2300+600*rng.random(), 3300), .028)
t = TOOL; j = 0
while t < D-1.6:
    add(t, sitar([48, 60, 64, 67, 72, 67, 64, 60, 53, 60, 65, 69, 55, 62, 67, 71][j % 16], 1.0), .075 if j % 8 else .12); t += .22; j += 1
for k in range(8): add(TOOL+.5+k*.13, glass(76+[0, 2, 4, 7, 9, 12, 14, 16][k], .5), .05)
for k, m in enumerate((48, 60, 64, 67, 72, 76)): add(D-1.55+k*.05, sitar(m, 1.6), .09)
finish(H, np.tanh(out*1.5)[:D*R], music_level=1.0, duck=.55)
