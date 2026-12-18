from build import *
S=2048;MF=A+'skins02/skins/'
def rd(p,s=S):
    im=cv2.imread(p,-1);im=im[:,:,:3] if im.ndim==3 else im
    return cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def save(n,im,q=86): cv2.imwrite(OUT+n,np.clip(im*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,q])
def dil(im,mask,n=8):
    k=np.ones((3,3),np.uint8);m=mask.astype(np.uint8)
    for _ in range(n):
        d=cv2.dilate(im,k);m2=cv2.dilate(m,k);w=(m2>0)&(m==0);im[w]=d[w];m=m2
    return im
def textures(k,o,v,J,m):
    p=m['p']*.1*1.0;P,c=raster(m['uv'],m['t'],np.c_[v[m['vi']]*.1,m['n'],WM[m['vi']][:,[BN.index('head'),BN.index('neck_01')]],WM[m['vi']][:,[i for i,b in enumerate(BN) if b.startswith(('hand','index','middle','ring','pinky','thumb'))]].sum(1),WM[m['vi']][:,[i for i,b in enumerate(BN) if '_02_' in b or '_03_' in b]].sum(1)],S)
    mask=c>0;x,y,z=P[...,0],P[...,1],P[...,2];hd=P[...,6];hand=P[...,8];H=J[BN.index('head')]*.1
    D=rd(o['skin']);N=rd(MF+'mindfront_aksel_skin/Aksel_Skin_NRM.png');SP=rd(MF+'mindfront_aksel_skin/Aksel_Skin_SPEC.png')
    if o.get('nrm'): N2=rd(o['nrm']);SP=rd(o['spec'])
    flat=np.array([1,.5,.5],np.float32);head=ss(.3,.7,hd)[...,None].astype(np.float32)
    nb=(N-flat)*o.get('ns',1)
    n2=(N2-flat) if o.get('nrm') else (N-flat)*.35
    N=flat+nb*(1-head)+(n2 if o.get('nrm') else n2)*head
    D=cv2.pow(D,o.get('gam',1));D*=np.array(o.get('tint',[1,1,1]),np.float32)
    # leichte Roetung und Flecken, damit Haut nicht wie Plastik wirkt
    b=noise(S,24,1)*.5+noise(S,70,2)*.3+noise(S,220,3)*.2;D*=(1+(b-.5)*.07)[...,None];D[...,2]*=1+(noise(S,40,5)-.5)*.035;D[...,0]*=1-(noise(S,40,5)-.5)*.03
    # Haaransatz und Bartstoppeln
    rng=np.random.default_rng(4);g=rng.random((S,S)).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),.75);g=(g-g.mean())/g.std();hc=np.array(o['hc'],np.float32)[::-1]/255
    dy=y-H[1];dz=z-H[2];tp=v[:13380,1].max()*.1-H[1]
    if o.get('buzz'):
        hl=tp*(.80)-ss(.085,.02,dz)*tp*.16-ss(.055,-.01,dz)*tp*.34;wob=(noise(S,60,8)-.5)*.02;mk=ss(-.012,.014,dy-hl+wob)*head[...,0];D=D*(1-(mk*o['buzz']*np.clip(.82+g*.16,0,1))[...,None])+hc*(mk*o['buzz']*np.clip(.82+g*.16,0,1))[...,None];SP=SP*(1-.6*mk[...,None])
    # Bart: unterhalb Nase, Wangenlinie, Kiefer bis Hals
    ms=o['mouth'];mx=np.abs(x);line=ms+.012+ss(.02,.075,mx)*.055;bd=ss(.008,-.010,dy+H[1]-line+(noise(S,90,9)-.5)*.014)*ss(ms-.095,ms-.055,y)*ss(H[2]-.0,H[2]+.035,z+ss(.04,.08,mx)*.03)*head[...,0]
    lip=ss(1.25,.85,np.hypot(mx/.027,(y-ms)/.0105));bd=bd*(1-lip);q=bd*o['beard']*np.clip(.72+g*.22,0,1);D=D*(1-q[...,None])+hc*q[...,None]
    # Bandagen an Haenden
    wrp=np.zeros((S,S),np.float32)
    for s,sg in((('_l',1),('_r',-1)) if o.get('wrap') else ()):
        a=J[BN.index('lowerarm'+s)]*.1;h=J[BN.index('hand'+s)]*.1;kn=(J[BN.index('middle_01'+s)]+J[BN.index('index_01'+s)]+J[BN.index('ring_01'+s)])/3*.1;f=(kn-h);L=np.linalg.norm(f);f/=L;u=(h-a)/np.linalg.norm(h-a);d=P[...,:3]-h;th=J[BN.index('thumb_01'+s)]*.1;th2=J[BN.index('thumb_02'+s)]*.1
        t=d@f;t2=d@u;sd=(x*sg>.2)&(np.linalg.norm(d,axis=2)<.17)&(P[...,9]<.35);W_=ss(-.085,-.078,t2)*ss(L+.026,L+.020,t)*sd
        dt=np.linalg.norm(P[...,:3]-(th2*1.1-th*.1),axis=2);W_*=1-ss(.036,.030,dt)*ss(.2,.3,hand)*(np.linalg.norm(P[...,:3]-h,axis=2)>.055)
        nn=np.cross(f,th-h);nn/=np.linalg.norm(nn);e=np.cross(nn,f);an=np.arctan2(d@nn,d@e);ph=(t/.021+an/(2*np.pi)*1.0+noise(S,30,12)*.25);s_=ph%1;wrp=np.maximum(wrp,W_);ST=np.where(W_>0,s_,0);col=np.array(o['wrap'],np.float32)[::-1]/255
        shd=.80+.20*ss(0,.16,s_)*ss(1,.9,s_);wv=1+.05*np.sin(x*9000)*np.sin(y*9000);c2=(col*(shd*wv*(1-.22*noise(S,50,13)))[...,None]);D=np.where((W_>.5)[...,None],c2,D);SP=np.where((W_>.5)[...,None],.06,SP)
        edge=(ss(0,.1,s_)*ss(.3,.1,s_));N=np.where((W_>.5)[...,None],flat+np.stack([0*edge,.0*edge,-edge*.16+(noise(S,400,3)-.5)*.16],2),N)
    D=dil(np.clip(D,0,1).astype(np.float32),mask);R=1-np.clip(SP.mean(2)*o.get('gl',1),0,1)
    save(k+'_d.jpg',D,88);save(k+'_n.jpg',cv2.resize(N,(1024,1024),interpolation=cv2.INTER_AREA),90)
    # Glanz 512
    save(k+'_r.jpg',cv2.resize(R,(1024,1024),interpolation=cv2.INTER_AREA),85);print(k,'spec',SP[mask].mean(),R[mask].min())
def alpha(n,p,s,mul=None,q=90):
    im=cv2.imread(p,-1);im=cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA);cv2.imwrite(OUT+n,im)
TX={'ben':dict(skin=SY+'skins/young_caucasian_male2/young_lightskinned_male_diffuse2.png',ns=1.15,hc=[40,29,22],beard=.46,buzz=.62,tint=[.93,.96,1.0],wrap=[222,214,198],gam=1.08),
 'kofi':dict(skin=MF+'mindfront_skin_male_african_middleage/skin_male_african_middleage.png',nrm=MF+'mindfront_skin_male_african_middleage/skin_male_african_middleage_NRM.png',spec=MF+'mindfront_skin_male_african_middleage/skin_male_african_middleage_SPEC.png',ns=1.0,hc=[14,11,10],beard=.9,buzz=.35,wrap=[150,32,30],gam=.92)}
if __name__=='__main__':
    for k in CH:
        v,J,m=char(k,CH[k]);lipv=[19] 
        # Mundhoehe: Mitte der Lippen ueber das Oeffnungs-Ziel
        mo=tgt('expression/units/caucasian/mouth-open');hy=J[BN.index('head')][1];I=np.arange(13380);I=I[(v[I,1]>hy-.9)&(np.abs(v[I,0])<.08)];zf=v[I,2].max();I=I[v[I,2]>zf-.55]
        hi=[v[i,1] for i in I if abs(mo[i,1])<.05];up=[v[i,1] for i in I if mo[i,1]<-.12];TX[k]['mouth']=max(up)*.1;print('Mund',TX[k]['mouth'],min([q for q in hi if q>max(up)-.05])*.1,'Kopf',J[BN.index('head')]*.1)
        textures(k,TX[k],v,J,m)
    alpha('hair.png',SY+'hair/short02/short02_diffuse.png',1024);alpha('brow1.png',SY+'eyebrows/eyebrow010/eyebrow010.png',256);alpha('brow2.png',SY+'eyebrows/eyebrow006/eyebrow006.png',256);alpha('lash.png',SY+'eyelashes/eyelashes01/eyelashes01.png',256);
    for a,b in(('eye1','blue_eye'),('eye2','brown_eye')): alpha(a+'.png',SY+f'eyes/materials/{b}.png',512)
