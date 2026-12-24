# Launch day: low synth brass, a pulsing sequencer, a tight snare; radio hiss and beeps, rocket rumble that turns into a drone's hum.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 44
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(39); out = np.zeros((D+6)*R)
B = [l["s"] for l in L]; Z = [l["e"] for l in L]
W = lambda i, w: next(x[0] for x in L[i]["words"] if w in x[1])
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:max(0, len(out)-i)]
hz = lambda m: 440*2**((m-69)/12)
def smooth(n, w): return np.convolve(rng.normal(size=n), np.ones(w)/w**.5, "same")
def brass(ms, d, att=.12):      # detuned saws whose brightness opens with the swell
    t = T(d); env = np.minimum(t/att, 1)*np.clip((d-t)*5, 0, 1); x = 0
    for m in ms:
        for e in (-.004, .003):
            f = hz(m)*(1+e); x = x+sum(np.sin(2*np.pi*f*k*t+k)*env**(1+k*.18)/k for k in range(1, 11) if f*k < 7000)
    return x/len(ms)**.7*(.7+.3*np.exp(-t*2))
def seq(m): t = T(.16); f = hz(m); return sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(12+k*9)) for k in range(1, 8))
def timp(m, d=1.4): t = T(d); f = hz(m)*(1+.35*np.exp(-t*30)); return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*3.6)+.2*smooth(len(t), 9)*np.exp(-t*30)
def snare(): t = T(.14); return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*30)+.5*np.sin(2*np.pi*190*t)*np.exp(-t*34)
def beep(f, d=.09): t = T(d); return np.sin(2*np.pi*f*t)*np.minimum(t*300, 1)*np.minimum((d-t)*300, 1)
def hiss(d): t = T(d); n = np.diff(rng.normal(size=len(t)+1)); return n*(rng.random(len(t)//900+1).repeat(900)[:len(t)]*.7+.3)
def props(d, f=112): t = T(d); w = 2*np.pi*f*t+1.6*np.sin(2*np.pi*.6*t); return sum(np.sin(k*w)/k for k in range(1, 9))*(1+.3*np.sin(2*np.pi*23*t))
for i, l in enumerate(L):       # radio key-up and hiss around mission control's lines
    if l["who"] == "control": add(l["s"]-.16, hiss(l["e"]-l["s"]+.3), .022); add(l["s"]-.15, beep(1750, .07), .10); add(l["e"]+.06, beep(1320, .07), .09)
s16 = .125; launch = B[4]
roots = [38, 38, 34, 36]
for i in range(int(launch/s16)):  # waiting: only the sequencer, rising
    add(i*s16, seq([50, 57, 62, 57, 53, 57, 62, 65][i % 8]), .05+.06*i*s16/launch)
    if i % 16 == 0: add(i*s16, brass([26, 38], 1.9, .5), .05)
for k, t in enumerate((W(2, "तीन"), W(3, "दो"), W(3, "एक"))): add(t-.08, timp(33+k*2), .5); add(t-.08, beep(880, .25), .10)
t = T(launch-B[2]); add(B[2], smooth(len(t), 30)*(t/t[-1])**2, .22)
t = T(3.2); add(launch-.02, smooth(len(t), 50)*np.minimum(t*20, 1)*np.exp(-t*1.0), .55); add(launch-.02, timp(26, 2.5), .7)
theme = [([50, 57, 62], 62, .75), ([50, 57, 62], 69, .75), ([46, 53, 62], 70, .5), ([48, 55, 64], 72, .75), ([48, 55, 64], 76, .75), ([50, 57, 66], 74, .5)]
p = launch+.05
def fan(t0, v=1):
    t = t0
    for c, top, d in theme: add(t, brass(c+[top], d+.08, .05), .055*v); add(t, timp(c[0]-12, .9), .24*v); t += d
fan(p); p0 = B[5]-.35
quiz, land = B[10]-.15, B[11]-.15
n = int((D-1.6-p0)/s16)
for i in range(n):
    t = p0+i*s16; alert = B[9]-.15 < t < quiz; q = quiz <= t < land
    r = roots[(i//16) % 4]
    if not alert: add(t, seq(r+[12, 24, 19, 24, 15 if r == 38 else 16, 24, 19, 31][i % 8]), .085 if not q else .06)
    if i % 16 == 0 and not alert: add(t, brass([r, r+12, r+19, r+(27 if r == 38 else 28)], 1.95, .35), .040 if not q else .022)
    if not alert and not q:
        if i % 8 == 0: add(t, timp(r-2, .6), .22)
        if i % 8 == 4: add(t, snare(), .11)
        if i % 16 in (13, 14, 15): add(t, snare(), .045)
    if q and i % 4 == 0: add(t, beep(990 if i % 16 else 1480, .05), .10)
for a, b in ((B[5]-.4, B[7]-.2), (W(8, "फिर")-.3, Z[8]+.2), (land, D-.4)): x = props(b-a); add(a, x*np.minimum(T(b-a)[:len(x)]*4, 1)*np.minimum((b-a-T(b-a))*4, 1), .028)
t = T(1.1); add(W(7, "अस्सी")-.3, np.sin(2*np.pi*np.cumsum(180+520*t)/R)*np.minimum(t*8, 1)*np.minimum((1.1-t)*10, 1), .07)
add(W(7, "ज़्यादा")-.2, timp(38), .4)
for k in range(8): add(B[9]-.15+k*.5, beep(740 if k % 2 else 988, .2), .05)
add(land+.1, brass([38, 50, 57, 62, 66], 1.8, .06), .05); add(land+.1, timp(38), .4)
add(D-1.9, brass([38, 50, 57, 62, 69, 74], 1.7, .05), .06); add(D-1.9, timp(26, 1.6), .5)
finish(H, out[:D*R], music_level=.95, duck=.55)
