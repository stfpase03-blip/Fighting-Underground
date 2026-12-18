import numpy as np,cv2
OUT='game/a/';rg=np.random.default_rng(7)
def tn(S,f,o=5,seed=0):
    r=np.random.default_rng(seed);a=np.zeros((S,S),np.float32);k=1
    for i in range(o):
        g=r.random((f,f)).astype(np.float32);g=np.pad(g,2,'wrap');s=S//f;z=cv2.resize(g,((f+4)*s,(f+4)*s),interpolation=cv2.INTER_CUBIC)[2*s:2*s+S,2*s:2*s+S];a+=z*k;k*=.55;f*=2
        if f>S:break
    a-=a.min();return a/a.max()
def nrm(h,k):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;n=np.stack([np.ones_like(h),dy,-dx],2);n/=np.linalg.norm(n,axis=2,keepdims=True);return n*.5+.5
def sv(n,im,q=86): cv2.imwrite(OUT+n,np.clip(im*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,q])
S=1024
# Beton mit Rissen, Flecken und Pfuetzen
a=tn(S,4,7,1);b=tn(S,8,6,2);c=tn(S,64,4,3);cr=np.abs(tn(S,4,5,4)-.5);crack=np.exp(-(cr/.004)**2)*(tn(S,4,3,5)>.5);cr2=np.abs(tn(S,8,4,9)-.52);crack=np.maximum(crack,np.exp(-(cr2/.003)**2)*(tn(S,4,2,11)>.62)*.8)
h=a*.5+c*.25-crack*.5;v=.30+.16*(a-.5)+.10*(b-.5)+.12*(c-.5)-.16*crack;st=np.clip((tn(S,4,5,21)-.58)*5,0,1);v*=1-.35*st
gr=np.ones((S,S));
for k in(0,): gr[:, :5]*=.5;gr[:5,:]*=.5
col=np.stack([v*.92,v*.97,v*1.0],2)*gr[...,None];sv('boden_d.jpg',col);sv('boden_n.jpg',nrm(h,5),88);pud=np.clip((tn(S,4,4,31)-.60)*7,0,1);sv('boden_r.jpg',np.repeat((.86-.1*c-.62*pud)[...,None],3,2),85)
# Ziegelwand
bh,bw=64,128;y,x=np.mgrid[0:S,0:S];row=y//bh;xo=(x+(row%2)*bw//2)%S;cl=xo//bw;fx=xo%bw;fy=y%bh;n1=tn(S,64,4,41);ed=np.minimum(np.minimum(fx,bw-1-fx),np.minimum(fy,bh-1-fy))+(n1-.5)*5;m=np.clip((ed-3)/3,0,1)
rv=rg.random((S//bh,S//bw));rv2=rg.random((S//bh,S//bw));t=rv[row,cl];u=rv2[row,cl];sh=.62+.5*t;g=tn(S,8,6,42)
B=np.stack([.15+.03*u,.17+.04*u,.25+.07*u],2)*sh[...,None]*(.75+.5*n1[...,None]);M=.30*np.array([.92,.98,1.])[None,None]*(.7+.6*g[...,None]);W=B*m[...,None]+M*(1-m[...,None])
W*=(.62+.65*g)[...,None];pk=np.clip((tn(S,4,6,77)-.56)*14,0,1)[...,None];W=W*(1-pk)+np.array([.30,.33,.34])*(.75+.4*n1[...,None])*pk
sv('wand_d.jpg',W);sv('wand_n.jpg',nrm(m*.8*(1-pk[...,0]*.7)+n1*.35+pk[...,0]*.2,4),88)
# Stofffalten: lange, schraege Wellen
yy,xx=np.mgrid[0:512,0:512]/512.;w1=tn(512,4,3,51);w2=tn(512,2,3,52) if 0 else tn(512,4,2,52);ph=xx*2*np.pi*6+(w1-.5)*7+yy*2*np.pi;f=(np.sin(ph)*.5+.5)**2*(.35+.65*w2)+(np.sin(xx*2*np.pi*3-yy*4*np.pi+(w2-.5)*9)*.5+.5)**3*.6*w1;wv=(np.sin(xx*2*np.pi*128)*np.sin(yy*2*np.pi*128))*.012;sv('falten.jpg',nrm(cv2.GaussianBlur(f.astype(np.float32),(0,0),2)*1.0+wv,7),88)
# weicher Punkt
r=np.hypot(*(np.mgrid[0:128,0:128]-63.5))/63.5;p=np.clip(1-r,0,1)**2*255;cv2.imwrite(OUT+'punkt.png',np.dstack([np.full((128,128,3),255),p]).astype(np.uint8))
