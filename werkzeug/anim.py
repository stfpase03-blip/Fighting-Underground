import numpy as np,json,struct,bvh
from scipy.spatial.transform import Rotation as R,Slerp
from scipy.ndimage import gaussian_filter1d as gf
BN=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[b+s for s in('_l','_r') for b in('clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball')]
C=json.load(open('game/a/ben.json'));J={b:np.array(C['J'][i]) for i,b in enumerate(C['bones'])};PAR=[C['par'][i] for i in range(22)]
assert C['bones'][:22]==BN
def mid(s): return (J['middle_01'+s]+J['ring_01'+s])/2
TD={}
for s in('_l','_r'): TD.update({'upperarm'+s:J['lowerarm'+s]-J['upperarm'+s],'lowerarm'+s:J['hand'+s]-J['lowerarm'+s],'hand'+s:mid(s)-J['hand'+s],'thigh'+s:J['calf'+s]-J['thigh'+s],'calf'+s:J['foot'+s]-J['calf'+s]})
def arc(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);d=a@b;s=np.linalg.norm(c);return np.eye(3) if s<1e-8 else R.from_rotvec(c/s*np.arctan2(s,d)).as_matrix()
def frame(d,up):
    d=d/np.linalg.norm(d);z=np.cross(d,up);z/=np.linalg.norm(z);return np.stack([d,np.cross(z,d),z],1)
LEG=np.linalg.norm(TD['thigh_l'])+np.linalg.norm(TD['calf_l'])
# Beugeachsen der Zielfigur fuer Arme: so passt die Drehung um die Laengsachse
CM={'pelvis':'Hips','spine_01':'LowerBack','spine_02':'Spine','spine_03':'Spine1','neck_01':'Neck','head':'Head'}
for s,S in(('_l','Left'),('_r','Right')): CM.update({'clavicle'+s:S+'Shoulder','upperarm'+s:S+'Arm','lowerarm'+s:S+'ForeArm','hand'+s:S+'Hand','thigh'+s:S+'UpLeg','calf'+s:S+'Leg','foot'+s:S+'Foot','ball'+s:S+'ToeBase'})
def align(src): # src: Ruherichtungen der Quelle
    A={b:np.eye(3) for b in BN}
    for s,sg in(('_l',1),('_r',-1)):
        for b in('upperarm','lowerarm','hand'):
            # Ellbogenachse: Ziel hat leicht gebeugten Arm nach vorn -> Beugeachse ist ungefaehr "hoch" in T-Pose
            A[b+s]=arc(TD[b+s],src[b+s])
        # Oberarm: Beugeebene mitnehmen
        for b in('thigh','calf'): A[b+s]=arc(TD[b+s],src[b+s])
    return A
def out(G,P,src0,legS,i0,i1,yaw,loop=False,step=2,ground=0):
    """G: n,22,3,3 Weltdrehung der Zielknochen; P: Huefte"""
    G=np.einsum('ij,nbjk->nbik',yaw,G);P=P@yaw.T;return G,P
class Clip:pass
cache={}
def cmu(n):
    if n not in cache: 
        b=bvh.load(f'/home/claude/src/cmu/{n}.bvh');I=b.ix;b.leg=np.mean([np.linalg.norm(b.P[0,I[s+'UpLeg']]-b.P[0,I[s+'Leg']])+np.linalg.norm(b.P[0,I[s+'Leg']]-b.P[0,I[s+'Foot']]) for s in('Left','Right')])
        src={}
        for s,S in(('_l','Left'),('_r','Right')):
            f=lambda a,c:b.P[0,I[S+c]]-b.P[0,I[S+a]]
            src.update({'upperarm'+s:f('Arm','ForeArm'),'lowerarm'+s:f('ForeArm','Hand'),'hand'+s:f('Hand','HandIndex1'),'thigh'+s:f('UpLeg','Leg'),'calf'+s:f('Leg','Foot')})
        b.A=align(src);G=np.zeros((b.n-1,22,3,3));
        for k,x in enumerate(BN): G[:,k]=b.G[1:,I[CM[x]]]@b.G[0,I[CM[x]]].T@b.A[x]
        b.T=G;b.gr=np.percentile(np.minimum(b.P[1:,I['LeftToeBase'],1],b.P[1:,I['RightToeBase'],1]),3);b.hip=(b.P[1:,I['LeftUpLeg']]+b.P[1:,I['RightUpLeg']])/2;cache[n]=b
    return cache[n]
def q(G): return R.from_matrix(G.reshape(-1,3,3)).as_quat().reshape(G.shape[:-2]+(4,))
CL=[];BIN=bytearray()
def emit(name,G,P,meta,loop=0,cut=None):
    """G n,22,3,3 (60 fps, Blick +Z), P n,3 (in Beinlaengen, x/z ab Start)"""
    n=len(G)
    L=np.zeros_like(G)
    for k in range(22): L[:,k]=G[:,k] if PAR[k]<0 else np.einsum('nji,njk->nik',G[:,PAR[k]],G[:,k])
    Q=q(L)
    for k in range(22):
        for f in range(1,n):
            if Q[f,k]@Q[f-1,k]<0: Q[f,k]*=-1
    if loop: # Schleife: Ende weich in den Anfang ueberblenden
        m=loop;e=n-m;w=(np.arange(m)+1)/(m+1);w=w*w*(3-2*w);D=P[e]-P[0]
        for k in range(22):
            for i in range(m):
                a=Q[e+i,k];c=Q[i,k]*np.sign(a@Q[i,k] or 1);x=a*(1-w[i])+c*w[i];Q[e+i,k]=x/np.linalg.norm(x)
        for i in range(m): c=P[i]+D;c=c if meta.get('v') else np.array([P[i][0],P[i][1],P[i][2]]);P[e+i]=P[e+i]*(1-w[i])+c*w[i]
        # rotiert so, dass Bild 0 = Bild e
        Q=np.concatenate([Q[e:e+0],Q[m:e+m]]);P=P[m:e+m]
        P=P-np.array([P[0][0],0,P[0][2]])
        n=len(Q)
    while len(BIN)%4:BIN.append(0)
    meta=dict(meta,name=name,n=n,o=len(BIN));BIN.extend(np.round(Q*32767).astype(np.int16).tobytes());
    while len(BIN)%4:BIN.append(0)
    meta['po']=len(BIN);BIN.extend(P.astype(np.float32).tobytes());CL.append(meta)
def yawm(d): a=np.arctan2(d[0],d[2]);return R.from_euler('y',-a).as_matrix()
def cut(name,n,t0,t1,hit=None,bone=None,dir=None,loop=0,mirror=0,**meta):
    b=cmu(n);a,e=int(t0*120),int(t1*120);ix=np.arange(a,min(e,b.n-2),2);I=b.ix
    if bone: h=int(hit*120);d=b.P[h+1,I[bone]]-b.P[h+1,I['Hips']]
    elif dir is not None and not isinstance(dir,str): d=dir
    else: # Richtung = Mittel der Haende
        d=((b.P[a+1:e+1,I['LeftHand']]+b.P[a+1:e+1,I['RightHand']])/2-b.P[a+1:e+1,I['Neck']]).mean(0)
    Y=yawm(d);G=np.einsum('ij,nbjk->nbik',Y,b.T[ix]);P=b.hip[ix].copy();P[:,1]-=b.gr;P=P@Y.T/b.leg;P[:,[0,2]]-=P[0,[0,2]]
    if hit: meta['hit']=round(hit-t0,3)
    if mirror:
        M=np.diag([-1.,1,1]);G=M@G@M;ix2=[i if i<6 else (i+8 if i<14 else i-8) for i in range(22)];G=G[:,ix2];P[:,0]*=-1
    emit(name,G,P,meta,loop)
def glb(fn):
    B=open(fn,'rb').read();n=struct.unpack('<I',B[12:16])[0];j=json.loads(B[20:20+n]);bb=B[20+n+8:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];dt={5126:'f4',5123:'u2',5121:'u1'}[a['componentType']];return np.frombuffer(bb,dt,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],c)
    return j,acc
U={}
def ual(name,fn,an,t0=0,t1=None,loop=0,rate=1,yaw=0,**meta):
    if fn not in U: U[fn]=glb(fn)
    j,acc=U[fn];N=j['nodes'];par={c:i for i,x in enumerate(N) for c in x.get('children',[])};nm={x.get('name'):i for i,x in enumerate(N)}
    sk=j['skins'][0];ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);bind={};
    for k,i in enumerate(sk['joints']): bind[N[i]['name']]=np.linalg.inv(ib[k])
    A=[a for a in j['animations'] if a['name']==an][0];tr={}
    for c in A['channels']: s=A['samplers'][c['sampler']];tr[(c['target']['node'],c['target']['path'])]=(acc(s['input'])[:,0],acc(s['output']))
    T=max(x[0][-1] for x in tr.values());t1=t1 or T;ts=np.arange(t0,t1,rate/60)
    M={}
    def world(i):
        if i in M:return M[i]
        x=N[i];n=len(ts);t=np.tile(np.array(x.get('translation',[0,0,0.])),(n,1));r=np.tile(np.array(x.get('rotation',[0,0,0,1.])),(n,1));sc=np.array(x.get('scale',[1,1,1.]))
        if (i,'translation') in tr: a,b=tr[(i,'translation')];t=np.stack([np.interp(ts,a,b[:,k]) for k in range(3)],1)
        if (i,'rotation') in tr: a,b=tr[(i,'rotation')];r=Slerp(a,R.from_quat(b))(np.clip(ts,a[0],a[-1])).as_quat() if len(a)>1 else np.tile(b[0],(n,1))
        m=np.tile(np.eye(4),(n,1,1));m[:,:3,:3]=R.from_quat(r).as_matrix()*sc;m[:,:3,3]=t
        if i in par: m=world(par[i])@m
        M[i]=m;return m
    al={'head':'Head'};W={b:world(nm[al.get(b,b)]) for b in BN};B0={b:bind[al.get(b,b)] for b in BN};arm=world(nm['Armature'])
    un=lambda m:m/np.linalg.norm(m,axis=-2,keepdims=True);pos=lambda b:B0[b][:3,3]
    src={}
    for s in('_l','_r'): src.update({'upperarm'+s:pos('lowerarm'+s)-pos('upperarm'+s),'lowerarm'+s:pos('hand'+s)-pos('lowerarm'+s),'hand'+s:bind['middle_01'+s][:3,3]-pos('hand'+s),'thigh'+s:pos('calf'+s)-pos('thigh'+s),'calf'+s:pos('foot'+s)-pos('calf'+s)})
    AL=align(src);leg=np.linalg.norm(src['thigh_l'])+np.linalg.norm(src['calf_l']);G=np.zeros((len(ts),22,3,3))
    for k,b in enumerate(BN): G[:,k]=un(W[b][:,:3,:3])@un(B0[b][:3,:3]).T@AL[b]
    P=(W['thigh_l'][:,:3,3]+W['thigh_r'][:,:3,3])/2;toe=min(pos('ball_l')[1],pos('ball_r')[1]);P=P/leg
    Y=R.from_euler('y',yaw,degrees=True).as_matrix();G=np.einsum('ij,nbjk->nbik',Y,G);P=P@Y.T;P[:,[0,2]]-=P[0,[0,2]]
    emit(name,G,P,meta,loop)
U1='/home/claude/src/itch/universal-animation-library/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb';U2='/home/claude/ual2/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb'
import os
if os.environ.get('SHOW'):
    for n,nn,h,bo in[('jab1','15_13',66.22,'L'),('jab2','14_03',44.95,'L'),('jab3','14_01',8.28,'L'),('jab4','13_17',3.03,'L'),('cross1','13_17',1.98,'R'),('cross2','14_03',36.43,'R'),('hookL1','14_01',24.26,'L'),('hookL2','14_01',19.82,'L'),('over1','14_01',37.41,'R'),('over2','14_03',25.32,'R'),('upper1','17_10',18.1,'R'),('upper2','14_02',8.48,'R'),('low1','13_17',28.05,'R'),('low2','13_17',10.96,'R')]: cut(n,nn,h-.45,h+.5,h,{'L':'LeftHand','R':'RightHand'}[bo])
    for n,nn,h,bo in[('kfront','135_04',3.12,'R'),('kround','135_07',.99,'R'),('kside','135_11',5.02,'R'),('kmid','143_24',5.17,'R'),('kteep','143_24',2.44,'L'),('khi','113_13',8.25,'R'),('klow','141_14',3.52,'R')]: cut(n,nn,h-.65,h+.6,h,{'L':'LeftFoot','R':'RightFoot'}[bo])
    cut('idle','13_17',34.9,36.95);cut('fwd','13_17',16.3,16.9);cut('back','14_03',1.95,2.55);cut('cover','13_17',20.0,21.0)
    for n,f,a in[('u_hhead',U1,'Hit_Head'),('u_hchest',U1,'Hit_Chest'),('u_knock',U2,'Hit_Knockback'),('u_getup',U2,'LayToIdle'),('u_jab',U1,'Punch_Jab'),('u_arms',U2,'Idle_FoldArms_Loop'),('u_roll',U1,'Roll'),('u_death',U1,'Death01')]: ual(n,f,a)
    json.dump(CL,open('game/show.json','w'));open('game/show.bin','wb').write(BIN)
else:
    S=[('jab','15_13',66.22,'LH',.17,.30),('cross','13_17',1.98,'RH',.20,.36),('hook','14_01',24.26,'LH',.22,.32),('over','14_01',37.41,'RH',.28,.40),('upper','17_10',18.10,'RH',.34,.34),('low','13_17',28.05,'RH',.24,.36),('bolo','13_17',10.96,'RH',.30,.34),
       ('kick','143_24',5.17,'RF',.28,.30),('push','135_04',3.12,'RF',.32,.22),('high','135_07',.99,'RF',.35,.24),('side','135_11',5.02,'RF',.36,.28),('lowk','141_14',3.52,'RF',.26,.22)]
    for n,f,h,bo,a,e in S: cut(n,f,h-a,h+e,h,{'LH':'LeftHand','RH':'RightHand','RF':'RightFoot'}[bo],limb=bo)
    cut('idle','13_17',34.9,34.9+1.75+.25,loop=15)
    cut('fwd','13_17',16.3,16.95,loop=9,v=1);cut('back','14_03',1.95,2.6,loop=9,v=1)
    ual('getup',U2,'LayToIdle');ual('win',U2,'Idle_FoldArms_Loop',loop=6);ual('hchest',U1,'Hit_Chest')
    json.dump(CL,open('game/a/clips.json','w'),separators=(',',':'));open('game/a/clips.bin','wb').write(BIN)
    for c in CL: print(c['name'],c['n'],c.get('hit'),np.frombuffer(bytes(BIN[c['po']:c['po']+c['n']*12]),'f4').reshape(-1,3)[[0,-1]].round(2).tolist())
