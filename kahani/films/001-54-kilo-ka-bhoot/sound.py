# Music and effects synthesised here (no licensed music), mixed under voice.mp3.
# Also writes voice.js, the loudness curve that moves the mouths. python3 sound.py out.wav
import numpy as np, wave, sys, subprocess, json
R=44100; D=44.8; out=np.zeros(int(R*D)+R); rng=np.random.default_rng(4)
def add(t,x,v=1.):
    i=int(t*R); x=x[:len(out)-i]; out[i:i+len(x)]+=x*v
def T(d): return np.arange(int(d*R))/R
def dha(): t=T(.32); return np.sin(2*np.pi*(72*t+9*(1-np.exp(-t*30))))*np.exp(-t*11)
def tin(): t=T(.12); return (np.sin(2*np.pi*410*t)+.5*np.sin(2*np.pi*835*t))*np.exp(-t*38)
def pluck(f,d=.5): t=T(d); return sum(np.sin(2*np.pi*f*k*t)/k**1.4 for k in range(1,6))*np.exp(-t*7)
def pop(): t=T(.11); return np.sin(2*np.pi*(380*t+2600*t*t))*np.exp(-t*24)
def whoosh(d=.45): t=T(d); n=np.convolve(rng.normal(size=len(t)),np.ones(14)/14,'same'); return n*np.sin(np.pi*t/d)**2*2
def thud(): t=T(.3); return (np.sin(2*np.pi*58*t)+.35*rng.normal(size=len(t))*np.exp(-t*50))*np.exp(-t*13)
def coin(): t=T(.35); return (np.sin(2*np.pi*1980*t)+.6*np.sin(2*np.pi*2970*t))*np.exp(-t*15)
def wail(d=1.4): t=T(d); f=420+130*np.sin(2*np.pi*1.6*t); return np.sin(2*np.pi*np.cumsum(f)/R)*np.sin(np.pi*t/d)
beat=.3; tune=[293.7,370,440,370,493.9,440,370,329.6]
for i in range(int(D/beat)):
    t=i*beat; spooky=9.04<=t<20.8
    if not spooky:
        if i%8 in(0,3,6): add(t,dha(),.5)
        if i%8 in(1,2,4,5,7): add(t,tin(),.13)
        if i%2==0: add(t,pluck(tune[(i//2)%8]),.1)
    elif i%4==0: add(t,pluck(98 if i%8 else 92.5,1.),.24)
for t in(1.5,3,4.4,4.85,11.44,16.25,17.15,20.85,21.3,25,34.7,40,40.45): add(t,pop(),.2)
for t in(4.36,9.04,13.6,20.8,24.88,32.16,34.64,39.92): add(t-.1,whoosh(),.35)
for t in(0,7.56,9.14,33.1): add(t,thud(),.9)
add(21.6,thud(),.45); add(13.9,wail(),.05); add(18.6,wail(),.09)
for k in range(3): add(18.4+k*.8,pop(),.5); add(18.4+k*.8,thud(),.45)
for t in np.arange(21.8,23.3,.09): add(t,tin(),.12)
for t in np.arange(29.4,30.6,.09): add(t,coin(),.07)
for t in(30.65,36.1,37.95,41.65): add(t,coin(),.2)
raw=subprocess.run(['ffmpeg','-loglevel','error','-i','voice.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout
v=np.frombuffer(raw,'<f4').astype(float); v=v/np.abs(v).max(); cut=int(18.2*R); n=int(R*D)
dry=np.zeros(n+R); dry[:cut]=v[:cut]; off=int(2.4*R); dry[cut+off:cut+off+len(v)-cut]=v[cut:]
hop=R/24; env=np.array([np.sqrt(np.mean(dry[int(i*hop):int((i+1)*hop)]**2)) for i in range(int(D*24)+1)])
json_env=[round(float(x),2) for x in np.clip(env/np.percentile(env[env>.01],92),0,1)]
open('voice.js','w').write('const VOICE='+json.dumps(json_env)+';\n')
wet=dry.copy()                                   # an echo on the ghost only
for a,b in((9.04,13.6),(32.16,34.6)):
    seg=dry[int(a*R):int(b*R)]
    for d,vol in((.13,.38),(.26,.2)):
        i=int((a+d)*R); wet[i:i+len(seg)]+=seg*vol
duck=np.interp(np.arange(n),np.arange(len(env))*hop,np.convolve(np.minimum(env*9,1),np.ones(7)/7,'same'))
x=out[:n]*(.62-.4*duck); x[-R:]*=np.linspace(1,0,R); x=np.tanh((x+wet[:n]*.95)*1.15)*.88
w=wave.open(sys.argv[1],'wb'); w.setparams((1,2,R,0,'NONE','')); w.writeframes((x*32767).astype('<i2').tobytes())
