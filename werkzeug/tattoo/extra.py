from mach import *
from PIL import Image,ImageDraw,ImageFont
import math
def loe():
    i=lade('cma_c0',(.52,.22,.72,.56));h,w=i.shape[:2];k=weiss(i,.22,.80);m=poly(i.shape,[(.25,.03),(.6,.0),(.86,.08),(.98,.3),(.93,.55),(.78,.80),(.6,.98),(.38,1),(.14,.86),(.02,.6),(.05,.25)],.10);aus(k*m,'loewe')
def dra():
    i=lade('cma_i53',(.335,.04,.975,.93),2200);h,w=i.shape[:2]
    m=np.zeros((h,w),np.uint8);
    for fx in(.0,.262,.517,.772,1.0):
        x=int(fx*w);
        # Naht suchen
        L=lum(i);a=max(0,x-26);b=min(w,x+26);x=a+int(np.argmin(L[:,a:b].mean(0)));cv2.line(m,(x,0),(x,h),255,13)
    i=cv2.inpaint(i,m,7,cv2.INPAINT_TELEA);L=lum(i);L=cv2.GaussianBlur(L,(0,0),1.0);B=cv2.GaussianBlur(L,(0,0),160);k=np.clip((1.10-L/B)/.62,0,1)
    k=np.clip(k+.8*(k-cv2.GaussianBlur(k,(0,0),14)),0,1)**1.1;aus(rand(k,.16,.22,.75),'drache',1000)
    i=lade('whipped-up-snakes',(.04,.04,.98,.66),1400);L=lum(i);bg=sm(.06,.2,np.abs(i.astype(np.float32)/255-np.array([.93,.85,.80])).max(2))
    m=grab(i,(.02,.02,.98,.95),8,bg=[[(0,.72),(.4,.72),(.4,1),(0,1)],[(0,0),(.28,0),(.1,.12),(0,.12)],[(.92,0),(1,0),(1,.35),(.95,.35)]],fg=[[(.45,.45),(.65,.45),(.6,.7),(.42,.7)]])
    m*=poly(i.shape,[(.33,.0),(1,0),(1,1),(0,1),(0,.36),(.3,.36)],.03);k=foto(i,m,1.0,um=.9,clahe=2.5);aus(k,'drachenkopf')
def kopf():
    i=lade('use-dental-mirror',(.26,.21,.66,.75));P=[(.03,.0),(.97,0),(1,.45),(.93,.595),(.80,.625),(.745,.70),(.64,.725),(.5,.735),(.36,.725),(.27,.70),(.22,.65),(.07,.595),(0,.45)]
    aus(weiss(i,.1,.93,.95)*poly(i.shape,P,.012),'totenkopf')
def rest():
    i=lade('cma_i30',(.13,.03,.89,.92));m=poly(i.shape,[(.08,.10),(.25,.035),(.5,.02),(.75,.045),(.90,.11),(.91,.3),(.96,.36),(.965,.48),(.92,.55),(.94,.68),(.90,.82),(.78,.93),(.6,.985),(.4,.985),(.2,.93),(.08,.8),(.04,.66),(.07,.55),(.03,.46),(.035,.35),(.08,.29)],.018);k=foto(i,m,1.35,um=1.);aus(k,'oni',farbe=tinte_farbe(i,k*.95,m*.8,.5))
    i=lade('cma_c46',(.075,.045,.93,.95));k=weiss(i,.25,.80);aus(k*rand(np.ones_like(k),.06,.10,.7,.5,.5,.52,.53),'michael')
    i=lade('album-galerie-39',(.05,.05,.95,.93));k=weiss(i,.15,.9,.9);h,w=k.shape;y,x=np.mgrid[0:h,0:w];k*=(np.hypot(x/w-.5,y/h-.5)<.515);aus(k,'mandala')
    i=lade('rosa-centifolia',(0,.02,1,.875));L=lum(i);k=np.clip((.93-L)/.75,0,1)**1.05;m=sm(.03,.10,1-i.min(2).astype(np.float32)/255);aus(np.maximum(k,m*.12),'rose',farbe=1-(1-tinte_farbe(i,k,k,.85))*m[...,None])
    i=lade('geolycosa-fatifera',(0,0,1,.858));aus(weiss(i,.15,.86),'spinne')
    i=lade('spotted-eagle',(0,0,1,1));m=grab(i,(.05,.06,.97,.95),8,fg=[[(.5,.15),(.7,.2),(.7,.6),(.4,.8),(.35,.6)]],bg=[[(.76,.6),(1,.5),(1,1),(.64,.93)],[(0,0),(.4,0),(.2,.6),(0,.7)]]);aus(foto(i,m,1.1),'adler')
F=lambda n,s:ImageFont.truetype(f'fo/{n}.ttf',s)
def bild(W,H):
    I=Image.new('L',(W,H),255);return I,ImageDraw.Draw(I)
def fertig(I,name,mx=768,schatten=True):
    k=1-np.asarray(I).astype(np.float32)/255;aus(k,name,mx)
def uhr():
    N=1800;I,d=bild(N,2150);c=(N/2,1230);E=lambda r,w,f=None:d.ellipse([c[0]-r,c[1]-r,c[0]+r,c[1]+r],outline=0,width=w,fill=f)
    # Gehäuse mit Verlauf
    y,x=np.mgrid[0:2150,0:N];r=np.hypot(x-c[0],y-c[1]);a=np.arctan2(y-c[1],x-c[0]);g=np.full((2150,N),255.);ring=(r<860)&(r>715);v=.5+.5*np.cos(a*2+.9);v2=np.sin((r-715)/145*np.pi);g[ring]=(255*(.10+.85*(v*.6+.4*v2)))[ring]*.95
    face=r<=715;g[face]=(255*(1-.30*(r/715)**4))[face];g[(r<715)&(r>690)]=20
    I=Image.fromarray(g.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(I);E(860,12);E(715,8)
    for t in range(60):
        A=t*math.pi/30;r0=640 if t%5 else 620;d.line([c[0]+math.cos(A)*r0,c[1]+math.sin(A)*r0,c[0]+math.cos(A)*672,c[1]+math.sin(A)*672],fill=0,width=6 if t%5 else 16)
    f=F('cinzel-latin-700-normal',150)
    for n,z in enumerate(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']):
        T=Image.new('L',(420,260),0);td=ImageDraw.Draw(T);td.text((210,130),z,font=f,fill=255,anchor='mm');A=n*30;T=T.rotate(-A,resample=Image.BICUBIC,expand=True);q=math.radians(A-90);px=int(c[0]+math.cos(q)*515-T.width/2);py=int(c[1]+math.sin(q)*515-T.height/2);I.paste(0,(px,py),T)
    def zeiger(A,L,w):
        q=math.radians(A-90);u=(math.cos(q),math.sin(q));n=(-u[1],u[0]);P=lambda l,s:(c[0]+u[0]*l+n[0]*s,c[1]+u[1]*l+n[1]*s);d.polygon([P(-90,w*.5),P(L*.55,w*.35),P(L*.62,w*1.3),P(L*.78,w*.5),P(L,0),P(L*.78,-w*.5),P(L*.62,-w*1.3),P(L*.55,-w*.35),P(-90,-w*.5)],fill=0)
    zeiger(302,370,34);zeiger(52,560,26);d.ellipse([c[0]-38,c[1]-38,c[0]+38,c[1]+38],fill=0);d.ellipse([c[0]-14,c[1]-14,c[0]+14,c[1]+14],fill=255)
    for rr in range(3):d.ellipse([c[0]-230+rr*0,c[1]+150-0,c[0]+230,c[1]+610],outline=90,width=3) if rr==0 else None
    d.rounded_rectangle([c[0]-95,300,c[0]+95,390],20,fill=40,outline=0,width=8)
    for q in range(7):d.line([c[0]-80+q*27,305,c[0]-80+q*27,385],fill=190,width=8)
    d.ellipse([c[0]-190,20,c[0]+190,330],outline=0,width=52);d.arc([c[0]-180,30,c[0]+180,320],200,320,fill=170,width=14)
    fertig(I,'uhr')
def kompass():
    N=2000;I,d=bild(N,N);c=N/2;K=lambda r,w,f=0:d.ellipse([c-r,c-r,c+r,c+r],outline=f,width=w)
    K(820,14);K(785,5);K(640,8);K(612,4)
    for t in range(72):
        A=t*math.pi/36;d.line([c+math.cos(A)*(650 if t%2 else 690),c+math.sin(A)*(650 if t%2 else 690),c+math.cos(A)*780,c+math.sin(A)*780],fill=0,width=5 if t%2 else 10)
    def stern(R,ri,n,rot,schraff):
        for j in range(n):
            A=rot+j*2*math.pi/n;p=(c+math.cos(A)*R,c+math.sin(A)*R)
            for s in(-1,1):
                b=A+s*math.pi/n;q=(c+math.cos(b)*ri,c+math.sin(b)*ri);d.polygon([(c,c),p,q],fill=(0 if s>0 else 255),outline=0)
                if s<0:
                    for e in range(1,schraff):
                        u=e/schraff;d.line([c+(p[0]-c)*u,c+(p[1]-c)*u,q[0]*(1)+(p[0]-q[0])*0 if 0 else q[0]+(p[0]-q[0])*u*0+0,q[1]],fill=0,width=3) if 0 else d.line([c+(p[0]-c)*u,c+(p[1]-c)*u,q[0]+(p[0]-q[0])*u,q[1]+(p[1]-q[1])*u],fill=60,width=4)
    stern(560,150,8,math.pi/8,16);stern(610,190,4,math.pi/4,22);stern(960,210,4,-math.pi/2,34)
    d.ellipse([c-70,c-70,c+70,c+70],fill=255,outline=0,width=12);d.ellipse([c-26,c-26,c+26,c+26],fill=0)
    fertig(I,'kompass')
def schrift(t,name,f,s,unter=True):
    fo=F(f,s);b=fo.getbbox(t);W,H=b[2]-b[0]+240,b[3]-b[1]+360;I,d=bild(W,H);d.text((120-b[0],100-b[1]),t,font=fo,fill=0)
    if unter:
        y=b[3]-b[1]+185;m=W/2;n=min(W*.36,520)
        for s_ in(-1,1):
            P=[(m+s_*(40+n*u),y+math.sin(u*math.pi*2)*24*(1-u)) for u in np.linspace(0,1,60)]
            for j in range(59):d.line([P[j],P[j+1]],fill=0,width=int(3+13*math.sin(math.pi*(j/59)**.7)))
        d.polygon([(m,y-26),(m+26,y),(m,y+26),(m-26,y)],fill=0)
    # feine Schattierung unten in den Buchstaben
    k=1-np.asarray(I).astype(np.float32)/255;yy=np.linspace(0,1,k.shape[0])[:,None];k=k*(1-.28*np.exp(-((yy-.38)/.08)**2));aus(k,name)
def draht():
    W,H=2048,520;I,d=bild(W,H);n=6
    for o in(0,math.pi):
        P=[(x,H/2+math.sin(x/W*math.pi*2*n*1.0+o)*26) for x in range(-20,W+21,4)]
        for w,f in((40,0),(24,120),(9,235)):d.line([(x,y-(0 if w>30 else 3)) for x,y in P],fill=f,width=w,joint='curve')
    for j in range(n):
        x=(j+.5)*W/n
        for q in(-14,0,14):
            for w,f in((22,0),(9,190)):d.line([x+q-8,H/2-58,x+q+8,H/2+58],fill=f,width=w)
        for sx,sy in((-1,-1),(1,1),(1,-1),(-1,1)):
            a=(x+sx*12,H/2+sy*40);p=(x+sx*92,H/2+sy*190);nx,ny=-(p[1]-a[1]),p[0]-a[0];l=math.hypot(nx,ny);nx/=l;ny/=l
            d.polygon([(a[0]+nx*15,a[1]+ny*15),p,(a[0]-nx*15,a[1]-ny*15)],fill=0);d.line([a[0]+nx*4,a[1]+ny*4,a[0]+(p[0]-a[0])*.8,a[1]+(p[1]-a[1])*.8],fill=190,width=5)
    I=I.resize((1024,260),Image.LANCZOS);cv2.imwrite('m/draht.png',np.asarray(I))
def band():
    # Ring des Mandalas abrollen: echtes Ornament ohne Naht
    i=lade('body-death',(0,0,1,1),1600);k=weiss(i,.15,.86);
    i2=lade('album-galerie-39',(.05,.05,.95,.93),1600);k2=weiss(i2,.15,.9,.9);h,w=k2.shape;P=cv2.warpPolar(k2,(int(w*.5),4096),(w*.5,h*.5),w*.5,cv2.INTER_CUBIC);P=cv2.rotate(P,cv2.ROTATE_90_COUNTERCLOCKWISE)
    cv2.imwrite('q/polar.jpg',(255-P*255).clip(0,255).astype(np.uint8));cv2.imwrite('q/k.jpg',(255-k*255).astype(np.uint8))
def griechisch(W=1024,H=230):
    "Mäanderband mit Linien"
    N=12;c=W*2/N;I,d=bild(W*2,H*2);u=c/8;y0=H-4*u
    for j in range(-1,N+1):
        x=j*c;Q=[(0,7),(0,0),(6.6,0),(6.6,5),(2.6,5),(2.6,2.6),(4.4,2.6)];d.line([(x+a*u+u*.7,y0+b*u+u*.4) for a,b in Q],fill=0,width=int(u*1.0),joint='curve');d.line([(x+u*.2,y0+7*u+u*.4),(x+c+u*.9,y0+7*u+u*.4)],fill=0,width=int(u))
    for y,w in((y0-2*u,18),(y0-3.2*u,6),(y0+9.6*u,18),(y0+10.9*u,6)):d.line([0,y,W*2,y],fill=0,width=int(w))
    I=I.resize((W,H),Image.LANCZOS);cv2.imwrite('m/maeander.png',np.asarray(I))
if __name__=='__main__':
    loe();dra();kopf();rest();uhr();kompass();draht();band();griechisch()
    schrift('Familie','familie','great-vibes-latin-400-normal',420);schrift('Ehre','ehre','unifrakturmaguntia-latin-400-normal',460);schrift('XIII','xiii','cinzel-latin-700-normal',420);schrift('Loyalität','loyal','unifrakturmaguntia-latin-400-normal',400);schrift('Unbesiegt','unbesiegt','great-vibes-latin-400-normal',400)
