# A stopwatch is the music: tick-tock that tightens, a wrong-buzz, a right-bell, and hands clapping. A little table percussion under it.
from pathlib import Path
import json, re
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 29; out = np.zeros((D + 3) * R); rng = np.random.default_rng(36); T = lambda d: np.arange(int(d * R)) / R
GO, STOP = 3.9, 16.9
def add(t, x, v): i = max(0, int(t * R)); out[i:i + len(x)] += (x * v)[:len(out) - i]
def noise(d, n=1): return np.convolve(rng.normal(size=int(d * R)), np.ones(n) / n ** .5, "same")
def tick(f): t = T(.06); return (np.sin(2 * np.pi * f * t) + .6 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t * 95)
def clap(): t = T(.13); x = noise(.13) - noise(.13, 6) * .4; return x * (np.exp(-t * 60) + .6 * np.exp(-np.abs(t - .012) * 300))
def knock(f=170): t = T(.16); return np.sin(2 * np.pi * (f * t - 160 * t * t)) * np.exp(-t * 26)
def bell(f, d=1.0): t = T(d); return sum(np.sin(2 * np.pi * f * m * t) * a for m, a in ((1, 1), (2.01, .5), (3.02, .25))) * np.exp(-t * 5)
def buzz(): t = T(.24); return np.tanh(3 * np.sin(2 * np.pi * 118 * t)) * np.minimum(t * 80, 1) * np.clip((.24 - t) * 30, 0, 1)
def pop(f=600): t = T(.07); return np.sin(2 * np.pi * (f * t + 3000 * t * t)) * np.exp(-t * 45)
for i in range(16): add(1.2 + 2 * (i / 16) ** .8, tick(1500 + 40 * i), .10)                    # winding up
for f in (880, 1320): add(GO - .02, bell(f, .8), .13)
t, i = GO, 0
while t < STOP - .05:                                                                              # tick-tock, doubling near the end
    add(t, tick(2100 if i % 2 == 0 else 1500), .26); add(t, knock(150 if i % 2 == 0 else 110), .30)
    if t > 9: add(t + .25, tick(2600), .11)
    if i % 4 == 3: add(t + .25, knock(230), .20)
    t += .5; i += 1
for a in (4.17, 6.27, 16.9): add(a, pop(), .24)
for i in range(5): add(4.55 + i * .19, pop(900), .12)
add(7.15, bell(1175, .5), .10)
for a in (9.35, 10.85, 12.5): add(a, buzz(), .085)
for j, f in enumerate((784, 988, 1175, 1568)): add(14.9 + j * .08, bell(f, 1.2), .10)
for f in (660, 990, 1320): add(STOP, bell(f, 1.4), .10)
n = 0
while n < 210:                                                                                      # applause
    a = STOP + .1 + rng.random() * 2.3; add(a, clap(), .07 * (1 - (a - STOP) / 3.2) * (.5 + rng.random())); n += 1
b = 20.6                                                                                           # a clapping groove while it is the viewer's turn
for i in range(int((D - b) / .25)):
    a = b + i * .25
    if i % 4 == 0: add(a, knock(120), .42)
    if i % 4 == 2: add(a, clap(), .20); add(a + .012, clap(), .12)
    if i % 8 == 5: add(a, knock(200), .25)
    add(a, tick(2300 if i % 2 else 1700), .10)
for j, f in enumerate((523, 659, 784, 1047)): add(22.3 + j * .09, bell(f, 1.1), .08); add(27.4 + j * .125, bell(f, 1.2), .09)
finish(H, np.tanh(out[:D * R] * 1.3), music_level=1.0, duck=.45)
