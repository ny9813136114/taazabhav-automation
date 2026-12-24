# A full house: dhol and tasha drive the match, a crowd that breathes with every bid, the crack of the bat and a stadium horn for the six.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 43
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text(encoding="utf-8")).group(1)); rng = np.random.default_rng(44); out = np.zeros((D+5)*R)
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1]); T = lambda d: np.arange(int(d*R))/R
def add(t, x, v=1): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:max(0, len(out)-i)]
def noise(d, n): return np.convolve(rng.normal(size=int(d*R)), np.ones(n)/n**.5, "same")
def dhol(): t = T(.4); return np.sin(2*np.pi*(62*t+22*(1-np.exp(-t*26))/2))*np.exp(-t*9)+.25*noise(.4, 14)*np.exp(-t*60)
def slap(): t = T(.16); return (np.sin(2*np.pi*310*t)*.5+np.sin(2*np.pi*470*t)*.3+noise(.16, 2)*.35)*np.exp(-t*34)
def tasha(): t = T(.09); return (noise(.09, 1)*.6+np.sin(2*np.pi*890*t)*.5)*np.exp(-t*55)
def crack(): t = T(.3); return (noise(.3, 2)*np.exp(-t*90)+np.sin(2*np.pi*720*t)*np.exp(-t*38)+np.sin(2*np.pi*1310*t)*.6*np.exp(-t*60)+np.sin(2*np.pi*120*t)*np.exp(-t*20))
def horn(f, d): t = T(d); return sum(np.sin(2*np.pi*f*q*k*t)/k for q in (1, 1.26, 1.5) for k in range(1, 7))*np.minimum(t*30, 1)*np.clip((d-t)*8, 0, 1)*.3
hits = [L[2]["s"], L[5]["s"], L[9]["s"]]; six = W(9, "छक्का"); rep = L[10]["s"]-.45; pay = L[11]["s"]; ask = L[12]["s"]-.15
# the crowd
t = np.arange(len(out))/R; lo = np.convolve(rng.normal(size=len(out)), np.ones(40)/6.3, "same"); hi = np.convolve(lo-np.convolve(lo, np.ones(300)/300, "same"), np.ones(12)/12, "same")
lev = .10+.03*np.sin(t*2.1)
for h, a, d in ((0, .28, 1.2), (hits[0], .3, 1.2), (hits[1], .38, 1.6), (six, .7, 1.9), (pay, .32, 2)): lev = lev+a*np.clip((t-h+.1)*5, 0, 1)*np.exp(-np.maximum(t-h, 0)/d)
lev = lev+.25*np.clip((t-L[8]["s"])/2.6, 0, 1)*(t < hits[2]); lev = np.where((t > rep) & (t < pay-.2), .09, lev)
out += hi*lev*1.5*(1+.25*np.sin(2*np.pi*6.3*t)*np.sin(2*np.pi*1.7*t))
be = 60/132
def groove(a, b, v=1, hot=False):
    n = 0; x = a
    while x < b:
        for q, k in ((0, 1), (.75, .7), (1.5, .85), (2, 1), (2.75, .7), (3, .8)): add(x+q*be, dhol(), .42*v*k)
        for q in (1, 1.75, 2.5, 3, 3.5): add(x+q*be, slap(), .2*v)
        for i in range(16):
            if hot or i % 4 != 3: add(x+i*be/4, tasha(), v*(.11 if i % 4 == 0 else .055)*(1+.3*(i % 3 == 0)))
        x += 4*be; n += 1
groove(0, hits[0]-.6, .9); groove(hits[0]+.15, L[4]["s"]-.2, .9); groove(hits[1]+.1, L[6]["s"]-.1, 1, True)
groove(L[7]["s"], L[8]["s"]-.3, .7); groove(six, rep-.2, 1.25, True); groove(pay, ask-.3, 1.1, True); groove(W(14, "ताज़ा")-.2, D-1.2, .9, True)
for h in hits:                                     # roll up to the ball, then the bat
    for i in range(14): add(h-.62+i*.042, tasha(), .05+.012*i)
    add(h, crack(), .75); add(h, dhol(), .7)
x = L[8]["s"]                                       # the last one climbs
while x < hits[2]-.1: k = (x-L[8]["s"])/(hits[2]-L[8]["s"]); add(x, tasha(), .05+.12*k); add(x, dhol(), .12+.2*k); x += .17-.1*k
t2 = T(2.2); add(L[8]["s"]+.1, np.sin(2*np.pi*(180*t2+150*t2*t2))*np.minimum(t2, 1)*.1)
for i, (f, d) in enumerate(((392, .16), (392, .16), (523, .16), (659, .55))): add(six+.05+i*.17, horn(f/2, d+.05), .32)
for i, (f, d) in enumerate(((262, .12), (330, .12), (392, .35))): add(W(5, "चौका")+i*.12, horn(f/2, d), .26)
w = T(.5); add(rep, noise(.5, 6)*np.sin(np.pi*w/.5)*.35); add(pay-.25, noise(.5, 6)*np.sin(np.pi*w/.5)*.35)
x = rep+.4                                          # slow motion heartbeat under the replay
while x < pay-.4: add(x, dhol(), .3); add(x+.22, dhol(), .16); x += .8
for i in range(9): u = T(.3); add(pay+.45+i*.1, np.sin(2*np.pi*(1318*1.06**(i % 4)*1.5)*u)*np.exp(-u*14), .07)
x = ask+1.2
while x < W(14, "ताज़ा")-.3: u = T(.12); add(x, np.sin(2*np.pi*900*u)*np.exp(-u*40), .16); add(x+be, np.sin(2*np.pi*680*u)*np.exp(-u*40), .13); x += 2*be
u = T(.3); add(W(7, "बोली"), np.sin(2*np.pi*1568*u)*np.exp(-u*12), .12); add(W(7, "बोली")+.1, np.sin(2*np.pi*2093*u)*np.exp(-u*12), .12)
add(D-1.25, dhol(), .8); add(D-1.25, horn(262, .7), .22)
out = np.tanh(out*1.1)*.8
finish(H, out[:D*R], music_level=.62, duck=.4)
