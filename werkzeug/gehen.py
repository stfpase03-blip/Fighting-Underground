# Geh-Zyklus aus einer CMU-Aufnahme auf das Skelett der Spielfigur.
# Aufruf: python3 gehen.py <ben.json> <cmu.bvh> <ausgabe.daten.json>
# ben.json: {bones, J, par} der Grundfigur (aus dem Spiel: P1.f.c.bones, P1.f.J, P1.f.c.par)
import sys,json,base64,numpy as np
from scipy.spatial.transform import Rotation as R
import bvh
C=json.load(open(sys.argv[1]));BN=C['bones'][:22];J={b:np.array(C['J'][i]) for i,b in enumerate(C['bones'])};PAR=C['par'][:22]
mid=lambda s:(J['middle_01'+s]+J['ring_01'+s])/2
TD={}
for s in('_l','_r'): TD.update({'upperarm'+s:J['lowerarm'+s]-J['upperarm'+s],'lowerarm'+s:J['hand'+s]-J['lowerarm'+s],'hand'+s:mid(s)-J['hand'+s],'thigh'+s:J['calf'+s]-J['thigh'+s],'calf'+s:J['foot'+s]-J['calf'+s]})
def arc(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);d=a@b;s=np.linalg.norm(c);return np.eye(3) if s<1e-8 else R.from_rotvec(c/s*np.arctan2(s,d)).as_matrix()
CM={'pelvis':'Hips','spine_01':'LowerBack','spine_02':'Spine','spine_03':'Spine1','neck_01':'Neck','head':'Head'}
for s,S in(('_l','Left'),('_r','Right')): CM.update({'clavicle'+s:S+'Shoulder','upperarm'+s:S+'Arm','lowerarm'+s:S+'ForeArm','hand'+s:S+'Hand','thigh'+s:S+'UpLeg','calf'+s:S+'Leg','foot'+s:S+'Foot','ball'+s:S+'ToeBase'})
b=bvh.load(sys.argv[2]);I=b.ix if hasattr(b,'ix') else {n:i for i,n in enumerate(b.names)}
src={}
for s,S in(('_l','Left'),('_r','Right')):
    f=lambda a,c:b.P[0,I[S+c]]-b.P[0,I[S+a]]
    src.update({'upperarm'+s:f('Arm','ForeArm'),'lowerarm'+s:f('ForeArm','Hand'),'hand'+s:f('Hand','HandIndex1'),'thigh'+s:f('UpLeg','Leg'),'calf'+s:f('Leg','Foot')})
A={k:np.eye(3) for k in BN}
for s in('_l','_r'):
    for k in('upperarm','lowerarm','hand','thigh','calf'): A[k+s]=arc(TD[k+s],src[k+s])
G=np.zeros((b.n-1,22,3,3))
for i,k in enumerate(BN): G[:,i]=b.G[1:,I[CM[k]]]@b.G[0,I[CM[k]]].T@A[k]
leg=np.mean([np.linalg.norm(b.P[0,I[s+'UpLeg']]-b.P[0,I[s+'Leg']])+np.linalg.norm(b.P[0,I[s+'Leg']]-b.P[0,I[s+'Foot']]) for s in('Left','Right')])
ground=np.percentile(np.minimum(b.P[1:,I['LeftToeBase'],1],b.P[1:,I['RightToeBase'],1]),3)
step=max(1,round(1/b.ft/60))  # auf 60 Bilder je Sekunde
G=G[::step];P=((b.P[1:,I['LeftUpLeg']]+b.P[1:,I['RightUpLeg']])/2)[::step]
F=(b.P[1:,I['LeftFoot']]-b.P[1:,I['RightFoot']])[::step]
# Laufrichtung nach +Z drehen
d=P[-1]-P[0];Y=R.from_euler('y',-np.arctan2(d[0],d[2])).as_matrix()
G=np.einsum('ij,nbjk->nbik',Y,G);P=P@Y.T;F=F@Y.T
P[:,1]-=ground;P=P/leg
# ein Doppelschritt: von „linker Fuß ganz vorn“ bis zum nächsten Mal; den ruhigsten Zyklus aus der Mitte nehmen
z=F[:,2];pk=[i for i in range(20,len(z)-5) if z[i]==z[i-15:i+16].max() and z[i]>0]
best=None
for a,e in zip(pk,pk[1:]):
    if not 45<e-a<110: continue
    err=sum(R.from_matrix(G[a,k].T@G[e,k]).magnitude() for k in range(22))
    if best is None or err<best[0]: best=(err,a,e)
err,a,e=best;n=e-a
g=G[a:e].copy();p=P[a:e+1].copy()
# Seitliche Drift weg, Zyklus nahtlos schließen (Rest-Unterschied gleichmäßig verteilen)
D=float(p[-1,2]-p[0,2])
p[:,0]-=np.linspace(p[0,0],p[-1,0],n+1);p[:,0]-=p[:,0].mean()
p[:,1]-=np.linspace(0,p[-1,1]-p[0,1],n+1)
for k in range(22):
    rv=R.from_matrix(G[a,k]@G[e,k].T).as_rotvec()
    for i in range(n): g[i,k]=R.from_rotvec(rv*(i/n)).as_matrix()@g[i,k]
L=np.zeros_like(g)
for k in range(22): L[:,k]=g[:,k] if PAR[k]<0 else np.einsum('nji,njk->nik',g[:,PAR[k]],g[:,k])
Q=R.from_matrix(L.reshape(-1,3,3)).as_quat().reshape(n,22,4)
for k in range(22):
    for f in range(1,n):
        if Q[f,k]@Q[f-1,k]<0: Q[f,k]*=-1
p=p[:n];p[:,2]-=p[0,2]
BIN=bytearray(np.round(Q*32767).astype(np.int16).tobytes())
while len(BIN)%4: BIN.append(0)
po=len(BIN);BIN.extend(p.astype(np.float32).tobytes())
info=[dict(name='gehen',n=n,o=0,po=po,D=round(D,4))]
json.dump(dict(info=info,daten=base64.b64encode(bytes(BIN)).decode()),open(sys.argv[3],'w'),separators=(',',':'))
print('Bilder',n,'Schrittweite (Beinlaengen)',round(D,3),'Fehler',round(err,2),'ab',a)
