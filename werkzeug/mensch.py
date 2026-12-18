# Baukasten fuer den Editor: ein Grundkoerper, dazu Formen (Mann/Frau, Muskeln, Gewicht, Groesse, Brust, Herkunft, Gesichter)
# Ergebnis a/mensch.daten.json: im Browser wird daraus jeder Koerper zusammengemischt
# Aufruf: BF_MPFB=.../mpfb2/src/mpfb/data/ python3 mensch.py
import sys,json,base64
from mh import *
from build import Pack
OUT=os.environ.get('BF_OUT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','a'))+'/'
NU=14742          # Koerper + Gelenk-Wuerfel + Augen-Hilfen
AGE=.56;AG={'young':2-2*AGE,'old':2*AGE-1}
S=.1              # MakeHuman-Einheit -> Meter
pk=Pack();info={'NU':NU,'tg':{}}
def q8(name,d,sparse=False):
    """Form als 8-Bit-Zahlen mit eigenem Massstab"""
    d=d[:NU]*S;m=float(np.abs(d).max()) or 1e-9;s=m/127
    if sparse:
        ix=np.where(np.abs(d).max(1)>2e-5)[0];pk.add(f'tg.{name}.i',ix.astype(np.uint16));pk.add(f'tg.{name}.d',np.round(d[ix]/s).astype(np.int8))
    else: pk.add(f'tg.{name}',np.round(d/s).astype(np.int8))
    info['tg'][name]={'s':s,'sp':sparse}
pk.add('v0',(V[:NU]*S).astype(np.float32))
MW=['minmuscle','averagemuscle','maxmuscle'];WW=['minweight','averageweight','maxweight']
tg0=lambda n:tgt(n) if os.path.exists(D+'targets/'+n+'.target.gz') else np.zeros_like(V)
PROP=.4 # Anteil "ideale Proportionen"
for sex in('male','female'):
    for mi,m in enumerate(MW):
        for wi,w in enumerate(WW):
            d=np.zeros_like(V)
            for a,wa in AG.items():
                d+=wa*tgt(f'macrodetails/universal-{sex}-{a}-{m}-{w}')
                d+=wa*PROP*tgt(f'macrodetails/proportions/{sex}-{a}-{m}-{w}-idealproportions')
                if sex=='female':
                    p=f'breast/female-{a}-{m}-{w}-averagecup-averagefirmness'
                    if os.path.exists(D+'targets/'+p+'.target.gz'): d+=wa*tgt(p)
            q8(f'{sex[0]}.g{mi}{wi}',d)
    for r in('caucasian','african','asian'):
        q8(f'{sex[0]}.{r}',sum(wa*tgt(f'macrodetails/{r}-{sex}-{a}') for a,wa in AG.items()))
    for n,h in(('hi','maxheight'),('lo','minheight')):
        q8(f'{sex[0]}.{n}',sum(wa*tgt(f'macrodetails/height/{sex}-{a}-averagemuscle-averageweight-{h}') for a,wa in AG.items()))
    if sex=='female':
        avg=sum(wa*tg0(f'breast/female-{a}-averagemuscle-averageweight-averagecup-averagefirmness') for a,wa in AG.items())
        for n,c in(('cup0','mincup'),('cup1','maxcup')):q8(f'f.{n}',sum(wa*tg0(f'breast/female-{a}-averagemuscle-averageweight-{c}-averagefirmness') for a,wa in AG.items())-avg,True)
# fertige Gesichter: Herkunft + Einzelheiten
def dsum(det):
    d=np.zeros_like(V)
    for n,x in det.items():
        for s in('lr' if '*' in n else ' '): d+=x*tgt(n.replace('*',s))
    return d
FACES={'m':[
 ('Ben',{'caucasian':1},{'chin/chin-jaw-drop-incr':.25,'chin/chin-width-incr':.25,'nose/nose-hump-incr':.5,'nose/nose-scale-vert-incr':.2,'cheek/*-cheek-bones-incr':.5,'head/head-rectangular':.35,'eyes/*-eye-height2-decr':.25,'neck/neck-scale-horiz-incr':.4,'mouth/mouth-scale-horiz-incr':.2}),
 ('Kofi',{'african':1},{'chin/chin-width-incr':.6,'head/head-square':.5,'nose/nose-hump-incr':.3,'neck/neck-scale-horiz-incr':.8,'neck/neck-scale-depth-incr':.5,'cheek/*-cheek-bones-incr':.3,'forehead/forehead-scale-vert-decr':.2}),
 ('Kante',{'caucasian':.8,'african':.2},{'chin/chin-width-incr':.9,'chin/chin-prominent-incr':.5,'head/head-square':.7,'eyebrows/eyebrows-trans-down':.5,'nose/nose-scale-horiz-incr':.4,'nose/nose-flaring-incr':.4,'neck/neck-scale-horiz-incr':.9,'eyes/*-eye-height2-decr':.4,'mouth/mouth-lowerlip-volume-incr':.3}),
 ('Wolf',{'caucasian':1},{'head/head-oval':.6,'head/head-scale-horiz-decr':.3,'cheek/*-cheek-inner-incr':.6,'cheek/*-cheek-bones-incr':.7,'nose/nose-scale-vert-incr':.5,'nose/nose-point-width-decr':.3,'chin/chin-triangle':.4,'eyes/*-eye-height2-decr':.3,'mouth/mouth-scale-horiz-decr':.2}),
 ('Kenji',{'asian':.9,'caucasian':.1},{'head/head-round':.3,'chin/chin-width-incr':.3,'nose/nose-hump-decr':.3,'cheek/*-cheek-bones-incr':.5,'neck/neck-scale-horiz-incr':.5}),
 ('Rocco',{'caucasian':.7,'african':.3},{'nose/nose-scale-horiz-incr':.8,'nose/nose-flaring-incr':.6,'nose/nose-compression-compress':.5,'nose/nose-curve-concave':.5,'head/head-fat-incr':.4,'chin/chin-width-incr':.5,'ears/*-ear-flap-incr':.6,'eyebrows/eyebrows-trans-down':.6,'neck/neck-scale-horiz-incr':1}),
 ('Malik',{'african':.6,'caucasian':.4},{'head/head-oval':.4,'cheek/*-cheek-bones-incr':.6,'nose/nose-hump-incr':.5,'chin/chin-prominent-incr':.4,'mouth/mouth-scale-horiz-incr':.3,'neck/neck-scale-horiz-incr':.5}),
 ('Diego',{'caucasian':.7,'asian':.15,'african':.15},{'head/head-rectangular':.5,'chin/chin-cleft-incr':.6,'chin/chin-jaw-drop-incr':.4,'nose/nose-curve-convex':.5,'eyebrows/eyebrows-angle-down':.4,'cheek/*-cheek-volume-decr':.4,'neck/neck-scale-horiz-incr':.6})],
 'f':[
 ('Lena',{'caucasian':1},{'head/head-oval':.5,'cheek/*-cheek-bones-incr':.4,'nose/nose-scale-horiz-decr':.3,'mouth/mouth-lowerlip-volume-incr':.3,'chin/chin-prominent-incr':.2}),
 ('Ayo',{'african':1},{'head/head-oval':.4,'cheek/*-cheek-bones-incr':.6,'mouth/mouth-lowerlip-volume-incr':.4,'mouth/mouth-scale-horiz-incr':.2,'neck/neck-scale-vert-incr':.3}),
 ('Mei',{'asian':1},{'head/head-round':.4,'cheek/*-cheek-bones-incr':.4,'nose/nose-scale-horiz-decr':.2,'chin/chin-triangle':.3}),
 ('Sara',{'caucasian':.7,'african':.3},{'head/head-diamond':.4,'chin/chin-width-incr':.3,'nose/nose-hump-incr':.3,'eyebrows/eyebrows-angle-down':.3,'neck/neck-scale-horiz-incr':.3}),
 ('Nadja',{'caucasian':1},{'head/head-rectangular':.4,'chin/chin-width-incr':.5,'cheek/*-cheek-bones-incr':.8,'cheek/*-cheek-inner-incr':.4,'eyes/*-eye-height2-decr':.4,'neck/neck-scale-horiz-incr':.5}),
 ('Inés',{'caucasian':.6,'african':.2,'asian':.2},{'head/head-oval':.5,'nose/nose-curve-convex':.4,'mouth/mouth-scale-horiz-incr':.3,'mouth/mouth-lowerlip-volume-incr':.5,'chin/chin-cleft-incr':.3}),
 ('Zola',{'african':.8,'caucasian':.2},{'head/head-square':.4,'chin/chin-width-incr':.4,'nose/nose-flaring-incr':.3,'cheek/*-cheek-bones-incr':.5,'neck/neck-scale-horiz-incr':.6,'eyebrows/eyebrows-trans-down':.3}),
 ('Yuna',{'asian':.8,'caucasian':.2},{'head/head-oval':.5,'chin/chin-prominent-incr':.3,'cheek/*-cheek-bones-incr':.6,'eyes/*-eye-height2-decr':.2})]}
info['faces']={}
for s,L in FACES.items():
    info['faces'][s]=[]
    for i,(n,race,det) in enumerate(L):
        q8(f'face.{s}{i}',dsum(det),True);info['faces'][s].append({'n':n,'race':race})
# Koerper-Regler: je Regler eine Form zum Kleiner- und eine zum Groessermachen (beide Seiten gleich)
KR={'schulter':('torso/torso-vshape',1),'brustm':('torso/torso-muscle-pectoral',1),'taille':('torso/measure-waist-circ',1),'huefte':('hip/hip-scale-horiz',1),
 'po':('buttocks/buttocks-volume',1),'schenkel':('legs/measure-thigh-circ',1),'arme':('arms/measure-upperarm-circ',1),'beine':('legs/upperlegs-height',.5)}
for k,(n,f) in KR.items():
    q8(f'b.{k}.dn',f*tgt(n+'-decr'),True);q8(f'b.{k}.up',f*tgt(n+'-incr'),True)
info['body']=list(KR)
# Mimik
ex=lambda *n:sum(x*(tgt('expression/units/caucasian/'+a.replace('*','left'))+tgt('expression/units/caucasian/'+a.replace('*','right')) if '*' in a else tgt('expression/units/caucasian/'+a)) for a,x in n)
MO={'blink':ex(('eye-*-closure',1)),'pain':ex(('eye-*-slit',.7),('eyebrows-*-down',.8),('nose-compression',.6),('mouth-retraction',.5),('mouth-open',.22),('nose-*-elevation',.5)),'open':ex(('mouth-open',.62),('eyebrows-*-inner-up',.35)),'angry':ex(('eyebrows-*-down',.75),('eye-*-slit',.28),('mouth-compression',.35),('nose-*-dilatation',.4))}
for n,d in MO.items(): q8('mo.'+n,d,True)
info['morphs']=list(MO)
# Skelett: jedes Gelenk ist der Mittelpunkt einiger Punkte
rh=[];off=[]
for b in BN:
    for k in('head','tail'):
        h=RIG[b][k];ix=sorted({a for f in F[h['cube_name']] for a,_ in f});off.append(len(rh));rh+=ix
off.append(len(rh));pk.add('rig.i',np.array(rh,np.uint16));info['rig']=off;info['bones']=BN;info['par']=PAR
# Koerper-Netz (Naehte getrennt)
m=build(V[:13380],WM[:13380],UV,F['body']);info['nb']=len(m['vi'])
pk.add('body.vi',m['vi'].astype(np.uint16));pk.add('body.uv',m['uv'].astype(np.float32));pk.add('body.t',m['t'].astype(np.uint16));pk.add('body.ji',m['ji'].astype(np.uint8))
w=np.round(m['jw']*255).astype(int);w[:,0]+=255-w.sum(1);pk.add('body.jw',w.astype(np.uint8))
# Dreiecke des Koerpers (Originalpunkte) fuer das Anheften von Augen, Haaren, Kleidung
BT=m['vi'][m['t']]
np.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'_bt.npy'),BT)
info['ntri']=len(BT)
def closest(P,A,B,C):
    """naechster Punkt auf Dreiecken (vektorisiert): gibt Gewichte zurueck"""
    ab=B-A;ac=C-A;ap=P-A;d1=(ab*ap).sum(-1);d2=(ac*ap).sum(-1);bp=P-B;d3=(ab*bp).sum(-1);d4=(ac*bp).sum(-1);cp=P-C;d5=(ab*cp).sum(-1);d6=(ac*cp).sum(-1)
    va=d3*d6-d5*d4;vb=d5*d2-d1*d6;vc=d1*d4-d3*d2;den=1/np.where(np.abs(va+vb+vc)<1e-12,1e-12,va+vb+vc);v=vb*den;w=vc*den;u=1-v-w
    W=np.stack([u,v,w],-1)
    # Randfaelle grob: auf das Dreieck beschraenken
    W=np.clip(W,0,1);W/=W.sum(-1,keepdims=True);return W
def bind(P,v,tris,k=24):
    """jeden Punkt an das naechste Dreieck heften: Gewichte + Abstand"""
    from scipy.spatial import cKDTree
    cen=v[tris].mean(1);tr=cKDTree(cen);_,cand=tr.query(P,k);A=v[tris[cand,0]];B=v[tris[cand,1]];C=v[tris[cand,2]]
    W=closest(P[:,None],A,B,C);Q=W[...,0:1]*A+W[...,1:2]*B+W[...,2:3]*C;dd=np.linalg.norm(Q-P[:,None],axis=-1);j=dd.argmin(1);r=np.arange(len(P))
    t=tris[cand[r,j]];w=W[r,j];o=P-Q[r,j];return t,w,o
def proxy(n,P,uv,tri,ji,jw,v,tris,morph=False):
    t,w,o=bind(P,v,tris);pk.add(f'px.{n}.i',t.astype(np.uint16));pk.add(f'px.{n}.w',w.astype(np.float32));pk.add(f'px.{n}.o',o.astype(np.float32))
    pk.add(f'px.{n}.uv',uv.astype(np.float32));pk.add(f'px.{n}.t',tri.astype(np.uint16));pk.add(f'px.{n}.ji',ji.astype(np.uint8));pk.add(f'px.{n}.jw',jw.astype(np.uint8))
    info.setdefault('px',{})[n]={'n':len(P),'mo':morph};print('Teil',n,len(P),'Abstand max',np.linalg.norm(o,axis=1).max())
if __name__=='__main__':
    # Augen, Brauen, Wimpern, Kurzhaar: aus den fertigen Kaempfern uebernehmen und neu anheften
    from build import CH
    HX=sorted({a for f in F['helper-l-eye']+F['helper-r-eye'] for a,_ in f})
    eyeT=[];[eyeT.extend([[q[0][0],q[k][0],q[k+1][0]] for k in range(1,len(q)-1)]) for q in F['helper-l-eye']+F['helper-r-eye']];eyeT=np.array(eyeT)
    for k,parts in(('ben',{'eyes':'eyes','brows':'brow1','lash':'lash','hair':'short02'}),('kofi',{'brows':'brow2'})):
        v=body(**CH[k]['body']);v[:,1]-=v[:13380,1].min();v*=S
        j=json.load(open(OUT+k+'.daten.json'));b=base64.b64decode(j['daten']);c=j['info'];A_=lambda n,c=c,b=b:np.frombuffer(b,dtype={'float32':np.float32,'int8':np.int8,'uint8':np.uint8,'uint16':np.uint16}[c['a'][n][2]],count=c['a'][n][1],offset=c['a'][n][0])
        # Grundkoerper dieses Kaempfers ohne Bodenverschiebung zurueckrechnen: Teile relativ zum Koerper
        for src,dst in parts.items():
            P=A_(src+'.p').reshape(-1,3).astype(np.float64)
            tris=eyeT if src=='eyes' else BT
            proxy(dst,P,A_(src+'.uv').reshape(-1,2),A_(src+'.t').reshape(-1,3),A_(src+'.ji').reshape(-1,4),A_(src+'.jw').reshape(-1,4),v,tris,src in('brows','lash'))
    json.dump(info,open('_mensch.json','w'))
    open(OUT+'mensch.daten.json','w').write(json.dumps({'info':{**info,'a':pk.j},'daten':base64.b64encode(bytes(pk.b)).decode()},separators=(',',':')))
    print('Groesse',len(pk.b)//1024,'KB')
