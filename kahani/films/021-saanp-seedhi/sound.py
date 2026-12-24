# The music is a game table: dice shaken in a cup, wood taps, coins, a khanjari and a plucked bass; the snake brings a been.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 45
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(21); out = np.zeros((D+4)*R)
T = lambda d: np.arange(int(d*R))/R
hz = lambda m: 440*2**((m-69)/12)
def add(t, x, v): i = int(max(t, 0)*R); out[i:i+len(x)] += (x*v)[:len(out)-i]
def low(x, f):
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1/R); return np.fft.irfft(X/(1+(q/f)**4), len(x))
def tok(f=900, k=60): t = T(.12); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.71*t))*np.exp(-t*k)
def skin(f=95): t = T(.32); return np.sin(2*np.pi*(f*t+2.2*(1-np.exp(-t*38))))*np.exp(-t*12)
def jingle(): t = T(.14); return sum(np.sin(2*np.pi*f*t) for f in (5200, 6830, 8110, 9470))/4*np.exp(-t*32)
def cup(n=6, d=.2): x = np.zeros(int((d+.15)*R)); [x.__setitem__(slice(i, i+2646), x[i:i+2646]+tok(rng.uniform(1500, 2900), 95)[:2646]*rng.uniform(.4, 1)) for i in (rng.uniform(0, d, n)*R).astype(int)]; return x
def pluck(m, d=.4): t = T(d); f = hz(m); return sum(np.sin(2*np.pi*f*k*t)/k**1.3*np.exp(-t*(5+3*k)) for k in range(1, 7))
def been(ms, step): # the snake charmer's pipe: a reed that bends from note to note, over a drone
    n = np.repeat([hz(m) for m in ms], int(step*R)); k = int(.05*R); f = np.convolve(np.pad(n, (k, k), "edge"), np.ones(k)/k, "same")[k:-k]; t = np.arange(len(f))/R
    ph = 2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*6.4*t)))/R; x = sum(np.sin(ph*j)/j*(1 if j % 2 else .45) for j in range(1, 9))+.35*sum(np.sin(2*np.pi*hz(57)*j*t)/j for j in range(1, 6))
    return x*np.minimum(t*20, 1)*np.minimum((t[-1]-t)*12, 1)
W = lambda i, w: next((x[0] for x in L[i]["words"] if w in x[1]), L[i]["s"])
S = lambda i: L[i]["s"]
b = 60/112/2; bass = [45, 0, 45, 48, 0, 50, 48, 0, 43, 0, 43, 45, 0, 48, 43, 0]
sl1, sl2, up = W(2, "तो")-.05, L[7]["e"]-.35, W(8, "चढ़ो")-.12
for i in range(int((D-.4)/b)):
    t = i*b; k = i % 8
    if S(2)-.1 <= t < sl1 or S(7)-.1 <= t < sl2: # the snake speaks: only a heartbeat
        if k in (0, 1): add(t, skin(70), .32)
        continue
    m = bass[i % 16]+(3 if t > up else 0)
    if bass[i % 16]: add(t, pluck(m), .17)
    if k in (0, 3, 6): add(t, skin(), .3)
    if k in (2, 5, 7): add(t, tok(1150), .09)
    if k in (2, 6): add(t, jingle(), .10)
    if i % 2: add(t, cup(2, .05), .045)
    if t > up and k % 2 == 0: add(t, pluck([69, 72, 74, 76, 79, 76, 74, 72][i//2 % 8]+(0 if i//16 % 2 else 12), .5), .06)
phr = [69, 70, 73, 74, 73, 70, 69, 69]
add(0, been(phr+[70, 73, 74, 76, 74, 73], .15), .045)
for i in (2, 7): add(S(i)-.15, been(phr, .16), .028)
add(S(9)-.1, been([74, 73, 70, 69, 68, 66, 64, 62], .22), .036)
for a in (S(1)-.75, S(6)-.9, W(8, "फिर")-1.15, S(10)+.2):
    add(a-.35, cup(12, .35), .16)
    for j in range(4): add(a+.08+j*.17, tok(1500-j*140, 45), .3-j*.05)
for j in range(6): add(S(1)+1.05+(j+1)*.3, tok(620+j*70, 40), .24)
for j in range(2): add(S(6)-.1+(j+1)*.3, tok(620+j*70, 40), .24)
for j in range(2): add(W(8, "फिर")-.3+(j+1)*.24, tok(700+j*90, 40), .24)
for j in range(8): add(S(9)+.25+(j+1)*.24, tok(700+j*60, 40), .15)
for a in (sl1, sl2):
    t = T(.95); f = 1500*(.16)**(t/.95); add(a, np.sin(2*np.pi*np.cumsum(f*(1+.05*np.sin(2*np.pi*9*t)))/R)*np.minimum((.95-t)*20, 1), .13); add(a+.93, skin(60), .5)
for j in range(11): add(up+j*.09, pluck(60+[0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17][j], .5), .13)
for a in (S(4), S(5), W(6, "आधार")-.2, W(6, "खतौनी")-.2, S(8)+.05):
    t = T(.2); n = rng.normal(size=len(t)); add(a, (n-low(n, 1500))*np.sin(np.pi*t/.2)**2, .07); add(a+.18, tok(420, 50), .16)
for j, m in enumerate([72, 76, 79, 84]): add(W(8, "नाम")+.1+j*.06, pluck(m, .5), .12); add(W(10, "जाँच")-.1+j*.08, pluck(m+2, .7), .13)
finish(H, out[:D*R], music_level=.75, duck=.45)
