# Almost nothing: a slow heartbeat, the rasp of skin on a leaf, two finger snaps, and the air of a winter field.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 18; N = D*R; rng = np.random.default_rng(3); out = np.zeros(N+4*R); t = np.arange(N)/R
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); hit = next(w[0] for w in L[1]["words"] if "रतुआ" in w[1])
def add(a, x, v): i = max(0, int(a*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def lp(x, n): return np.convolve(x, np.ones(n)/n, "same")
def band(x, a, b): y = lp(x, a)-lp(x, b); return y/y.std()
def thump(f, d): q = np.arange(int(d*R))/R; return (np.sin(2*np.pi*f*(q+.02*(1-np.exp(-q*40))))+.55*np.sin(2*np.pi*2.6*f*q)*np.exp(-q*14)+.25*np.sin(2*np.pi*4.3*f*q)*np.exp(-q*30))*np.exp(-q*13)*np.minimum(q*250, 1)
def snap(): q = np.arange(int(.35*R))/R; n = rng.normal(size=len(q)); return 1.6*np.sin(2*np.pi*1750*q)*np.exp(-q*95)+band(n, 4, 24)*np.exp(-q*70)+.10*band(n, 6, 60)*np.exp(-q*14)
b = .1
while b < D-.5:                                       # heartbeat, a little quicker while rubbing, one missed beat before the reveal
    if not 8.7 < b < 9.2: add(b, thump(62, .5), .40); add(b+.27, thump(76, .4), .27)
    b += .98 if 3.2 < b < 7.4 else 1.16
q = np.clip((t-3.35)/4, 0, 1); s = np.sin(q*5*np.pi)*(110+90*q)*np.minimum(1, q*8); sp = np.abs(np.gradient(s)*R)/700      # follows the thumb in scene.js
n = rng.normal(size=N); out[:N] += .055*lp(sp, 900)*(band(n, 3, 18)+.8*band(n, 10, 50))*(1+.5*np.clip(band(rng.normal(size=N), 180, 900), -1, 2))
add(.05, snap(), .22); add(hit-.02, snap(), .30); add(12.7, snap(), .20); add(14.1, snap(), .20)
wind = band(rng.normal(size=N), 60, 500)*(1+.4*np.sin(2*np.pi*.13*t))*.020; out[:N] += wind+.004*band(rng.normal(size=N), 3, 12)
for a, f0 in ((1.6, 3300), (1.85, 3600), (8.3, 3100), (8.52, 3450), (8.74, 3200), (15.3, 3400), (15.55, 3700)):         # a far bird
    w = np.arange(int(.13*R))/R; add(a, np.sin(2*np.pi*(f0*w+2600*w*w))*np.sin(np.pi*w/.13)**2, .022)
out[:N] += .030*(np.sin(2*np.pi*110*t)+.6*np.sin(2*np.pi*164.8*t)+.35*np.sin(2*np.pi*220.4*t))*np.clip((t-9.2)/2, 0, 1)*np.clip((D-t)/1.5, 0, 1)
finish(H, out[:N]*1.5, music_level=1.0, duck=.35)
