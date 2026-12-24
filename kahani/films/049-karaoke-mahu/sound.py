# A wedding-orchestra folk song with holes in it. The free voices speak the lines, WORLD (pip install pyworld) puts every word on
# its beat and note. The last word of each second line is left out for two beats (the viewer sings), then the whole gang sings it.
# Dholak in kaherwa, harmonium, manjira, claps. Run: PYTHONPATH=. python3 <this file>
import json, re, wave
from pathlib import Path
import numpy as np, pyworld as pw
from kahani.kit.voice import R, build, finish
H = Path(__file__).parent; D = 40; B = .33; T0 = .12; SA = 164.81; HOP = .005
build(H)
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1))
w = wave.open(str(H/"voice.wav")); dry = np.frombuffer(w.readframes(w.getnframes()), "<i2")/32768
# (beat, notes in semitones above Sa) for every word; a line is 8 beats, a verse 20: line, line with a hole, answer, dholak
A = [[(0, [4, 4]), (2, [5, 7]), (4, [7, 5]), (6, [4])],
     [(0, [7, 7]), (2, [9, 7]), (4, [5, 7]), (5.3, [5]), (6, [7])],
     [(0, [4, 4]), (2, [5]), (3.2, [5]), (4, [7, 5]), (6, [4])],
     [(0, [7, 7, 9]), (3, [7]), (4, [10, 9]), (6, [7, 7])],
     [(0, [7, 7]), (2, [9, 7]), (4, [5]), (5, [7]), (6, [9])]]
C = [[(0, [4, 4]), (2, [5, 4]), (4, [2, 4])],
     [(0, [7, 5]), (1.6, [4]), (2.5, [5, 4]), (4.5, [2])],
     [(0, [4, 4]), (2, [5, 5]), (4, [4, 2])],
     [(0, [9, 7]), (2, [5, 7]), (4, [5, 4])],
     [(0, [7]), (.7, [7]), (1.4, [7]), (2.1, [5]), (3, [5, 4]), (4.6, [2])]]
ANS = [[2, 0], [2, 0], [2, 0], [4, 2, 0], [2, 0]]
END = [(0, [7, 7]), (1.5, [7]), (2.3, [9, 7]), (4, [5]), (5, [4]), (6, [2, 0])]
at = lambda b: T0+b*B
V = [8+20*i for i in range(5)]; FIN = 108
sung = np.zeros(D*R)

def sing(line, song, start, last, first=0, sa=SA, gain=.1, detune=0., vib=.18):
    """Words first.. of a spoken line on the notes of song [(beat, notes)], the last one ends at beat `last`."""
    ws = line["words"][first:]; song = song[:len(ws)]; ws = ws[:len(song)]
    allw = [q[0] for q in line["words"]]+[line["e"]]
    a0 = ws[0][0]-.05; endw = allw[first+len(song)]
    x = dry[int(a0*R):int((endw+.06)*R)].astype(np.float64).copy()
    f0, tt = pw.harvest(x, R, f0_floor=80, f0_ceil=420, frame_period=HOP*1000); sp = pw.cheaptrick(x, f0, tt, R); ap = pw.d4c(x, f0, tt, R)
    en = np.array([np.sqrt(np.mean(x[int(k*HOP*R):int(k*HOP*R)+440]**2)+1e-12) if int(k*HOP*R) < len(x) else 0. for k in range(len(f0))])
    src = []
    for k in range(len(song)):            # where each word is in the speech, without the pause after it
        s, e = max(0, ws[k][0]-a0), allw[first+k+1]-a0
        fr = np.arange(int(s/HOP), min(len(en)-1, int(e/HOP))); loud = fr[en[fr] > .012]
        src.append((s, (loud[-1]+1)*HOP if len(loud) else e))
    dst = [b*B for b, _ in song]+[last*B]
    n = int((dst[-1]+.1)/HOP); g = np.arange(n)*HOP; pos = np.zeros(n); note = np.zeros(n); amp = np.ones(n)
    for k in range(len(song)):
        m = (g >= dst[k]) & ((g < dst[k+1]) if k < len(song)-1 else True)
        d0, d1 = src[k][1]-src[k][0], dst[k+1]-dst[k]; y = np.clip(g[m]-dst[k], 0, d1); u = y/d1
        c, c2 = min(.09, .35*d0, .35*d1), min(.05, .2*d0, .2*d1)       # the consonants at both ends keep their speed, the vowel is held
        pos[m] = src[k][0]+np.where(y < c, y, np.where(y > d1-c2, d0-(d1-y), c+(y-c)*(d0-c-c2)/max(.01, d1-c-c2)))
        ns = song[k][1]; note[m] = np.array(ns)[np.minimum((u*len(ns)).astype(int), len(ns)-1)]
        amp[m] = 1-.22*u                    # each word is hit, then lets go: a bouncy song, not a lullaby
    ker = np.hanning(11); note = np.convolve(np.pad(note, 5, "edge"), ker/ker.sum(), "valid")
    idx = np.clip(pos/HOP, 0, len(f0)-1.001); i0 = idx.astype(int); fr = (idx-i0)[:, None]
    SP = np.exp(np.log(sp[i0])*(1-fr)+np.log(sp[i0+1])*fr); AP = ap[i0]*(1-fr)+ap[i0+1]*fr; vo = f0[np.rint(idx).astype(int)] > 0
    F = np.where(vo, sa*2**((note+detune+vib*np.sin(2*np.pi*5.6*g)*np.clip((g-dst[-2]-.2)*4, 0, 1))/12), 0.)
    y = pw.synthesize(F, np.ascontiguousarray(SP), np.ascontiguousarray(AP), R, HOP*1000)
    am = np.interp(np.arange(len(y))/R, g, amp); y *= am*np.minimum(np.arange(len(y))/400, 1)*np.clip((len(y)-np.arange(len(y)))/3500, 0, 1)
    y *= gain/np.sqrt(np.mean(y[np.abs(y) > .008]**2)); o = int(start*R); y = y[:len(sung)-o]; sung[o:o+len(y)] += y
    return [[round(start+b, 3), q[1]] for b, q in zip(dst, ws)], round(start+dst[-1], 3)

def gang(male, female, first, notes, start, last, song=None):
    song = song or [(0, notes)]
    sing(male, song, start, last, first, SA, .1)
    sing(female, song, start+.012, last, first, SA*2, .062, .07); sing(female, song, start+.034, last, first, SA*2, .04, -.13)
    sing(male, song, start+.026, last, first, SA, .045, .11)

lines = []
x = L[0]; o = int(.3*R); y = dry[int((x["s"]-.02)*R):int((x["e"]+.05)*R)]*.9; sung[o:o+len(y)] += y      # spoken: the empty place is yours
lines.append({"kind": "intro", "who": "gayak", "s": .3, "e": round(.3+x["e"]-x["s"], 2), "text": x["text"], "words": []})
for v in range(5):
    a, b, f = L[1+2*v], L[2+2*v], L[12+v]; s = at(V[v])
    wa, ea = sing(a, A[v], s, 7.8); lines.append({"kind": "a", "who": "gayak", "s": round(s, 3), "e": ea, "text": a["text"], "words": wa})
    s2 = at(V[v]+8); wb, eb = sing(b, C[v], s2, 5.7); nl = len(C[v])
    gang(b, f, nl, ANS[v], at(V[v]+16), 1.9 if v != 3 else 2.4)
    lines.append({"kind": "b", "who": "gayak", "s": round(s2, 3), "e": eb, "text": b["text"], "words": wb, "blank": b["words"][-1][1], "hole": round(at(V[v]+13.6), 3), "ans": round(at(V[v]+16), 3)})
gang(L[11], L[17], 0, None, at(FIN), 8.2, END)
lines.append({"kind": "end", "who": "toli", "s": round(at(FIN), 3), "e": round(at(FIN+8.2), 3), "text": L[11]["text"], "words": [[round(at(FIN+b), 3), q[1]] for (b, _), q in zip(END, L[11]["words"])]})
for dl, g in ((.021, .13), (.043, .1), (.077, .08), (.12, .05)): q = int(dl*R); sung[q:] += np.convolve(sung[:-q], np.ones(9)/9, "same")*g        # a tent, not a room
sung = np.tanh(sung*1.6)/1.6
hop = R/24; env = np.array([np.sqrt(np.mean(sung[int(k*hop):int((k+1)*hop)]**2)) for k in range(D*24)]); env = np.clip(env/np.percentile(env[env > .01], 92), 0, 1)
(H/"voice.js").write_text("const LINES="+json.dumps(lines, ensure_ascii=False)+f";\nconst BEAT={B},START={T0};\nconst VOICE="+json.dumps([round(float(e), 2) for e in env])+";\n", encoding="utf-8")
w = wave.open(str(H/"voice.wav"), "wb"); w.setparams((1, 2, R, 0, "NONE", "")); w.writeframes((np.clip(sung, -1, 1)*32767).astype("<i2").tobytes()); w.close()

# ---------- the orchestra
rng = np.random.default_rng(49); out = np.zeros((D+3)*R)
T = lambda d: np.arange(int(d*R))/R
def add(t, x, v): i = max(0, int(t*R)); out[i:i+len(x)] += (x*v)[:len(out)-i]
def lp(x, n): return np.convolve(x, np.ones(n)/n, "same")
def reed(m, d, v=1.):                    # harmonium: two reed banks a hair apart, bellows breathing
    t = T(d); f = SA*2*2**(m/12); y = sum(np.sin(2*np.pi*f*k*t*(1+e)+k)*a for k, a in ((.5, .5), (1, 1), (2, .7), (3, .55), (4, .3), (5, .28), (6, .14), (8, .08)) for e in (-.0011, .0013))
    return y*v*np.minimum(t*45, 1)*np.clip((d-t)*18, 0, 1)*(1+.1*np.sin(2*np.pi*5.8*t))
def dha(): t = T(.34); return np.tanh(1.7*np.sin(2*np.pi*(86*t+3.4*(1-np.exp(-t*26)))))*np.exp(-t*9.5)
def ge(): t = T(.4); return np.sin(2*np.pi*(74*t+1.6*np.clip(t-.03, 0, .16)*38*t+2*(1-np.exp(-t*30))))*np.exp(-t*8)         # the bass skin, bent with the palm
def na(): t = T(.14); return (np.sin(2*np.pi*392*t)+.7*np.sin(2*np.pi*742*t)+.4*np.sin(2*np.pi*1130*t))*np.exp(-t*34)+.8*rng.normal(size=len(t))*np.exp(-t*170)
def ti(): t = T(.07); return .5*np.sin(2*np.pi*610*t)*np.exp(-t*70)+.7*lp(rng.normal(size=len(t)), 2)*np.exp(-t*110)
def clap(): t = T(.16); n = rng.normal(size=len(t)); n = lp(n, 3)-lp(n, 24); return n*(np.exp(-((t*1000) % 9)*.4)*(t < .027)+np.exp(-t*32)*(t >= .027))
def manj(o=1): t = T(.5 if o else .08); return sum(np.sin(2*np.pi*f*t)*a for f, a in ((3120, 1), (4710, .6), (6230, .45)))*np.exp(-t*(7 if o else 60))
hit = {"D": lambda t, v: (add(t, dha(), .3*v), add(t, na(), .11*v)), "G": lambda t, v: add(t, ge(), .3*v), "N": lambda t, v: add(t, na(), .15*v), "t": lambda t, v: add(t, ti(), .12*v), ".": lambda t, v: None}
def bar(b, pat, v=1.):                   # half-beats
    for i, c in enumerate(pat): hit[c](at(b+i*.5)+rng.normal()*.003, v*(1.12 if i % 4 == 0 else .9))
KAH, KAH2 = "DGNtNtGN", "DtNGNtGN"
for i, m in enumerate((7, 7, 9, 7, 5, 4, 2, 4)): add(at(i), reed(m, B*.92), .017)        # the call of the harmonium, under the spoken rule
bar(0, "D...N...", .7); bar(4, "D.N.DNNN", .9)
for v in range(5):
    b0 = V[v]
    for k in range(3): bar(b0+4*k, KAH if k % 2 == 0 else KAH2)
    bar(b0+12, "DGN.....", 1); [add(at(b0+q), clap(), .13) for q in (14, 15)]; bar(b0+15, "NN", .7)                    # the hole: only two claps, and you
    bar(b0+16, "D.NtDtNN"[:4], 1.1); bar(b0+18, "DNDN" if v % 2 else "NNDD", 1.15); add(at(b0+16), manj(), .035)
    for q in (1, 3, 5, 7, 9, 11, 13): add(at(b0+q), clap(), .05)
    for q in range(12): add(at(b0+q+.5), manj(0), .016)
    for sng, o, e in ((A[v], 0, 7.8), (C[v], 8, 5.7)):                                       # the harmonium follows the singer, softer
        for i, (bt, ns) in enumerate(sng):
            nx = sng[i+1][0] if i < len(sng)-1 else e
            for j, m in enumerate(ns): add(at(b0+o+bt+(nx-bt)*j/len(ns)), reed(m, (nx-bt)/len(ns)*B*.96), .0062)
    for j, m in enumerate(ANS[v]): add(at(b0+14+2*j/len(ANS[v])), reed(m, 2*B/len(ANS[v])*.95), .02)            # it plays the missing word: that is your tune
    for j, m in enumerate(((0, 2, 4, 5), (7, 5, 4, 2), (0, 4, 5, 7), (4, 5, 7, 9), (7, 9, 10, 7))[v]): add(at(b0+18+j*.5), reed(m, B*.46), .018)
    for c0, ch in ((0, (-12, -5)), (4, (-7, 0)), (8, (-12, -5)), (12, (-5, 2)), (16, (-12, -5))): [add(at(b0+c0), reed(m, (1.9 if c0 == 12 else 3.9)*B), .005) for m in ch]
bar(FIN, KAH, 1.1); bar(FIN+4, "DGNtDNDN", 1.2)
for q in (1, 3, 5): add(at(FIN+q), clap(), .1)
for bt, ns in END: [add(at(FIN+bt+j*.7), reed(m, .7*B), .012) for j, m in enumerate(ns)]
for i, q in enumerate((8, 8.75, 9.5)): hit["D"](at(FIN+q), 1.2); add(at(FIN+q), clap(), .12); [add(at(FIN+q), reed(m, .5 if i < 2 else .9), .012) for m in (0, 4, 7)]
add(at(FIN+9.5), manj(), .07)
finish(H, out[:D*R], music_level=1.25, duck=.35)
