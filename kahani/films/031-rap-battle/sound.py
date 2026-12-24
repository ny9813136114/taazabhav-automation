# 90 BPM boom-bap: dusty drums, sliding 808, a tumbi-like plucked loop. Her verse swaps the hats for a dhol; at the handshake both play together.
import json, re, wave
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 36; B = 60/90; S = B/4
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(31); out = np.zeros((D+4)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def lp(x, n): return np.convolve(x, np.ones(n)/n, "same")
hz = lambda m: 440*2**((m-69)/12)
def kick(): t = T(.32); return np.tanh(2.2*np.sin(2*np.pi*(48*t+5.5*(1-np.exp(-t*34))))*np.exp(-t*9)) + .3*rng.normal(size=len(t))*np.exp(-t*300)
def snare(): t = T(.24); n = rng.normal(size=len(t)); return np.tanh(1.5*((n-lp(n, 9))*np.exp(-t*20) + .9*np.sin(2*np.pi*195*t)*np.exp(-t*28)))
def clap(): t = T(.22); n = rng.normal(size=len(t)); n = lp(n, 3)-lp(n, 20); return 2.2*n*(np.exp(-((t*1000) % 11)*.35)*(t < .03)+np.exp(-t*22)*(t >= .03))
def hat(o=0): t = T(.22 if o else .05); n = np.diff(rng.normal(size=len(t)+1)); return n*np.exp(-t*(16 if o else 85))
def bass(m, d, m2=None): t = T(d); f = hz(m)*np.ones(len(t)); f = f if m2 is None else hz(m)*(hz(m2)/hz(m))**np.clip((t-d*.45)/(d*.3), 0, 1); return np.tanh(1.9*np.sin(2*np.pi*np.cumsum(f)/R))*np.minimum(t*200, 1)*np.clip((d-t)*25, 0, 1)*np.exp(-t*.9)
def tumbi(m, d=.45):
    n = int(R/hz(m)); b = rng.uniform(-1, 1, n); y = np.zeros(int(d*R)); y[:n] = b      # plucked string
    for k in range(n, len(y), n): e = min(n, len(y)-k); p = y[k-n:k]; y[k:k+e] = (.5*(p+np.roll(p, 1))*.985)[:e]
    return y*np.clip((d-T(d))*20, 0, 1)
def dhol(low): t = T(.35 if low else .12); return np.sin(2*np.pi*((78 if low else 330)*t+(2.5*(1-np.exp(-t*30)) if low else 0)))*np.exp(-t*(11 if low else 40)) + (.0 if low else .5)*rng.normal(size=len(t))*np.exp(-t*90)
def scratch(d, wob):
    t = T(d); f = 500+1500*np.abs(np.sin(np.pi*wob*t/d)); s = np.sin(2*np.pi*np.cumsum(f)/R); n = rng.normal(size=len(t)); return (np.sign(s)*.4+lp(n, 4))*np.abs(np.sin(np.pi*wob*t/d))**.7*np.clip((d-t)*60, 0, 1)
start = 2*B; end = 34.0
stops = [(21.33+B*1.0, 21.33+B*2), (24.0+B, 24+B*2-.02)]            # the beat drops out so the punch line lands
quiet = lambda t: any(a <= t < b for a, b in stops)
SW = S*.16
riff = [76, 0, 76, 79, 0, 76, 74, 0, 71, 0, 74, 76, 0, 71, 69, 71]; riff2 = [64, 0, 0, 67, 0, 0, 69, 0, 71, 0, 0, 69, 0, 67, 0, 62]
roots = [40, 40, 43, 38]
for bar in range(13):
    t0 = start+bar*4*B
    if t0 > end: break
    her = 12 <= t0+.01 < 22.6; both = t0 >= 22.6
    for q in range(16):
        t = t0+q*S+(SW if q % 2 else 0)
        if quiet(t) or t > end: continue
        if q in (0, 7, 10) or (q == 15 and bar % 2): add(t, kick(), .30)
        if q in (4, 12): add(t, snare(), .125); add(t+.004, clap(), .06)
        if not her or both:
            if q % 2 == 0: add(t, hat(), .055 if q % 4 else .035)
            if q == 14: add(t, hat(1), .04)
            if q in (13, 15) and bar % 2: [add(t+j*S/3, hat(), .035) for j in range(3)]
        if her or both:
            if q in (0, 6, 8, 11): add(t, dhol(1), .17)
            if q in (2, 3, 5, 7, 9, 10, 13, 14, 15): add(t, dhol(0), .05)
        n = (riff2 if her else riff)[q]
        if n: add(t, tumbi(n), .115 if her else .10)
        if both and n: add(t, tumbi(n-12), .05)
    r = roots[bar % 4]
    for q, d, m, m2 in ((0, 1.5, r, None), (7, .7, r, None), (10, 1.3, r, r+3 if bar % 2 else r-2)):
        if not quiet(t0+q*S) and t0+q*S < end: add(t0+q*S, bass(m, d*B), .16)
# way in: needle drop, scratch; new speaker = scratch; last hit rings
add(0, kick(), .32); add(0, scratch(.30, 2), .06); add(B, snare(), .12); add(B*1.5, scratch(.32, 3), .08); add(B*1.75, snare(), .09)
for t in (12-B*.5, 22.67-B*.5, 28-B*.5): add(t, scratch(.3, 3), .09)
t = T(.6); hand = clap(); add(24+B*1.0, np.tanh(3*hand), .22); add(24+B, kick(), .34)            # hands meet
for a in (30.67-.25, 32-.2): n = rng.normal(size=int(.5*R)); add(a, (n-lp(n, 6))*np.sin(np.pi*np.arange(len(n))/len(n)), .035)   # spray can
add(34, kick(), .36); add(34, snare(), .12); add(34, bass(28, 1.6), .22); [add(34+j*.03, tumbi(m, 1.4), .11) for j, m in enumerate((64, 71, 76))]
out += lp(rng.normal(size=len(out)), 6)*.0022
for c in rng.uniform(0, D, 150): add(c, np.exp(-T(.004)*1200)*rng.choice([-1, 1]), rng.uniform(.01, .04))
# echo throws on the rhyme words
w = wave.open(str(H/"voice.wav")); v = np.frombuffer(w.readframes(w.getnframes()), "<i2")/32768
for l in L:
    if round(l["s"]/B) % 4 == 0 and l["s"] < 30:
        a, b = int(l["words"][-1][0]*R)-300, int(l["e"]*R); x = v[max(0, a):b]; x = x-lp(x, 60)
        for k in (1, 2): add(a/R+k*B*.75, x, .42*.45**(k-1))
finish(H, out[:D*R], music_level=.95, duck=.42)
