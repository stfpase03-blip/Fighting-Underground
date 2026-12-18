# Frisuren und Augenbrauen fuer den Editor (nur CC0 aus MakeHuman-Paketen)
# Jede Frisur: a/haar_<name>.daten.json (wird erst bei Bedarf geladen) + a/haar_<name>.png (grau, Farbe kommt im Spiel dazu)
# Brauen: alle zusammen in a/brauen.daten.json + a/brow_<name>.png
# Aufruf: BF_MPFB=.../mpfb2/src/mpfb/data/ BF_PACKS=<entpackte makehuman_system_assets + hair01> python3 haare.py
import json,base64,cv2
from mh import *
from build import Pack,build
from scipy.spatial import cKDTree
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.environ.get('BF_OUT',os.path.join(HERE,'..','a'))+'/'
PK=os.environ['BF_PACKS']+'/';S=.1
BT=np.load(HERE+'/_bt.npy');v0=V*S
def closest(P,A,B,C):
    ab=B-A;ac=C-A;ap=P-A;d1=(ab*ap).sum(-1);d2=(ac*ap).sum(-1);bp=P-B;d3=(ab*bp).sum(-1);d4=(ac*bp).sum(-1);cp=P-C;d5=(ab*cp).sum(-1);d6=(ac*cp).sum(-1)
    va=d3*d6-d5*d4;vb=d5*d2-d1*d6;vc=d1*d4-d3*d2;den=1/np.where(np.abs(va+vb+vc)<1e-12,1e-12,va+vb+vc);W=np.stack([1-(vb+vc)*den,vb*den,vc*den],-1);W=np.clip(W,0,1);return W/W.sum(-1,keepdims=True)
cen=v0[BT].mean(1);KD=cKDTree(cen)
def bind(P,k=24):
    _,cand=KD.query(P,k);A=v0[BT[cand,0]];B=v0[BT[cand,1]];C=v0[BT[cand,2]];W=closest(P[:,None],A,B,C);Q=W[...,0:1]*A+W[...,1:2]*B+W[...,2:3]*C
    j=np.linalg.norm(Q-P[:,None],axis=-1).argmin(1);r=np.arange(len(P));return BT[cand[r,j]],W[r,j],P-Q[r,j]
def proxy(pk,info,n,path,morph=False):
    c=mhclo(V,path);W=np.zeros_like(c.W);W[:,BN.index('head')]=1
    M=build(c.P,W,c.vt,c.f);P=M['p']*S;t,w,o=bind(P)
    pk.add(f'px.{n}.i',t.astype(np.uint16));pk.add(f'px.{n}.w',w.astype(np.float32));pk.add(f'px.{n}.o',o.astype(np.float32))
    pk.add(f'px.{n}.uv',M['uv'].astype(np.float32));pk.add(f'px.{n}.t',M['t'].astype(np.uint16));pk.add(f'px.{n}.ji',M['ji'].astype(np.uint8))
    jw=np.round(M['jw']*255).astype(int);jw[:,0]+=255-jw.sum(1);pk.add(f'px.{n}.jw',jw.astype(np.uint8))
    info.setdefault('px',{})[n]={'n':len(P),'mo':morph};print(n,len(P),'Punkte',len(M['t']),'Dreiecke')
def tex(src,dst,s,gray):
    im=cv2.imread(src,-1)
    if im.shape[2]==3: im=np.dstack([im,np.full(im.shape[:2],255,np.uint8)])
    im=cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA)
    if gray:
        L=im[...,:3].astype(np.float32)@np.array([.114,.587,.299]);m=im[...,3]>128
        ref=np.percentile(L[m],92) if m.any() else 255;L=np.clip(L/ref*225,0,255)
        im[...,0]=im[...,1]=im[...,2]=L.astype(np.uint8)
    cv2.imwrite(OUT+dst,im,[cv2.IMWRITE_PNG_COMPRESSION,9])
def mat(p):
    d={}
    for l in open(p):
        s=l.split()
        if len(s)>=2: d[s[0]]=s[1]
    return d
HAARE=[('short02','short02'),('short01','short01'),('short03','short03'),('short04','short04'),('messy','cortu_short_messy_hair'),('stufen','culturalibre_hair_05'),
 ('afro','afro01'),('pony','cortu_straight_bangs'),('bob1','bob01'),('bob2','bob02'),('bobpony','toigo_blunt_bob_with_bangs'),('bobrund','toigo_curled_under_bob'),
 ('lang','long01'),('zopf','ponytail01'),('flecht','braid01')]
BRAUEN=[('brow3','eyebrow001'),('brow4','eyebrow002'),('brow5','eyebrow003'),('brow6','eyebrow007'),('brow7','eyebrow009'),('brow8','eyebrow011')]
if __name__=='__main__':
    for n,d in HAARE:
        dd=PK+'hair/'+d+'/';cl=[f for f in os.listdir(dd) if f.endswith('.mhclo')][0];mm=[f for f in os.listdir(dd) if f.endswith('.mhmat')][0]
        pk=Pack();info={};proxy(pk,info,n,dd+cl)
        tex(dd+mat(dd+mm)['diffuseTexture'],f'haar_{n}.png',512,True)
        open(OUT+f'haar_{n}.daten.json','w').write(json.dumps({'info':{**info,'a':pk.j},'daten':base64.b64encode(bytes(pk.b)).decode()},separators=(',',':')))
    pk=Pack();info={}
    for n,d in BRAUEN:
        dd=PK+'eyebrows/'+d+'/';proxy(pk,info,n,dd+d+'.mhclo',True);tex(dd+mat(dd+d+'.mhmat')['diffuseTexture'],n+'.png',256,False)
    open(OUT+'brauen.daten.json','w').write(json.dumps({'info':{**info,'a':pk.j},'daten':base64.b64encode(bytes(pk.b)).decode()},separators=(',',':')))
