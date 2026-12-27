# Monta os companheiros (pasta gente/) a partir de três pacotes CC0 de Quaternius: Universal Base Characters, Modular Character Outfits - Fantasy e Universal Animation Library.
# Uso: python monta.py <pasta com base/, outfit/ e anim/ extraídos> <pasta gente de saída> [ids]
# Cada pessoa vira <id>.bin (malha com 22 ossos) e <id>.webp (textura única); gente.json guarda ossos e movimentos.
import sys,json,struct,os,colorsys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def rot(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def quat(m):
    t=np.trace(m)
    if t>0: s=np.sqrt(t+1)*2; q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m))); j=(i+1)%3; k=(i+2)%3; s=np.sqrt(1+m[i,i]-m[j,j]-m[k,k])*2; q=[0]*4; q[i]=s/4; q[j]=(m[j,i]+m[i,j])/s; q[k]=(m[k,i]+m[i,k])/s; q[3]=(m[k,j]-m[j,k])/s
    q=np.array(q); return q/np.linalg.norm(q)
class G:
    def __init__(s,p):
        b=open(p,'rb').read(); s.dir=os.path.dirname(p)
        if b[:4]==b'glTF': n=struct.unpack('<I',b[12:16])[0]; s.g=json.loads(b[20:20+n]); s.bins=[b[28+n:]]
        else: s.g=json.loads(b); s.bins=[open(os.path.join(s.dir,x['uri'].replace('%20',' ')),'rb').read() for x in s.g['buffers']]
        s.names=[n.get('name') for n in s.g['nodes']]; s.par={c:i for i,n in enumerate(s.g['nodes']) for c in n.get('children',[])}
    def acc(s,i):
        a=s.g['accessors'][i]
        if 'sparse' in a: # só alguns pontos mudam
            q=a['sparse']; n=NC[a['type']]; rd=lambda e,t,m:np.frombuffer(s.bins[s.g['bufferViews'][e['bufferView']]['buffer']],t,q['count']*m,s.g['bufferViews'][e['bufferView']].get('byteOffset',0)+e.get('byteOffset',0)).reshape(-1,m)
            r=np.zeros((a['count'],n)) if 'bufferView' not in a else s.acc_({k:x for k,x in a.items() if k!='sparse'}).copy(); r[rd(q['indices'],CT[q['indices']['componentType']],1)[:,0]]=rd(q['values'],CT[a['componentType']],n); return r
        return s.acc_(a)
    def acc_(s,a):
        v=s.g['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; n=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); r=np.frombuffer(s.bins[v['buffer']],t,n*a['count'],o).reshape(-1,n)
        return r/np.iinfo(t).max if a.get('normalized') else r.astype(np.float64) if t==np.float32 else r
    def R(s,i): R=rot(s.g['nodes'][i].get('rotation',[0,0,0,1])); return s.R(s.par[i])@R if i in s.par else R
    def P(s,i): t=np.array(s.g['nodes'][i].get('translation',[0,0,0.])); return s.P(s.par[i])+s.R(s.par[i])@t if i in s.par else t
SRC,OUT=sys.argv[1:3]; ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None
B=SRC+'/base/Universal Base Characters[Standard]/'; O=SRC+'/outfit/Modular Character Outfits - Fantasy[Standard]/'; OG=O+'Exports/glTF (Godot-Unreal)/Modular Parts/'; OT=O+'Textures/'; H=B+'Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/'
UAL=G(SRC+'/anim/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb')
BONES=['pelvis','spine_01','spine_02','spine_03','neck_01','Head']+[b+s for s in ('_l','_r') for b in ('clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball')]
PAR={'pelvis':None,'spine_01':'pelvis','spine_02':'spine_01','spine_03':'spine_02','neck_01':'spine_03','Head':'neck_01'}
for s in ('_l','_r'): PAR.update({'clavicle'+s:'spine_03','upperarm'+s:'clavicle'+s,'lowerarm'+s:'upperarm'+s,'hand'+s:'lowerarm'+s,'thigh'+s:'pelvis','calf'+s:'thigh'+s,'foot'+s:'calf'+s,'ball'+s:'foot'+s})
def reduce(n): # dedos viram mão; o resto sobe até um osso conhecido
    if n in BONES: return n
    s=n[-2:]
    return 'hand'+s if any(n.startswith(k) for k in ('index','middle','ring','pinky','thumb')) else 'ball'+s if n.startswith('ball') else 'pelvis'
REG={k:G(OG+k+'_Peasant_Body.gltf') for k in ('Male','Female')}; BASE={k:G(B+'Base Characters/Godot - UE/Superhero_%s_FullBody.gltf'%k) for k in ('Male','Female')}
JP={k:{b:g.P(g.names.index(b)) for b in BONES} for k,g in REG.items()}; JR={k:{b:g.R(g.names.index(b)) for b in BONES} for k,g in REG.items()}

# ---- movimentos: diferença em relação à pose em T, aplicada ao esqueleto de cada corpo ----
CLIPS={'idle':'Idle_Loop','talk':'Idle_Talking_Loop','run':'Jog_Fwd_Loop','walk':'Walk_Loop','formal':'Walk_Formal_Loop','sword':'Sword_Attack','guard':'Sword_Idle','cast':'Spell_Simple_Shoot','aim':'Pistol_Idle_Loop','jab':'Punch_Cross','dance':'Dance_Loop','work':'Interact','jump':'Jump_Start'}
def slerp(a,b,u):
    d=np.dot(a,b)
    if d<0: b=-b; d=-d
    r=a+(b-a)*u if d>.9995 else (np.sin((1-u)*np.arccos(d))*a+np.sin(u*np.arccos(d))*b)/np.sin(np.arccos(d)); return r/np.linalg.norm(r)
def clips(FPS=20):
    out={}; n0={b:UAL.R(UAL.names.index(b)) for b in BONES}; chain=[]
    def allp(i):
        r=[]; 
        while i is not None: r.append(i); i=UAL.par.get(i)
        return r[::-1]
    for name,src in CLIPS.items():
        a=next(x for x in UAL.g['animations'] if x['name']==src); tr={}
        for c in a['channels']:
            s=a['samplers'][c['sampler']]; tr[(c['target']['node'],c['target']['path'])]=(UAL.acc(s['input'])[:,0],UAL.acc(s['output']))
        T=max(t[0].max() for t in tr.values()); N=max(2,int(round(T*FPS))+1); res={k:[] for k in REG}; py=[]
        for f in range(N):
            t=T*f/(N-1); W={}
            def world(i):
                if i in W: return W[i]
                k=tr.get((i,'rotation'))
                if k is not None: j=min(max(np.searchsorted(k[0],t)-1,0),len(k[0])-2); u=np.clip((t-k[0][j])/(k[0][j+1]-k[0][j]),0,1); q=slerp(k[1][j],k[1][j+1],u)
                else: q=np.array(UAL.g['nodes'][i].get('rotation',[0,0,0,1.]))
                R=rot(q); W[i]=world(UAL.par[i])@R if i in UAL.par else R; return W[i]
            D={b:world(UAL.names.index(b))@n0[b].T for b in BONES}; k=tr.get((UAL.names.index('pelvis'),'translation')); pi=UAL.names.index('pelvis'); rp=np.array(UAL.g['nodes'][pi]['translation'])
            p=np.array([np.interp(t,k[0],k[1][:,j]) for j in range(3)]) if k else rp; py.append((UAL.R(UAL.par[pi])@(p-rp)).tolist())
            for s in REG:
                w={b:D[b]@JR[s][b] for b in BONES}; res[s].append([quat(w[b] if PAR[b] is None else w[PAR[b]].T@w[b]) for b in BONES])
        for s in REG: # mantém o sinal contínuo
            q=np.array(res[s]); 
            for f in range(1,N): m=(q[f]*q[f-1]).sum(1)<0; q[f][m]*=-1
            res[s]=q
        out[name]={'t':round(float(T),3),'n':N,'p':np.round(np.array(py),4).tolist(),'q':res}
    return out

# ---- texturas ----
CACHE={}
def img(p,size,crop=None):
    k=(p,size,crop)
    if k not in CACHE:
        im=Image.open(p).convert('RGB')
        if crop: w=im.size[0]; im=im.crop([int(c*w) for c in crop])
        CACHE[k]=np.asarray(im.resize((size,size),Image.LANCZOS)).astype(np.float64)/255
    return CACHE[k].copy()
hexc=lambda h:np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255])
lum=lambda a:a@np.array([.3,.59,.11])
def hsv(a): mx=a.max(-1); mn=a.min(-1); d=mx-mn+1e-9; r,g,b=a[...,0],a[...,1],a[...,2]; h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60; return h,d/(mx+1e-9),mx
def relief(kind,size): n=img(OT+'%s/T_%s_Normal.png'%(kind,kind),size)*2-1; return np.clip(.42+.6*n[...,2:3]+.22*n[...,1:2],.35,1.25)
def outfit(kind,var,size,pal,legs=None): # pal: cor nova para cada tecido; None deixa como veio
    a=img(OT+'%s/T_%s_%sBaseColor.png'%(kind,kind,'' if var==1 else '%d_'%var),size); h,s,v=hsv(a); L=lum(a); o=a.copy()
    if kind=='Ranger': M={'pano':(h>70)&(h<170)&(s>.25)&(v>.24),'calca':(h>70)&(h<200)&(s>.25)&(v<=.24),'couro':(h<50)&(s>.25)}
    else: M={'pano':(v>.5)&(s<.45),'calca':legs,'colete':((v<=.5)|(s>=.45))&~legs}
    for k,m in M.items():
        if m is None: continue
        c=pal.get(k)
        if c is None or not m.any(): continue
        q=L[m]/max(1e-3,np.median(L[m])); o[m]=np.clip(hexc(c)*np.clip(.55+.45*q,.25,1.7)[:,None],0,1)
    return np.clip(o*relief(kind,size),0,1)
def tint(a,c,lo=.35): L=lum(a); return np.clip(hexc(c)*(lo+(1-lo)*(L/np.percentile(L,85)))[...,None]**1.25,0,1)
A=1024
CELL={'A':(0,0,640),'cabelo':(640,0,384),'rosto':(640,384,384),'B':(0,640,384),'pele':(384,640,256),'olho':(384,896,128)}

# ---- quem é quem ----
KID=dict(Head=1.34,neck_01=(1,.7,1),spine_03=(.84,.95,.92),spine_02=(.88,.92,.95),spine_01=(.9,.92,.97),pelvis=(.92,.95,.97),clavicle=(.8,1,1),upperarm=(.88,.92,.92),lowerarm=(.86,.95,.95),hand=1.02,thigh=(.95,.86,.95),calf=(.98,.82,.98),foot=1.02,ball=1.02)
P=lambda k,*parts:[(k,p) for p in parts]
WHO={
 'fire':dict(sex='Female',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_Buns',hc=0xd2461a,skin=0xffffff,face=.0,shape=KID,pal=dict(pano=0xf3e2c2,calca=0x5b3a2a,colete=0xa8562c),grip='r'),
 'poison':dict(sex='Female',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_Long',hc=0x1d1413,skin=0x9a6242,size=.15,pal=dict(pano=0x7f9a3e,calca=0x3d4d26,colete=0x6a3d72),grip='r',shape=dict(Head=1.06)),
 'ice':dict(sex='Male',parts=P('Ranger','Arms','Arms_Bracer','Body','Body_Belts','Legs')+P('Peasant','Feet'),hair='Hair_SimpleParted',beard=1,hc=0xdcb562,skin=0xfff0e6,pal=dict(pano=0x3f78a8,calca=0x27384e),pal2={},grip='l',shape=dict(Head=1.05,upperarm=(1,.94,.94))),
 'thunder':dict(sex='Male',parts=P('Ranger','Arms','Arms_Bracer','Body','Body_Belts','Legs')+P('Peasant','Feet'),hair='Hair_SimpleParted',beard=1,hc=0xf0ece2,skin=0xf6d6c0,size=1,pal=dict(pano=0x3a3f9c,calca=0x2a2350,couro=0xb98a34),pal2=dict(colete=0x7a3a24),grip='r',shape=dict(Head=1.08,spine_03=(1.1,1,1.12),spine_02=(1.14,1,1.2),spine_01=(1.16,1,1.24),pelvis=(1.1,1,1.12))),
 'twin':dict(sex='Male',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_SimpleParted',hc=0x6a3f22,skin=0xffe6d4,shape=KID,pal=dict(pano=0xf08030,calca=0x4c3a2e,colete=0x8a3a1c),grip='r'),
 'twin2':dict(sex='Male',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_SimpleParted',mirror=1,hc=0x6a3f22,skin=0xffe6d4,shape=KID,pal=dict(pano=0x58a8dc,calca=0x2e3a4c,colete=0x24507c),grip='r'),
 'night':dict(sex='Female',parts=P('Ranger','Arms','Arms_Bracer','Body','Body_Belts','Head_Hood','Legs')+P('Peasant','Feet'),hair='Hair_BuzzedFemale',hc=0x2a1a30,hat=.13,skin=0xe6b698,pal=dict(pano=0x5b3d94,calca=0x231c3c,couro=0x3c3148),pal2=dict(colete=0x2a2238),grip='lr',shape=dict(Head=1.04)),
 'wind':dict(sex='Male',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_Buzzed',hc=0x1c1210,hat=.1,skin=0x8a5636,shape=KID,pal=dict(pano=0xf5efe0,calca=0x5a6a46,colete=0x2f8a76),grip=''),
 'tide':dict(sex='Female',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_Buns',hc=0xe4e2de,hat=.105,skin=0xdca484,size=1,old=1,pal=dict(pano=0xf2c23c,calca=0x2f5a6c,colete=0xd89a24),grip='r',shape=dict(Head=1.12,spine_01=(1.32,.94,1.42),spine_02=(1.26,.94,1.34),spine_03=(1.14,.95,1.18),pelvis=(1.3,.95,1.32),thigh=(1.22,.86,1.2),calf=(1.16,.86,1.14),upperarm=(.92,1.2,1.2),lowerarm=(.92,1.1,1.1),neck_01=(1.1,.8,1.1))),
 'steel':dict(sex='Male',parts=P('Ranger','Acc_Pauldron','Arms','Arms_Bracer','Body','Body_Belts','Legs')+P('Peasant','Feet'),hair='Hair_Buzzed',beard=1,hc=0x2c1c16,hat=.1,skin=0xe0ac8c,size=1,pal=dict(pano=0x4a1c20,calca=0x26262c,couro=0x55565e),pal2=dict(colete=0x2a2a30),grip='r',shape=dict(Head=1.02,spine_03=(1.12,1.02,1.12),upperarm=(1.02,1.14,1.14),lowerarm=(1.02,1.12,1.12))),
 'crystal':dict(sex='Male',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_Buzzed',beard=1,hc=0x7a4522,hat=.09,skin=0xeab896,size=1,pal=dict(pano=0xd9cba8,calca=0x3c4f78,colete=0x8a5a34),grip='r',shape=dict(Head=1.2,neck_01=(1.1,.7,1.1),spine_01=(1.32,.86,1.42),spine_02=(1.3,.86,1.36),spine_03=(1.22,.9,1.22),pelvis=(1.24,.9,1.26),clavicle=(1.12,1,1),upperarm=(.86,1.3,1.3),lowerarm=(.84,1.28,1.28),hand=1.16,thigh=(1.24,.68,1.24),calf=(1.24,.68,1.24),foot=1.14,ball=1.14)),
 'root':dict(sex='Female',parts=P('Ranger','Arms','Arms_Bracer','Body','Body_Belts','Legs')+P('Peasant','Feet'),hair='Hair_Long',hc=0x5f9a3c,skin=0xd8a07a,pal=dict(pano=0x6f8f4a,calca=0x4a3a28,couro=0x7a5a34),pal2=dict(colete=0x5a4028),grip='r',shape=dict(Head=1.05)),
 'sand':dict(sex='Male',parts=P('Ranger','Arms','Arms_Bracer','Body','Body_Belts','Legs')+P('Peasant','Feet'),hair='Hair_Buzzed',beard=1,hc=0x2a1a12,hat=.1,skin=0xa8704a,pal=dict(pano=0xe8d2a4,calca=0x8a5a3a,couro=0x9a4a34),pal2=dict(colete=0x6a3a28),grip='lr',shape=dict(Head=1.04)),
 'echo':dict(sex='Male',parts=P('Ranger','Arms','Arms_Bracer','Body','Body_Belts','Legs')+P('Peasant','Feet'),hair='Hair_SimpleParted',hc=0xb4541e,hat=.1,skin=0xffe4d2,pal=dict(pano=0xe8d8b8,calca=0x34486a,couro=0x7a5232),pal2=dict(colete=0x3f5a9a),grip='r',shape=dict(Head=1.06,upperarm=(.98,.9,.9))),
 'magma':dict(sex='Female',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_Buns',hc=0x1c1412,skin=0x6e4630,size=.4,pal=dict(pano=0xb8482a,calca=0x33282a,colete=0x5a3a2a),grip='r',shape=dict(Head=1.04,spine_03=(1.12,1,1.08),clavicle=(1.08,1,1),upperarm=(1,1.24,1.24),lowerarm=(1,1.2,1.2),hand=1.08)),
 'mirror':dict(sex='Male',parts=P('Ranger','Arms','Arms_Bracer','Body','Body_Belts','Legs')+P('Peasant','Feet'),hair='Hair_SimpleParted',hc=0xf4f0e4,skin=0xf8dcc8,pal=dict(pano=0xd8dcf0,calca=0x3c3a68,couro=0x6a5a9a),pal2=dict(colete=0x5a5fa8),grip='lr',shape=dict(Head=1.05,upperarm=(1,.95,.95))),
 'sun':dict(sex='Female',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_Long',hc=0xe87a24,skin=0xd89a70,pal=dict(pano=0xfff0cc,calca=0x9a4a20,colete=0xf0a02c),grip='r',shape=dict(Head=1.05)),
 'aurora':dict(sex='Female',parts=P('Peasant','Arms','Body','Feet','Legs'),hair='Hair_Long',hc=0xf6dc96,skin=0xfff4ee,pal=dict(pano=0xffd9ea,calca=0xf6a8cc,colete=0xf07fb6),grip='r',shape=dict(Head=1.04)),
}
def load(g,xf=None,keep=None,size=0):
    R=[]
    for n in g.g['nodes']:
        if 'mesh' not in n: continue
        jn=[reduce(g.names[j]) for j in g.g['skins'][n['skin']]['joints']]; raw=[g.names[j] for j in g.g['skins'][n['skin']]['joints']]
        for q in g.g['meshes'][n['mesh']]['primitives']:
            a=q['attributes']; p=g.acc(a['POSITION']).copy(); nn=g.acc(a['NORMAL']).copy()
            if size and q.get('targets'): t=q['targets'][0]; p+=size*g.acc(t['POSITION']); 
            m=g.g['materials'][q['material']]['name'] if 'material' in q else ''
            R.append(dict(p=p,n=nn,uv=g.acc(a['TEXCOORD_0']).copy(),j=g.acc(a['JOINTS_0']).astype(int),w=g.acc(a['WEIGHTS_0']).copy(),i=g.acc(q['indices']).reshape(-1,3).astype(int),names=jn,raw=raw,mat=m,name=n['name'],g=g))
    return R
def sub(m,tri): u,inv=np.unique(m['i'][tri],return_inverse=True); m.update({k:m[k][u] for k in ('p','n','uv','j','w')}); m['i']=inv.reshape(-1,3); return m
def curl(m,g,side,deg): # fecha os dedos em volta do cabo
    s=1 if side=='l' else -1
    for f in ('index','middle','ring','pinky','thumb'):
        J=[g.P(g.names.index('%s_0%d_%s'%(f,k,side))) for k in (1,2,3)]; ang=[a*deg for a in ((66,84,58) if f!='thumb' else (18,30,34))]; Rs=[]; Ps=[]; R=np.eye(3); base=J[0].copy()
        for k in range(3):
            t=-s*np.radians(ang[k]); c,d=np.cos(t),np.sin(t); r=np.array([[c,-d,0],[d,c,0],[0,0,1]]) if f!='thumb' else np.array([[c,0,d*-1],[0,1,0],[d,0,c]]).T
            if k: base=base+R@(J[k]-J[k-1])
            R=R@r; Rs.append(R.copy()); Ps.append(base.copy())
        idx={'%s_0%d_%s'%(f,k+1,side):k for k in range(3)}; idx['%s_04_leaf_%s'%(f,side)]=2
        p0,n0=m['_p0'],m['_n0']
        for ji,nm in enumerate(m['raw']):
            if nm in idx:
                k=idx[nm]; w=(m['w']*(m['j']==ji)).sum(1)
                sel=w>0; m['p'][sel]+=w[sel,None]*((p0[sel]-J[k])@Rs[k].T+Ps[k]-p0[sel]); m['n'][sel]+=w[sel,None]*(n0[sel]@Rs[k].T-n0[sel])
def build(id,c):
    sx=c['sex']; M=[]; kinds=[]
    for k,p in c['parts']:
        if k not in kinds: kinds.append(k)
        f=OG+'%s_%s_%s.gltf'%(sx,k,p)
        for m in load(G(f),size=c.get('size',0)): m['slot']='pele' if 'Regular' in m['mat'] or 'Superhero' in m['mat'] else 'B' if p=='Feet' else 'AB'[kinds.index(k)]; M.append(m)
    bg=BASE[sx]; off=JP[sx]['Head']-bg.P(bg.names.index('Head')); hy=1.44 if sx=='Female' else 1.5
    for m in load(bg):
        if m['mat'].startswith('MI_Superhero'):
            hw=sum((m['w']*(m['j']==i)).sum(1) for i,n in enumerate(m['raw']) if n in('Head','neck_01')); ok=(hw>.45)&(m['p'][:,1]>hy); m=sub(m,ok[m['i']].all(1)); m['slot']='rosto'; m['head']=1
        else: m['slot']='olho' if 'Eye' in m['mat'] and 'Hair' not in m['mat'] else 'cabelo'
        m['p']+=off
        if m.get('head') and c.get('hat'): m=sub(m,~(m['p'][m['i']][:,:,1]>JP[sx]['Head'][1]+c['hat']+.022).all(1)) # nada fura o chapéu
        M.append(m)
    if sx=='Male' and c['parts'][0][0]=='Peasant':
        for m in load(bg):
            if not m['mat'].startswith('MI_Superhero'): continue
            hw=np.zeros(len(m['p'])); sh=np.zeros_like(m['p'])
            for i,n in enumerate(m['names']):
                w=(m['w']*(m['j']==i)).sum(1); sh+=w[:,None]*(JP[sx][n]-bg.P(bg.names.index(n)))
                if n[:-2] in('lowerarm','hand'): hw+=w
            m['p']=m['p']+sh; m=sub(m,(hw>.02)[m['i']].any(1)); m['slot']='pele'; m['base']=1; M.append(m)
    for h in [c['hair']]+(['Hair_Beard'] if c.get('beard') else []):
        for m in load(G(H+h+'.gltf')):
            if h=='Hair_Buzzed' or h=='Hair_BuzzedFemale': m['p']+=m['n']*.004
            m['p']+=off; m['slot']='cabelo'
            if c.get('mirror') and h!='Hair_Beard': m['p'][:,0]*=-1; m['n'][:,0]*=-1; m['i']=m['i'][:,::-1]
            if c.get('hat') and h!='Hair_Beard': m=sub(m,(m['p'][m['i']][:,:,1]<JP[sx]['Head'][1]+c['hat']).all(1))
            M.append(m)
    kid=c.get('shape') is KID; ey=.4 if kid else .14 if sx=='Female' else 0; hj=JP[sx]['Head']; cy=.106 if sx=='Female' else .1
    for m in M: # crianças: olhos maiores, queixo e nariz pequenos, sobrancelha fina
        if m['slot'] not in('rosto','olho','cabelo') or not ey: continue
        q=m['p']-hj; br=m['slot']=='cabelo' and len(q)<950 and 'yebrow' in m['name']+m['g'].g['meshes'][0]['name'] and q[:,1].max()<.15
        if br and kid: q[:,1]=(q[:,1]-q[:,1].mean())*.6+q[:,1].mean()+.006
        for e in (-1,1):
            k=np.array([.033*e,cy,.085]); d=q-k; w=ey*np.exp(-((d[:,:2]/np.array([.021,.018]))**2).sum(1))*(q[:,2]>.03); q[:,:2]+=d[:,:2]*w[:,None]*(.6 if br else 1)
        if kid and m['slot']=='rosto':
            t=np.clip((.085-q[:,1])/.09,0,1)*(q[:,1]>-.06); f=q[:,2]>-.01; q[:,0]*=1-.17*t*f; q[:,1]+=.012*t*f
            k=np.array([0,.062,.125]); d=q-k; w=.34*np.exp(-((d/np.array([.02,.026,.03]))**2).sum(1)); q-=d*w[:,None]*np.array([1,.6,1]); q[:,2]-=.4*w*.03
        m['p']=q+hj
    # rosto e pele: recorta só o pedaço usado da textura
    fm=[m for m in M if m['slot']=='rosto']; lo=np.min([m['uv'].min(0) for m in fm],0); hi=np.max([m['uv'].max(0) for m in fm],0); fc=(lo[0],lo[1],hi[0],hi[1])
    sm=[m for m in M if m['slot']=='pele']; atlas=np.zeros((A,A,3))
    def put(slot,a): x,y,s=CELL[slot]; atlas[y:y+s,x:x+s]=a
    sk=hexc(c['skin']); fp=B+'Base Characters/Textures/'+('T_Superhero_Female_Light_BaseColor.png' if sx=='Female' else 'T_Superhero_Male_Ligh.png')
    pale=lambda a:np.clip((a*.72+np.array([.99,.84,.75])*.36)*sk,0,1)
    face=img(fp,384,fc)
    if c.get('old'): n=img(B+'Base Characters/Textures/T_Superhero_%s_Normal.png'%sx,384,fc)*2-1; face*=np.clip(.6+.5*n[...,2:3]+.3*n[...,1:2],.6,1.2)
    put('rosto',pale(face))
    if sm:
        lo=np.min([m['uv'].min(0) for m in sm],0); hi=np.max([m['uv'].max(0) for m in sm],0); sc=(lo[0],lo[1],hi[0],hi[1]); put('pele',pale(img(fp if any(m.get('base') for m in sm) else OT+'Base/T_Regular_%s_Dark_BaseColor.png'%sx,256,sc)))
    hp=B+'Hairstyles/Textures/T_Hair_%d_BaseColor.png'; two=c['hair'] in('Hair_Buns','Hair_Long')
    for m in M: # dois tipos de textura de cabelo dividem o mesmo quadro
        if m['slot']=='cabelo': m['h2']='Hair_2' in m['mat']
    hx,hy0,hs=CELL['cabelo']; atlas[hy0:hy0+hs,hx:hx+hs//2]=np.asarray(Image.fromarray((tint(img(hp%1,384),c['hc'])*255).astype(np.uint8)).resize((hs//2,hs))) /255; atlas[hy0:hy0+hs,hx+hs//2:hx+hs]=np.asarray(Image.fromarray((tint(img(hp%2,384),c['hc'])*255).astype(np.uint8)).resize((hs//2,hs)))/255
    put('olho',img(B+'Base Characters/Textures/T_Eye_Brown.png',128))
    lg=None
    if kinds[0]=='Peasant': # a calça é achada pela malha das pernas
        im=Image.new('L',(640,640)); d=ImageDraw.Draw(im)
        for m in M:
            if m['name'].endswith('_Legs'):
                for t in m['i']: d.polygon([tuple(x) for x in (m['uv'][t]*640).tolist()],fill=255)
        lg=np.asarray(im.filter(ImageFilter.MaxFilter(7)))>0
    put('A',outfit(kinds[0],1,640,c['pal'],lg)); put('B',outfit('Peasant',1,384,{},np.zeros((384,384),bool))) # B: botas de couro
    S={b:np.ones(3) for b in BONES}
    for k,v in (c.get('shape') or {}).items():
        for b in BONES:
            if b==k or b[:-2]==k: S[b]=np.ones(3)*np.array(v)
    J0=JP[sx]; J1={}
    for b in BONES: p=PAR[b]; J1[b]=J0[b]*np.array([1,1,1]) if p is None else J1[p]+S[p]*(J0[b]-J0[p])
    V=[];N=[];U=[];JI=[];WE=[];I=[];base=0
    for m in M:
        if m['slot'] in('pele','A') and any(n.startswith('index') for n in m['raw']):
            m['_p0']=m['p'].copy(); m['_n0']=m['n'].copy()
            for s in 'lr': curl(m,m['g'],s,1 if s in c['grip'] else .38)
        p=m['p']; W=np.zeros((len(p),len(BONES)))
        for ji,nm in enumerate(m['names']):
            r=np.where(m['j']==ji,m['w'],0).sum(1); W[:,BONES.index(nm)]+=r
        W/=W.sum(1,keepdims=True); q=np.zeros_like(p)
        for bi,b in enumerate(BONES): q+=W[:,bi:bi+1]*(J1[b]+S[b]*(p-J0[b]))
        o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); x,y,s=CELL[m['slot']]; uv=m['uv']
        if m['slot']=='rosto': uv=(uv-np.array(fc[:2]))/(np.array(fc[2:])-np.array(fc[:2]))
        elif m['slot']=='pele': uv=(uv-np.array(sc[:2]))/(np.array(sc[2:])-np.array(sc[:2]))
        else: uv=uv-np.floor(uv+0) if (uv.min()<-.01 or uv.max()>1.01) else uv
        uv=np.clip(uv,.002,.998)
        if m['slot']=='cabelo': uv=uv*np.array([.5,1])+np.array([.5 if m['h2'] else 0,0])
        U.append((uv*s+np.array([x,y]))/A); V.append(q); nn=m['n']/np.maximum(1e-6,np.linalg.norm(m['n'],axis=1,keepdims=True)); N.append(nn); JI.append(o); WE.append(w); I.append(m['i']+base); base+=len(p)
    V,N,U,JI,WE,I=[np.concatenate(x) for x in (V,N,U,JI,WE,I)]
    fy=V[:,1].min(); V[:,1]-=fy
    for b in J1: J1[b]=J1[b]-np.array([0,fy,0])
    lo,hi=V.min(0),V.max(0); pq=np.round((V-lo)/(hi-lo)*65535).astype('<u2'); w8=np.round(WE*255).astype(int); w8[:,0]+=255-w8.sum(1)
    pad=lambda b:b+b'\0'*(-len(b)%4)
    blob=b''.join(pad(x) for x in (np.concatenate([pq,np.zeros((len(pq),1),'<u2')],1).astype('<u2').tobytes(),np.concatenate([np.round(N*127),np.zeros((len(N),1))],1).astype(np.int8).tobytes(),np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes(),JI.astype(np.uint8).tobytes(),np.clip(w8,0,255).astype(np.uint8).tobytes(),I.astype('<u2' if base<65536 else '<u4').tobytes()))
    open(f'{OUT}/{id}.bin','wb').write(blob); Image.fromarray((np.clip(atlas,0,1)*255).astype(np.uint8)).save(f'{OUT}/{id}.webp',quality=86,method=6)
    print(id,'verts',len(V),'tris',len(I),'bin',len(blob)//1024,'KB tex',os.path.getsize(f'{OUT}/{id}.webp')//1024,'KB altura',round(hi[1]-0,2))
    return dict(sex=sx[0],hk=S['Head'].tolist(),ha=S['hand_r'].tolist(),v=len(V),i=int(I.size),lo=np.round(lo,5).tolist(),hi=np.round(hi,5).tolist(),j=[np.round(J1[b],5).tolist() for b in BONES])
os.makedirs(OUT,exist_ok=True); JF=OUT+'/gente.json'; D=json.load(open(JF)) if ONLY and os.path.exists(JF) else {'who':{}}
for id,c in WHO.items():
    if not ONLY or id in ONLY: D['who'][id]=build(id,c)
if 'clips' not in D or not ONLY:
    C=clips(); q=b''; D['clips']={}
    for k,v in C.items():
        D['clips'][k]={'t':v['t'],'n':v['n'],'p':v['p'],'o':{s[0]:0 for s in REG}}
        for s in REG: D['clips'][k]['o'][s[0]]=len(q)//2; q+=np.round(v['q'][s]*32767).astype('<i2').tobytes()
    open(OUT+'/passos.bin','wb').write(q); D['bones']=BONES; D['par']=[BONES.index(PAR[b]) if PAR[b] else -1 for b in BONES]
    D['rest']={s[0]:[np.round(quat(JR[s][b] if PAR[b] is None else JR[s][PAR[b]].T@JR[s][b]),5).tolist() for b in BONES] for s in REG}
json.dump(D,open(JF,'w'),separators=(',',':'))
