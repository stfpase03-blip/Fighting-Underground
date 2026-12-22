import cv2,numpy as np,sys
rng=np.random.default_rng(3)
def lade(n,crop=None,mx=1300):
    i=cv2.imread(f'o/{n}.jpg')
    if crop:
        h,w=i.shape[:2];x0,y0,x1,y1=crop;i=i[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]
    s=mx/max(i.shape[:2])
    return cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
def sm(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lum(i):return cv2.cvtColor(i,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
def rausch(h,w,n=6):
    r=np.zeros((h,w),np.float32);a=1
    for k in range(5):
        s=n*2**k;r+=a*cv2.resize(rng.random((s,s)).astype(np.float32)-.5,(w,h),interpolation=cv2.INTER_CUBIC);a*=.55
    return r
def poly(shape,P,fe=.02):
    h,w=shape[:2];m=np.zeros((h,w),np.uint8);p=np.array([[x*w,y*h] for x,y in P],np.int32);cv2.fillPoly(m,[p],255)
    k=max(3,int(fe*max(h,w))|1);return cv2.GaussianBlur(m,(k,k),0).astype(np.float32)/255
def weiss(i,lo=.2,hi=.86,g=1.0):
    "Stich auf hellem Papier -> Tinte"
    L=lum(i);k=int(max(L.shape)*.12)|1;s=cv2.resize(L,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);B=cv2.GaussianBlur(cv2.dilate(s,np.ones((25,25))),(0,0),14);B=np.maximum(cv2.resize(B,L.shape[::-1]),.5)
    return np.clip((hi-L/B)/(hi-lo),0,1)**g
def grab(i,rect,it=6,fg=None,bg=None):
    s=500/max(i.shape[:2]);q=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);h,w=q.shape[:2];m=np.full((h,w),cv2.GC_BGD,np.uint8);x0,y0,x1,y1=rect;m[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=cv2.GC_PR_FGD
    for P,v in((fg,cv2.GC_FGD),(bg,cv2.GC_BGD)):
        for p in P or []:cv2.fillPoly(m,[np.array([[x*w,y*h] for x,y in p],np.int32)],int(v))
    cv2.grabCut(q,m,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK)
    b=((m==1)|(m==3)).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(b);
    if n>1:b=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((9,9)));c,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);b=np.zeros_like(b);cv2.drawContours(b,c,-1,1,-1)
    b=cv2.GaussianBlur(b.astype(np.float32),(0,0),1.6);b=cv2.resize(b,i.shape[1::-1],interpolation=cv2.INTER_CUBIC);return sm(.42,.62,b)
def foto(i,mask,g=1.15,lo=2,hi=97,clahe=2.2,um=.7,mx=.96):
    "Foto/Gemälde -> Schwarz-Grau-Schattierung: Lichter bleiben Haut"
    L=lum(i);
    if clahe:L=cv2.createCLAHE(clahe,(6,6)).apply((L*255).astype(np.uint8)).astype(np.float32)/255
    d=cv2.GaussianBlur(L,(0,0),9);L=L+um*(L-d);v=L[mask>.5];a,b=np.percentile(v,lo),np.percentile(v,hi)
    k=np.clip((b-L)/(b-a),0,1)**g*mx
    # Kontur wie gestochen
    e=cv2.morphologyEx(mask,cv2.MORPH_GRADIENT,np.ones((5,5)));return np.clip(k*mask+e*.55*(mask>.1),0,1)
def rand(k,fe=.16,n=.30,oval=1.0,cx=.5,cy=.5,rx=.5,ry=.5):
    "Szene: weicher, unregelmäßiger Rand"
    h,w=k.shape;y,x=np.mgrid[0:h,0:w].astype(np.float32);x=(x/w-cx)/rx;y=(y/h-cy)/ry;p=2/oval
    d=(np.abs(x)**p+np.abs(y)**p)**(1/p)+rausch(h,w)*n*.6;return k*sm(1.,1-fe*2,d)
def aus(k,name,mx=768,farbe=None,q=82):
    k=np.where(k<.035,0,k);ys,xs=np.where(k>.05);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;p=int(.012*max(k.shape));y0=max(0,y0-p);x0=max(0,x0-p);y1+=p;x1+=p;k=k[y0:y1,x0:x1]
    I=np.repeat((1-k)[...,None],3,2)
    if farbe is not None:I=np.clip(1-(1-np.clip(farbe[y0:y1,x0:x1],0,1)),0,1)
    s=mx/max(k.shape);
    if s<1:I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    I=np.clip(I*255,0,255).astype(np.uint8);cv2.imwrite(f'm/{name}.png',I if farbe is not None else I[...,0]);return I
def tinte_farbe(i,k,mask,st=.75):
    "gedeckte Farbtinte: Farbton des Bildes, Dunkelheit aus k"
    f=i.astype(np.float32)/255;l=f.max(2,keepdims=True)+1e-3;t=f/l;t=1-(1-t)*st;return 1-(1-t*(1-k[...,None]))*np.maximum(mask,k)[...,None]
def alle():
    # --- Totenkopf
    i=lade('use-dental-mirror',(.26,.21,.66,.75));P=[(.03,.0),(.97,0),(1,.45),(.93,.60),(.80,.63),(.75,.72),(.73,1),(.30,1),(.28,.76),(.22,.66),(.07,.60),(0,.45)]
    m=poly(i.shape,P,.012);k=weiss(i,.1,.93,.95)*m;aus(k,'totenkopf')
    i=lade('skull-crossbones',(.3,.3,.7,.7));aus(weiss(i,.15,.85),'knochen')
    # --- Raubtiere
    i=lade('jang-buzzed-over',(.12,.14,.62,.66));m=grab(i,(.02,.02,.80,.98),8,fg=[[(.3,.25),(.6,.3),(.6,.6),(.3,.7)]],bg=[[(.8,0),(1,0),(1,1),(.86,1)]]);m*=poly(i.shape,[(0,0),(1,0),(.86,.45),(.72,.85),(.5,.99),(.15,.86),(0,.6)],.12);aus(foto(i,m,1.2),'loewe')
    i=lade('tigers',(.44,.40,.90,.70));m=rand(np.ones(i.shape[:2],np.float32),.14,.16,1,.47,.5,.44,.5);aus(foto(i,m,1.25,um=.9),'tiger')
    i=lade('leopard-wolf',(.58,.24,.86,.62));m=rand(np.ones(i.shape[:2],np.float32),.2,.2,1,.5,.48,.52,.52);aus(foto(i,m,1.35,um=1.),'leopard')
    i=lade('wolf-mastiff',(.36,.14,1,.68));aus(rand(np.clip((.93-lum(i))/.8,0,1),.12,.22),'wolf')
    # --- Vögel
    i=lade('spotted-eagle');m=grab(i,(.05,.06,.97,.95),8,fg=[[(.5,.15),(.7,.2),(.7,.6),(.4,.8),(.35,.6)]],bg=[[(.8,.62),(1,.55),(1,1),(.7,.88)],[(0,0),(.4,0),(.2,.6),(0,.7)]]);aus(foto(i,m,1.1),'adler')
    i=lade('snowy-owl-gould',(.05,.05,.95,.9));m=grab(i,(.3,.07,.93,.98),8,fg=[[(.45,.15),(.65,.15),(.75,.6),(.5,.65)]],bg=[[(0,.4),(.33,.45),(.33,1),(0,1)]]);aus(foto(i,m,1.0,clahe=1.5,lo=3,hi=70),'eule')
    # --- Meer
    i=lade('victim-feather',(.03,.03,.97,.97));aus(rand(np.clip((.9-lum(i))/.75,0,1),.12,.2,.8),'krake')
    i=lade('destruction-indiaman',(.14,.10,.88,.80));aus(rand(np.clip((.86-lum(i))/.72,0,1),.2,.25),'schiff')
    # --- Engel, Teufel, Ritter
    i=lade('satan-pain',(.10,.14,.99,.86));aus(rand(np.clip((.86-lum(i))/.72,0,1),.16,.25),'luzifer')
    i=lade('cma_c46',(.06,.02,.97,.96));k=weiss(i,.25,.80);aus(k*rand(np.ones_like(k),.06,.12,.55,.5,.5,.53,.53),'michael')
    i=lade('cma_e52',(.08,.09,.94,.93));k=weiss(i,.25,.80);aus(k*rand(np.ones_like(k),.1,.12,.8),'madonna')
    i=lade('cma_c48',(.02,.02,.95,.97));k=weiss(i,.25,.80);aus(rand(k,.08,.15,.7),'georg')
    i=lade('battles');aus(weiss(i,.15,.86),'krieger')
    i=lade('pale-horse',(.18,.14,.85,.82));aus(weiss(i,.15,.86),'tod')
    i=lade('body-death');aus(weiss(i,.15,.86),'skelett')
    i=lade('sebastien-gryphe',(.09,.0,.89,1));aus(weiss(i,.15,.86),'greif')
    i=lade('geolycosa-fatifera',(0,0,1,.85));aus(weiss(i,.15,.86),'spinne')
    # --- Statuen und Masken
    i=lade('cma_i10',(.15,.10,.85,.93));m=grab(i,(.03,.03,.97,.99),8,bg=[[(.05,.93),(.95,.93),(.95,1),(.05,1)]]);aus(foto(i,m,1.1,um=.9),'buddha')
    i=lade('cma_e36',(.08,.08,.92,.92));m=grab(i,(.02,.02,.98,.98),8);aus(foto(i,m,1.25,um=1.),'medusa')
    i=lade('cma_i2',(.15,.10,.85,.90));m=grab(i,(.03,.03,.97,.97),8);aus(foto(i,m,1.35,um=1.1,clahe=3),'aphrodite')
    i=lade('cma_i5',(.10,.09,.90,.95));m=grab(i,(.03,.03,.97,.97),8);aus(foto(i,m,1.3,um=1.1,clahe=3),'imperator')
    i=lade('cma_i30',(.13,.03,.89,.92));m=grab(i,(.02,.02,.93,.99),8,bg=[[(.96,.3),(1,.3),(1,1),(.8,1)]]);k=foto(i,m,1.3,um=1.);aus(k,'oni',farbe=tinte_farbe(i,k*.92,m,.8))
    # --- Japan
    i=lade('cma_e29',(.07,.05,.80,.52));k=np.clip((.80-lum(i))/.68,0,1);r=rand(np.ones_like(k),.12,.2,.8);aus(k*r,'koi',farbe=1-(1-tinte_farbe(i,k,np.ones_like(k),.7))*r[...,None])
    i=lade('cma_i53',(.08,.05,.70,.97),1700);L=lum(i);B=cv2.GaussianBlur(L,(0,0),70);k=np.clip((1.12-L/B)/.75,0,1)**1.2;aus(rand(k,.16,.25,.75),'drache',900)
    # --- Blumen (Farbe)
    for n,z,c in(('rosa-centifolia','rose',(.0,.02,1,.92)),('rose-anemone-clematis','blumen',(.03,.05,.95,.86))):
        i=lade(n,c);L=lum(i);k=np.clip((.93-L)/.75,0,1)**1.05;m=sm(.03,.10,1-i.min(2).astype(np.float32)/255);aus(np.maximum(k,m*.12),z,farbe=1-(1-tinte_farbe(i,k,m*.0+k,.85))*m[...,None])
    i=lade('album-galerie-39',(.05,.05,.95,.93));k=weiss(i,.15,.9,.9);aus(k,'mandala')
if __name__=='__main__':alle()
