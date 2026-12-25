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
OUT='out'; shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT); jobs=[]; info={}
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

# ---- rugidos ----
for i,(r,p,z) in enumerate([(1,3,-4),(2,4,-5),(3,2,-3)]):
    a=eq(L(OG+f'roar-{r}'),hi=9000); m=sh(a,z); d=min(len(m)/SR,2.7); sub=eq(sh(a,z-9),hi=260); pig=eq(sh(L(FS+f'pig-{p}'),-13),lo=70,hi=2600)
    o=mix((m,1,0),(sub[:int(d*SR)],.75,0),(env(pig,[(0,0),(.2,1),(.7,.7),(1,0)]),.42,.06),(env(eq(th(i,d),lo=200,hi=3500),[(0,0),(.25,1),(.7,.6),(1,0)]),.22,.05),d=d)
    o=env(o,[(0,.55),(.12,1),(.45,.9),(.75,.55),(1,.15)]); o=eq(comp(sat(o,1.9)),lo=38,pts=[(20,0),(90,2),(300,0),(450,-2),(2400,3),(6000,1),(12000,-3)]); save('roarFire',i,stereo(fade(o,.03,.5)),.3)
for i,(r,p) in enumerate([(4,2),(5,4),(4,3)]):
    a=L(OG+f'roar-{r}'); m=sh(a,-5-i*1.5); d=1.7; hs=sh(fit(L(OG+f'hiss-{i+1}'),1.3),-6); gg=eq(sh(L(OG+'bubbles-1'),-5),lo=120,hi=2500)
    o=mix((env(m,[(0,.6),(.15,1),(.7,.8),(1,0)]),1,0),(env(eq(sh(L(FS+f'pig-{p}'),-8),lo=100,hi=4000),[(0,0),(.15,1),(.6,.6),(1,0)]),.6,.12),(env(hs[:int(1.5*SR)],[(0,0),(.25,1),(.6,.8),(1,0)]),.42,.1),(env(fit(gg,1.4),[(0,0),(.3,1),(.8,.7),(1,0)]),.4,.15),d=d)
    o=eq(comp(sat(o,1.7)),lo=60,pts=[(20,0),(200,1),(900,0),(3500,3),(8000,2),(14000,-2)]); save('roarPoison',i,stereo(fade(o,.02,.45)),.27)
for i,(r,p) in enumerate([(3,4),(1,2),(2,4)]):
    a=eq(L(OG+f'roar-{r}'),hi=10000); m=sh(a,4+i*.7); d=min(len(m)/SR,1.9); sq=eq(sh(L(FS+f'pig-{p}'),-2-i),lo=350); mk=eq(sh(cut(L(FS+'monkey-1'),.3+i*.6,1.6,.05,.4),-3),lo=300)
    o=mix((m,1,0),(env(sq,[(0,0),(.12,1),(.7,.8),(1,0)]),.65,.05),(mk,.5,.08),(eq(sh(a,-7),hi=300),.4,0),(env(eq(fit(L(FM and 'shimmer-medium-bright'),1.6),lo=2500),[(0,0),(.3,1),(1,0)]),.16,.2),d=d)
    o=eq(comp(sat(o,1.6)),lo=80,pts=[(20,-2),(300,0),(1800,3),(4500,3),(9000,1)]); save('roarIce',i,stereo(fade(o,.02,.5),.5),.27)
for i,(z,s) in enumerate([(2,-9),(4,-8),(1,-10)]):
    a=eq(sh(L(OG+f'zombie-{z}'),s),lo=45,hi=1800); a=a[:int(1.9*SR)]; br=eq(sh(cut(L(OG+'breath-3'),[.1,1.3,2.4][i],.7,.1,.2),-7),lo=150,hi=2500)
    save('growl',i,eq(comp(sat(mix((env(a,[(0,.1),(.12,1),(.7,.7),(1,0)]),1,0),(br,.5,.15)),1.5)),pts=[(20,0),(110,3),(500,0),(2000,1)]),.2)

# ---- sopros ----
for i in range(4): # ignição de fósforo gigante + chama + fogueira
    ig=sh(L(FS+f'matchstick-{[3,1,4,2][i]}'),-9); ig=ig[np.argmax(np.abs(ig)>.25)-400 if np.argmax(np.abs(ig)>.25)>400 else 0:][:int(1.3*SR)]; d=1.45; E=[(0,0),(.06,1),(.5,.85),(.72,.4),(1,0)]
    fl=env(sh(fit(L(OG+'whoosh-3'),1.2),-3)[:int(d*SR)],E); tb=1+.35*np.interp(np.arange(int(d*SR)),np.arange(0,d*SR+2000,2000),R.normal(0,1,int(d*SR/2000)+3)[:len(np.arange(0,d*SR+2000,2000))])
    lowf=env(eq(th(i,d),hi=900)*np.clip(tb,.3,2),E); ck=env(eq(sh(fit(L(OG+'campfire-2'),1.6),-1)[:int(d*SR)],lo=700),[(0,0),(.15,1),(.8,.9),(1,0)]); sp=env(eq(sh(L(OG+'spray-2'),-8),lo=250,hi=5200)[:int(d*SR)],E)
    save('fire',i,stereo(fade(eq(comp(sat(mix((lowf,1,0),(ig,.75,0),(sp,.55,0),(fl,.5,0),(ck,.4,.05),d=d),1.8)),lo=40,pts=[(20,0),(120,2),(600,1),(3000,0),(10000,-2)]),.01,.35),.3),.27)
for i in range(4): # ar comprimido + vento + gelo trincando
    d=1.4; E=[(0,0),(.08,1),(.5,.8),(1,0)]; sp=env(eq(fit(L(OG+'spray-2'),d),lo=900),E); wd=env(eq(sh(fit(L(OG+f'wind-{1+i%3}'),1.4),7),lo=500),[(0,0),(.3,1),(.7,.9),(1,0)]); ic=env(eq(sh(L(OG+f'ice-{[3,4,2,1][i]}'),2),lo=900)[:int(1.2*SR)],[(0,.2),(.4,1),(1,0)]); sm=eq(L(['shimmer-medium-sparkle','shimmer-short-sparkle','shimmer-medium-bright','shimmer-short-bright'][i]),lo=2500)
    save('ice',i,stereo(fade(comp(mix((sp,.9,0),(wd,.32,0),(ic,.95,.1),(sm[:int(1.1*SR)],.22,.15),d=d)),.01,.4),.5),.23)
for i in range(4): # cuspe grosso
    save('poison',i,fade(eq(comp(mix((sh(L(OG+f'squish-{[1,3,4,5][i]}'),-4),1,.07),(eq(sh(L(OG+'spray-1'),-5),lo=300,hi=5000)[:int(.35*SR)],.45,0),(sh(L(OG+f'bubbles-{[2,3,5,2][i]}'),-3),.55,.12),(sh(L(IM+f'impactSoft_medium_00{i}'),-2),.5,.07))),lo=70),.004,.15),.22)
    save('splat',i,fade(eq(comp(mix((sh(L(OG+'squish-2'),-3-i),1,0),(sh(L(OG+f'splash-{i+1}')[:int(.9*SR)],-1),.6,.01),(sh(L(OG+f'bubbles-{[2,5,3,2][i]}'),-2+i),.5,.12),(sh(L(IM+f'impactSoft_heavy_00{i}'),-4),.6,0),d=1.0)),lo=60),.002,.3),.22)

# ---- asas ----
for i in range(4):
    w=L(OG+'wing_flap-2')[int(.05*SR):]; c=sh(L(RP+f'cloth{i+1}'),-8)[:int(.55*SR)]
    o=mix((sh(w,-7-i*.7),1,0),(eq(c,lo=120,hi=3500),.5,.02),(eq(sh(L(OG+f'whoosh-{[2,5][i%2]}'),-14),hi=700),.8,.02),(eq(sh(L('whoosh-medium-medium'),-9),hi=1200),.45,0),d=.68)
    save('flap',i,fade(eq(comp(o),lo=35,pts=[(20,0),(110,4),(400,0),(3000,1)]),.015,.2),.25)
for i in range(3):
    save('land',i,stereo(fade(eq(comp(sat(mix((sh(L(OG+f'ground_slam-{i+1}'),-7),1,0),(sh(L(IM+f'impactSoft_heavy_00{i}'),-9),.9,0),(eq(L('impact-deep-hard'),hi=220),.6,0),(sh(L(OG+f'leaves-{i+1}')[:int(.8*SR)],-3),.3,.08),(sh(L(IM+f'impactMining_00{i}'),-5),.35,.03),d=1.2),1.5)),lo=32),.002,.4)),.28)

# ---- gelo no corpo ----
def snaps(src,n,lo=600): # recorta estalos individuais da gravação
    a=eq(L(src),lo=lo); w=int(.004*SR); e=np.convolve(np.abs(a),np.ones(w)/w,'same'); o=[]; e=e.copy()
    for _ in range(n):
        k=int(e.argmax()); 
        if e[k]<=0: break
        s=max(0,k-int(.006*SR)); q=a[s:s+int(.06*SR)].copy(); q*=np.exp(-np.maximum(0,np.arange(len(q))/SR-.008)*75); o.append(fade(q,.001,.02)); e[max(0,k-int(.05*SR)):k+int(.08*SR)]=0
    return o
SN=snaps(OG+'twig_snap-1',5)+snaps(OG+'twig_snap-2',8)+snaps(OG+'ice-2',7)+snaps(OG+'ice-1',4)+snaps(OG+'ice-3',4)
for i in range(7):
    t=0; ls=[]
    for k in range(R.integers(4,8)):
        s=sh(SN[R.integers(len(SN))],R.uniform(-2,4)); ls.append((s,R.uniform(.45,1.1),t)); t+=R.uniform(.03,.055) if R.random()<.35 else R.uniform(.075,.15)
    save('trec',i,fade(eq(mix(*ls),lo=350,pts=[(20,0),(1500,0),(3500,3),(9000,2)]),.001,.05),.22)
for i in range(3):
    save('freeze',i,stereo(fade(comp(mix((sh(L(OG+f'ice-{i+1}'),1),1,0),(eq(L(['shimmer-medium-sparkle','shimmer-short-bright','shimmer-medium-soft'][i]),lo=1800)[:int(1.2*SR)],.28,.05),(L(IM+f'impactGlass_medium_00{i}'),.35,.1),(sh(SN[i+5],1),.7,.3),(sh(SN[i+9],2),.6,.42),d=1.35)),.003,.35),.45),.24)
    pc=L(FS+f'porcelain-{[2,5,4][i]}'); k=int(np.abs(pc).argmax()); pc=pc[max(0,k-300):]
    save('shatter',i,stereo(fade(comp(mix((pc,1,0),(sh(L(IM+f'impactGlass_heavy_00{i}'),2),.4,0),(eq(L(OG+f'ice-{[1,2,3][i]}'),lo=900)[int(.3*SR):],.7,.02),(sh(L(IM+f'impactMining_00{i}'),3),.5,0),(L(B+f'interface-sounds/glass_00{i+1}'),.25,.05),d=1.2)),.001,.4),.4),.25)
D=9.8
loopfile('burnLoop',stereo(comp(mix((fit(L(OG+'campfire-1'),D),1,0),(eq(fit(L(OG+'campfire-2'),D),lo=400),.8,0),(eq(sh(fit(L(OG+'campfire-3'),D),2)[:int(D*SR*.89)],lo=900),.5,.4),(eq(th(1,D),hi=600),.45,0),d=D)),.4),target=.18)
loopfile('acidLoop',stereo(comp(mix((eq(fit(L(FS+'frying_sizzle-4'),D),lo=300),1,0),(eq(fit(L(FS+'frying_sizzle-1'),D),lo=2000),.5,0),(sh(fit(L(OG+'bubbles-1'),D),-4)[:int(D*SR)],.7,0),(eq(fit(L(OG+'hiss-2'),D),lo=3000),.18,0),d=D)),.4),target=.18)

# ---- tropas ----
for i in range(6): save('boot',i,fade(eq(comp(mix((sh(L(RP+f'footstep0{i}'),-3),1,0),(sh(L(IM+f'footstep_concrete_00{i%5}'),-4),.7,.004),(eq(L(OG+f'chain-{[2,4][i%2]}'),lo=2500)[:int(.22*SR)],.2,.02),(sh(L(RP+'dropLeather'),2)[:int(.2*SR)],.25,.01),d=.38)),lo=60),.002,.1),.2)
for i in range(4):
    save('patter',i,fade(eq(sh(L(IM+f'footstep_grass_00{i}'),4),lo=150)[:int(.24*SR)],.002,.1),.18)
    save('bone',i,fade(mix((sh(L(IM+f'impactWood_light_00{i}'),5),1,0),(sh(L(B+f'casino-audio/die-throw-{i%3+1}'),1)[:int(.3*SR)],.7,.01),d=.33),.001,.1),.18)
for i in range(3):
    save('stomp',i,fade(eq(comp(mix((sh(L(OG+f'ground_slam-{i+3}'),-5),1,0),(sh(L(IM+f'impactSoft_heavy_00{i+1}'),-8),.9,0),(sh(L(IM+f'footstep_concrete_00{i}'),-8),.5,.01),d=.7)),lo=32),.002,.25),.25)
    save('club',i,fade(mix((sh(L(IM+f'impactWood_heavy_00{i}'),-5),1,0),(sh(L(IM+f'impactPunch_heavy_00{i}'),-3),.7,0),d=.5),.001,.15),.23)
    save('crumble',i,stereo(fade(comp(mix(*[(sh(L(OG+f'ground_slam-{k%5+1}'),-2-k),1-.12*k,.11*k+R.uniform(0,.05)) for k in range(5)],*[(sh(L(IM+f'impactMining_00{k%5}'),R.uniform(-7,0)),.6-.05*k,.07+.13*k) for k in range(6)],d=1.4)),.002,.4)),.25)
for i in range(5):
    save('clang',i,fade(comp(mix((sh(L(IM+f'impactPlate_heavy_00{i}'),1),1,0),(sh(L(OG+'clang-4'),R.uniform(-3,4)),.8,0),(sh(L(OG+f'clang-{i%3+1}'),R.uniform(3,8))[:int(.9*SR)],.3,.002),(sh(L(IM+f'impactMetal_heavy_00{i}'),R.uniform(-2,3)),.35,0),d=.95)),.001,.4),.22)
    save('axe',i,fade(comp(mix((sh(L(OG+f'wood_chop-{[2,3,4,5,2][i]}'),R.uniform(-3,1)),1,0),(sh(L(OG+f'hammer-{i+1}'),R.uniform(-1,3)),.75,.006),(sh(L(IM+f'impactMetal_medium_00{i}'),R.uniform(0,4)),.3,.004),(sh(L(OG+f'wood_chop-{[4,5,2,3,5][i]}'),-1),.45,R.uniform(.12,.16)),d=.5)),.001,.12),.22)
V=[('zombie-5',7,.55),('zombie-3',8,.6),('pig3',1,.5),('zombie-5',10,.5),('pig4',2,.45)]
for i,(n,s,d) in enumerate(V):
    a=L(FS+f'pig-{n[3]}') if n[:3]=='pig' else L(OG+n); a=sh(a,s)[:int(d*SR)]; a=eq(a,lo=250); save('yelpSmall',i,fade(eq(comp(a),pts=[(20,0),(1500,2),(4000,1)]),.008,.18),.21)
for i,(f,s,d) in enumerate([(FS+'gasp-2',-6,.75),(OG+'zombie-5',2,.6),(FS+'gasp-1',-5,.6),(OG+'zombie-3',2.5,.65),(FS+'gasp-2',-4,.65)]):
    save('yelpMan',i,fade(eq(comp(sat(sh(L(f),s)[:int(d*SR)],1.3)),lo=110,pts=[(20,0),(700,1),(2500,2),(9000,-1)]),.008,.2),.21)
for i,(n,s) in enumerate([(2,-4),(4,-5),(3,-6)]): save('yelpBig',i,fade(eq(comp(sat(mix((sh(L(OG+f'zombie-{n}'),s)[:int(1.2*SR)],1,0),(eq(sh(L(OG+f'roar-{[4,5,4][i]}'),-3),hi=1500),.5,0)),1.6)),lo=50),.01,.4),.25)

# ---- avisos ----
t=L(FS+'trumpet-1')[:int(1.6*SR)]; hn=lambda s,d:fade(eq(sh(t,s)[:int(d*SR)],lo=60,hi=1500),.06,.35)
save('horn',0,stereo(eq(comp(sat(mix((hn(-14,.95),1,0),(hn(-21,.95),.7,.01),(hn(-9,2),1,.8),(hn(-16,2),.8,.81),(hn(-21,2),.5,.82),(eq(L(OG+'breath-1'),lo=400,hi=3000),.12,0)),1.5)),pts=[(20,0),(200,2),(900,1),(5000,-4)]),.4),.25)
for i,n in enumerate(['money-coin-drop','money-coin-stack']): save('coin',i,fade(eq(L(n)[:int(.4*SR)],lo=300),.001,.2),.2)
save('coin',2,fade(eq(L(RP+'handleCoins2')[:int(.6*SR)],lo=300),.001,.2),.2)
save('up',0,stereo(fade(mix((L(OG+'magic-1'),.8,0),(L('shimmer-medium-soft'),.4,.1),(eq(sh(L('whoosh-medium-soft'),-5),hi=2000),.5,0)),.005,.4),.4),.2)
save('egg',0,stereo(fade(mix((sh(L(OG+'magic-5'),-7),1,0),(eq(L('impact-deep-soft'),hi=300),.6,0)),.004,.4)),.2)
save('save',0,stereo(fade(mix((L(OG+'magic-4'),1,0),(L('shimmer-short-soft'),.4,.2)),.004,.4),.4),.2)
save('heal',0,fade(L(OG+'magic-2'),.01,.4),.17)

# ---- ambientes (15 s, estéreo com tomadas diferentes em cada lado) ----
D=14.8; two=lambda f:np.stack([f(),f()])
def amb(*ls): return two(lambda:mix(*[(g(),v,0) for g,v in ls],d=D))
loopfile('ambSerra',amb((lambda:eq(np.roll(fit(L(OG+f'forest-{R.integers(2,6)}'),D),R.integers(0,9*SR)),lo=120),1),(lambda:eq(np.roll(fit(L(OG+'forest-1'),D),R.integers(0,9*SR)),lo=900),.55),(lambda:eq(fit(L(OG+'wind-4'),D),lo=150),.35)),1.5,target=.13,q=6)
loopfile('ambPico',amb((lambda:np.roll(fit(L(OG+'wind-4'),D),R.integers(0,9*SR)),1),(lambda:fit(sh(L(OG+f'wind-{R.integers(1,3)}'),-2),D),.8),(lambda:eq(fit(L(OG+'spray-2'),D),lo=3000,hi=9000),.05)),1.5,target=.14,q=6)
loopfile('ambCratera',amb((lambda:eq(np.roll(fit(L(OG+'campfire-1'),D),R.integers(0,9*SR)),hi=2500),.7),(lambda:eq(th(R.integers(0,5),D),hi=200),.9),(lambda:eq(fit(sh(L(OG+'bubbles-1'),-14),D),lo=40,hi=900),.8),(lambda:eq(fit(sh(L(OG+'wind-4'),-6),D),hi=600),.4)),1.5,target=.14,q=6)
loopfile('ambPantano',amb((lambda:eq(np.roll(fit(L(OG+'crickets-2'),D),R.integers(0,9*SR)),lo=600),.8),(lambda:fit(L(OG+f'forest-{R.integers(3,6)}'),D),.35),(lambda:mix(*[(L(OG+f'frog-{R.integers(1,4)}'),R.uniform(.2,.7),R.uniform(0,D-1.5)) for _ in range(6)],d=D),.6),(lambda:eq(fit(L(OG+'water_flow-1'),D),lo=200),.12)),1.5,target=.13,q=6)

def enc(j): f,b,c,q=j; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(c),'-i','-','-codec:a','libmp3lame','-q:a',str(q),'-map_metadata','-1',f+'.mp3'],input=b,check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(enc,jobs))
print(' | '.join(f"{n} x{len(v)} {np.mean([x[0] for x in v]):.2f}s pk{max(x[1] for x in v):.2f} ld{np.mean([x[2] for x in v]):.2f}" for n,v in info.items())); print(LOOPS); json.dump(sorted(used),open('used.json','w'))
