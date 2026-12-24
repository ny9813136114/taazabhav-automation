# Bansuri over a tanpura, with pen scratches and running water. Slow, no drums.
import json, re
from pathlib import Path
import numpy as np
from kahani.kit.voice import R, finish
H = Path(__file__).parent; D = 48
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(5); out = np.zeros((D+6)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = int(t*R); out[i:i+len(x)] += (x*v)[:len(out)-i]
def pluck(f, d=5.): t = T(d); return sum(np.sin(2*np.pi*f*k*t*(1+.0003*k))*np.exp(-t*(.7+.22*k))*(1+.6*np.sin(2*np.pi*(.5+.13*k)*t))/k**.8 for k in range(1, 12))
def flute(f, d, f0=None):
    t = T(d); w = (f+(f0-f)*np.exp(-t*9) if f0 else f*np.ones(len(t)))*(1+.007*np.sin(2*np.pi*4.8*t)*np.clip(t*1.5-.4, 0, 1)); ph = 2*np.pi*np.cumsum(w)/R
    br = np.convolve(rng.normal(size=len(t)), np.ones(9)/9, "same")*.13
    return (np.sin(ph)+.28*np.sin(2*ph)+.1*np.sin(3*ph)+br)*np.minimum(t*9, 1)*np.clip((d-t)*5, 0, 1)
def scratch(d): t = T(d); x = np.diff(rng.normal(size=len(t)+1)); return np.convolve(x, np.ones(3)/3, "same")*np.abs(np.sin(2*np.pi*6.5*t))*np.minimum(t*20, 1)*np.minimum((d-t)*20, 1)
def stream(d): t = T(d); x = np.convolve(rng.normal(size=len(t)), np.ones(14)/14, "same"); return x*(1+.5*np.sin(2*np.pi*2.3*t)*np.sin(2*np.pi*.7*t))*np.minimum(t*.9, 1)*np.minimum((d-t)*.6, 1)
sa = 277.2; S = dict(P=.75, D=5/6, s=1, r=9/8, g=5/4, p=1.5, d=5/3, S=2)   # Bhoopali: open, homely
for i in range(int(D/.95)): add(i*.95, pluck(sa*(.75, 1, 1, .5)[i % 4]*.5), .05)
def tune(t, s, v=.075):
    prev = None
    for c, n in re.findall(r"(\w)([\d.]+)", s): d = float(n)*.42; f = sa*S[c]*2; add(t, flute(f, d*1.08, prev), v); prev = f; t += d
tune(.1, "g2p2d4", .06); tune(L[0]["e"], "p1g3"); tune(5.5, "s2r2g4r2s4", .045); tune(L[1]["e"]-.1, "g1p4"); tune(13, "g2p2d3p2g4r2s3", .045); tune(L[3]["s"]+1.4, "d3p2g4r2s2D4", .045)
tune(L[4]["s"], "s2D3P5s4", .04); tune(L[5]["e"]-.1, "g1p1d1S5d1p2", .1); tune(L[6]["s"]+1.8, "S2d2p3g2r2s6", .055); tune(L[7]["s"]-.7, "g1p1d2S3d2p2g2p5", .06)
add(.15, scratch(2.2), .09)
for i in range(1, 5): add(L[i]["s"], scratch(1.4), .05)
add(L[5]["s"]+1.7, stream(9.6), .28); t = T(2.2); add(L[5]["s"]+1.55, np.sign(np.sin(2*np.pi*27*t))*np.sin(2*np.pi*92*t)*np.minimum(t*3, 1)*np.clip((2.2-t)*2, 0, 1), .05)
finish(H, out[:D*R], music_level=.85, duck=.45)
