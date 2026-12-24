# The tune is made of message pings: every new bubble plays its own two notes, and between them the same pings make a small melody over a soft hand-drum. A wooden thump is the rubber stamp.
from pathlib import Path
import json, re
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 40; out = np.zeros((D + 3) * R); rng = np.random.default_rng(35); T = lambda d: np.arange(int(d * R)) / R
L = json.loads(re.search(r"LINES=(.*?);\n", (H / "voice.js").read_text()).group(1))
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
def add(t, x, v): i = max(0, int(t * R)); out[i:i + len(x)] += (x * v)[:len(out) - i]
def ting(f, d=.7): t = T(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 14) + .2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 30)) * np.exp(-t * 7) * np.minimum(t * 400, 1)
def drum(f=92): t = T(.28); return np.sin(2 * np.pi * (f * t - 60 * t * t)) * np.exp(-t * 14)
def tak(): t = T(.05); return np.convolve(rng.normal(size=len(t)), np.ones(3) / 1.7, "same") * np.exp(-t * 90)
def bass(f, d): t = T(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3.2) * np.minimum(t * 100, 1)
def stamp(): t = T(.5); return 1.2 * np.sin(2 * np.pi * (120 * t - 90 * t * t)) * np.exp(-t * 11) + rng.normal(size=len(t)) * np.exp(-t * 55) * .9
def whoosh(): t = T(.35); return np.convolve(rng.normal(size=len(t)), np.ones(9) / 3, "same") * np.sin(np.pi * t / .35) ** 2
sa = 293.66; N = lambda n: sa * 2 ** (n / 12)
J1, J2 = W(1, "झूठ"), W(3, "झूठ"); O1, O2, O3 = 4.1, L[3]["s"] + .1, L[6]["s"] + 1.1; END = L[7]["s"]
def new(t, up=True): add(t, ting(N(12 if up else 19)), .15); add(t + .11, ting(N(19 if up else 12)), .15)
for i, t in enumerate((.25, .85, 1.45)): add(t, ting(N(12 + 2 * i)), .17); add(t + .1, ting(N(19 + 2 * i)), .17)
beat = .32
mel = [0, None, 4, 7, None, 9, 7, None, 4, None, 2, 4, None, 0, None, None, 9, None, 7, 4, None, 2, 0, None, 2, 4, None, 7, 4, None, None, None]
quiet = [(J1 - .75, J1 + .3), (J2 - .75, J2 + .3)]
for i in range(int((D - 2.3) / beat)):
    t = 2.2 + i * beat
    if any(a < t < b for a, b in quiet): continue
    if t > O3 - .2 and t < END:                                                                    # undecided: only a ticking pair of pings
        add(t, ting(N(7 if i % 2 else 6), .3), .055); add(t, drum(70), .22 if i % 4 == 0 else 0); continue
    n = mel[i % 32]
    if n is not None: add(t, ting(N(n), .5), .06)
    if i % 4 == 0: add(t, drum(), .34); add(t, bass(N((0, 0, 5, 7)[(i // 8) % 4] - 24), 1.1), .10)
    if i % 4 == 2: add(t, tak(), .12); add(t, drum(150), .14)
    if i % 8 == 7: add(t, drum(150), .12)
for t in (O1, O2, O3): add(t - .3, whoosh(), .07); new(t)
for t in (J1 + 1.25, J2 + 1.3, L[4]["s"]): new(t, False)
for t in (L[2]["s"], L[5]["s"]): add(t, ting(N(5)), .13)
for j in (J1, J2): add(j + .1, stamp(), .75)
for i, n in enumerate((0, 4, 7, 12)): add(END + .9 + i * .09, ting(N(n + 7), 1.0), .11); add(38.45 + i * .16, ting(N(n), 1.2), .11)
finish(H, np.tanh(out[:D * R] * 1.25), music_level=1.0, duck=.5)
