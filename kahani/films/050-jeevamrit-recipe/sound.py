# Kitchen band: spoon on a kadhai, steel bowls that happen to be in tune, fingers on a table, a pinch of seeds in a tin.
# No instrument in it. Plus every pour, plop and paper of the picture. Run from the repo root: PYTHONPATH=. python3 <this file>
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 42
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); S = [l["s"] for l in L]; E = [l["e"] for l in L]
rng = np.random.default_rng(50); out = np.zeros((D+3)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def lp(x, n): return np.convolve(x, np.ones(n)/n, "same")
def noise(d): return rng.normal(size=int(d*R))
def kadhai(o=1): t = T(.5 if o else .12); return (np.sin(2*np.pi*318*t)+.8*np.sin(2*np.pi*497*t)+.6*np.sin(2*np.pi*863*t)+.4*np.sin(2*np.pi*1490*t))*np.exp(-t*(9 if o else 38))+noise(len(t)/R)[:len(t)]*np.exp(-t*220)
def spoon(f=2350): t = T(.22); return (np.sin(2*np.pi*f*t)+.7*np.sin(2*np.pi*f*1.53*t)+.4*np.sin(2*np.pi*f*2.31*t))*np.exp(-t*26)
def katori(m, d=1.1): t = T(d); f = 523.25*2**(m/12); return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.71*t)*np.exp(-t*6)+.2*np.sin(2*np.pi*f*5.1*t)*np.exp(-t*14)+.3*np.sin(2*np.pi*f*1.004*t))*np.exp(-t*4.6)*np.minimum(t*900, 1)
def finger(lo=1): t = T(.16); return np.sin(2*np.pi*((118 if lo else 205)*t+1.4*(1-np.exp(-t*50))))*np.exp(-t*(24 if lo else 36))+.35*lp(noise(.16), 6)*np.exp(-t*120)
def shake(): t = T(.07); return np.diff(noise(.07), prepend=0)*np.sin(np.pi*t/.07)**2
def chutki(): t = T(.09); x = noise(.09); return (x-lp(x, 7))*np.exp(-t*85)+.8*np.sin(2*np.pi*1780*t)*np.exp(-t*90)
def plop(f=210): t = T(.26); return np.sin(2*np.pi*(f*t+f*.9*t*t*2.2))*np.exp(-t*15)*np.minimum(t*200, 1)+.3*lp(noise(.26), 12)*np.exp(-t*30)
def gurgle(d, lo=1.):                     # running water: many small bubbles
    y = lp(noise(d), 7)*.35; t0 = 0.
    while t0 < d-.12: q = T(.05+.05*rng.random()); f = (380+520*rng.random())*lo; b = np.sin(2*np.pi*(f*q+f*3*q*q))*np.sin(np.pi*q/q[-1])**2; i = int(t0*R); y[i:i+len(b)] += b*(.4+.6*rng.random()); t0 += .012+.035*rng.random()
    t = T(d)[:len(y)]; return y*np.minimum(t*8, 1)*np.clip((d-t)*6, 0, 1)
def paper(): t = T(.2); x = noise(.2); return (x-lp(x, 5))*(np.exp(-t*40)+.7*np.exp(-np.abs(t-.07)*90))
def powder(d): t = T(d); return lp(np.diff(noise(d), prepend=0), 2)*(np.sin(2*np.pi*8*t)*.5+.5)**2*np.clip((d-t)*5, 0, 1)
def whoosh(d): t = T(d); return lp(noise(d), 14)*np.sin(np.pi*t/d)**2
# ---------- the band: 100 beats a minute, eighths with a little swing; it stops when the cook jokes and when the soup sleeps
B = .6; QUIET = [(7.0, 8.3), (S[8]+.4, S[9]-.1), (L[9]["words"][3][0]-.1, S[10]-.1)]
TUNE = [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 7, 12, 9, 7, 4, 2]
n = 0; t = .02
while t < D-1.6:
    if not any(a <= t < b for a, b in QUIET):
        k = n % 8; w = .1 if n % 2 else 0; q = t+w*B*.5
        if k in (0, 3, 6): add(q, finger(1), .3)
        if k in (2, 5, 7): add(q, finger(0), .17)
        if k in (0, 4): add(q, kadhai(k == 4), .085)
        if k in (1, 3, 5, 6): add(q, spoon(2350 if k != 6 else 2790), .035)
        add(q, shake(), .035 if k % 2 else .055)
        if k == 4: add(q, chutki(), .12)
        if n % 2 == 0: add(q, katori(TUNE[(n//2) % 16]), .055)
        if k == 7 and n % 16 == 15: [add(q+i*.075, spoon(2000+i*260), .04) for i in range(4)]
    n += 1; t += B/2
# ---------- the picture's own noises
add(.93, spoon(1450), .09); add(.95, katori(12, 1.6), .1); add(1.0, whoosh(.6), .5)                      # the cloche
for s in S: add(s-.05, paper(), .1)
add(S[1]+.45, gurgle(1.55), .13)
for i in range(9): add(S[2]+.72+i*.12, plop(150+20*(i % 4)), .2)
add(S[3]+.62, gurgle(.95, 1.5), .11)
for i in range(8): add(S[4]+.68+i*.12, plop(300+45*(i % 3)), .12)
add(S[5]+.65, powder(1.1), .16); add(S[6]+.95, powder(.7), .13)
for i in range(6): add(S[6]+1.0+i*.11, plop(420), .05)
for i, s in enumerate((S[3], S[4], S[5], S[6], S[7])): add(s-.3, spoon(2600), .05); add(s-.22, katori((0, 4, 7, 9, 12)[i], .7), .07)      # the bowl comes back, tick
for i in range(4): add(S[7]+.35+i*.48, gurgle(.42, .6)*np.sin(np.pi*T(.42)/.42), .16); add(S[7]+.5+i*.48, finger(1), .15)                   # the stick
add(S[8]+.1, whoosh(.45), .5); add(S[8]+.42, finger(1), .3)                                                                                 # the umbrella
for i in range(4):                       # sun, moon, sun, moon
    a = S[8]+.55+i*.5; add(a, katori((7, 0, 7, 0)[i]+(0 if i % 2 else 5), 1.0), .11)
    if i % 2: [add(a+.08+j*.11, np.sin(2*np.pi*4300*T(.07))*np.sin(np.pi*T(.07)/.07)*(np.sin(2*np.pi*60*T(.07))*.5+.5), .035) for j in range(3)]
add(S[9]-.38, whoosh(.5), .45); [add(S[9]+.05+i*.08, katori(m, 1.5), .085) for i, m in enumerate((0, 4, 7, 12))]
for i in range(7): add(S[9]+.4+i*.31, plop(260+60*(i % 3)), .05)
w = L[9]["words"][7][0]; add(w-.05, whoosh(.25), .5); [add(w+.12+i*.25, chutki(), .13) for i in range(3)]; add(E[9]+.05, kadhai(), .1)
add(S[10]+.45, gurgle(3.2, .8), .1)
a = L[11]["words"][5][0]+.1; add(a, kadhai(), .1); [add(a+i*.09, katori(m, 1.6), .08) for i, m in enumerate((0, 7, 12))]
for i, m in enumerate((7, 9, 12)): add(D-1.5+i*.18, katori(m, 1.4), .09)
add(D-1.5+.36, kadhai(), .1); out[(D-1)*R:D*R] *= np.linspace(1, 0, R)
finish(H, out[:D*R], music_level=1.05, duck=.5)
