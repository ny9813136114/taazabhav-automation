# A lullaby that is really sung: the free voice speaks each line, then the WORLD vocoder (pip install pyworld) puts every
# word on its beat and on its note. Bansuri, a hum and slow breathing under it. Run: PYTHONPATH=. python3 <this file>
import json, re, wave
from pathlib import Path
import numpy as np, pyworld as pw
from kahani.kit.voice import R, build, finish
H = Path(__file__).parent; D = 38; BEAT = .43; T0 = 1.9; SA = 226.0
build(H)
js = (H/"voice.js").read_text(); L = json.loads(re.search(r"LINES=(.*?);\n", js).group(1))
w = wave.open(str(H/"voice.wav")); dry = np.frombuffer(w.readframes(w.getnframes()), "<i2")/32768
# per line: (beat of the word, notes in semitones above Sa); a line is 8 beats
SONG = [[(0, [4]), (1, [4]), (1.6, [2]), (2.2, [4, 7, 4]), (4, [5, 4]), (5, [2]), (5.6, [2, 0])],
        [(0, [0, 2]), (1.4, [4, 2]), (2.6, [4]), (4, [5, 4]), (5.4, [2, 0])],
        [(0, [7, 7]), (1.4, [9, 7]), (2.8, [5]), (3.5, [7, 5]), (5, [4, 5, 4])],
        [(0, [5, 4]), (1.2, [2]), (1.9, [4]), (2.7, [5, 4]), (4, [2]), (4.9, [0]), (5.5, [2, 0])],
        [(0, [7]), (1, [7]), (1.7, [9, 7]), (3.7, [5, 7]), (4.8, [5]), (5.5, [4, 4])],
        [(0, [5]), (.9, [4]), (1.6, [2, 4, 5]), (3.8, [4, 2]), (5.3, [2, 0])],
        [(0, [4, 4, 2]), (1.9, [4, 7]), (3.7, [5, 4]), (4.9, [2, 4]), (6, [2, 2])],
        [(0, [0]), (.8, [2]), (1.8, [4, 2]), (3.2, [4, 2]), (4.6, [-1, 2, 0])]]
HOP = .005
starts = [T0+BEAT*(8*i+1.6*(i//2)) for i in range(8)]
sung, lines = np.zeros(D*R), []
for l, song, s0 in zip(L, SONG, starts):
    ws = l["words"]; assert len(ws) == len(song), (len(ws), len(song), l["text"])
    a0 = l["s"]-.06; x = dry[int(a0*R):int((l["e"]+.1)*R)].astype(np.float64)
    f0, tt = pw.harvest(x, R, f0_floor=90, f0_ceil=420, frame_period=HOP*1000); sp = pw.cheaptrick(x, f0, tt, R); ap = pw.d4c(x, f0, tt, R)
    src = [max(0, q[0]-a0) for q in ws]+[len(x)/R-.03]; dst = [b*BEAT for b, _ in song]+[8*BEAT-.05]
    n = int((dst[-1]+.12)/HOP); g = np.arange(n)*HOP; pos = np.zeros(n); note = np.zeros(n)
    for k in range(len(song)):
        m = (g >= dst[k]) & (g < dst[k+1]) if k < len(song)-1 else g >= dst[k]; u = np.clip((g[m]-dst[k])/(dst[k+1]-dst[k]), 0, 1); d0, d1 = src[k+1]-src[k], dst[k+1]-dst[k]
        # consonants keep their speed, the vowel is held
        c = min(.12, .4*d0, .4*d1); y = u*d1; pos[m] = src[k]+np.where(y < c, y, c+(y-c)*(d0-c)/max(.01, d1-c))
        ns = song[k][1]; note[m] = np.array(ns)[np.minimum((u*len(ns)).astype(int), len(ns)-1)]
        if k == len(song)-1 and len(ns) > 1: note[m] = np.array(ns)[np.minimum((u**.75*(len(ns)-1)+u*.55).astype(int), len(ns)-1)]
    ker = np.hanning(25); note = np.convolve(np.pad(note, 12, "edge"), ker/ker.sum(), "valid")          # meend between the notes
    idx = np.clip(pos/HOP, 0, len(f0)-1.001); i0 = idx.astype(int); fr = (idx-i0)[:, None]
    SP = np.exp(np.log(sp[i0])*(1-fr)+np.log(sp[i0+1])*fr); AP = ap[i0]*(1-fr)+ap[i0+1]*fr; vo = f0[np.rint(idx).astype(int)] > 0
    vib = .22*np.sin(2*np.pi*4.9*g)*np.clip((g-dst[-2]-.35)*2, 0, 1)
    F = np.where(vo, SA*2**((note+vib)/12), 0.)
    AP = np.clip(AP*1.02+.015, 0, 1)
    y = pw.synthesize(F, np.ascontiguousarray(SP), np.ascontiguousarray(AP), R, HOP*1000); y *= np.minimum(np.arange(len(y))/900, 1)*np.clip((len(y)-np.arange(len(y)))/6000, 0, 1)
    y *= .1/np.sqrt(np.mean(y[np.abs(y) > .008]**2)); o = int(s0*R); y = y[:len(sung)-o]; sung[o:o+len(y)] += y
    lines.append({"who": "maa", "s": round(s0, 2), "e": round(s0+dst[-1], 2), "text": l["text"], "words": [[round(s0+b, 2), q[1]] for b, q in zip(dst, ws)]})
# a small warm room around her
for dl, gain in ((.013, .16), (.029, .13), (.047, .11), (.083, .08), (.127, .06), (.19, .04)): q = int(dl*R); sung[q:] += np.convolve(sung[:-q], np.ones(14)/14, "same")*gain
hop = R/24; env = np.array([np.sqrt(np.mean(sung[int(k*hop):int((k+1)*hop)]**2)) for k in range(D*24)]); env = np.clip(env/np.percentile(env[env > .01], 92), 0, 1)
(H/"voice.js").write_text("const LINES="+json.dumps(lines, ensure_ascii=False)+";\nconst VOICE="+json.dumps([round(float(e), 2) for e in env])+";\n", encoding="utf-8")
w = wave.open(str(H/"voice.wav"), "wb"); w.setparams((1, 2, R, 0, "NONE", "")); w.writeframes((np.clip(sung, -1, 1)*32767).astype("<i2").tobytes()); w.close()
# ---------- bansuri, hum, breath
rng = np.random.default_rng(42); out = np.zeros((D+6)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def soft(x, n): return np.convolve(x, np.ones(n)/n, "same")
def flute(path, d):                       # path: [(share of d, semitone)] with slides, breath in the tone
    t = T(d); m = np.interp(t/d, *zip(*path)); vib = .16*np.sin(2*np.pi*4.6*t)*np.clip(t-.5, 0, 1); ph = 2*np.pi*np.cumsum(SA*2**((m+vib)/12)*2)/R; e = np.minimum(t*5, 1)*np.clip((d-t)*2.2, 0, 1)*(1+.12*np.sin(2*np.pi*4.6*t))
    return (np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+soft(rng.normal(size=len(t)), 9)*.35*(1+np.sin(ph)))*e
def hum(m, d):                            # closed lips: the low harmonics only
    t = T(d); ph = 2*np.pi*np.cumsum(SA*2**((np.interp(t, [0, .12], [m-.6, m])+.18*np.sin(2*np.pi*4.8*t)*np.clip(t-.4, 0, 1))/12))/R; return sum(np.sin(k*ph)*a for k, a in ((1, 1), (2, .42), (3, .12), (4, .05)))*np.minimum(t*7, 1)*np.clip((d-t)*4, 0, 1)
def pad(m, d): t = T(d); return sum(np.sin(2*np.pi*SA/2*2**(q/12)*t*(1+e))*(.6+.4*np.sin(2*np.pi*t/4.4-1.2)) for q in m for e in (-.0012, .0013))*np.minimum(t/1.6, 1)*np.clip((d-t)/1.6, 0, 1)
def breath(d): t = T(d); return soft(rng.normal(size=len(t)), 26)*np.sin(np.pi*t/d)**2
def shh(d): t = T(d); x = np.diff(rng.normal(size=len(t)+1)); return soft(x, 3)*np.sin(np.pi*t/d)**1.3
add(.1, flute([(0, 7), (.3, 7), (.4, 4), (.65, 4), (.75, 2), (1, 2)], 1.75), .05)
e = [l["e"] for l in lines]; gap = 1.6*BEAT
for i, pth in ((1, [(0, 4), (.35, 7), (1, 7)]), (3, [(0, 7), (.4, 9), (.6, 7), (1, 7)]), (5, [(0, 2), (.4, 4), (1, 4)])): add(e[i]-.35, flute(pth, gap+1.0), .035)
for i, l in enumerate(lines):             # the flute shadows the ends of the lines, an octave of air above
    add(l["s"]+5.4*BEAT, flute([(0, SONG[i][-1][1][-1]+7), (1, SONG[i][-1][1][-1]+(4 if i % 2 else 5))], 1.25), .016)
end = e[-1]
for a, m, d in ((.25, 4, .8), (.95, 2, .5), (1.4, 4, .9), (2.25, 2, .5), (2.7, 0, 1.7)): add(end+a, hum(m, d), .085)
add(end+2.9, flute([(0, 4), (.25, 2), (.4, 0), (1, 0)], 2.6), .035)
for i, m in enumerate([(0, 7, 12), (0, 7, 12), (5, 9, 12), (0, 7, 12), (5, 9, 12), (-1, 7, 11), (0, 7, 12), (-5, 7, 11), (0, 7, 12)]): add((starts+[end])[i]-.6 if i else 0, pad(m, 8*BEAT+2.4 if i < 8 else D-end+.5), .024)
t = .6
while t < D-1.5: add(t, breath(1.7), .2); add(t+2.1, breath(1.9), .13); t += 4.4          # the calf's breathing, the same as in the picture
add(end+.02, shh(.42), .05); add(D-2.6, shh(.6), .035)
bell = T(1.4); 
for a in (.9, 11.2, 24.6): add(a, (np.sin(2*np.pi*1180*bell)+.5*np.sin(2*np.pi*2710*bell))*np.exp(-bell*5), .018)
out[:int(.4*R)] *= np.linspace(0, 1, int(.4*R)); out[(D-2)*R:D*R] *= np.linspace(1, 0, 2*R)**1.2
finish(H, out[:D*R], music_level=1.5, duck=.45)
