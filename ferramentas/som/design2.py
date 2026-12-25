# Monta os efeitos do jogo a partir de gravações CC0. Uso: python3 design.py
import numpy as np, subprocess, os, glob, shutil, json
from concurrent.futures import ThreadPoolExecutor
SR=44100; B='game-sound-effects/package/public/sounds/'; OG=B+'opengameart/'; FS=B+'freesound/'; IM=B+'impact-sounds/'; RP=B+'rpg-audio/'
FM={os.path.basename(p)[:-5]:p for p in glob.glob('_fastmotion_sfx/package/sounds/**/*.flac',recursive=True)}
R=np.random.default_rng(7); cache={}; used=set()
def L(p):
    q=FM.get(p) or (p if os.path.exists(p) else p+'.mp3'); assert os.path.exists(q),p; used.add(q)
    if q not in cache:
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',q,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
        cache[q]=a/(np.abs(a).max()+1e-9)
    return cache[q].copy()
def sh(a,st): # muda o tom como fita (criaturas maiores = mais lento e grave)
    r=2**(st/12)
    if r>1: a=eq(a,hi=SR/2/r*.95)
    n=int(len(a)/r); return np.interp(np.arange(n)*r,np.arange(len(a)),a)
def eq(a,lo=0,hi=0,pts=None):
    N=1<<int(np.ceil(np.log2(len(a)+2048))); F=np.fft.rfft(a,N); f=np.fft.rfftfreq(N,1/SR); g=np.ones_like(f)
    if lo: g*=1/np.sqrt(1+(lo/np.maximum(f,1))**6)
    if hi: g*=1/np.sqrt(1+(f/hi)**6)
    if pts: g*=10**(np.interp(np.log10(np.maximum(f,10)),[np.log10(p[0]) for p in pts],[p[1] for p in pts])/20)
    return np.fft.irfft(F*g,N)[:len(a)]
def cut(a,s,d,fi=.005,fo=.05):
    a=a[int(s*SR):int((s+d)*SR)].copy(); return fade(a,fi,fo)
def fade(a,fi=.004,fo=.05):
    i=min(int(fi*SR),len(a)//2); o=min(int(fo*SR),len(a)//2)
    if i: a[:i]*=np.sin(np.linspace(0,np.pi/2,i))**2
    if o: a[-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2
    return a
def env(a,pts): return a*np.interp(np.linspace(0,1,len(a)),[p[0] for p in pts],[p[1] for p in pts])
def fit(a,d): # repete com emenda suave até dar a duração
    n=int(d*SR)
    if len(a)>=n: s=R.integers(0,len(a)-n+1); return a[s:s+n].copy()
    x=min(len(a)//4,int(.08*SR)); o=a.copy()
    while len(o)<n:
        k=np.linspace(0,1,x); o=np.concatenate([o[:-x],o[-x:]*np.sqrt(1-k)+a[:x]*np.sqrt(k),a[x:]])
    return o[:n]
def rms(a): return np.sqrt(np.mean(a*a)+1e-12)
def loud(a): # intensidade percebida no trecho mais forte (ponderação tipo K)
    b=eq(a,lo=90,pts=[(20,0),(1000,0),(2500,4),(20000,4)]); w=int(.1*SR); 
    if len(b)<w: b=np.pad(b,(0,w-len(b)))
    p=np.convolve(b*b,np.ones(w)/w,'valid')[::200]; return np.sqrt(np.sort(p)[-max(1,len(p)//8):].mean()+1e-12)
def mix(*ls,d=None): # camadas: (som, volume relativo, atraso)
    n=int(d*SR) if d else max(len(a)+int(t*SR) for a,g,t in ls); o=np.zeros(n)
    for a,g,t in ls:
        a=fade(a.copy(),0,min(.03,len(a)/SR/5)); a=a/loud(a)*g*.2; s=int(t*SR); m=min(len(a),n-s)
        if m>0: o[s:s+m]+=a[:m]
    return o
def sat(a,k): a=a/np.abs(a).max(); return np.tanh(a*k)/np.tanh(k)
def comp(a,th=.25,ratio=3): # compressor com reação suave
    w=int(.012*SR); e=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same')+1e-9); g=np.where(e>th,(e/th)**(1/ratio-1),1); return a*g
def stereo(a,w=.35): # abre a imagem usando diferença de fase suave só nos agudos
    h=eq(a,lo=500); d=int(.011*SR); s=np.concatenate([np.zeros(d),h[:-d]])*w; return np.stack([a+s,a-s])
OUT='out2'; shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT); jobs=[]; info={}
def save(name,i,a,target=.24,peak=.92,q=4):
    a=np.atleast_2d(a); a=a-a.mean(axis=1,keepdims=True); a=a*(target/loud(a.mean(0))); 
    a=np.where(np.abs(a)>peak*.7,np.sign(a)*(peak*.7+peak*.3*np.tanh((np.abs(a)-peak*.7)/(peak*.3))),a) # limitador suave
    f=f'{OUT}/{name}{i}'; info.setdefault(name,[]).append((a.shape[1]/SR,float(np.abs(a).max()),float(loud(a.mean(0)))))
    jobs.append((f,a.T.astype(np.float32).tobytes(),a.shape[0],q))
def loopfile(name,a,x=.8,**k): # laço sem emenda: cruza fim com começo e grava folga periódica nas pontas
    a=np.atleast_2d(a); n=int(x*SR); N=a.shape[1]-n; k1=np.linspace(0,1,n); o=a[:,:N].copy(); o[:,:n]=a[:,:n]*np.sqrt(k1)+a[:,N:]*np.sqrt(1-k1); p=int(.15*SR)
    save(name,0,np.concatenate([o[:,-p:],o,o[:,:p]],1),**k); LOOPS[name]=round(N/SR,5)
LOOPS={}
th=lambda i,d:fit(L(B+f'sci-fi-sounds/thrusterFire_00{i}'),d)

def SN2(i):
    a=eq(L(OG+'twig_snap-1'),lo=800); k=int(np.abs(a).argmax()); return a[max(0,k-200):k+int(.08*SR)]

for i in range(3): # plasma: assobio que mergulha + descarga
    save('plasma',i,stereo(fade(eq(comp(sat(mix((env(sh(L(B+f'sci-fi-sounds/laserLarge_00{i}'),-9),[(0,1),(.4,.7),(1,0)]),.7,0),(sh(L('whoosh-fast-hard'),-6),.9,0),(eq(sh(L(OG+'spray-2'),-4),lo=700)[:int(.5*SR)],.5,.02),(eq(th(i,.6),hi=400),.5,0),d=.85),1.5)),lo=60),.002,.3),.4),.25)
    save('boom',i,stereo(fade(eq(comp(sat(mix((sh(L(B+f'sci-fi-sounds/explosionCrunch_00{i}'),-3),1,0),(sh(L(OG+f'ground_slam-{i+1}'),-9),.8,0),(eq(L('impact-deep-firm'),hi=300),.6,0),(sh(L(OG+'thunder-1')[int(.9*SR):int(2.6*SR)],-2),.5,.04),d=1.5),1.7)),lo=35,pts=[(20,0),(100,2),(1000,0),(9000,-2)]),.001,.6),.4),.27)
for i in range(4): # estalo elétrico real + chicote + trovão curto
    el=L(OG+'electric-1'); k=R.integers(0,max(1,len(el)-int(.4*SR))); save('zap',i,stereo(fade(comp(mix((eq(sh(el[k:k+int(.5*SR)],i-1),lo=300),1,0),(sh(L(OG+'whip-1'),-2+i),.6,0),(eq(sh(L(OG+'thunder-1')[int(1.0*SR):int(1.8*SR)],3),lo=200),.7,0),(SN2(i),.6,.0),d=.6)),.001,.2),.4),.24)
for i in range(2): save('charge',i,fade(mix((env(eq(sh(L(OG+'electric-1'),-3+i*4),lo=500)[:int(.45*SR)],[(0,0),(1,1)]),.6,0),(L('reverse-whoosh-short-soft'),.8,0),d=.5),.03,.05),.18)
for i,(r,p) in enumerate([(5,-1),(4,0),(5,2)]): # noturno: rosnado felino abafado que vira assobio
    a=L(OG+f'roar-{r}'); cat=L(OG+f'cat-{i%3+1}'); d=1.6
    save('roarNight',i,stereo(fade(eq(comp(sat(mix((sh(a,p-2),1,0),(env(eq(sh(cat,-9),lo=90,hi=3500)[:int(1.4*SR)],[(0,.3),(.2,1),(1,0)]),.7,.03),(sh(a,p-12)[:int(1.3*SR)],.5,0),(env(eq(sh(L(OG+'wind-1'),12)[:int(1.2*SR)],lo=600),[(0,0),(.5,1),(1,0)]),.22,.2),d=d),1.6)),lo=45,pts=[(20,0),(700,1),(3000,2),(10000,-1)]),.02,.5),.4),.27)
for i,(r,p) in enumerate([(2,-3),(1,-2),(3,-4)]):
    a=eq(L(OG+f'roar-{r}'),hi=9000); d=2.4; t0=sh(L(OG+'thunder-1'),-1)
    save('roarThunder',i,stereo(fade(eq(comp(sat(mix((env(sh(a,p)[:int(2.3*SR)],[(0,.6),(.15,1),(.6,.8),(1,0)]),1,0),(env(t0[int(.5*SR):int(2.7*SR)],[(0,.4),(.2,1),(1,0)]),.75,.05),(eq(sh(a,p-9),hi=250)[:int(2*SR)],.5,0),(eq(L(OG+'electric-1'),lo=1500)[:int(.8*SR)],.18,.25),d=d),1.8)),lo=38),.02,.6),.4),.3)
def enc(j): f,b,c,q=j; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(c),'-i','-','-codec:a','libmp3lame','-q:a',str(q),'-map_metadata','-1',f+'.mp3'],input=b,check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(enc,jobs))
print(' | '.join(f"{n} x{len(v)} {np.mean([x[0] for x in v]):.2f}s pk{max(x[1] for x in v):.2f} ld{np.mean([x[2] for x in v]):.2f}" for n,v in info.items())); print(LOOPS); json.dump(sorted(used),open('used2.json','w'))
