# Near silence, a bulb that hums while the light is on, and one tuba that does all the acting. No speech in this film.
import wave
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 13
out = np.zeros((D + 3) * R); rng = np.random.default_rng(34); T = lambda d: np.arange(int(d * R)) / R
def add(t, x, v): i = int(t * R); out[i:i + len(x)] += x * v
def tuba(f, d, slide=0, wob=0):
    t = T(d); g = f * 2 ** (slide * (t / d) ** 1.5 / 12) * (1 + wob * np.sin(2 * np.pi * 6 * t)); p = 2 * np.pi * np.cumsum(g) / R
    x = sum(np.sin(p * n) * a for n, a in ((1, 1), (2, .75), (3, .55), (4, .34), (5, .2), (6, .12), (7, .07)))
    return np.tanh(x * .9) * np.minimum(t * 38, 1) * np.clip((d - t) * 16, 0, 1) * (.72 + .28 * np.exp(-t * 7))
def noise(d, n): return np.convolve(rng.normal(size=int(d * R)), np.ones(n) / n ** .5, "same")
def click(f=1900): t = T(.07); return np.sin(2 * np.pi * f * t) * np.exp(-t * 90) + noise(.07, 2) * .5 * np.exp(-t * 130)
def thud(): t = T(.45); return np.sin(2 * np.pi * (95 * t - 70 * t * t)) * np.exp(-t * 9) + noise(.45, 30) * .4 * np.exp(-t * 18)
def snore(d=.75): t = T(d); return noise(d, 26) * np.sin(np.pi * t / d) ** 2 * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * t)))
def boing(): t = T(.45); return np.sin(2 * np.pi * np.cumsum(190 + 260 * t + 60 * np.sin(2 * np.pi * 13 * t)) / R) * np.exp(-t * 5)
def cricket(d): t = T(d); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > .1) * (np.sin(2 * np.pi * 1.4 * t) > .2)
B = 58.27; N = lambda n: B * 2 ** (n / 12)
for a, b in ((.7, 2.75), (4.0, 5.0), (6.4, 10.3)):
    t = T(b - a); add(a, (np.sin(2 * np.pi * 100 * t) + .5 * np.sin(2 * np.pi * 200 * t) + .3 * np.sin(2 * np.pi * 300 * t)) * np.minimum(t * 60, 1), .022)
    add(a, click(2300), .30); add(b, click(900), .42)
for a, b in ((0, .7), (2.75, 4), (5, 6.4), (10.3, 13)): add(a, cricket(b - a), .012)
add(.02, snore(.62), .20)
add(.8, boing(), .16); add(1.42, thud(), .22)
for i in range(5): add(1.5 + i * .175, tuba(N([0, 7, 0, 7, 4][i] + 5), .13), .20)          # running
add(2.42, tuba(N(12), .3, 2), .21)                                                              # reaching...
add(3.0, tuba(N(7), .85, -5, .012), .27)                                                        # gone
for i in range(4): add(4.28 + i * .105, tuba(N([5, 8, 11, 14][i]), .09), .21)                   # faster
add(4.70, tuba(N(16), .28, 3), .21); add(5.1, thud(), .42); add(5.3, tuba(N(5), .75, -6, .015), .27)
add(6.0, tuba(N(12), .14), .16); add(6.18, tuba(N(11), .18), .16)                               # an idea
add(6.45, snore(.5), .15); add(7.62, snore(.3), .15)
for a, n in ((7.05, 0), (7.35, 1), (8.0, 2), (8.25, 3), (8.5, 4)): add(a, tuba(N(n + 5), .10), .17)   # tiptoe
add(8.7, click(700), .75); add(8.72, thud(), .22)
t = T(1.1); add(9.2, (noise(1.1, 5) * .5 + np.sin(2 * np.pi * 46 * t) * (1 + .5 * np.sin(2 * np.pi * 15 * t))) * np.minimum(t * 12, 1), .10)     # motor and water
for i, n in enumerate((12, 12, 17, 17, 19, 21, 24)): add(9.22 + i * .15, tuba(N(n), .135), .24)  # joy
add(10.42, tuba(N(12), .20), .24); add(10.72, tuba(N(8), .2), .24); add(11.02, tuba(N(3), .95, -4, .02), .29)   # down it falls
t = T(.9); add(11.95, np.tanh(3 * sum(np.sin(2 * np.pi * np.cumsum(118 - 26 * (t / .9) ** 2 + 3 * np.sin(2 * np.pi * 9 * t)) * n / R) / n for n in range(1, 9))) * np.sin(np.pi * np.minimum(t / .9, 1)) ** .6, .13)   # the buffalo's opinion
w = wave.open(str(H / "voice.wav"), "wb"); w.setparams((1, 2, R, 0, "NONE", "")); w.writeframes(bytes(2 * D * R)); w.close()
finish(H, np.tanh(out[:D * R] * 1.7), music_level=1.25, duck=0)
