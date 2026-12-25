# Trilha original de "Serra dos Dragões": escreve as partituras (MIDI) e grava com o banco FluidR3 (licença MIT).
import struct, subprocess, sys, os, numpy as np
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'; SR=44100
CH={'Dm':[50,53,57],'Bb':[46,50,53],'F':[53,57,60],'C':[48,52,55],'Gm':[55,58,62],'A':[45,49,52],'Am':[45,48,52],'Eb':[51,55,58],'D':[50,54,57],'G':[43,47,50],'Em':[52,55,59]}
PA=['Dm','Bb','F','C','Gm','Dm','A','A']; PB=['Bb','C','Dm','Am','Gm','F','Gm','A']
# tema dos dragões: (tempo, nota, duração) em cada compasso
TA=[[(0,62,1.5),(1.5,64,.5),(2,65,2)],[(0,69,2),(2,67,1),(3,65,1)],[(0,72,3),(3,69,1)],[(0,67,3),(3,64,1)],[(0,70,2),(2,69,1),(3,67,1)],[(0,69,2),(2,65,2)],[(0,64,1.5),(1.5,65,.5),(2,67,1),(3,64,1)],[(0,61,3.6)]]
TB=[[(0,74,2),(2,72,1),(3,70,1)],[(0,72,1.5),(1.5,74,.5),(2,76,2)],[(0,77,3),(3,76,1)],[(0,76,2),(2,72,2)],[(0,74,1.5),(1.5,72,.5),(2,70,2)],[(0,72,2),(2,69,2)],[(0,70,1),(1,69,1),(2,67,1),(3,65,1)],[(0,64,2),(2,61,1.8)]]
class Song:
    def __init__(s,bpm,bars): s.bpm=bpm; s.bars=bars; s.beats=bars*4; s.ev=[]; s.ch={}; s.r=np.random.default_rng(5)
    def inst(s,name,prog,pan=64,vol=100,drum=False):
        c=9 if drum else [i for i in range(16) if i!=9 and i not in [v[0] for v in s.ch.values()]][0]; s.ch[name]=(c,prog,pan,vol); return name
    def n(s,i,t,p,d,v,loose=.012): # nota com leve imprecisão humana
        t+=s.r.normal(0,loose); v=int(np.clip(v+s.r.normal(0,4),8,127)); t%=s.beats; s.ev.append((t,s.ch[i][0],int(p),max(.05,d),v))
    def swell(s,i,t,d,a,b): # crescendo pelo controle de expressão
        for k in range(17): s.ev.append(((t+d*k/16)%s.beats,s.ch[i][0],'x',11,int(a+(b-a)*k/16)))
    def pad(s,i,bar,ch,v,oct=0,inv=True,d=4.05):
        for p in CH[ch]: s.n(i,bar*4,p+12*oct,d,v,.02)
    def mel(s,i,bar,T,v,tr=0,leg=1.02):
        for b,m in enumerate(T):
            for t,p,d in m: s.n(i,(bar+b)*4+t,p+tr,d*leg,v+(5 if t==0 else 0))
    def render(s,out,loop=True,tail=0):
        L=s.beats; reps=3 if loop else 1; tk=480; E=[]
        for c,prog,pan,vol in s.ch.values():
            for m in ([0xC0|c,prog],[0xB0|c,7,vol],[0xB0|c,10,pan],[0xB0|c,11,110]): E.append((0,0,bytes(m)))
        N={}
        for i,e in enumerate(s.ev): # a mesma nota repetida precisa soltar antes de tocar de novo
            if e[2]!='x': N.setdefault((e[1],e[2]),[]).append(i)
        for ix in N.values():
            ix.sort(key=lambda i:s.ev[i][0])
            for k,i in enumerate(ix):
                e=s.ev[i]; nx=s.ev[ix[(k+1)%len(ix)]][0]+(L if k==len(ix)-1 else 0); s.ev[i]=(e[0],e[1],e[2],max(.03,min(e[3],nx-e[0]-.02)),e[4])
        for r in range(reps):
            for e in s.ev:
                t=e[0]+r*L
                if e[2]=='x': E.append((t,1,bytes([0xB0|e[1],e[3],min(127,e[4])])))
                else: E.append((t,2,bytes([0x90|e[1],e[2],e[4]]))); E.append((t+e[3],0.5,bytes([0x80|e[1],e[2],0])))
        E.sort(key=lambda x:(x[0],x[1])); b=b'\0\xff\x51\x03'+struct.pack('>I',round(6e7/s.bpm))[1:]; last=0
        def vl(n):
            o=[n&127]; n>>=7
            while n: o.insert(0,n&127|128); n>>=7
            return bytes(o)
        for t,_,m in E: k=int(round(t*tk)); b+=vl(k-last)+m; last=k
        b+=vl(int((tail+4)*tk*s.bpm/60))+b'\xff\x2f\0'
        open(out+'.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,tk)+b'MTrk'+struct.pack('>I',len(b))+b)
        subprocess.run(['fluidsynth','-ni','-q','-g','.45','-r',str(SR),'-R','0','-C','0','-o','synth.polyphony=512','-O','float','-T','raw','-F',out+'.raw',SF,out+'.mid'],check=True,capture_output=True)
        a=np.fromfile(out+'.raw',np.float32).reshape(-1,2).T.astype(float); os.remove(out+'.raw'); sec=L*60/s.bpm
        a=master(a)
        if loop: p=.15; a=a[:,int((sec-p)*SR):int((2*sec+p)*SR)]
        else: a=a[:,:int((sec+tail)*SR)]; f=int(1.5*SR); a[:,-f:]*=np.linspace(1,0,f)**2
        lv=np.sqrt(np.mean(a**2)); a*=.13/lv; k=.75; a=np.where(np.abs(a)>k,np.sign(a)*(k+.2*np.tanh((np.abs(a)-k)/.2)),a)
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-codec:a','libmp3lame','-q:a','4','-map_metadata','-1',out+'.mp3'],input=a.T.astype(np.float32).tobytes(),check=True)
        q=[round(float(20*np.log10(np.sqrt(np.mean(x**2))+1e-9)),1) for x in np.array_split(a[:,::1],8,axis=1)]
        print(os.path.basename(out),'laco %.5fs'%sec,'pico %.2f'%np.abs(a).max(),'dB por trecho',q,os.path.getsize(out+'.mp3')//1024,'KB',flush=True)
def fconv(a,h): N=1<<int(np.ceil(np.log2(len(a)+len(h)))); return np.fft.irfft(np.fft.rfft(a,N)*np.fft.rfft(h,N),N)[:len(a)]
def shape(a,pts): N=1<<int(np.ceil(np.log2(a.shape[-1]+4096))); f=np.fft.rfftfreq(N,1/SR); g=10**(np.interp(np.log10(np.maximum(f,10)),[np.log10(p[0]) for p in pts],[p[1] for p in pts])/20); return np.fft.irfft(np.fft.rfft(a,N)*g,N)[...,:a.shape[-1]]
def master(a): # sala de concerto + equalização + cola
    r=np.random.default_rng(3); n=int(2.6*SR); t=np.arange(n)/SR; o=[]
    for c in range(2):
        h=r.normal(0,1,n)*np.exp(-t*2.9); h=shape(h,[(10,-20),(180,-3),(500,0),(2500,-2),(6000,-12),(16000,-30)]); h[:int(.022*SR)]=0; h/=np.sqrt((h**2).sum()); o.append(a[c]+.34*fconv(a[c]*.75+a[1-c]*.25,h))
    a=shape(np.array(o),[(10,-30),(30,-8),(55,0),(250,-1.5),(600,0),(3000,1.5),(9000,2.5),(18000,0)]); a/=np.abs(a).max()
    w=int(.05*SR); e=np.sqrt(np.convolve((a**2).mean(0),np.ones(w)/w,'same')+1e-9); th=np.percentile(e,70); return a*np.where(e>th,(e/th)**-.4,1)

def menu():
    s=Song(80,16)
    for a in [('vio',48,50,104),('cel',42,78,100),('hrn',60,44,112),('hrp',46,30,92),('cho',52,64,84),('bas',43,80,92),('tim',47,64,100),('flu',73,40,92),('tbn',57,84,80)]: s.inst(*a)
    s.inst('drm',48,64,90,True)
    for b,c in enumerate(PA+PB):
        s.pad('vio',b,c,58+(b>7)*10,1); s.n('cel',b*4,CH[c][0]-12+(12 if CH[c][0]<48 else 0),4,72); s.n('bas',b*4,CH[c][0]-12,4,66)
        for k in range(8): s.n('hrp',b*4+k*.5,(CH[c]+[CH[c][0]+12])[[0,1,2,3,2,3,1,2][k]]+12,1.2,52+(k==0)*14)
        if b%2==0: s.n('tim',b*4,CH[c][0]-12 if CH[c][0]>47 else CH[c][0],2,62+(b>7)*18)
        if b>=8: s.pad('cho',b,c,62,1); s.n('tbn',b*4,CH[c][0],3.8,58); s.n('tbn',b*4,CH[c][2],3.8,52)
    s.mel('hrn',0,TA,84); s.mel('flu',8,TB,78,12); s.mel('hrn',8,TB,82,-12); s.mel('vio',8,TB,80,0)
    for b in (7,15):
        for k in range(16): s.n('tim',b*4+2+k*.125,45,.2,30+k*4)
    s.n('drm',32,49,3,74); s.n('drm',0,49,3,56); s.swell('vio',28,4,85,122); s.swell('vio',60,4,122,100); return s
def calm():
    s=Song(60/.83,16)
    for a in [('str',48,64,84),('hrp',46,38,104),('flu',73,48,98),('oba',68,82,86),('cel',42,80,92),('cst',8,28,74),('cho',52,64,62),('gtr',24,92,74)]: s.inst(*a)
    for b,c in enumerate(PA+PB):
        s.pad('str',b,c,44,1); s.n('cel',b*4,CH[c][0]-(12 if CH[c][0]>50 else 0),4,58); x=CH[c]+[CH[c][0]+12,CH[c][1]+12]
        for k,j in enumerate([0,2,3,4,3,2,1,2]): s.n('hrp',b*4+k*.5,x[j]+12*(b%8>3 and k>3)+0,1.6,56+(k==0)*12-(k%2)*6,.018)
        for k,j in ((0,0),(1.5,2),(2.5,1)): s.n('gtr',b*4+k,x[j],1.4,46)
        if b%2==0: s.n('cst',b*4+3,x[2]+24,1,44); s.n('cst',b*4+3.5,x[3]+24,1.5,40)
        if b>=8: s.pad('cho',b,c,44,1)
    s.mel('flu',0,TA,72,12,.97); s.mel('oba',8,TB[:4],70,0,.97); s.mel('flu',12,TB[4:],72,0,.97)
    for b in range(0,16,4): s.swell('str',b*4,8,80,108); s.swell('str',b*4+8,8,108,80)
    return s
def drums(s,b,lv,fill=False): # taikos e orquestra: acentos 3-3-2
    for t,v in ((0,118),(1.5,104),(3,110)): s.n('tko',b*4+t,43,1,v*lv,.008); s.n('drm',b*4+t,36,1,96*lv,.008)
    for k in range(16):
        if k not in (0,6,12): s.n('tk2',b*4+k*.25,[55,52][k%2],.3,(44+(k%4==0)*24+(k%4==2)*8)*lv,.01)
    if lv>.8:
        for t in (1,3): s.n('drm',b*4+t,38,.3,70*lv)
        for t in (3.5,3.75): s.n('drm',b*4+t,38,.2,46*lv)
    if fill:
        for k in range(8): s.n('tko',b*4+2+k*.25,[48,46,45,43][k//2],.4,80+k*5); s.n('drm',b*4+2+k*.25,38,.2,56+k*7)
def battle():
    s=Song(60/.43,32)
    for a in [('ost',48,44,108),('oc',42,84,112),('piz',45,70,86),('hrn',60,44,116),('tpt',56,52,84),('tbn',57,82,100),('tub',58,74,92),('vln',49,38,98),('cho',52,64,88),('tko',116,60,120),('tk2',116,76,92),('tim',47,64,96)]: s.inst(*a)
    s.inst('drm',48,64,104,True); P=PA+PA+PB+PA
    for b,c in enumerate(P):
        sec=b//8; r=CH[c][0]-(12 if CH[c][0]>50 else 0); f=CH[c][2]-(12 if CH[c][2]>58 else 0); t3=CH[c][1]-(12 if CH[c][1]>55 else 0)
        for k,p in enumerate([r,r,f,r,r,t3,r,f]): # ostinato das cordas
            a=k in (0,3,6); s.n('ost',b*4+k*.5,p+12,.26,82+a*24,.007); s.n('oc',b*4+k*.5,p,.3,84+a*24,.007)
            if sec!=1: s.n('piz',b*4+k*.5,p+12,.3,60+a*16)
            if sec in(2,3): s.n('ost',b*4+k*.5+.25,p+12,.18,66,.007)
        drums(s,b,[.8,.9,.95,1][sec],b%8==7)
        s.n('tim',b*4,r,1,84); s.n('tub',b*4,r,2.8 if sec else 1.2,74+sec*7)
        if sec==0:
            for t in (0,1.5): 
                for p in CH[c]: s.n('tbn',b*4+t,p,.4,88 if b%2==0 else 66)
        if sec>=1:
            for p in CH[c]: s.n('tbn',b*4,p,3.6,56+sec*8)
        if sec>=2: s.pad('cho',b,c,70+sec*8,1)
        if b%8==0: s.n('drm',b*4,49,3,92); s.n('drm',b*4,57,3,70)
    s.mel('vln',4,TA[4:],70,12); s.mel('hrn',8,TA,104); s.mel('hrn',8,TA,84,-12); s.mel('vln',16,TB,98,12); s.mel('vln',16,TB,88,0); s.mel('tpt',20,TB[4:],86,0)
    s.mel('hrn',24,TA,112,0); s.mel('tpt',24,TA,96,12); s.mel('vln',24,TA,100,12); s.mel('hrn',24,TA,92,-12); s.swell('cho',92,4,80,124); s.swell('vln',60,4,90,124); return s
def boss():
    s=Song(150,32)
    for a in [('ost',48,44,108),('oc',42,84,114),('trm',44,40,96),('hrn',60,46,112),('tbn',57,82,112),('tub',58,74,106),('cho',52,64,104),('bel',14,30,96),('tko',116,60,124),('tk2',116,78,96),('tim',47,64,106),('vln',49,40,96),('org',19,64,58)]: s.inst(*a)
    s.inst('drm',48,64,108,True); P=['Dm','Dm','Eb','Dm','Gm','Eb','A','A']*2+['Dm','Eb','Dm','Eb','Gm','Gm','A','A']+PA
    for b,c in enumerate(P):
        sec=b//8; r=CH[c][0]-(12 if CH[c][0]>50 else 0); pat=[0,0,1,0,7,6,1,0] if c!='A' else [0,0,1,0,4,3,1,0]
        for k in range(8):
            a=k in (0,3,6); p=r+pat[k]
            if sec!=2 or k in(0,3): s.n('ost',b*4+k*.5,p+12,.22,84+a*26,.006); s.n('ost',b*4+k*.5+.25,p+12,.16,68,.006); s.n('oc',b*4+k*.5,p,.28,90+a*24,.006)
        if sec!=2: drums(s,b,[.85,.95,0,1][sec],b%8==7)
        else:
            for t,v in ((0,112),(.5,84),(2.5,96)): s.n('tko',b*4+t,41,1,v)
            if b%8>5:
                for k in range(16): s.n('drm',b*4+k*.25,38,.2,28+((b%8-6)*16+k)*2.6); s.n('tim',b*4+k*.25,45,.2,36+((b%8-6)*16+k)*2)
        s.n('tub',b*4,r-0,3.4,92); s.n('tim',b*4,r,1,96)
        if b%4==0: s.n('bel',b*4,62,6,96); s.n('bel',b*4,50,6,80)
        for p in CH[c]: s.n('trm',b*4,p+24,4,58+(b%8)*4); s.n('org',b*4,p,3.9,64)
        if sec in (1,3):
            for t in ((0,.9),(1.5,.9),(3,.7)):
                for p in CH[c]: s.n('cho',b*4+t[0],p+12,t[1],108)
        if sec==2: s.pad('cho',b,c,60+(b%8)*7,1)
        if b%8==0: s.n('drm',b*4,49,3,104); s.n('drm',b*4,57,3,96)
    M=[[(0,50,1.5),(1.5,51,.5),(2,50,2)],[(0,56,1.5),(1.5,55,.5),(2,53,2)],[(0,51,1.5),(1.5,53,.5),(2,55,2)],[(0,50,3.5)],[(0,58,1.5),(1.5,57,.5),(2,55,2)],[(0,55,1.5),(1.5,53,.5),(2,51,2)],[(0,49,2),(2,52,2)],[(0,57,3.5)]] # motivo do Caçador
    for b in (0,8): s.mel('tbn',b,M,106); s.mel('hrn',b,M,92 if b else 74,12 if b else 0)
    s.mel('vln',8,M,88,24); s.mel('hrn',24,TA,114); s.mel('tbn',24,TA,104,-12); s.mel('vln',24,TA,104,12); return s
def win():
    s=Song(96,4)
    for a in [('tpt',56,50,100),('hrn',60,42,112),('tbn',57,82,96),('str',48,60,108),('cho',52,64,92),('tim',47,64,104),('hrp',46,34,92),('tub',58,74,90)]: s.inst(*a)
    s.inst('drm',48,64,100,True)
    for b,c in enumerate(['D','G','A','D']):
        s.pad('str',b,c,86,1); s.pad('cho',b,c,78,1); s.pad('tbn',b,c,78); s.n('tub',b*4,CH[c][0]-12+(12 if CH[c][0]<46 else 0),3.8,82); s.n('tim',b*4,CH[c][0]-(12 if CH[c][0]>50 else 0),2,96)
    T=[[(0,62,.7),(.75,62,.25),(1,66,1),(2,69,2)],[(0,71,1.5),(1.5,69,.5),(2,67,1),(3,71,1)],[(0,73,2),(2,69,1),(3,73,1)],[(0,74,4)]]; s.mel('hrn',0,T,106); s.mel('tpt',0,T,92,0); s.mel('str',0,T,92,12)
    for k in range(12): s.n('hrp',12+k*.16,[62,66,69,74][k%4]+12*(k//4),2,80)
    for k in range(12): s.n('tim',11+k/12,45,.2,50+k*5)
    s.n('drm',0,49,3,96); s.n('drm',12,49,4,112); s.n('drm',12,57,4,100); return s
def lose():
    s=Song(66,3)
    for a in [('cel',42,70,116),('str',48,60,92),('cho',52,64,80),('tim',47,64,90),('hrn',60,44,84)]: s.inst(*a)
    for b,c in enumerate(['Dm','Gm','Dm']): s.pad('str',b,c,56,0); s.pad('cho',b,c,52,0); s.n('tim',b*4,38 if c=='Dm' else 43,3,66)
    s.mel('cel',0,[[(0,69,1.5),(1.5,67,.5),(2,65,2)],[(0,62,1.5),(1.5,58,.5),(2,57,1),(3,55,1)],[(0,50,4)]],96,-12); s.mel('hrn',2,[[(0,50,4)]],60); return s
os.makedirs('mus',exist_ok=True); W=sys.argv[1:] or ['menu','calm','battle','boss','win','lose']
for w in W: globals()[w]().render('mus/'+w,loop=w not in('win','lose'),tail=3.5)
