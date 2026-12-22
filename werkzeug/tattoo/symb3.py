from symb import *
W3=[('Familie zuerst','w_famzuerst',1),('Nie aufgeben','w_nieauf',2),('Kein Zurück','w_keinzurueck',2),('Mein Weg','w_meinweg',1),('Bruder','w_bruder',1),('Schwester','w_schwester',1),('Papa','w_papa',1),('Zuhause','w_zuhause',1),('Wahrheit','w_wahrheit',3),('Veni Vidi Vici','w_veni',3),('Amor Fati','w_amor',3),('Überleben','w_ueberleben',2),('Einzelgänger','w_einzel',2),('Natur','w_natur',1),('Träumer','w_traeumer',1),('Wild und frei','w_wildfrei',1),('Carpe Noctem','w_noctem',3),('Bonn','w_bonn',2),('Rheinland','w_rhein',2),('Vergib mir','w_vergib',1),('Ohne Angst','w_ohneangst',2),('Karma','w_karma',3),('Zeit heilt','w_zeit',1),('Unsterblich','w_unsterblich',2)]
def lilien():
    i=cv2.imread('o/headpiece14.jpg',0);h,w=i.shape;ys=np.where((i<110).sum(1)>w*.02)[0];xs=np.where((i<110).sum(0)>0)[0];i=i[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1];n=max(1,round(i.shape[1]/i.shape[0]/5.6));print('lilien',i.shape,n)
    j=i[:,:i.shape[1]//n] if n>1 else i;j=cv2.resize(j,(1536,190),interpolation=cv2.INTER_AREA if j.shape[1]>1536 else cv2.INTER_CUBIC);B=np.full((250,1536),255,np.uint8);B[30:220]=j
    for y,d in((4,9),(18,4),(229,4),(238,9)):B[y:y+d]=0
    cv2.imwrite('m/lilien.png',B)
def wellen():
    W_,H_=3072,560;I=Image.new('L',(W_,H_),255);d=ImageDraw.Draw(I);n=10;c=W_/n
    for j in range(-2,n+2):
        x0=j*c;L=[];
        for t in np.linspace(0,1,120):
            a=math.pi*1.0+t*math.pi*2.6;r=c*.36*(1-t*.86);L.append((x0+c*.62+math.cos(a)*r,265+math.sin(a)*r))
        b=[(x0-c*.4+t*c*.66,440-(t**2.2)*175) for t in np.linspace(0,1,40)]
        P_=b+L
        for q,(x,y) in enumerate(P_):
            r=26*(1-abs(q/len(P_)-.45)*1.3);d.ellipse([x-r,y-r,x+r,y+r],fill=0)
        for k in range(3):d.line([(x0-c*.2+t*c*.9,475+k*16-math.sin(t*math.pi)*26) for t in np.linspace(0,1,30)],fill=0,width=6)
    for y,h in((14,18),(48,6),(520,6),(536,18)):d.rectangle([0,y,W_,y+h],fill=0)
    bandaus(np.asarray(I),'wellenband',280)
def rauten():
    W_,H_=3072,700;I=Image.new('L',(W_,H_),255);d=ImageDraw.Draw(I);n=16;c=W_/n
    for j in range(-1,n+1):
        for r,cy in enumerate((350,)):
            x=(j+.5)*c
            for k,f in enumerate((0,255,0,255,0)):
                s=1-k*.2;d.polygon([(x-c*.5*s,cy),(x,cy-250*s),(x+c*.5*s,cy),(x,cy+250*s)],fill=f)
        x=j*c
        for s in(-1,1):
            d.polygon([(x-c*.30,350+s*262),(x+c*.30,350+s*262),(x,350+s*105)],fill=0);d.ellipse([x-20,350+s*215-20,x+20,350+s*215+20],fill=255)
    for y,h in((20,20),(56,6),(638,6),(660,20)):d.rectangle([0,y,W_,y+h],fill=0)
    bandaus(np.asarray(I),'rauten',350)
if __name__=='__main__':
    lilien();wellen();rauten()
    f=[0,'great-vibes-latin-400-normal','unifrakturmaguntia-latin-400-normal','cinzel-latin-700-normal']
    for t,n,q in W3:schrift(t,n,f[q],400)
    C=[];SK=np.array([150,185,217],np.float32)
    for n in['lilien','wellenband','rauten']+[x[1] for x in W3]:
        i=cv2.imread(f'm/{n}.png');s=min(296/i.shape[1],140/i.shape[0]);i=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c=np.full((150,300,3),255,np.uint8);c[:i.shape[0],:i.shape[1]]=i;C.append((c/255*SK).astype(np.uint8))
    while len(C)%7:C.append(np.zeros_like(C[0]))
    cv2.imwrite('q/sy3.jpg',np.vstack([np.hstack(C[i:i+7]) for i in range(0,len(C),7)]))
