# Spy-comedy score and effects, synthesised here (no licensed music), mixed with voice.mp3. python3 sound.py out.wav
# Also writes voice.js, the loudness curve that moves the mouths.
import numpy as np, wave, sys, subprocess, json
R=44100; D=38.4; N=int(R*D); out=np.zeros(N+2*R); rng=np.random.default_rng(9)
def add(t,x,v=1.):
    i=int(t*R)
    if i<0: x=x[-i:]; i=0
    x=x[:len(out)-i]; out[i:i+len(x)]+=x*v
T=lambda d: np.arange(int(d*R))/R
nz=lambda n: rng.normal(size=n)
def bass(f,d=.3): t=T(d); return np.tanh(2.2*np.sin(2*np.pi*f*t)+.7*np.sin(4*np.pi*f*t))*np.exp(-t*6)*np.minimum(t*300,1)
def twang(f,d=.7): t=T(d); w=f*(1+.012*np.sin(2*np.pi*6*t)); ph=2*np.pi*np.cumsum(w)/R; return sum(np.sin(k*ph)/k for k in(1,2,3,4,6))*np.exp(-t*4.5)
def snap(): t=T(.07); return np.diff(nz(len(t)+1))*np.exp(-t*85)
def brush(): t=T(.05); return np.diff(nz(len(t)+1))*np.exp(-t*110)
def brass(fs,d=.45): t=T(d); return sum(np.sign(np.sin(2*np.pi*f*t))*.4+np.sin(2*np.pi*f*t) for f in fs)*np.minimum(t*60,1)*np.exp(-t*5)
def boom(): t=T(.7); return np.sin(2*np.pi*(46*t+22*(1-np.exp(-t*16))))*np.exp(-t*6)+.5*nz(len(t))*np.exp(-t*22)
def punch(): t=T(.16); return np.sin(2*np.pi*(90*t+10*(1-np.exp(-t*60))))*np.exp(-t*24)+.3*nz(len(t))*np.exp(-t*70)
def dtmf(a,b): t=T(.2); return (np.sin(2*np.pi*a*t)+np.sin(2*np.pi*b*t))*np.minimum(1,(.2-t)*80)
def slap(): t=T(.2); return np.diff(nz(len(t)+1))*np.exp(-t*38)+.7*np.sin(2*np.pi*170*t)*np.exp(-t*40)
def ring(d=.36): t=T(d); return (np.sin(2*np.pi*1320*t)+np.sin(2*np.pi*1660*t))*(np.sin(2*np.pi*22*t)>0)
def swish(d=.3): t=T(d); return np.convolve(nz(len(t)),np.ones(8)/8,'same')*np.sin(np.pi*t/d)**2
def scratch(): t=T(.32); return np.sign(np.sin(2*np.pi*np.cumsum(500+900*np.abs(np.sin(2*np.pi*4.5*t)))/R))*np.exp(-t*4)
# E minor walk; it drops out for the guess, comes back as a swagger once the shades are on
b=.25; walk=[82.4,82.4,98,82.4,123.5,116.5,110,98]
for i in range(int(D/b)):
    t=i*b
    if t<.9 or 17.55<t<18.9 or 20.1<t<20.9: continue
    swag=t>=23.9
    add(t,bass(walk[i%8]*(1 if i//8%4<3 else 1.335)),.3)
    if i%4==2: add(t,snap(),.3)
    add(t+(.03 if i%2 else 0),brush(),.05)
    if swag and i%8 in(0,3): add(t,brass([164.8,196,246.9]),.055)
for t in(1,5,9): 
    for j,f in enumerate((329.6,392,370,329.6)): add(t+j*.5,twang(f),.05)
for t in(0,.45): add(t,ring(),.16)
for t in(.92,4.74,7.16,10.58): add(t,punch(),.6)
for t in(2.3,3.15,5.24,7.7,9.46): add(t,punch(),.3)
for t,a,c in((11.96,697,1209),(12.98,852,1477),(15.94,697,1477),(16.81,941,1336)): add(t-.12,dtmf(a,c),.09); add(t,punch(),.4)
for k in range(4): add(17.72+k*.27,bass(61.7,.2),.45)                      # heartbeat under the guess
add(17.75,brass([146.8,174.6,207.7],.8),.07); add(20.05,scratch(),.09); add(20.3,boom(),.9); add(20.85,brass([155.6,185,220,261.6],.9),.1)
add(23.42,swish(.5),.5); add(23.92,punch(),.9); add(23.95,brass([164.8,207.7,246.9,329.6],1.),.12)
add(29.45,swish(.35),.7); add(29.8,slap(),1.1); add(29.8,boom(),.5); add(30.85,punch(),.5); add(31.97,boom(),.7); add(32.2,brass([164.8,207.7,246.9],.7),.1)
add(33.94,punch(),.7); add(34.44,punch(),.6); add(35.3,punch(),.5); add(36.34,brass([164.8,207.7,246.9,329.6],1.2),.12); add(37.3,twang(329.6,1.),.1)

def load(af): 
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i','voice.mp3','-ac','1','-ar',str(R),'-af',af,'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,'<f4').astype(float)
plain=load('anull'); old=load('rubberband=pitch=0.9,treble=g=2'); tel=load('highpass=f=380,lowpass=f=3300,acompressor=threshold=0.1:ratio=4')
e=lambda x:np.sqrt(np.convolve(x[:20*R]**2,np.ones(882)/882,'same'))[::441]
assert all(np.isfinite(x).all() for x in(plain,old,tel))
q=np.arange(len(old)); old=np.interp(q+R*.0007*np.sin(2*np.pi*5.2*q/R),q,old)      # a slight quaver: she is old
a,c=e(plain),e(old); n=min(len(a),len(c)); lag=max(range(-20,21),key=lambda k:np.dot(a[25:n-25],c[25+k:n-25+k])); print('dadi filter lag ms',lag*10,'lengths',len(plain)/R,len(old)/R)
old=np.roll(old,-lag*441)
turns=[(0,3.84,'T'),(3.84,6.256,'D'),(6.256,9.68,'T'),(9.68,12.88,'D'),(12.88,15.04,'T'),(15.04,16.8,'D'),(16.8,20.32,'T'),(20.32,24.32,'D'),(24.32,31.84,'D'),(31.84,35,'D')]
dry=np.zeros(N+R)
for s,f,w in turns:
    x=(old if w=='D' else tel*.8+plain[:len(tel)]*.25)[int(s*R):int(f*R)].copy(); x*=.2/np.sqrt(np.mean(x[np.abs(x)>.01]**2)); k=220; x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k)
    o=int((s+(.9 if s<16.79 else 2.1))*R); dry[o:o+len(x)]+=x
hop=R/24; env=np.array([np.sqrt(np.mean(dry[int(i*hop):int((i+1)*hop)]**2)) for i in range(int(D*24)+2)])
open('voice.js','w').write('const VOICE='+json.dumps([round(float(x),2) for x in np.clip(env/np.percentile(env[env>.01],92),0,1)])+';\n')
duck=np.interp(np.arange(N),np.arange(len(env))*hop,np.convolve(np.minimum(env*7,1),np.ones(5)/5,'same'))
x=out[:N]*(.75-.42*duck); x[-R//2:]*=np.linspace(1,0,R//2); x=np.tanh(x+dry[:N]*1.25)*.9
assert np.isfinite(x).all()
w=wave.open(sys.argv[1],'wb'); w.setparams((1,2,R,0,'NONE','')); w.writeframes((x*32767).astype('<i2').tobytes())
