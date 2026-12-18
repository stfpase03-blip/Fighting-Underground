import sys,json,cv2,glob
from mh import *
OUT='/home/claude/work/game/a/';SY=A+'makehuman_system_assets/'
def raster(uv,tri,val,S):
    """UV-Karte: fuer jeden Texel den Wert (z.B. Ruheposition)"""
    out=np.zeros((S,S,val.shape[1]),np.float32);cnt=np.zeros((S,S),np.uint8);q=np.c_[uv[:,0]*S,(1-uv[:,1])*S]
    for t in tri:
        a,b,c=q[t];lo=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int);hi=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int);lo=np.maximum(lo,0);hi=np.minimum(hi,S)
        if (hi<=lo).any(): continue
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5);w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2
        m=(w0>-.04)&(w1>-.04)&(w2>-.04)
        if not m.any(): continue
        s=out[lo[1]:hi[1],lo[0]:hi[0]];s[m]=(w0[...,None]*val[t[0]]+w1[...,None]*val[t[1]]+w2[...,None]*val[t[2]])[m];cnt[lo[1]:hi[1],lo[0]:hi[0]]+=((w0>.02)&(w1>.02)&(w2>.02)).astype(np.uint8)
    return out,cnt
def noise(S,f,seed):
    r=np.random.default_rng(seed).random((f,f)).astype(np.float32);return cv2.resize(r,(S,S),interpolation=cv2.INTER_CUBIC)
def wr(n,m,f16=True):
    return None
class Pack:
    def __init__(s): s.b=bytearray();s.j={}
    def add(s,name,arr):
        arr=np.ascontiguousarray(arr);
        while len(s.b)%4: s.b.append(0)
        s.j[name]=[len(s.b),arr.size,arr.dtype.name];s.b+=arr.tobytes()
    def mesh(s,k,m,sk=True):
        s.add(k+'.p',m['p'].astype(np.float32));s.add(k+'.n',np.clip(np.round(m['n']*127),-127,127).astype(np.int8));s.add(k+'.uv',m['uv'].astype(np.float32))
        if sk: s.add(k+'.ji',m['ji'].astype(np.uint8));w=np.round(m['jw']*255).astype(int);w[:,0]+=255-w.sum(1);s.add(k+'.jw',w.astype(np.uint8))
        s.add(k+'.t',m['t'].astype(np.uint16))
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def scale(v): return v*.1
def shorts(v,o,J):
    """weite Kampfhose aus der Huelle des Koerpers"""
    crotch=J[BN.index('thigh_l')][1]-.75;waist=J[BN.index('spine_01')][1]+.35;hem=J[BN.index('calf_l')][1]+o.get('hem',1.35)
    fs=[]
    for f in F['helper-tights']:
        i=[a for a,_ in f];y=v[i,1];
        if y.min()>hem-.6 and y.max()<waist+.5 and np.abs(v[i,0]).max()<2.6+.0 and WM[i][:,[BN.index(b) for b in('hand_l','hand_r','lowerarm_l','lowerarm_r','upperarm_l','upperarm_r')]].sum()<.05: fs.append(i)
    P=v.copy();W=WM
    # zweimal unterteilen
    for it in range(1):
        E={};np_=list(P);nw=list(W);out=[]
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in E: E[k]=len(np_);np_.append((P[a]+P[b])/2);nw.append((W[a]+W[b])/2)
            return E[k]
        for f in fs:
            c=len(np_);np_.append(P[f].mean(0));nw.append(W[f].mean(0));m=[mid(f[k],f[(k+1)%4]) for k in range(4)]
            for k in range(4): out.append([f[k],m[k],c,m[k-1]])
        P=np.array(np_);W=np.array(nw);fs=out
    us=np.unique(np.array(fs));mp={a:i for i,a in enumerate(us)};P=P[us];W=W[us];fs=np.array([[mp[a] for a in f] for f in fs])
    nb=[set() for _ in P]
    for f in fs:
        for k in range(4): nb[f[k]].update((f[(k+1)%4],f[k-1]))
    nb=[list(x) for x in nb]
    ec={}
    for f in fs:
        for k in range(4): e=tuple(sorted((f[k],f[(k+1)%4])));ec[e]=ec.get(e,0)+1
    bd={}
    for (a,b),c in ec.items():
        if c==1: bd.setdefault(a,[]).append(b);bd.setdefault(b,[]).append(a)
    # Raender auf glatte Linien
    for a in bd: P[a,1]=waist if P[a,1]>(waist+hem)/2 else hem
    def lap(X,n,k=.5):
        for _ in range(n): X=X+k*(np.array([X[bd[i]].mean(0) if i in bd else X[l].mean(0) for i,l in enumerate(nb)])-X)
        return X
    P=lap(P,4);W=lap(W,5)
    def normals():
        n=np.cross(P[fs[:,1]]-P[fs[:,0]],P[fs[:,2]]-P[fs[:,0]]);N=np.zeros_like(P)
        for k in range(4): np.add.at(N,fs[:,k],n)
        return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
    N=normals();y=P[:,1];side=np.sign(P[:,0]+1e-6);hx=J[BN.index('thigh_l')];kx=J[BN.index('calf_l')]
    t=np.clip((waist-y)/(waist-hem),0,1);ax=np.array([hx+(kx-hx)*np.clip((hx[1]-q)/(hx[1]-kx[1]),0,1) for q in y]);ax[:,0]*=side
    dr=P-ax;dr[:,1]=0;ang=np.arctan2(dr[:,2],dr[:,0]*side);dr/=np.linalg.norm(dr,axis=1,keepdims=True)
    fold=(.6*np.sin(ang*5+1.3*side)+.4*np.sin(ang*8+2.1+y*.9))
    leg=ss(crotch+.5,crotch-.3,y);inner=np.clip(-np.cos(ang),0,1)
    sdw=np.clip(np.cos(ang),0,1);out=.12+.1*ss(0,.3,t)+.30*np.exp(-((t-.27)/.17)**2)*sdw+leg*(.12+.42*t**1.4)*(1-.55*inner)+leg*fold*.1*t+ (1-leg)*.05*np.sin(y*3+P[:,0]*2.2)*t
    P=P+N*out[:,None]*.6+dr*(out*.4*leg)[:,None]
    mid=(np.abs(P[:,0])<.14)&(y<crotch-.45);P[mid,0]=side[mid]*.14
    P=lap(P,4,.45)
    wb=ss(waist-.42,waist-.36,y) # Bund liegt an
    uv=np.c_[(ang*side+np.pi)/(2*np.pi),t];m=build(P*1.0,W,uv,[[[a,a] for a in f] for f in fs]);m['uv']=uv[m['vi']]
    return m,hem,waist
def char(k,o):
    v=body(**o['body']);g=v[:13380,1].min();v[:,1]-=g;J,T=joints(v)
    pk=Pack();fb=F['body'];sh,hem,waist=shorts(v,o,J)
    lg=[BN.index(b) for b in('pelvis','spine_01','thigh_l','thigh_r')]
    keep=[f for f in fb if not(WM[[a for a,_ in f]][:,lg].sum(1).min()>.6 and v[[a for a,_ in f],1].max()<waist-.5 and v[[a for a,_ in f],1].min()>hem+1.2)]
    m=build(v[:13380],WM[:13380],UV,keep);b0=m;pk.mesh('body',{**m,'p':scale(m['p'])})
    # Mimik
    ex=lambda *n:sum(x*(tgt('expression/units/caucasian/'+a.replace('*','left'))+tgt('expression/units/caucasian/'+a.replace('*','right')) if '*' in a else tgt('expression/units/caucasian/'+a)) for a,x in n)
    MO={'blink':ex(('eye-*-closure',1)),'pain':ex(('eye-*-slit',.7),('eyebrows-*-down',.8),('nose-compression',.6),('mouth-retraction',.5),('mouth-open',.22),('nose-*-elevation',.5)),'open':ex(('mouth-open',.62),('eyebrows-*-inner-up',.35)),'angry':ex(('eyebrows-*-down',.75),('eye-*-slit',.28),('mouth-compression',.35),('nose-*-dilatation',.4))}
    MN=list(MO)
    def mor(key,mesh,fn):
        for n in MN:
            d=scale(fn(MO[n]));ix=np.where(np.abs(d).max(1)>2e-5)[0]
            pk.add(f'{key}.m.{n}.i',ix.astype(np.uint16));pk.add(f'{key}.m.{n}.d',d[ix].astype(np.float32))
    mor('body',m,lambda d:d[m['vi']])
    for key,path in o['fit'].items():
        c=mhclo(v,path);W=c.W.copy()
        if key in('eyes','brows','lash','hair','beard'): W=np.zeros_like(W);W[:,BN.index('head')]=1
        M=build(c.P,W,c.vt,c.f);pk.mesh(key,{**M,'p':scale(M['p'])})
        if key in('brows','lash','beard'):
            def mv(d):
                q=mhclo(v+d,path).P-c.P;return q[M['vi']]
            mor(key,M,mv)
    pk.mesh('shorts',{**sh,'p':scale(sh['p'])})
    json.dump({'bones':BN,'par':PAR,'J':scale(J).round(5).tolist(),'T':scale(T).round(5).tolist(),'morphs':MN,'a':pk.j,'hem':hem*.1,'waist':waist*.1,'n':len(m['p'])},open(OUT+k+'.json','w'),separators=(',',':'));open(OUT+k+'.bin','wb').write(pk.b)
    print(k,len(pk.b)//1024,'KB',len(m['p']),len(m['t']),{q:len(o_) for q,o_ in o['fit'].items()},'h',v[:13380,1].max()*.1,'tris shorts',len(sh['t']))
    return v,J,m
h=SY+'hair/';e=SY
CH={
 'ben':dict(body=dict(sex='male',age=.56,race={'caucasian':1},muscle=.83,weight=.47,prop=.8,height=.56,detail={'chin/chin-jaw-drop-incr':.25,'chin/chin-width-incr':.25,'nose/nose-hump-incr':.5,'nose/nose-scale-vert-incr':.2,'cheek/*-cheek-bones-incr':.5,'head/head-rectangular':.35,'eyes/*-eye-height2-decr':.25,'neck/neck-scale-horiz-incr':.4,'mouth/mouth-scale-horiz-incr':.2}),
  fit=dict(eyes=e+'eyes/low-poly/low-poly.mhclo',brows=e+'eyebrows/eyebrow010/eyebrow010.mhclo',lash=e+'eyelashes/eyelashes01/eyelashes01.mhclo',hair=h+'short02/short02.mhclo'),hem=1.5),
 'kofi':dict(body=dict(sex='male',age=.66,race={'african':1},muscle=.95,weight=.66,prop=.6,height=.6,detail={'chin/chin-width-incr':.6,'head/head-square':.5,'nose/nose-hump-incr':.3,'neck/neck-scale-horiz-incr':.8,'neck/neck-scale-depth-incr':.5,'cheek/*-cheek-bones-incr':.3,'forehead/forehead-scale-vert-decr':.2,'torso/torso-scale-horiz-incr':.25}),
  fit=dict(eyes=e+'eyes/low-poly/low-poly.mhclo',brows=e+'eyebrows/eyebrow006/eyebrow006.mhclo',lash=e+'eyelashes/eyelashes01/eyelashes01.mhclo'),hem=.6)}
if __name__=='__main__':
    for k,o in CH.items(): v,J,m=char(k,o)
    P,c=raster(m['uv'],m['t'],m['p'],1024);print('Ueberlappung',(c>1).mean(),(c>0).mean(),'z-Bereich Bauch',P[340:360,300:480,2].min(),P[340:360,300:480,2].max())
