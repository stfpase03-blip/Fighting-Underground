import bvh,numpy as np
from scipy.ndimage import gaussian_filter1d as gf
def prep(n):
    b=bvh.load(f'/home/claude/src/cmu/{n}.bvh');I=b.ix;leg=sum(np.linalg.norm(b.P[0,I[a]]-b.P[0,I[c]]) for a,c in[('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot')]);P=b.P[1:]*.86/leg
    ht=(P[:,I['LeftHand']]+P[:,I['RightHand']])/2-P[:,I['Neck']];ht[:,1]=0;h=gf(ht,40,axis=0);h/=np.linalg.norm(h,axis=1,keepdims=True)+1e-9
    v=lambda j:np.linalg.norm(np.gradient(gf(P[:,I[j]]-P[:,I['Hips']],2,axis=0),axis=0),axis=1)*120
    return b,I,P,h,np.maximum(v('LeftHand'),v('RightHand'))
J=['LeftHand','RightHand','LeftForeArm','RightForeArm','LeftLeg','RightLeg','LeftFoot','RightFoot','Head','Spine1']
res={'idle':[],'fwd':[],'back':[]}
for n in['13_17','13_18','14_01','14_02','14_03','15_13','17_10']:
    b,I,P,h,sp=prep(n);jj=[I[x] for x in J];hp=P[:,I['Hips']];N=len(P)
    up=np.minimum(P[:,I['LeftHand'],1],P[:,I['RightHand'],1])-hp[:,1]
    for L in range(60,330,15):
        for a in range(0,N-L,6):
            e=a+L;f=h[a:e].mean(0);ln=np.linalg.norm(f)
            if ln<.93 or sp[a:e].max()>(3.0): continue
            f=f/ln;lead=((P[a:e,I['LeftFoot']]-P[a:e,I['RightFoot']])@f).min()
            if lead<.1 or up[a:e].min()<.12: continue
            d=hp[e]-hp[a];D=d@f;side=abs(np.cross(f,d)[1])
            if side>.22: continue
            q=lambda t:P[t][jj]-P[t,I['Hips']]*np.array([1,0,1.]);er=np.linalg.norm(q(a)-q(e),axis=1).mean()+.02*abs(np.linalg.norm(hp[min(e+3,N-1)]-hp[e-3])-np.linalg.norm(hp[a+3]-hp[max(a-3,0)]))*20
            T=L/120;vv=D/T
            if abs(D)<.06 and L>=150: res['idle'].append((er-.02*T,n,a/120,T,D))
            if vv>.45: res['fwd'].append((er-.05*min(vv,1.2),n,a/120,T,D))
            if vv<-.4: res['back'].append((er+.05*max(vv,-1.2),n,a/120,T,D))
for k,r in res.items():
    r.sort();o=[]
    for x in r:
        if all(x[1]!=y[1] or abs(x[2]-y[2])>.8 for y in o): o.append(x)
        if len(o)>7:break
    print(k,[(round(x[0],3),x[1],round(x[2],2),round(x[3],2),round(x[4],2)) for x in o])
