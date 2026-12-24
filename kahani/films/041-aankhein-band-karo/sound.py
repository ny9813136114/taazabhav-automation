# A radio play in stereo: rain on tin, crickets, a string cot, an old phone. Nothing recorded, all numpy.
# Writes audio.m4a and wave.js (WV: 16 bands of the voice, AV: 16 bands of everything else, 24 a second) for the line on screen.
import json, re, subprocess, wave
from pathlib import Path
import numpy as np
from kahani.kit.voice import R
H = Path(__file__).parent; D = 54; N = D*R
L = json.loads(re.search(r"LINES=(.*?);\n", (H/"voice.js").read_text()).group(1)); rng = np.random.default_rng(41)
w = wave.open(str(H/"voice.wav")); voice = np.frombuffer(w.readframes(w.getnframes()), "<i2")[:N]/32768
T = lambda d: np.arange(int(d*R))/R
out = np.zeros((2, N+4*R)); fx = np.zeros(N+4*R)
def add(t, x, v, pan=0., show=1.):                 # pan -1 left .. 1 right, with a small delay for the far ear
    i = max(0, int(t*R)); a = (pan+1)*np.pi/4; d = int(abs(pan)*28)
    for ch, g, q in ((0, np.cos(a), d if pan > 0 else 0), (1, np.sin(a), d if pan < 0 else 0)):
        n = min(len(x), out.shape[1]-i-q); out[ch, i+q:i+q+n] += x[:n]*v*g*1.41
    n = min(len(x), len(fx)-i); fx[i:i+n] += x[:n]*v*show
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/R); X *= 1/(1+(lo/np.maximum(f, 1))**4)/(1+(f/hi)**4); return np.fft.irfft(X, len(x))
def line(pts): return np.interp(np.arange(N)/R, *zip(*pts))
ring0, pick = L[2]["e"]+2.55, L[3]["s"]-.28
sleep = L[7]["e"]+.2; opened = L[8]["e"]
# rain: loud when the worry is loud, gone when he sleeps
rain = line([(0, 0), (.5, .8), (4, 1), (11, 1), (16, .7), (21, .45), (37, .4), (38.5, .75), (41, .5), (45, .28), (48, .1), (51, .04), (54, 0)])
for ch in (0, 1): out[ch, :N] += (band(rng.normal(size=N), 900, 7000)*.05+band(rng.normal(size=N), 120, 700)*.075)*rain
for i in range(1500):                               # single drops: tin roof, leaves, a bucket
    t = rng.random()*50; a = np.interp(t, np.arange(N)/R, rain) if i % 9 else .7
    if rng.random() > a and i % 9: continue
    k = i % 9; u = T(.12 if k else .3); f = 1700+2600*rng.random() if k else 520+260*rng.random()
    x = np.sin(2*np.pi*(f*u+(0 if k else 900)*u*u))*np.exp(-u*(70 if k else 22)); add(t, x, (.012+.03*rng.random()**3)*(1 if k else 1.3), rng.random()*1.8-.9)
def cricket(f): u = T(.34); return np.sin(2*np.pi*f*u)*np.clip(np.sin(2*np.pi*27*u), 0, 1)**.6*np.sin(np.pi*u/.34)
t = .3
while t < 53:
    g = 1.35-np.interp(t, np.arange(N)/R, rain); add(t, cricket(4350), .022*g, -.8); add(t+.41, cricket(4720), .015*g, .75); t += .86+.1*rng.random()
def thunder(d): u = T(d); return band(rng.normal(size=len(u)), 28, 130)*np.minimum(u*3, 1)*np.exp(-u*1.1)*(1+.6*np.sin(2*np.pi*1.7*u+2*np.sin(2*np.pi*.6*u)))
add(3.2, thunder(4), 1.5, -.5); add(L[5]["e"]+.1, thunder(4), 1.0, .6)
def creak(d, f): u = T(d); q = f*(1+.35*np.sin(np.pi*u/d)+.05*np.sin(2*np.pi*9*u)); ph = np.cumsum(q)/R; return band((np.mod(ph, 1)-.5)*np.sin(np.pi*u/d)**.5*(np.sin(2*np.pi*23*u) > -.4), 300, 2600)
add(3.75, creak(.55, 170), .16, .25); add(4.25, creak(.3, 230), .1, .25); add(L[1]["e"]+.02, creak(.35, 190), .08, .25); add(sleep+.1, creak(.6, 150), .12, .2)
def sigh(d, up): u = T(d); x = band(rng.normal(size=len(u)), 350, 1500); return x*np.sin(np.pi*u/d)**(1.2 if up else .8)
add(4.05, sigh(.55, 1), .1, .1); add(sleep+.65, sigh(.9, 0), .16, .1)
# the old keypad phone: real dialling tones of 1800-180-1551, then the Indian ringing tone
key = {**{d: (r, c) for r, row in zip((697, 770, 852), ("123", "456", "789")) for c, d in zip((1209, 1336, 1477), row)}, "0": (941, 1336)}
for i, d in enumerate("18001801551"):
    u = T(.12); f, g = key[d]; e = np.minimum(u*300, 1)*np.clip((.12-u)*300, 0, 1); add(L[2]["e"]+.45+i*.165, (np.sin(2*np.pi*f*u)+np.sin(2*np.pi*g*u))*e, .055, -.25)
    u = T(.03); add(L[2]["e"]+.44+i*.165, rng.normal(size=len(u))*np.exp(-u*220), .03, -.25)
def tone(d): u = T(d); return band(np.sin(2*np.pi*400*u)*(1+.8*np.sin(2*np.pi*25*u))*np.minimum(u*80, 1)*np.clip((d-u)*80, 0, 1), 300, 3000)
for a in (ring0, ring0+.6, ring0+1.5): 
    if a < pick: add(a, tone(min(.4, pick-a)), .13, -.25)
u = T(.08); add(pick, band(rng.normal(size=len(u)), 500, 3000)*np.exp(-u*60), .5, -.25); add(L[5]["e"]+1.75, np.concatenate([rng.normal(size=600)*.3, np.zeros(2500), rng.normal(size=500)*.2]), .2, -.25)
line_noise = band(rng.normal(size=int((L[5]["e"]+1.7-pick)*R)), 400, 3000); add(pick, line_noise, .006, -.25, 0)
# a warm low hum when help answers, only two notes; and again when the eyes open
def hum(f, d): u = T(d); return sum(np.sin(2*np.pi*f*k*u*(1+e))/k**1.8 for k in range(1, 6) for e in (0, .003))*np.sin(np.pi*u/d)**.7
for a, f, d, v in ((L[3]["s"]+.3, 146.8, 7, .022), (L[3]["s"]+1, 220, 6.5, .015), (L[5]["s"]+.5, 130.8, 7.5, .022), (L[5]["s"]+1, 196, 7, .015), (opened-.6, 146.8, 5, .05), (opened-.4, 220, 4.8, .04), (opened-.1, 293.7, 4.4, .035), (opened+.3, 370, 4, .02)): add(a, hum(f, d), v*.65, 0, .3)
# he finally sleeps
def snore(d, inn): u = T(d); f = 62 if inn else 48; ph = np.cumsum(f*(1+.2*np.sin(np.pi*u/d)))/R; return band((np.mod(ph, 1)-.4)*np.sin(np.pi*u/d)**1.5+rng.normal(size=len(u))*.12*np.sin(np.pi*u/d), 90, 900)*(1 if inn else .5)
s0 = sleep+1.45
add(s0, snore(.75, 1), .33, .2); add(s0+.82, snore(.6, 0), .3, .2); add(opened+1.1, snore(.8, 1), .12, .2); add(opened+2, snore(.7, 0), .1, .2)
# voices: each stands somewhere in the room; the storyteller is inside your head
v = np.zeros((2, N)); PAN = dict(kahani=0, kisan=.2, beti=.5, phone=-.35)
for l in L:
    a, b = int((l["s"]-.05)*R), min(N, int((l["e"]+.12)*R)); x = voice[a:b].copy(); th = (PAN[l["who"]]+1)*np.pi/4
    if l is L[5]: x *= np.interp(np.arange(len(x))/R, [0, len(x)/R-1.6, len(x)/R], [1, 1, .55])      # the rain takes over the advice
    v[0, a:b] += x*np.cos(th)*1.41; v[1, a:b] += x*np.sin(th)*1.41
    if l["who"] in ("kisan", "beti"):               # a small mud-walled room
        for dl, g in ((.011, .22), (.019, .17), (.031, .1)):
            q = int(dl*R); n = min(len(x), N-a-q); v[0, a+q:a+q+n] += x[:n]*g*(.6+rng.random()*.6); v[1, a+q:a+q+n] += x[:n]*g*(.6+rng.random()*.6)
k = 2205; env = np.repeat(np.sqrt(np.add.reduceat(voice**2, np.arange(0, N, k))/k), k)[:N]; env = np.convolve(np.minimum(env*7, 1), np.ones(8820)/8820, "same")
mix = out[:, :N]*(2.0-1.0*env)+v*1.55; mix[:, -R:] *= np.linspace(1, 0, R); mix = np.tanh(mix)*.93
assert np.isfinite(mix).all()
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-c:a", "aac", "-b:a", "192k", str(H/"audio.m4a")], input=mix.T.astype("<f4").tobytes(), check=True)
def bands(x, floor):
    hop, n = R/24, 4096; edges = np.geomspace(70, 7500, 17); f = np.fft.rfftfreq(n, 1/R); win = np.hanning(n); x = np.pad(x, (n//2, n)); rows = []
    for i in range(D*24):
        a = int(i*hop); S = np.abs(np.fft.rfft(x[a:a+n]*win)); rows.append([np.sqrt(np.mean(S[(f >= lo) & (f < max(hi, lo+22))]**2)+1e-9) for lo, hi in zip(edges, edges[1:])])
    r = np.array(rows)*np.geomspace(.5, 3, 16); return np.rint(99*np.clip(r/np.percentile(r, 99), 0, 1)**.6*(r > floor)).astype(int).tolist()
(H/"wave.js").write_text("const WV="+json.dumps(bands(voice, .5), separators=(",", ":"))+";\nconst AV="+json.dumps(bands(fx[:N], .05), separators=(",", ":"))+f";\nconst CUE={json.dumps(dict(dial=L[2]['e']+.45, ring=ring0, pick=pick, sleep=sleep, snore=s0, open=opened))};\n")
print("rms fx %.3f voice %.3f" % (np.sqrt(np.mean(fx**2)), np.sqrt(np.mean(voice**2))), "ring", ring0, pick)
