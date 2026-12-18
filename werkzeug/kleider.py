# Kleidung fuer den Editor: aus der Huelle (helper-tights) bzw. dem Koerper geschnitten, aufgeweitet, gesaeumt
# und an die Dreiecke des Grundkoerpers geheftet, damit sie jeder Koerperform folgt.
# Ergebnis a/kleider.daten.json. Aufruf nach mensch.py: BF_MPFB=... python3 kleider.py
import json,base64,heapq
from mh import *
from build import Pack
from scipy.spatial import cKDTree
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.environ.get('BF_OUT',os.path.join(HERE,'..','a'))+'/'
S=.1;v=V.copy();J,TL=joints(v);jp=lambda n:J[BN.index(n)]
BT=np.load(HERE+'/_bt.npy')
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
LEG=[BN.index(b+s) for s in('_l','_r') for b in('thigh','calf','foot','ball')];ARM=[BN.index(b+s) for s in('_l','_r') for b in('upperarm','lowerarm','hand')]
FING=[i for i,b in enumerate(BN) if b[:3] in('thu','ind','mid','rin','pin')]
def seg(P,pts):
    """Lage entlang einer Gliederkette: 0 am ersten Gelenk, 1 am zweiten ..."""
    best=np.full(len(P),1e9);t=np.zeros(len(P))
    for k in range(len(pts)-1):
        a,b=pts[k],pts[k+1];d=b-a;u=np.clip(((P-a)@d)/(d@d),0,1);e=np.linalg.norm(P-(a+u[:,None]*d),axis=1)
        if k==len(pts)-2: u=((P-a)@d)/(d@d);u=np.clip(u,0,1.5)
        m=e<best;best[m]=e[m];t[m]=k+u[m]
    return t
def params(P,W):
    side=np.where(P[:,0]>=0,'_l','_r');legw=W[:,LEG].sum(1);armw=W[:,ARM].sum(1)+W[:,FING].sum(1)
    tL=np.zeros(len(P));tA=np.zeros(len(P))
    for s in('_l','_r'):
        m=side==s;tL[m]=seg(P[m],[jp('thigh'+s),jp('calf'+s),jp('foot'+s),jp('ball'+s)]);tA[m]=seg(P[m],[jp('upperarm'+s),jp('lowerarm'+s),jp('hand'+s),jp('middle_01'+s)])
    return dict(y=P[:,1],x=P[:,0],z=P[:,2],legw=legw,armw=armw,tL=tL,tA=tA,leg=legw>.5,arm=armw>.5,torso=(legw<=.5)&(armw<=.5))
# Huelle
TQ=np.array([[a for a,_ in f] for f in F['helper-tights']]);TV=np.unique(TQ)
def subdiv(P,W,Q):
    E={};P=list(P);W=list(W);out=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in E:E[k]=len(P);P.append((P[a]+P[b])/2);W.append((W[a]+W[b])/2)
        return E[k]
    for f in Q:
        c=len(P);P.append(np.mean([P[i] for i in f],0));W.append(np.mean([W[i] for i in f],0));m=[mid(f[k],f[(k+1)%4]) for k in range(4)]
        for k in range(4): out.append([f[k],m[k],c,m[k-1]])
    return np.array(P),np.array(W),np.array(out)
def compact(P,W,Q):
    us=np.unique(Q);mp=np.full(Q.max()+1,-1);mp[us]=np.arange(len(us));return P[us],W[us],mp[Q]
def topo(Q,n):
    nb=[set() for _ in range(n)];ec={}
    for f in Q:
        for k in range(4):
            a,b=f[k],f[(k+1)%4];nb[a].update((b,));nb[b].update((a,));e=(min(a,b),max(a,b));ec[e]=ec.get(e,0)+1
    bd={}
    for (a,b),c in ec.items():
        if c==1: bd.setdefault(a,[]).append(b);bd.setdefault(b,[]).append(a)
    return [list(s) for s in nb],bd
def qnormals(P,Q):
    n=np.cross(P[Q[:,2]]-P[Q[:,0]],P[Q[:,3]]-P[Q[:,1]]);N=np.zeros_like(P)
    for k in range(4): np.add.at(N,Q[:,k],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
def lap(X,nb,n,k=.5,fix=None):
    for _ in range(n):
        Y=X+k*(np.array([X[l].mean(0) for l in nb])-X)
        if fix is not None: Y[fix]=X[fix]
        X=Y
    return X
def geo(P,nb,src):
    """Abstand ueber die Flaeche zu den Startpunkten (Meter)"""
    d=np.full(len(P),1e9);h=[]
    for s in src: d[s]=0;h.append((0,s))
    heapq.heapify(h)
    while h:
        c,a=heapq.heappop(h)
        if c>d[a]: continue
        for b in nb[a]:
            e=c+np.linalg.norm(P[a]-P[b])*S
            if e<d[b]: d[b]=e;heapq.heappush(h,(e,b))
    return d
def cut(keep,cuts,out,sub=1,smooth=3,src=None,fein=None):
    """keep(p)->bool je Punkt; cuts: Liste (feld(p), schieben(P,i,f)); out(P,p,N)->Abstand (MH-Einheiten)
    fein(p): nach dem Teilen noch einmal genau ausschneiden (glatte Raender auf grobem Netz)"""
    P0,Q0,W0=(v,TQ,WM) if src is None else src
    p=params(P0[np.unique(Q0)],W0[np.unique(Q0)]);kv=np.zeros(len(P0),bool);kv[np.unique(Q0)]=keep(p)
    Q=np.array([f for f in Q0 if kv[f].all()]);P,W,Q=compact(P0,W0,Q)
    for _ in range(sub): P,W,Q=subdiv(P,W,Q)
    if fein is not None:
        kk=fein(params(P,W));Q=Q[kk[Q].sum(1)>=3];P,W,Q=compact(P,W,Q)
    nb,bd=topo(Q,len(P));B=np.array(sorted(bd))
    # Raender genau auf die Schnittlinien
    kind=np.full(len(P),-1)
    for it in range(4):
        p=params(P,W)
        if cuts:
            F_=np.array([c[0](p) for c in cuts]);ki=np.abs(F_[:,B]).argmin(0);ok=np.abs(F_[ki,B])<np.array([c[2] for c in cuts])[ki];ki=np.where(ok,ki,-1);kind[B]=ki
            for c,(fn,mv,tol) in enumerate(cuts):
                ii=B[ki==c]
                if len(ii): P[ii]=mv(P[ii],ii,F_[c,ii],p)
        # entlang des Randes glaetten
        Pb=P.copy();
        for a in B: Pb[a]=P[a]*.5+P[bd[a]].mean(0)*.5
        P[B]=Pb[B]
    P=lap(P,nb,smooth,.5,fix=B)
    N=qnormals(P,Q);p=params(P,W);o=out(P,p,N);P=P+N*o[:,None];P=lap(P,nb,2,.4,fix=B)
    return P,W,Q,nb,bd,B,kind,p
def finish(name,P,W,Q,nb,bd,B,kind,p,rim=.04,uvk='leg'):
    """Saum (Stoffdicke), UV, Bandabstaende; gibt Netz in Metern"""
    N=qnormals(P,Q)
    # Saum: zweite Reihe nach innen
    ext=[];m={}
    for a in B: m[a]=len(P)+len(ext);ext.append(P[a]-N[a]*rim)
    rq=[]
    for a in B:
        for b in bd[a]:
            if a<b:
                # Richtung wie die angrenzende Flaeche
                rq.append([a,b,m[b],m[a]])
    P2=np.vstack([P,ext]) if ext else P;W2=np.vstack([W,W[B]]) if ext else W;Q2=np.vstack([Q,rq]) if rq else Q
    # Abstand zu Raendern je Art (Bund/Kragen = 0, Saum/Aermel = 1)
    nb2,_=topo(Q2,len(P2));aux=np.zeros((len(P2),2))
    for k in(0,1):
        src=[i for i in B if kind[i]==k]+[m[i] for i in B if kind[i]==k]
        aux[:,k]=geo(P2,nb2,src) if src else 9
    # UV: rundherum (0..1) und entlang (Meter)
    p2=params(P2,W2);c=np.zeros((len(P2),2))
    ax=np.where(p2['leg'],1,np.where(p2['arm'],2,0))
    ang=np.arctan2(P2[:,2]-.2,P2[:,0]);c[:,0]=(ang/(2*np.pi))%1;c[:,1]=P2[:,1]*S
    for s,sg in(('_l',1),('_r',-1)):
        for k,ch,t in((1,['thigh','calf'],'tL'),(2,['upperarm','lowerarm'],'tA')):
            mm=(ax==k)&(np.sign(P2[:,0]+1e-9)==sg)
            if not mm.any(): continue
            a=jp(ch[0]+s);b=jp(ch[1]+s);d=(b-a)/np.linalg.norm(b-a);r=P2[mm]-a;r-=np.outer(r@d,d);e1=np.cross(d,[0,0,1]);e1/=np.linalg.norm(e1);e2=np.cross(d,e1)
            c[mm,0]=(np.arctan2(r@e2,r@e1)/(2*np.pi))%1;c[mm,1]=-p2[t][mm]*np.linalg.norm(b-a)*S
    tri=[];
    for f in Q2: tri+= [[f[0],f[1],f[2]],[f[0],f[2],f[3]]]
    return dict(P=P2*S,W=W2,T=np.array(tri),uv=c,aux=aux)
# ---------- Anheften ----------
def closestW(P,A,B,C):
    ab=B-A;ac=C-A;ap=P-A;d1=(ab*ap).sum(-1);d2=(ac*ap).sum(-1);bp=P-B;d3=(ab*bp).sum(-1);d4=(ac*bp).sum(-1);cp=P-C;d5=(ab*cp).sum(-1);d6=(ac*cp).sum(-1)
    va=d3*d6-d5*d4;vb=d5*d2-d1*d6;vc=d1*d4-d3*d2;den=1/np.where(np.abs(va+vb+vc)<1e-12,1e-12,va+vb+vc);W=np.stack([1-(vb+vc)*den,vb*den,vc*den],-1);W=np.clip(W,0,1);return W/W.sum(-1,keepdims=True)
vb=v[:13380]*S;WB=WM[:13380]
def grp(W):
    """Gruppe: 0 Rumpf, 1/2 Bein l/r, 3/4 Arm l/r (damit nichts am falschen Bein haengt)"""
    l=W[:,[BN.index(b+'_l') for b in('thigh','calf','foot','ball')]].sum(1);r=W[:,[BN.index(b+'_r') for b in('thigh','calf','foot','ball')]].sum(1)
    al=W[:,[BN.index(b+'_l') for b in('upperarm','lowerarm','hand')]+[i for i,b in enumerate(BN) if b.endswith('_l') and i in FING]].sum(1);ar=W[:,[BN.index(b+'_r') for b in('upperarm','lowerarm','hand')]+[i for i,b in enumerate(BN) if b.endswith('_r') and i in FING]].sum(1)
    g=np.zeros(len(W),int);M=np.c_[1-l-r-al-ar,l,r,al,ar];return M.argmax(1)
TG=grp(WB[BT].mean(1));TC=vb[BT].mean(1);KD=cKDTree(TC)
def bind(P,W):
    g=grp(W);_,cand=KD.query(P,32);A=vb[BT[cand,0]];B_=vb[BT[cand,1]];C=vb[BT[cand,2]];Wt=closestW(P[:,None],A,B_,C);Qp=(Wt[...,0:1]*A+Wt[...,1:2]*B_+Wt[...,2:3]*C)
    dd=np.linalg.norm(Qp-P[:,None],axis=-1)+np.where(TG[cand]==g[:,None],0,1.0);j=dd.argmin(1);r=np.arange(len(P))
    return BT[cand[r,j]],Wt[r,j],P-Qp[r,j]
pk=Pack();info={}
def emit(name,m,hide_fn=None,kind='stoff'):
    t,w,o=bind(m['P'],m['W']);W=m['W'];ix=np.argsort(-W,1)[:,:4];ww=np.take_along_axis(W,ix,1);ww/=ww.sum(1,keepdims=True)+1e-9;jw=np.round(ww*255).astype(int);jw[:,0]+=255-jw.sum(1)
    pk.add(f'k.{name}.i',t.astype(np.uint16));pk.add(f'k.{name}.w',w.astype(np.float32));pk.add(f'k.{name}.o',o.astype(np.float32));pk.add(f'k.{name}.uv',m['uv'].astype(np.float32));pk.add(f'k.{name}.aux',m['aux'].astype(np.float32))
    pk.add(f'k.{name}.t',m['T'].astype(np.uint16));pk.add(f'k.{name}.ji',ix.astype(np.uint8));pk.add(f'k.{name}.jw',jw.astype(np.uint8))
    hd=np.zeros(len(BT),bool)
    if hide_fn is not None:
        p=params(v[:13380],WB);c=hide_fn(p);hd=c[BT].all(1)
    pk.add(f'k.{name}.hide',np.packbits(hd));info[name]={'n':len(m['P']),'hide':int(hd.sum())}
    print(name,len(m['P']),'Punkte',len(m['T']),'Dreiecke','verdeckt',hd.sum(),'Abstand max',np.linalg.norm(o,axis=1).max().round(3))
# ---------- Hosen ----------
yS1=jp('spine_01')[1];yP=jp('pelvis')[1]
def hose(name,waist,hem,loose,slim=0,cuff=0,flare=0):
    keep=lambda p:(p['torso']&(p['y']<=waist+.25))|(p['leg']&(p['tL']<=hem+.12))
    def mvW(P,i,f,p): P=P.copy();P[:,1]=waist;return P
    def mvH(P,i,f,p):
        P=P.copy()
        for s,sg in(('_l',1),('_r',-1)):
            m=np.sign(P[:,0]+1e-9)==sg;a,b,c=jp('thigh'+s),jp('calf'+s),jp('foot'+s);d=np.where((p['tL'][i][m]<1)[:,None],b-a,c-b);P[m]+=d*(hem-p['tL'][i][m])[:,None]
        return P
    cuts=[(lambda p:p['y']-waist,mvW,.7),(lambda p:np.where(p['leg'],p['tL']-hem,9),mvH,.3)]
    def out(P,p,N):
        t=np.clip(p['tL'],0,2);y=P[:,1];ang=np.arctan2(P[:,2],np.abs(P[:,0]))
        o=.07+loose*(.35*ss(-.6,.3,t)*ss(2.2,.6,t)+.25*ss(waist-.2,waist-.9,y))*(1-slim)+cuff*-.06*ss(hem-.25,hem-.02,t)+flare*.2*ss(1.2,2,t)
        o+=loose*.06*np.sin(ang*5+t*2)*ss(.2,1,t)+loose*.05*np.sin(t*9+ang*2)*ss(1,1.8,t)
        return o
    P,W,Q,nb,bd,B,kind,p=cut(keep,cuts,out)
    m=finish(name,P,W,Q,nb,bd,B,kind,p)
    emit(name,m,lambda p:(p['torso']&(p['y']<=waist-.25))|(p['leg']&(p['tL']<=hem-.1)))
hose('boxer',yS1+.35,.55,.5)
hose('mma',yS1+.05,.86,.35)
hose('jogger',yS1-.15,1.98,.4,cuff=1)
hose('jeans',yP+.05,2.0,.12,slim=.2)
hose('gihose',yS1+.1,1.86,.6,flare=.3)
# ---------- Oberteile ----------
BQ=np.array([[a for a,_ in f] for f in F['body'] if len(f)==4])
yN=jp('neck_01')[1];yC=jp('spine_03')[1]
def ober(name,bottom,sleeve,loose,neck='rund',arm=True,cuff=0,band=0):
    def neckcut(p):
        x,y,z=p['x'],p['y'],p['z']
        if neck=='v': return (z>0)&(y>yC+1.0+np.abs(x)*1.5)
        if neck=='tief': return (z>0)&(y>yC+1.6+x*x*.5)
        return np.zeros(len(x),bool)
    def keep(p):
        nk=((p['y']>yN-.55-.3*np.clip(p['z'],0,1)+.3*np.clip(-p['z'],0,1))&(np.hypot(p['x'],p['z']-.07)<.82))|(p['y']>yN+.4)|((p['y']>yN-.5)&(p['z']>.25)&(np.abs(p['x'])<.9))|neckcut(p)
        t=p['torso']&(p['y']>=bottom-.25)&~nk
        if not arm: t&=(p['armw']<.12)
        else: t|=p['arm']&(p['tA']<=sleeve+.12)
        return t
    def mvB(P,i,f,p): P=P.copy();P[:,1]=bottom;return P
    def mvS(P,i,f,p):
        P=P.copy()
        for s,sg in(('_l',1),('_r',-1)):
            m=np.sign(P[:,0]+1e-9)==sg;a,b,c=jp('upperarm'+s),jp('lowerarm'+s),jp('hand'+s);d=np.where((p['tA'][i][m]<1)[:,None],b-a,c-b);P[m]+=d*(sleeve-p['tA'][i][m])[:,None]
        return P
    cuts=[(lambda p:np.where(p['torso'],p['y']-bottom,9),mvB,.7)]+([(lambda p:np.where(p['arm'],p['tA']-sleeve,9),mvS,.3)] if arm else [])
    def out(P,p,N):
        y=P[:,1];t=p['tA'];ang=np.arctan2(P[:,2],np.abs(P[:,0]))
        o=.08+loose*(.2+.25*ss(yC,bottom,y)*p['torso'])+loose*.15*p['arm']*ss(0,1.2,t)-cuff*.09*ss(sleeve-.2,sleeve-.02,t)*p['arm']-band*.08*ss(bottom+.3,bottom,y)*p['torso']
        o+=loose*.05*np.sin(ang*7+y*1.3)*p['torso']*ss(yC+.5,bottom,y)+loose*.05*np.sin(t*8)*p['arm']
        return o
    P,W,Q,nb,bd,B,kind,p=cut(keep,cuts,out,sub=0,src=(v,BQ,WM))
    # Rand am Hals und Armloch: Art 0 (Kragen); Saum/Aermel: Art 1
    k2=np.where(kind>=0,1,0);
    pb=params(P,W);lo=(pb['y'][B]<yC-.2)|(pb['arm'][B]&(pb['tA'][B]>.3));k2[B]=np.where(lo,1,0)
    m=finish(name,P,W,Q,nb,bd,B,k2,p)
    def hide(p):
        nk=((p['y']>yN-.9-.3*np.clip(p['z'],0,1)+.3*np.clip(-p['z'],0,1))&(np.hypot(p['x'],p['z']-.07)<1.0))|(p['y']>yN+.4)|neckcut(p)
        t=p['torso']&(p['y']>=bottom+.25)&~nk
        if not arm: t&=(p['armw']<.05)
        else: t|=p['arm']&(p['tA']<=sleeve-.12)
        return t
    emit(name,m,hide)
ober('bh',yC+.45,0,.02,neck='tief',arm=False)
ober('tank',yP-.2,0,.08,neck='tief',arm=False)
ober('shirt',yP-.35,.42,.2)
ober('hoodie',yP-.55,1.97,.4,cuff=1,band=1)
ober('leder',yP-.1,1.97,.25)
ober('gijacke',yP-1.3,1.55,.5,neck='v')
# ---------- Schuhe ----------
def schuhe():
    keep=lambda p:p['leg']&(p['tL']>=1.8)
    def mvA(P,i,f,p):
        P=P.copy()
        for s,sg in(('_l',1),('_r',-1)):
            m=np.sign(P[:,0]+1e-9)==sg;c,b=jp('foot'+s),jp('calf'+s);P[m]+=(c-b)*(1.84-p['tL'][i][m])[:,None]
        return P
    ymin=v[:13380,1].min()
    def out(P,p,N): return .06+.04*ss(1.9,2.3,p['tL'])
    P,W,Q,nb,bd,B,kind,p=cut(keep,[(lambda p:np.where(p['leg'],p['tL']-1.84,9),mvA,.3)],out,smooth=2)
    # Sohle: flach und dick
    P[P[:,1]<ymin+.12,1]=ymin-.15
    m=finish('schuhe',P,W,Q,nb,bd,B,np.where(kind>=0,0,-1),p,rim=.05)
    emit('schuhe',m,lambda p:p['leg']&(p['tL']>=1.92))
schuhe()
# ---------- Haende: Bandagen und Handschuhe (aus dem Koerper selbst) ----------
BQ=np.array([[a for a,_ in f] for f in F['body'] if len(f)==4])
def hand(name,pad,palm,wrist):
    def keep(p):
        W_=WM[np.unique(BQ)];return np.zeros(1,bool)
    # Koerperpunkte: Hand, Fingerwurzel, Handgelenk
    p=params(v[:13380],WB);h=WB[:,[BN.index('hand_l'),BN.index('hand_r')]].sum(1);f1=WB[:,[i for i,b in enumerate(BN) if b.endswith(('_01_l','_01_r')) and not b.startswith('thumb')]].sum(1)
    f2=WB[:,[i for i,b in enumerate(BN) if ('_02_' in b or '_03_' in b or b.startswith('thumb'))]].sum(1)
    kv=((h+f1>.5)&(f2<.35))|(p['arm']&(p['tA']>=wrist))
    Q=np.array([f for f in BQ if kv[f].all()]);P,W,Q=compact(v,WM,Q);nb,bd=topo(Q,len(P));B=np.array(sorted(bd))
    N=qnormals(P,Q);pp=params(P,W)
    o=np.full(len(P),.03)
    for s,sg in(('_l',1),('_r',-1)):
        m=np.sign(P[:,0]+1e-9)==sg;hh=jp('hand'+s);pn=np.cross(jp('index_01'+s)-hh,jp('pinky_01'+s)-hh);pn/=np.linalg.norm(pn)
        if s=='_l': pn=-pn
        back=np.clip(-(N[m]@pn),0,1)
        kn=np.exp(-np.linalg.norm(P[m]-(jp('index_01'+s)+jp('pinky_01'+s))/2,axis=1)**2/.35)
        o[m]=palm+(pad*back+pad*.8*kn)*(1-ss(1.6,1.95,pp['tA'][m])*(1-.6))
    P2=P+N*o[:,None];P2=lap(P2,nb,2,.4,fix=B)
    kind=np.where(pp['tA']<1.95,1,0);m=finish(name,P2,W,Q,nb,bd,B,kind,pp,rim=.03)
    emit(name,m,lambda p:np.zeros(len(p['y']),bool))
hand('bandage',.0,.02,1.7)
hand('handschuh',.14,.035,1.78)
# ---------- Kleinteile: Guertel (Gi), Kapuze, Kragen ----------
def rohr(name,path,rad,flat=1,seg=14,group=None):
    """Schlauch entlang einer Linie (Koerperkoordinaten MH)"""
    path=np.array(path);n=len(path);P=[];uv=[]
    for i in range(n):
        a=path[max(0,i-1)];b=path[min(n-1,i+1)];t=(b-a)/np.linalg.norm(b-a);up=np.array([0,1.,0]);e1=np.cross(t,up);e1/=np.linalg.norm(e1);e2=np.cross(e1,t)
        for k in range(seg):
            an=2*np.pi*k/seg;P.append(path[i]+rad*(np.cos(an)*e1*flat+np.sin(an)*e2));uv.append([k/seg,i/(n-1)])
    P=np.array(P);T_=[]
    for i in range(n-1):
        for k in range(seg):
            a=i*seg+k;b=i*seg+(k+1)%seg;c=a+seg;d=b+seg;T_+=[[a,c,b],[b,c,d]]
    tv=np.where(grp(WB)==0)[0];_,ii=cKDTree(v[tv]).query(P);W=WM[tv[ii]]
    m=dict(P=P*S,W=W,T=np.array(T_),uv=np.array(uv),aux=np.full((len(P),2),9.));emit(name,m)
# Guertel um die Huefte der Gi-Jacke
yb=yS1+.15;ring=[];
for k in range(41):
    an=2*np.pi*k/40;ring.append(an)
TO=grp(WB)==0;ix=np.where((np.abs(v[:13380,1]-yb)<.12)&TO)[0]
def rad_at(an):
    d=np.array([np.sin(an),0,np.cos(an)]);pr=v[ix]@d;return pr.max()
path=[np.array([np.sin(a),0,np.cos(a)])*(rad_at(a)+.36)+np.array([0,yb,.05]) for a in ring]
rohr("guertel",path,.21,flat=.3)
# Knoten vorne und zwei Enden, die frei haengen (schwingen im Spiel mit Federn)
def rohre(name,paths,rad,flat=1,seg=10):
    P=[];uv=[];T_=[];o=0
    for path,u0 in paths:
        path=np.array(path);n=len(path)
        for i in range(n):
            a=path[max(0,i-1)];b=path[min(n-1,i+1)];t=(b-a)/np.linalg.norm(b-a);e1=np.cross(t,[0,0,1.]);e1/=np.linalg.norm(e1);e2=np.cross(e1,t)
            for k in range(seg):
                an=2*np.pi*k/seg;P.append(path[i]+rad*(np.cos(an)*e1+np.sin(an)*e2*flat));uv.append([k/seg,u0*i/(n-1)])
        for i in range(n-1):
            for k in range(seg):
                a=o+i*seg+k;b=o+i*seg+(k+1)%seg;c=a+seg;d=b+seg;T_+=[[a,c,b],[b,c,d]]
        o=len(P)
    P=np.array(P);tv=np.where(TO)[0];_,ii=cKDTree(v[tv]).query(P);W=WM[tv[ii]]
    emit(name,dict(P=P*S,W=W,T=np.array(T_),uv=np.array(uv),aux=np.full((len(P),2),9.)))
fz=rad_at(0)+.36+.05+.18;kx=[np.array([x,yb,fz]) for x in np.linspace(-.28,.28,6)]
tails=[]
for sg,ln in((1,2.6),(-1,2.2)):
    tails.append(([np.array([sg*(.08+.25*np.sin(t*1.2)),yb-.12-ln*t,fz+.05-.25*t*t]) for t in np.linspace(0,1,9)],1))
rohre('gende',[(kx,0)]+tails,.2,flat=.32)
# Kapuze: dicke Rolle hinten um den Hals
# nur Punkte am Hals zaehlen (nicht die Schultern), und die Rolle liegt oben auf den Schultern auf
NK=np.where(TO&(np.hypot(v[:13380,0],v[:13380,2]-.05)<1.15)&(v[:13380,1]>yN-1.6))[0]
def auf(xz,rad):
    """Hoehe der Koerperoberflaeche unter einem Punkt (x,z)"""
    m=np.hypot(v[:13380,0]-xz[0],v[:13380,2]-xz[1])<.25;m&=TO|(grp(WB)>2);return v[:13380,1][m].max()+rad if m.any() else yN
hp=[];yk=yN-.55
for k in range(25):
    an=np.pi*(-.62+1.24*k/24)+np.pi;d=np.array([np.sin(an),0,np.cos(an)]);ii=NK[np.abs(v[NK,1]-yk)<.3];r=(v[ii]@d).max()
    q=d*(r+.3)+np.array([0,0,.05]);hp.append(np.array([q[0],max(auf((q[0],q[2]),.2),yk-.4),q[2]]))
rohr('kapuze',hp,.26,flat=1.0)
# Kragen der Lederjacke
kp=[];yk=yN-.6
for k in range(25):
    an=np.pi*(-.8+1.6*k/24)+np.pi;d=np.array([np.sin(an),0,np.cos(an)]);ii=NK[np.abs(v[NK,1]-yk)<.3];r=(v[ii]@d).max()
    kp.append(d*(r+.22)+np.array([0,yk+.25,0]))
rohr('kragen',kp,.3,flat=.25)
# ---------- Bikini, Badehose, Traeger ----------
_vn=np.zeros((13380,3));_fn=np.cross(v[BT[:,1]]-v[BT[:,0]],v[BT[:,2]]-v[BT[:,0]])
for _k in range(3): np.add.at(_vn,BT[:,_k],_fn)
_vn/=np.linalg.norm(_vn,axis=1,keepdims=True)+1e-9;_TT=cKDTree(v[:13380][TO])
def stick(path,off,n=24):
    """Linie auf die Haut legen: feiner teilen, jeden Punkt auf die naechste Hautstelle + Abstand"""
    path=np.array(path);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];t=np.linspace(0,L[-1],n)
    q=np.stack([np.interp(t,L,path[:,c]) for c in range(3)],1);ti=np.where(TO)[0]
    for _ in range(3):
        _,j=_TT.query(q);b=ti[j];q=v[b]+_vn[b]*off
        q[1:-1]=(q[:-2]+q[1:-1]*2+q[2:])/4
    return list(q)
def bikini():
    # Koerbchen: deckt die ganze Brust (Bereich aus der Brust-Form der Frau), oben spitz zulaufend
    def keep(p,m=0):
        x,y,z=p['x'],p['y'],p['z'];rx=.64*(1-.65*ss(3.7,4.62,y))+m;e=((np.abs(x)-.78)/rx)**2+((y-3.62)/(.98+m))**2
        return p['torso']&(z>.3)&(e<1)&(np.abs(x)>.1-m)
    P,W,Q,nb,bd,B,kind,p=cut(lambda p:keep(p,.35),[],lambda P,p,N:np.full(len(P),.03),sub=2,smooth=2,src=(v,BQ,WM),fein=keep)
    m=finish('bikini',P,W,Q,nb,bd,B,np.zeros(len(P),int),p,rim=.025)
    emit('bikini',m,lambda p:np.zeros(len(p['y']),bool))
    # Band: von der Unterkante der Koerbchen um die Seiten herum und ueber den Ruecken
    yr=2.82;ir=np.where((np.abs(v[:13380,1]-yr)<.2)&TO)[0]
    ra=lambda a:(v[ir]@np.array([np.sin(a),0,np.cos(a)])).max()
    band=[]
    for a in np.linspace(.3*np.pi,1.7*np.pi,29):
        fr=ss(.5*np.pi,.3*np.pi,a)+ss(1.5*np.pi,1.7*np.pi,a)
        band.append(np.array([np.sin(a),0,np.cos(a)])*(ra(a)+.06)+np.array([0,yr+.2*fr,0]))
    paths=[(stick(band,.07,40),1)]
    for sg in(1,-1):
        h=[np.array([sg*x,y,z]) for x,y,z in((.8,4.45,1.3),(.72,4.85,1.05),(.62,5.2,.75),(.5,5.55,.25),(.3,5.65,-.3),(.0,5.6,-.55))]
        paths.append((stick(h,.07,16),1))
    rohre('bband',paths,.06,flat=.5,seg=6)
bikini()
def unterteil(name,tanga):
    """Bikinihose: vorn Dreieck, an den Seiten schmal, hinten ganzer Po (slip) oder nur ein Streifen (tanga)"""
    def keep(p,m=0):
        x,y,z=p['x'],p['y'],p['z'];X=np.abs(x);bf=ss(.25,-.45,z);back=bf>.5
        top=(.5+.25*ss(.3,1.4,X))*(1-bf)+(1.02-.1*ss(.2,1.3,X))*bf+m
        fb=np.minimum(-.7+1.05*np.clip(X/1.35,0,1.3)**1.7,.38)
        bb=np.minimum(-.7+.45*np.clip(X/1.05,0,2)**2.2+.5*ss(1.0,1.45,X),.38)
        k=(y<=top)&(y>=fb*(1-bf)+bb*bf-m)&~p['arm']&(p['tL']<.75+m)
        if tanga: k&=~back|(X<.06+m+.8*ss(-.2,1.02,y)**2)|(y>top-.35-2*m)
        return k
    P,W,Q,nb,bd,B,kind,p=cut(lambda p:keep(p,.3),[],lambda P,p,N:np.full(len(P),.03),sub=2,smooth=2,src=(v,BQ,WM),fein=keep)
    m=finish(name,P,W,Q,nb,bd,B,np.where(P[:,1]>.3,0,1),p,rim=.025)
    emit(name,m,lambda p:np.zeros(len(p['y']),bool))
unterteil('slip',0);unterteil('tanga',1)
# Traeger fuer den Sport-BH (ueber die Schultern, hinten zusammen)
tr=[]
for sg in(1,-1):
    tr.append((stick([np.array([sg*x,y,z]) for x,y,z in((1.0,4.25,1.2),(1.08,4.9,.95),(1.0,5.35,.35),(.85,5.2,-.4),(.55,4.6,-.95),(.3,4.0,-1.1))],.13,16),1))
rohre('bhband',tr,.11,flat=.28,seg=8)
open(OUT+'kleider.daten.json','w').write(json.dumps({'info':{'k':info,'a':pk.j},'daten':base64.b64encode(bytes(pk.b)).decode()},separators=(',',':')))
print('Groesse',len(pk.b)//1024,'KB')
