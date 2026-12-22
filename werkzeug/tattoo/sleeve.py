from extra import *
W,H=1024,2048
def fix():
    i=lade('cma_i53',(.655,.10,.965,.93),1500);h,w=i.shape[:2];m=np.zeros((h,w),np.uint8);L=lum(i)
    for fx in(.03,.565):
        x=int(fx*w);a=max(0,x-50);b=min(w,x+50);x=a+int(np.argmin(cv2.blur(L,(7,1))[:,a:b].mean(0)));cv2.line(m,(x,0),(x,h),255,17)
    i=cv2.inpaint(i,m,7,cv2.INPAINT_TELEA);L=cv2.GaussianBlur(lum(i),(0,0),1);B=cv2.GaussianBlur(L,(0,0),150);k=np.clip((1.12-L/B)/.62,0,1);k=np.clip(k+.9*(k-cv2.GaussianBlur(k,(0,0),12)),0,1)**1.1;aus(rand(k,.14,.2,.8),'drache',900)
    i=lade('whipped-up-snakes',(.04,.05,.98,.64),1400);k=weiss(i,.12,.74,.9)*poly(i.shape,[(.33,.0),(1,0),(1,1),(.3,1),(.12,.72),(0,.62),(0,.40),(.3,.40)],.03);k=np.where(k<.1,0,k);aus(k,'drachenkopf')
    i=lade('cma_i30',(.13,.03,.89,.92));P=[(.10,.11),(.25,.045),(.5,.025),(.75,.05),(.885,.12),(.905,.3),(.955,.36),(.96,.48),(.915,.55),(.935,.68),(.89,.82),(.77,.925),(.6,.98),(.4,.98),(.2,.925),(.085,.8),(.045,.66),(.075,.55),(.035,.46),(.04,.35),(.085,.29)]
    g=grab(i,(.02,.02,.94,.99),8);p=poly(i.shape,P,.012);q=poly(i.shape,[(.5+(x-.5)*.90,.5+(y-.5)*.93) for x,y in P],.012);m=np.maximum(np.minimum(g,p),q);k=foto(i,m,1.0,um=1.);aus(k,'oni',farbe=1-(1-tinte_farbe(i,np.maximum(k*.95,m*.22),m,.62))*m[...,None])
    P=1-cv2.imread('q/polar.jpg',0).astype(np.float32)/255;P=P[int(.02*800):int(.668*800)];y=np.linspace(0,1,P.shape[0])[:,None];P=P*sm(0,.06,y);P[:20]=0
    I=cv2.resize(1-P,(1536,int(P.shape[0]*1536/4096)),interpolation=cv2.INTER_AREA);cv2.imwrite('m/ornament.png',(I*255).clip(0,255).astype(np.uint8))
def hol(n):
    i=cv2.imread(f'm/{n}.png');k=1-i.min(2).astype(np.float32)/255;return i.astype(np.float32)/255,k
SZ={'krake','schiff','luzifer','wolf','koi','drache','georg','leopard','tiger'}
def matte(k,sz):
    if sz:return np.clip(cv2.GaussianBlur((k>.04).astype(np.float32),(0,0),14)*1.6-.6,0,1)
    b=(k>.08).astype(np.uint8);b=cv2.copyMakeBorder(b,20,20,20,20,cv2.BORDER_CONSTANT);b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));c,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);b=np.zeros_like(b);cv2.drawContours(b,c,-1,1,-1);b=b[20:-20,20:-20];return cv2.GaussianBlur(b.astype(np.float32),(0,0),1.5)
class S:
    def __init__(s,seed,dunkel=.62,farbe=False):
        global rng
        import mach;mach.rng=np.random.default_rng(seed);s.r=np.random.default_rng(seed)
        # Rauch: Ringe aus Rauschen, waagerecht nahtlos
        def kn(nx,ny):
            a=s.r.random((ny,nx)).astype(np.float32);a=np.hstack([a,a,a]);a=cv2.resize(a,(W*3,H),interpolation=cv2.INTER_CUBIC);return a[:,W:2*W]
        q=sum(kn(3*2**k,6*2**k)*.55**k for k in range(5));q/=q.max();v=sum(kn(4*2**k,8*2**k)*.5**k for k in range(4));v/=v.max()
        rg=.5+.5*np.sin((q*1.9+v*.55)*math.pi*2.6);f=.45*q+.55*sm(.0,1.,rg);f=(f-f.min())/(f.max()-f.min());s.k=np.clip(f*dunkel*1.25-.12,0,.86).astype(np.float32)
        s.I=np.repeat((1-s.k)[...,None],3,2);s.belegt=np.zeros((H,W),np.float32)
    def setz(s,n,cx,cy,br,dreh=0,halo=26,spiegel=False,hell=1.,ink=1.,frei=.92):
        i,k=hol(n);
        if spiegel:i=i[:,::-1].copy();k=k[:,::-1].copy()
        m=matte(k,n in SZ);f=br*W/i.shape[1];h,w=i.shape[:2];M=cv2.getRotationMatrix2D((w/2,h/2),dreh,f);cx=cx*W;cy=cy*H;M[0,2]+=cx-w/2+W;M[1,2]+=cy-h/2
        itp=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC
        if f<.7:
            g=(0,0);i=cv2.GaussianBlur(i,g,.35/f);m=cv2.GaussianBlur(m,g,.35/f)
        J=cv2.warpAffine(i,M,(W*3,H),flags=cv2.INTER_CUBIC,borderValue=(1,1,1));m=cv2.warpAffine(m,M,(W*3,H),flags=cv2.INTER_LINEAR)
        m3=m[:,:W]+m[:,W:2*W]+m[:,2*W:];J3=np.minimum(np.minimum(J[:,:W],J[:,W:2*W]),J[:,2*W:]);m3=np.clip(m3,0,1)
        # heller Hof um das Motiv, dann Motiv deckend
        p=np.hstack([m3,m3,m3]);ho=cv2.GaussianBlur(p,(0,0),max(1,halo))[:,W:2*W];ho=np.clip(ho*1.7,0,1)*frei
        if halo:s.I=s.I+(1-s.I)*(ho*.62)[...,None]
        s.I=s.I*(1-m3[...,None]*frei)+(1*m3*frei)[...,None];s.I=np.minimum(s.I,1-(1-J3)*ink) if n not in SZ else s.I*(1-(1-J3)*ink)
        s.belegt=np.maximum(s.belegt,m3)
    def streif(s,n,y,h,deck=True):
        i=cv2.imread(f'm/{n}.png').astype(np.float32)/255;i=cv2.resize(i,(W,int(h*H)),interpolation=cv2.INTER_AREA);y=int(y*H);e=i.shape[0]
        a=s.I[y:y+e]
        if deck:a[:]=np.maximum(a,.94)
        a[:]=np.minimum(a,i)
    def raus(s,n,oben=.03,q=80,punkt=.10):
        y=np.linspace(0,1,H)[:,None];x=np.arange(W)[None]/W
        # oben (Schulter) unregelmäßig weich, unten am Handgelenk saubere Kante
        import mach
        wel=.018*np.sin(x*math.pi*2*3+1)+.012*np.sin(x*math.pi*2*5);o=sm(oben-.02,oben+.05,y+wel);u=1-sm(.9885,.9905,y)
        g=s.r.random((H,W)).astype(np.float32);k=1-s.I;k=np.clip(k*(1+punkt*(g-.5)*2)[...,None],0,1)*(o*u)[...,None];I=1-k;L=[(.9895,.9995)]
        I[int(.9905*H):int(.996*H)]=.08
        I=(I*255).clip(0,255).astype(np.uint8);sat=(I.max(2).astype(int)-I.min(2)).mean()
        cv2.imwrite(f's/{n}.png',I if sat>1.5 else cv2.cvtColor(I,cv2.COLOR_BGR2GRAY));return I
def alle():
    # u=.5 zeigt nach außen, .25/.75 vorne/hinten, 0 innen. v: 0 Schulter, ~.52 Ellbogen, 1 Handgelenk
    a=S(1,.62);a.setz('michael',0.0,.30,.52);a.setz('imperator',.5,.20,.60);a.setz('madonna',.02,.72,.50);a.setz('aphrodite',.5,.505,.52);a.setz('medusa',.5,.80,.56);a.setz('imperator',.98,.90,.0001) if 0 else None;a.streif('maeander',.905,.07);a.raus('goetter')
    # Japan: Seidentuch mit Karpfen in Wellen
    i=lade('cma_e29',(.075,.06,.925,.93),2100);L=lum(i);h,w=i.shape[:2];k=np.clip((.78-L)/.62,0,1);c=tinte_farbe(i,k,k,.62);c=1-(1-c)*.97
    def kachel(c,ue=170):
        g=np.linspace(0,1,ue)[None,:,None];o=c[:,:-ue].copy();o[:,:ue]=c[:,:ue]*g+c[:,-ue:]*(1-g);return o
    c=kachel(c);c=cv2.resize(c.astype(np.float32),(W,int(c.shape[0]*W/c.shape[1])),interpolation=cv2.INTER_AREA);h=c.shape[0];d=np.roll(c[:,::-1],W//3,1);A=np.ones((H,W,3),np.float32);ue=190;A[:h]=c;g=np.linspace(0,1,ue)[:,None,None];y=h-ue;A[y:h]=A[y:h]*(1-g)+d[:ue]*g;e=min(H-h,h-ue);A[h:h+e]=d[ue:ue+e]
    b=S(2,.6);b.I=A;b.setz('oni',.5,.155,.50,halo=30);b.setz('drachenkopf',.5,.60,.0001) if 0 else None;b.raus('japan')
    a=S(3,.72);a.setz('tod',.02,.27,.60);a.setz('totenkopf',.5,.19,.58);a.setz('blumen',.12,.60,.50,dreh=12);a.setz('uhr',.52,.475,.46,dreh=-10);a.setz('rose',.80,.45,.40,dreh=-16);a.setz('wolf',.5,.755,.62);a.setz('knochen',.0,.85,.50);a.setz('rose',.74,.93,.30,dreh=70);a.setz('rose',.27,.92,.28,dreh=-60,spiegel=True);a.raus('tod')
    a=S(4,.66);a.setz('leopard',.98,.22,.66);a.setz('loewe',.5,.19,.60);a.setz('adler',.0,.55,.44);a.setz('tiger',.5,.505,.70);a.setz('eule',.02,.84,.34);a.setz('wolf',.5,.82,.58);a.raus('raubtiere')
    a=S(5,.70);a.setz('schiff',.5,.17,.86);a.setz('kompass',.02,.36,.44,dreh=14);a.setz('krake',.5,.50,.62);a.setz('uhr',.0,.63,.36,dreh=18);a.setz('knochen',.5,.80,.56);a.setz('schiff',.0,.86,.62,spiegel=True);a.streif('draht',.925,.05,False);a.raus('meer')
    a=S(6,.74);a.setz('georg',.0,.24,.52);a.setz('michael',.5,.21,.60);a.setz('madonna',.0,.58,.50);a.setz('luzifer',.5,.545,.80);a.setz('medusa',.0,.86,.44);a.setz('greif',.5,.82,.62);a.raus('himmel')
    # Ornament: abgerolltes Mandala, Kreise, Bänder
    a=S(7,.0);a.k[:]=0;a.I[:]=1
    o=cv2.imread('m/ornament.png').astype(np.float32)/255
    def os_(y,h,roll=0,flip=False):
        i=cv2.resize(o,(W,int(h*H)),interpolation=cv2.INTER_AREA)
        if flip:i=i[::-1]
        i=np.roll(i,int(roll*W),1);y0=int(y*H);a.I[y0:y0+i.shape[0]]=np.minimum(a.I[y0:y0+i.shape[0]],i)
    def linie(y,d,f=.0):a.I[int(y*H):int(y*H)+d]=f
    os_(.03,.135);a.setz('mandala',.5,.315,.62,halo=0,frei=0);a.setz('mandala',.0,.315,.62,halo=0,frei=0) if 0 else a.setz('skelett',.0,.315,.40,halo=0,frei=0)
    os_(.47,.135,.5,True);linie(.462,10);linie(.468,4)
    a.setz('skelett',.5,.735,.40,halo=0,frei=0);a.setz('mandala',.0,.735,.55,halo=0,frei=0);a.streif('maeander',.885,.065)
    # Punktschattierung zwischen den Teilen
    b=1-cv2.GaussianBlur((1-a.I[...,0]),(0,0),30);fern=np.clip(1.15-(1-b)*4.2,0,1);g=a.r.random((H//3,W//3)).astype(np.float32);g=cv2.resize((g<.16).astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR);a.I=np.minimum(a.I,1-(g*fern*.8)[...,None]);a.raus('ornament',punkt=0)
if __name__=='__main__':
    fix();alle();import glob;F=sorted(glob.glob('s/*.png'));SK=np.array([150,185,217])/255
    cv2.imwrite('q/sl.jpg',np.hstack([(cv2.resize(cv2.imread(f),(340,680),interpolation=cv2.INTER_AREA)*SK).astype(np.uint8) for f in F]));cv2.imwrite('q/fx.jpg',np.hstack([(cv2.resize(cv2.imread(f'm/{n}.png'),(500,430),interpolation=cv2.INTER_AREA)*SK).astype(np.uint8) for n in('drache','drachenkopf','oni','ornament')]))
