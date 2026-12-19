# Waffen-Bewegungen aus CC0-Paketen auf das Kaempfer-Skelett uebertragen (KayKit Character Animations 1.1, Quaternius UAL1)
# Aufruf: python3 waffen_anim.py <ben.json> <KayKit CombatMelee.glb> <ausgabe-ordner>  (Ergebnis nur zum Ansehen; die KayKit-Abläufe passen zu den Comic-Proportionen, im Spiel darum eigene Bewegungen in js/stil.js)
# ben.json: {bones, J, par} der Grundfigur (aus dem Spiel: P1.f.ix, P1.f.J, P1.f.c.par)
import numpy as np,json,struct,sys,base64
from scipy.spatial.transform import Rotation as R,Slerp
BN=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[b+s for s in('_l','_r') for b in('clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball')]
C=json.load(open(sys.argv[1]));J={b:np.array(C['J'][i]) for i,b in enumerate(C['bones'])};PAR=C['par'][:22]
def arc(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);d=a@b;s=np.linalg.norm(c);return np.eye(3) if s<1e-8 else R.from_rotvec(c/s*np.arctan2(s,d)).as_matrix()
TD={}
for s in('_l','_r'): TD.update({'upperarm'+s:J['lowerarm'+s]-J['upperarm'+s],'lowerarm'+s:J['hand'+s]-J['lowerarm'+s],'hand'+s:(J['middle_01'+s]+J['ring_01'+s])/2-J['hand'+s],'thigh'+s:J['calf'+s]-J['thigh'+s],'calf'+s:J['foot'+s]-J['calf'+s],'foot'+s:J['ball'+s]-J['foot'+s]})
HIP0=(J['thigh_l'][1]+J['thigh_r'][1])/2/(np.linalg.norm(TD['thigh_l'])+np.linalg.norm(TD['calf_l']))
def glb(fn):
    B=open(fn,'rb').read();n=struct.unpack('<I',B[12:16])[0];j=json.loads(B[20:20+n]);bb=B[20+n+8:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];return np.frombuffer(bb,'f4',a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],c)
    return j,acc
# Zuordnung Zielknochen -> Quellknochen (Gewichtung zweier Quellen erlaubt)
KK={'pelvis':'hips','spine_01':'spine','spine_02':('spine','chest',.5),'spine_03':'chest','neck_01':('chest','head',.5),'head':'head'}
for s in('l','r'): KK.update({'clavicle_'+s:'chest','upperarm_'+s:'upperarm.'+s,'lowerarm_'+s:'lowerarm.'+s,'hand_'+s:'wrist.'+s,'thigh_'+s:'upperleg.'+s,'calf_'+s:'lowerleg.'+s,'foot_'+s:'foot.'+s,'ball_'+s:'toes.'+s})
KD={}
for s in('l','r'): KD.update({'upperarm_'+s:('upperarm.'+s,'lowerarm.'+s),'lowerarm_'+s:('lowerarm.'+s,'wrist.'+s),'hand_'+s:('wrist.'+s,'hand.'+s),'thigh_'+s:('upperleg.'+s,'lowerleg.'+s),'calf_'+s:('lowerleg.'+s,'foot.'+s),'foot_'+s:('foot.'+s,'toes.'+s)})
CL=[];BIN=bytearray()
def emit(name,G,P,meta):
    n=len(G);L=np.zeros_like(G)
    for k in range(22): L[:,k]=G[:,k] if PAR[k]<0 else np.einsum('nji,njk->nik',G[:,PAR[k]],G[:,k])
    Q=R.from_matrix(L.reshape(-1,3,3)).as_quat().reshape(n,22,4)
    for k in range(22):
        for f in range(1,n):
            if Q[f,k]@Q[f-1,k]<0: Q[f,k]*=-1
    while len(BIN)%4:BIN.append(0)
    meta=dict(meta,name=name,n=n,o=len(BIN));BIN.extend(np.round(Q*32767).astype(np.int16).tobytes())
    while len(BIN)%4:BIN.append(0)
    meta['po']=len(BIN);BIN.extend(P.astype(np.float32).tobytes());CL.append(meta)
GL={}
def rt(name,fn,an,M=KK,D=KD,t0=0,t1=None,rate=1,yaw=0,mirror=0,**meta):
    if fn not in GL: GL[fn]=glb(fn)
    j,acc=GL[fn];N=j['nodes'];par={c:i for i,x in enumerate(N) for c in x.get('children',[])};nm={x.get('name'):i for i,x in enumerate(N)}
    sk=j['skins'][0];ib=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);bind={N[i]['name']:np.linalg.inv(ib[k]) for k,i in enumerate(sk['joints'])}
    A=[a for a in j['animations'] if a['name']==an][0];tr={}
    for c in A['channels']: s=A['samplers'][c['sampler']];tr[(c['target']['node'],c['target']['path'])]=(acc(s['input'])[:,0],acc(s['output']))
    T=max(x[0][-1] for x in tr.values());t1=t1 or T;ts=np.arange(t0,t1+1e-4,rate/60);Wc={}
    def world(i):
        if i in Wc:return Wc[i]
        x=N[i];n=len(ts);t=np.tile(np.array(x.get('translation',[0,0,0.])),(n,1));r=np.tile(np.array(x.get('rotation',[0,0,0,1.])),(n,1));sc=np.array(x.get('scale',[1,1,1.]))
        if (i,'translation') in tr: a,b=tr[(i,'translation')];t=np.stack([np.interp(ts,a,b[:,k]) for k in range(3)],1)
        if (i,'rotation') in tr: a,b=tr[(i,'rotation')];r=Slerp(a,R.from_quat(b))(np.clip(ts,a[0],a[-1])).as_quat() if len(a)>1 else np.tile(b[0],(n,1))
        m=np.tile(np.eye(4),(n,1,1));m[:,:3,:3]=R.from_quat(r).as_matrix()*sc;m[:,:3,3]=t
        if i in par: m=world(par[i])@m
        Wc[i]=m;return m
    un=lambda m:m/np.linalg.norm(m,axis=-2,keepdims=True)
    def delta(b): return un(world(nm[b])[:,:3,:3])@un(bind[b][:3,:3]).T
    G=np.zeros((len(ts),22,3,3))
    for k,b in enumerate(BN):
        m=M[b]
        if isinstance(m,tuple): x=R.from_matrix(np.stack([delta(m[0]),delta(m[1])],1).reshape(-1,3,3)).as_quat().reshape(-1,2,4);d=R.from_matrix(delta(m[0]));g=(d*R.from_rotvec((d.inv()*R.from_matrix(delta(m[1]))).as_rotvec()*m[2])).as_matrix()
        else: g=delta(m)
        al=arc(TD[b],bind[D[b][1]][:3,3]-bind[D[b][0]][:3,3]) if b in D else np.eye(3)
        G[:,k]=g@al
    l0,l1=M['thigh_l'],M['calf_l'];foot=M['foot_l'];leg=np.linalg.norm(bind[l1][:3,3]-bind[l0][:3,3])+np.linalg.norm(bind[foot][:3,3]-bind[l1][:3,3])
    P=(world(nm[M['thigh_l']])[:,:3,3]+world(nm[M['thigh_r']])[:,:3,3])/2;h0=(bind[l0][:3,3][1]+bind[M['thigh_r']][:3,3][1])/2
    P=P/leg;P[:,1]=HIP0+(P[:,1]-h0/leg)
    Y=R.from_euler('y',yaw,degrees=True).as_matrix();G=np.einsum('ij,nbjk->nbik',Y,G);P=P@Y.T;P[:,[0,2]]-=P[0,[0,2]]
    if mirror:
        Mx=np.diag([-1.,1,1]);G=Mx@G@Mx;ix2=[i if i<6 else (i+8 if i<14 else i-8) for i in range(22)];G=G[:,ix2];P[:,0]*=-1
    emit(name,G,P,meta)
KF=sys.argv[2];OUT=sys.argv[3]
if __name__=='__main__':
    for a in ['Melee_1H_Attack_Chop','Melee_1H_Attack_Slice_Diagonal','Melee_1H_Attack_Slice_Horizontal','Melee_1H_Attack_Stab','Melee_2H_Attack_Chop','Melee_2H_Attack_Slice','Melee_2H_Attack_Stab','Melee_2H_Idle','Melee_Block','Melee_Blocking','Melee_Block_Attack','Melee_Unarmed_Idle','Melee_Dualwield_Attack_Slice']:
        rt('kk_'+a,KF,a)
    open(OUT+'/wtest.daten.json','w').write(json.dumps({'info':CL,'daten':base64.b64encode(bytes(BIN)).decode()},separators=(',',':')))
    print([(c['name'],c['n']) for c in CL])
