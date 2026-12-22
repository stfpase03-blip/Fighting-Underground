from extra import *
S4=1600
def neu():
    I=Image.new('L',(S4,S4),255);return I,ImageDraw.Draw(I)
def maske(f):
    I=Image.new('L',(S4,S4),0);f(ImageDraw.Draw(I));return np.asarray(I).astype(np.float32)/255
def schraff(K,m,ang,dicht,verlauf,w=.5):
    "Schraffur wie Kupferstich: Strichbreite folgt dem Verlauf (0..1)"
    y,x=np.mgrid[0:S4,0:S4].astype(np.float32);u=(x*math.cos(ang)+y*math.sin(ang))/dicht;t=np.abs((u%1)-.5)*2;K[:]=np.maximum(K,m*np.clip((verlauf-t)*dicht*.35+.0,0,1));return K
def kontur(K,m,b=9):
    M=(m>.5).astype(np.uint8);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(b,b));K[:]=np.maximum(K,cv2.GaussianBlur((cv2.dilate(M,k)-cv2.erode(M,k)).astype(np.float32),(0,0),1.2));return K
def teil(K,f,ang=.7,dicht=15,licht=(-.6,-.8),dunkel=.9,hell=0,b=10):
    "Fläche mit Kontur und Schraffur, Licht von links oben; deckt was darunter liegt"
    m=maske(f);ys,xs=np.where(m>.5);y,x=np.mgrid[0:S4,0:S4].astype(np.float32);cx,cy=xs.mean(),ys.mean();sx,sy=max(1,np.ptp(xs)/2),max(1,np.ptp(ys)/2);v=((x-cx)/sx*-licht[0]+(y-cy)/sy*-licht[1])*.42+.35;d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);v=v+.35*np.exp(-d/22);K*=1-m;schraff(K,m,ang,dicht,np.clip(v,0,1)*dunkel+hell);kontur(K,m,b);return m
def P(*a):return lambda d:d.polygon(list(a),fill=255)
def E(x0,y0,x1,y1):return lambda d:d.ellipse([x0,y0,x1,y1],fill=255)
def ring(x0,y0,x1,y1,w):return lambda d:(d.ellipse([x0,y0,x1,y1],fill=255),d.ellipse([x0+w,y0+w,x1-w,y1-w],fill=0))
def dreh(p,c,a):
    q=math.radians(a);return[(c[0]+(x-c[0])*math.cos(q)-(y-c[1])*math.sin(q),c[1]+(x-c[0])*math.sin(q)+(y-c[1])*math.cos(q))for x,y in p]
def leer():return np.zeros((S4,S4),np.float32)
def anker():
    K=leer();c=800
    bog=[(c+math.cos(a)*r,820+math.sin(a)*r)for r,A in((560,np.linspace(.12,math.pi-.12,60)),(455,np.linspace(math.pi-.2,.2,60)))for a in A];teil(K,P(*bog))
    for s in(-1,1):teil(K,P((c+s*640,800),(c+s*400,890),(c+s*500,930),(c+s*560,1060)))
    teil(K,P((c-52,330),(c+52,330),(c+70,1290),(c,1440),(c-70,1290)),ang=0);teil(K,P((c-330,430),(c+330,430),(c+330,510),(c-330,510)),ang=1.57)
    for s in(-1,1):teil(K,E(c+s*350-55,415,c+s*350+55,525))
    teil(K,ring(c-135,70,c+135,340,58))
    aus(K,'anker')
def sanduhr():
    K=leer();c=800
    glas=lambda d:d.polygon([(c+s*w,y) for s,R in((1,1),(-1,-1)) for w,y in [(lambda y:(46+330*abs(math.cos((y-250)/1100*math.pi))**.62,y))(y) for y in np.linspace(250,1350,90)[::R]]],fill=255)
    m=maske(glas);kontur(K,m,12);y,x=np.mgrid[0:S4,0:S4];v=np.clip((np.abs(x-c)/380.)**3,0,1).astype(np.float32);schraff(K,m,0,16,v*.7)
    m2=cv2.erode((m>.5).astype(np.uint8),np.ones((31,31))).astype(np.float32);sand=m2*(((y>520+.16*np.abs(x-c))&(y<800))|((y>1330-420*np.exp(-((x-c)/170.)**2)))).astype(np.float32);r=np.random.default_rng(1).random((S4//4,S4//4)).astype(np.float32);r=cv2.resize(r,(S4,S4),interpolation=cv2.INTER_NEAREST);K[:]=np.maximum(K,sand*(r<.62));K[780:1000,c-5:c+5]=1
    for y0 in(130,1350):
        teil(K,P((c-470,y0),(c+470,y0),(c+470,y0+60),(c-470,y0+60)),ang=0);teil(K,P((c-420,y0+60),(c+420,y0+60),(c+420,y0+110),(c-420,y0+110)),ang=0)
    for s in(-1,1):
        teil(K,P((c+s*400-28,240),(c+s*400+28,240),(c+s*400+28,1350),(c+s*400-28,1350)),ang=0,dicht=12)
        for q in(420,800,1180):teil(K,E(c+s*400-52,q-40,c+s*400+52,q+40))
    aus(K,'sanduhr')
def schwert(K,cx,cy,a,L=1350):
    D=lambda *p:P(*dreh([(cx+x,cy+y)for x,y in p],(cx,cy),a));q=math.radians(a)
    teil(K,D((-46,-L/2+110),(0,-L/2),(0,300),(-46,300)),ang=q+.2,dunkel=.55);teil(K,D((46,-L/2+110),(0,-L/2),(0,300),(46,300)),ang=q-.2,dunkel=1.2,hell=.1)
    teil(K,D((-230,300),(-200,270),(200,270),(230,300),(210,350),(40,335),(-40,335),(-210,350)),ang=q);teil(K,D((-34,340),(34,340),(30,560),(-30,560)),ang=q+1.2,dicht=22,dunkel=1.3)
    p=dreh([(cx,cy+600)],(cx,cy),a)[0];teil(K,E(p[0]-58,p[1]-58,p[0]+58,p[1]+58))
def schwerter():
    K=leer();schwert(K,800,760,38);schwert(K,800,760,-38);aus(K,'schwerter')
def dolch():
    K=leer();schwert(K,800,760,0,1400);
    r=cv2.imread('m/rose.png').astype(np.float32)/255;h,w=r.shape[:2];f=950/h;r=cv2.resize(r,None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC);h,w=r.shape[:2];q=1-r.min(2);b=cv2.morphologyEx((q>.06).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15)));k,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);b[:]=0;cv2.drawContours(b,[c for c in k if cv2.contourArea(c)>300],-1,1,-1);b=cv2.GaussianBlur(b.astype(np.float32),(0,0),1.5)[...,None]
    I=np.repeat((1-K)[...,None],3,2);x0=800-int(w*.47);y0=330;I[y0:y0+h,x0:x0+w]=I[y0:y0+h,x0:x0+w]*(1-b)+r*b;K=1-I.min(2);aus(K,'dolch',farbe=I);return
    aus(K,'dolch')
def krone():
    K=leer();Z=[(250,1050),(180,520),(470,800),(560,380),(800,760),(1040,380),(1130,800),(1420,520),(1350,1050)];teil(K,P(*Z),dicht=17)
    for x,y in((180,500),(560,360),(1040,360),(1420,500)):teil(K,E(x-58,y-58,x+58,y+58),dicht=10)
    teil(K,E(735,560,865,690),dicht=10) if 0 else None
    teil(K,P((230,1040),(1370,1040),(1350,1230),(250,1230)),ang=0,dunkel=.7)
    for j,x in enumerate(range(340,1300,115)):teil(K,(P((x,1075),(x+44,1135),(x,1195),(x-44,1135)) if j%2 else E(x-42,1093,x+42,1177)),dicht=9,dunkel=1.2)
    aus(K,'krone')
def herzform(c,y,r):return[(c+r*16*math.sin(t)**3/16,y-r*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16)for t in np.linspace(0,2*math.pi,160)]
def herz():
    K=leer()
    for j in range(17):
        a=math.radians(-160+j*17.5);l=(330 if j%2 else 230);
    fl=[(620,470)];
    for j,(x,h_) in enumerate(((560,250),(640,330),(690,130),(760,300),(810,40),(870,290),(930,120),(970,330),(1050,240),(990,470))):fl.append((x,h_))
    teil(K,P(*fl),ang=.1,dicht=13);teil(K,P(*herzform(800,850,520)),dicht=16,dunkel=1.05)
    # Dornen
    for o in(0,math.pi):
        for j in range(40):
            t=j/39;x=330+940*t;y=830+math.sin(t*math.pi*7+o)*34+70*math.sin(t*math.pi);teil(K,E(x-24,y-24,x+24,y+24),dicht=9,b=5)
    for j in range(9):
        t=(j+.5)/9;x=330+940*t;y=830+70*math.sin(t*math.pi);s=1 if j%2 else -1;teil(K,P((x-20,y),(x+30*s,y+s*120),(x+22,y)),dicht=8,b=6)
    aus(K,'herz')
def mama():
    K=leer();teil(K,P(*herzform(800,760,560)),dicht=16,dunkel=1.05);Q=[(130,760),(330,700),(800,800),(1270,700),(1470,760),(1470,960),(1270,900),(800,1000),(330,900),(130,960)];m=maske(P(*Q));K*=1-m;kontur(K,m,14);I,d=neu();d.text((800,848),'Mama',font=F('great-vibes-latin-400-normal',250),fill=0,anchor='mm');K[:]=np.maximum(K,1-np.asarray(I).astype(np.float32)/255);aus(K,'mama')
def karte():
    K=leer();R=lambda d:d.rounded_rectangle([330,120,1270,1480],80,fill=255);m=maske(R);kontur(K,m,14);m=maske(lambda d:d.rounded_rectangle([375,165,1225,1435],50,fill=255));kontur(K,m,6)
    H=[(x,1600-y+10)for x,y in herzform(800,860,330)];teil(K,P(*H),dicht=12,dunkel=1.4,hell=.25);teil(K,P((770,950),(830,950),(900,1180),(700,1180)),dicht=12,dunkel=1.4,hell=.25)
    I,d=neu();f=F('cinzel-latin-700-normal',190);d.text((470,290),'A',font=f,fill=0,anchor='mm');T=I.rotate(180);K[:]=np.maximum(K,np.maximum(1-np.asarray(I)/255.,1-np.asarray(T)/255.).astype(np.float32));aus(K,'ass')
def wuerfel():
    K=leer()
    def w(cx,cy,r,a,A):
        D=lambda *p:P(*dreh([(cx+x*r,cy+y*r)for x,y in p],(cx,cy),a));F_=[[(-.87,-.5),(0,0),(0,1),(-.87,.5)],[(.87,-.5),(0,0),(0,1),(.87,.5)],[(-.87,-.5),(0,-1),(.87,-.5),(0,0)]]
        for f,dk in zip(F_,(.55,1.15,.15)):teil(K,D(*f),dunkel=dk,dicht=14)
        for f,n in zip(F_,A):
            o,u,v=np.array(f[0]),np.array(f[1])-np.array(f[0]),np.array(f[3])-np.array(f[0])
            for s,t in{1:[(.5,.5)],2:[(.25,.25),(.75,.75)],3:[(.25,.25),(.5,.5),(.75,.75)],5:[(.25,.25),(.75,.25),(.5,.5),(.25,.75),(.75,.75)],6:[(.25,.2),(.25,.5),(.25,.8),(.75,.2),(.75,.5),(.75,.8)]}[n]:
                pp=[tuple(o+u*(s+.105*math.cos(q))+v*(t+.105*math.sin(q)))for q in np.linspace(0,6.283,24)];m=maske(D(*pp));K[:]=np.maximum(K,m)
    w(560,640,470,-12,(6,5,1));w(1060,1090,430,14,(3,2,6));aus(K,'wuerfel')
def blitz():
    K=leer();teil(K,P((930,60),(420,860),(740,860),(560,1540),(1200,640),(860,640),(1130,60)),dicht=14,dunkel=1.1);aus(K,'blitz')
def auge():
    K=leer();c=800
    for j in range(72):
        a=j*math.pi/36;r0=560;r1=(790 if j%2 else 690);K=np.maximum(K,maske(lambda d:d.line([c+math.cos(a)*r0,760+math.sin(a)*r0,c+math.cos(a)*r1,760+math.sin(a)*r1],fill=255,width=7)))
    A=[(c,180),(c+600,1160),(c-600,1160)];teil(K,P(*A),dicht=16,dunkel=.8);B=[(c,360),(c+430,1065),(c-430,1065)];m=maske(P(*B));K*=1-m;kontur(K,m,9)
    au=[(c+320*math.cos(t),830-math.sin(t)*170*(1 if math.sin(t)>0 else .8))for t in np.linspace(0,6.283,90)];m=maske(P(*au));kontur(K,m,14);
    teil(K,E(c-140,690,c+140,970),ang=0,dicht=12,dunkel=1.2,hell=.15);K=np.maximum(K,maske(E(c-66,764,c+66,896)));K*=1-maske(E(c-80,740,c-30,790));aus(K,'auge3')
def mond():
    K=leer();o=maske(E(250,150,1350,1250));n=maske(E(560,90,1500,1030));m=o*(1-n);y,x=np.mgrid[0:S4,0:S4].astype(np.float32);schraff(K,m,.6,16,np.clip((y-300)/1100+.1,0,.95));r=np.random.default_rng(4)
    for _ in range(12):
        a=r.uniform(1.2,3.6);q=r.uniform(440,520);px,py=800+math.cos(a)*q,700+math.sin(a)*q;R=r.uniform(16,46);mm=maske(E(px-R,py-R,px+R,py+R))*m;K*=1-mm*.8;kontur(K,mm,5)
    kontur(K,m,12)
    for sx,sy,R in((980,560,150),(1260,320,80),(1300,820,60),(830,330,50)):
        S=[(sx+math.cos(j*math.pi/4-math.pi/2)*(R if j%2==0 else R*.28),sy+math.sin(j*math.pi/4-math.pi/2)*(R if j%2==0 else R*.28))for j in range(8)];teil(K,P(*S),dicht=9,dunkel=1.3)
    for _ in range(40):
        px,py=r.uniform(620,1400),r.uniform(150,1100);K=np.maximum(K,maske(E(px-5,py-5,px+5,py+5)))
    aus(K,'mond')
# ---- Bänder (nahtlos) ----
def bandaus(I,n,h):cv2.imwrite(f'm/{n}.png',cv2.resize(I,(1536,h),interpolation=cv2.INTER_AREA))
def kette():
    global S4;alt=S4;W_=3072;H_=440;I=np.full((H_,W_),255,np.uint8);n=12;c=W_/n;y,x=np.mgrid[0:H_,0:W_].astype(np.float32)
    for lage in(0,1):
        for j in range(-1,n+1):
            cx=(j+.5)*c;
            if j%2!=lage:continue
            if lage==0:
                d=np.sqrt(np.maximum(np.abs(x-cx)-c*.42,0)**2+(np.abs(y-220))**2) ;d2=np.abs(np.sqrt(np.maximum(np.abs(x-cx)-c*.38,0)**2+(y-220)**2)-92);m=d2<34;v=np.clip(.5+(y-220)/260+(34-0-d2)/34*-.45+.25,0,1)
            else:
                d2=np.abs(np.sqrt(np.maximum(np.abs(x-cx)-c*.55,0)**2+(y-220)**2));m=d2<34;v=np.clip(.35+(y-220)/50,0,1)
            t=np.abs(((x*.7+y*.7)/13%1)-.5)*2;I[m]=np.where(t<v,20,255)[m];e=np.abs(d2-34)<4.5;I[e]=0
    bandaus(I,'kette',220)
def zopf():
    W_=3072;H_=520;n=6;I=np.full((H_,W_),255,np.uint8);x=np.arange(W_);y=np.mgrid[0:H_,0:W_][0].astype(np.float32);S=[]
    for k in range(3):
        ph=k*2*math.pi/3;yy=260+130*np.sin(x/W_*2*math.pi*n+ph);z=np.cos(2*(x/W_*2*math.pi*n+ph)+.0)*(1);sl=np.gradient(yy);S.append((yy,np.sin(x/W_*4*math.pi*n+2*ph+.6),np.sqrt(1+sl**2)))
    D=np.stack([np.abs(y-s[0][None])/s[2][None] for s in S]);Zz=np.stack([np.repeat(s[1][None],H_,0) for s in S]);M=D<42;Zz[~M]=-9;t=Zz.argmax(0);on=M.any(0);d=np.take_along_axis(D,t[None],0)[0];I[on]=255;I[on&(d>31)]=0;I[on&(d<14)]=0;I[on&(d<8)]=255
    for yy in(24,496):I[yy-9:yy+9]=0
    for yy in(52,468):I[yy-3:yy+3]=0
    bandaus(I,'zopf',260)
def zacken():
    W_=3072;H_=900;I=Image.new('L',(W_,H_),255);d=ImageDraw.Draw(I);n=24;c=W_/n
    for y,h in((40,16),(74,6),(820,6),(844,16)):d.rectangle([0,y,W_,y+h],fill=0)
    for j in range(-1,n+1):
        x=j*c;d.polygon([(x,250),(x+c/2,100),(x+c,250)],fill=0);d.polygon([(x,650),(x+c/2,800),(x+c,650)],fill=0);d.line([(x,300),(x+c/2,350),(x+c,300)],fill=0,width=16);d.line([(x,600),(x+c/2,550),(x+c,600)],fill=0,width=16)
        if j%2==0:
            q=x+c;d.polygon([(q-c*.9,450),(q,370),(q+c*.9,450),(q,530)],fill=0);d.polygon([(q-c*.5,450),(q,405),(q+c*.5,450),(q,495)],fill=255);d.polygon([(q-c*.22,450),(q,430),(q+c*.22,450),(q,470)],fill=0)
    d.rectangle([0,262,W_,274],fill=0);d.rectangle([0,626,W_,638],fill=0);bandaus(np.asarray(I),'zacken',450)
def lorbeer():
    W_=3072;H_=560;K=np.zeros((H_,W_),np.float32);n=20;c=W_/n
    def bl(cx,cy,L,b,a):
        pts=[(cx+L*t*math.cos(a)-b*math.sin(math.pi*t**.85)*s*math.sin(a),cy+L*t*math.sin(a)+b*math.sin(math.pi*t**.85)*s*math.cos(a))for s,T_ in((1,np.linspace(0,1,24)),(-1,np.linspace(1,0,24)))for t in T_]
        for o in(-W_,0,W_):
            I=Image.new('L',(W_,H_),0);d=ImageDraw.Draw(I);d.polygon([(x+o,y)for x,y in pts],fill=255);m=np.asarray(I)>0
            if not m.any():continue
            y,x=np.mgrid[0:H_,0:W_].astype(np.float32);s=-(x-cx-o)*math.sin(a)+(y-cy)*math.cos(a);l=(x-cx-o)*math.cos(a)+(y-cy)*math.sin(a);t=np.abs(((l-np.abs(s)*.9)/11%1)-.5)*2;K[m]=0;K[m]=np.maximum(K[m],np.where(t<(.35+(s>0)*.45),1,0)[m]);k=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((8,8)));K[:]=np.maximum(K,k);K[m&(np.abs(s)<3.5)]=1
    for j in range(n):
        for s in(-1,1):bl(j*c,280,c*1.45,34,s*.62)
    K[272:288]=1
    for j in range(n):
        yy,xx=np.mgrid[0:H_,0:W_]
        if j%2:K[(np.hypot(xx-(j*c+c*.5),yy-280)<24)]=1
    bandaus(((1-K)*255).astype(np.uint8),'lorbeer',280)
if __name__=='__main__':
    import sys
    for f in(anker,sanduhr,schwerter,dolch,krone,herz,mama,karte,wuerfel,blitz,auge,mond,kette,zopf,zacken,lorbeer):
        f()
    f1,f2,f3='great-vibes-latin-400-normal','unifrakturmaguntia-latin-400-normal','cinzel-latin-700-normal'
    for t,n,f in(('Stärke','w_staerke',f2),('Freiheit','w_freiheit',f1),('Respekt','w_respekt',f2),('Kämpfer','w_kaempfer',f2),('Liebe','w_liebe',f1),('Hoffnung','w_hoffnung',f1),('Glaube','w_glaube',f1),('Schicksal','w_schicksal',f2),('Memento Mori','w_memento',f3),('Carpe Diem','w_carpe',f1),('Nur Mut','w_mut',f1),('Furchtlos','w_furchtlos',f2),('MMXXVI','w_jahr',f3),('Für immer','w_immer',f1)):schrift(t,n,f,400)
    N_='anker sanduhr schwerter dolch krone herz mama ass wuerfel blitz auge3 mond kette zopf zacken lorbeer w_staerke w_freiheit w_respekt w_kaempfer w_liebe w_hoffnung w_glaube w_schicksal w_memento w_carpe w_mut w_furchtlos w_jahr w_immer'.split();C=[];SK=np.array([150,185,217],np.float32)
    for n in N_:
        i=cv2.imread(f'm/{n}.png');s=min(296/i.shape[1],290/i.shape[0]);i=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c=np.full((300,300,3),255,np.uint8);c[:i.shape[0],:i.shape[1]]=i;C.append((c/255*SK).astype(np.uint8))
    while len(C)%8:C.append(np.zeros_like(C[0]))
    cv2.imwrite('q/sy.jpg',np.vstack([np.hstack(C[i:i+8]) for i in range(0,len(C),8)]))
