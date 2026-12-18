import numpy as np,gzip,json,os,glob
D=os.environ.get('BF_MPFB','/home/claude/src/mpfb2/src/mpfb/data/');A=os.environ.get('BF_MH','/home/claude/src/mh/')
V=[];UV=[];F={};g=''
for l in open(D+'3dobjs/base.obj'):
    s=l.split()
    if not s: continue
    if s[0]=='v': V.append([float(x) for x in s[1:4]])
    elif s[0]=='vt': UV.append([float(x) for x in s[1:3]])
    elif s[0]=='g': g=s[1]
    elif s[0]=='f': F.setdefault(g,[]).append([[int(q or 0)-1 for q in x.split('/')[:2]] for x in s[1:]])
V=np.array(V);UV=np.array(UV)
def tgt(name):
    d=np.zeros_like(V)
    for l in gzip.open(D+'targets/'+name+'.target.gz','rt'):
        s=l.split()
        if len(s)==4 and s[0]!='#': d[int(s[0])]=[float(x) for x in s[1:]]
    return d
def two(v,lo,mid,hi): return {lo:1-2*v,mid:2*v} if v<.5 else {mid:2-2*v,hi:2*v-1}
def body(sex,age,race,muscle,weight,prop=.6,height=.5,cup=.5,detail={}):
    """age .5=jung(25) 1=alt ; nur Erwachsene"""
    assert age>=.5
    M=two(muscle,'minmuscle','averagemuscle','maxmuscle');W=two(weight,'minweight','averageweight','maxweight');AG={'young':2-2*age,'old':2*age-1}
    v=V.copy()
    for a,wa in AG.items():
        if wa<.01: continue
        for r,wr in race.items(): v+=wa*wr*tgt(f'macrodetails/{r}-{sex}-{a}')
        for m,wm in M.items():
            for w,ww in W.items():
                k=wa*wm*ww
                if k<.01: continue
                v+=k*tgt(f'macrodetails/universal-{sex}-{a}-{m}-{w}')
                for f,n,x in [('proportions','idealproportions' if prop>.5 else 'uncommonproportions',abs(prop-.5)*2),('height','maxheight' if height>.5 else 'minheight',abs(height-.5)*2)]:
                    if x>.01: v+=k*x*tgt(f'macrodetails/{f}/{sex}-{a}-{m}-{w}-{n}')
                if sex=='female':
                    for c,wc in two(cup,'mincup','averagecup','maxcup').items():
                        if wc>.01:
                            p=f'breast/female-{a}-{m}-{w}-{c}-averagefirmness'
                            if os.path.exists(D+'targets/'+p+'.target.gz'): v+=k*wc*tgt(p)
    for n,x in detail.items():
        if '*' in n:
            for s in'lr': v+=x*tgt(n.replace('*',s))
        else: v+=x*tgt(n)
    return v
RIG=json.load(open(D+'rigs/standard/rig.game_engine.json'));WT=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
def pt(v,h):
    if h['strategy']=='CUBE': ix=sorted({a for f in F[h['cube_name']] for a,_ in f});return v[ix].mean(0)
    if h['strategy']=='MEAN': return v[h['vertex_indices']].mean(0)
    if h['strategy']=='VERTEX': return v[h['vertex_index']]
    raise Exception(h)
BN=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[b+s for s in('_l','_r') for b in('clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball')]+[f'{f}_0{i}{s}' for s in('_l','_r') for f in('thumb','index','middle','ring','pinky') for i in(1,2,3)]
PAR=[-1 if RIG[b]['parent'] in('','Root') else BN.index(RIG[b]['parent']) for b in BN]
WM=np.zeros((len(V),len(BN)))
for b,l in WT.items():
    if b in BN:
        for i,w in l: WM[i,BN.index(b)]=w
def joints(v): return np.array([pt(v,RIG[b]['head']) for b in BN]),np.array([pt(v,RIG[b]['tail']) for b in BN])
class Fit:pass
def mhclo(v,path):
    """Kleidung/Haare an den Koerper anpassen (Dreieckspunkte + Abstand)"""
    L=[l.split() for l in open(path) if l.strip() and l[0]!='#'];sc=[1,1,1];rows=[];on=False;obj=None
    for s in L:
        if s[0] in('x_scale','y_scale','z_scale'): i='xyz'.index(s[0][0]);sc[i]=abs(v[int(s[1]),i]-v[int(s[2]),i])/float(s[3])
        elif s[0]=='obj_file': obj=s[1]
        elif s[0]=='verts': on=True
        elif on:
            if not (s[0].lstrip('-').isdigit()):
                if s[0] in('delete_verts','weights'): on=False
                continue
            if len(s) in(1,9): rows.append([float(x) for x in s])
    P=[];W=[]
    for r in rows:
        if len(r)==1: P.append(v[int(r[0])]);W.append(WM[int(r[0])])
        else:
            i=[int(x) for x in r[:3]];P.append(r[3]*v[i[0]]+r[4]*v[i[1]]+r[5]*v[i[2]]+np.array(r[6:9])*sc);W.append(np.clip(r[3]*WM[i[0]]+r[4]*WM[i[1]]+r[5]*WM[i[2]],0,1))
    vt=[];f=[]
    for l in open(os.path.join(os.path.dirname(path),obj)):
        s=l.split()
        if not s: continue
        if s[0]=='vt': vt.append([float(x) for x in s[1:3]])
        elif s[0]=='f': f.append([[int(q or 0)-1 for q in x.split('/')[:2]] for x in s[1:]])
    o=Fit();o.P=np.array(P);o.W=np.array(W);o.vt=np.array(vt);o.f=f;return o
def build(P,W,vt,faces,top=4,extra=None):
    """vertices nach (v,vt) trennen, Dreiecke, Normalen glatt ueber die Naht"""
    T=[];
    for q in faces:
        for k in range(1,len(q)-1): T.append([q[0],q[k],q[k+1]])
    T=np.array(T);key=T[:,:,0].astype(np.int64)*1000000+T[:,:,1];u,inv=np.unique(key,return_inverse=True);vi=(u//1000000).astype(int);ti=(u%1000000).astype(int)
    t=T[:,:,0];n=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);N=np.zeros_like(P)
    for k in range(3): np.add.at(N,t[:,k],n)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
    w=W[vi];ix=np.argsort(-w,1)[:,:top];ww=np.take_along_axis(w,ix,1);ww/=ww.sum(1,keepdims=True)+1e-12
    return dict(p=P[vi],n=N[vi],uv=vt[ti],ji=ix,jw=ww,t=inv.reshape(-1,3),vi=vi)
