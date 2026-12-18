import numpy as np, re
from scipy.spatial.transform import Rotation as R
class Bvh: pass
def load(fn):
    t=open(fn).read(); h,m=t.split('MOTION'); tok=h.split(); names=[];par=[];off=[];ch=[];st=[];i=0
    while i<len(tok):
        k=tok[i]
        if k in('ROOT','JOINT'): names.append(tok[i+1]);par.append(st[-1] if st else -1);ch.append([]);off.append(None);i+=2
        elif k=='End': names.append('End_'+names[-1]);par.append(st[-1]);ch.append([]);off.append(None);i+=2
        elif k=='{': st.append(len(names)-1);i+=1
        elif k=='}': st.pop();i+=1
        elif k=='OFFSET': off[st[-1]]=[float(x) for x in tok[i+1:i+4]];i+=4
        elif k=='CHANNELS': n=int(tok[i+1]);ch[st[-1]]=tok[i+2:i+2+n];i+=2+n
        else:i+=1
    L=m.strip().split('\n'); ft=float(L[1].split()[-1]); D=np.array([x.split() for x in L[2:]],dtype=float)
    b=Bvh();b.names=names;b.par=par;b.off=np.array(off);b.ft=ft;n=len(D);J=len(names)
    G=np.zeros((n,J,3,3));P=np.zeros((n,J,3));c=0
    for j in range(J):
        loc=np.tile(b.off[j],(n,1)).astype(float);rot=np.tile(np.eye(3),(n,1,1)); C=ch[j]
        if C:
            d=D[:,c:c+len(C)];c+=len(C);ax='';a=[]
            for q,x in enumerate(C):
                if 'position' in x:
                    v=d[:,q]; 
                    if q==0: loc=np.zeros((n,3))
                    loc[:,'XYZ'.index(x[0])]=v
                else: ax+=x[0];a.append(d[:,q])
            rot=R.from_euler(ax,np.stack(a,1),degrees=True).as_matrix()
        if par[j]<0: G[:,j]=rot;P[:,j]=loc
        else: p=par[j];G[:,j]=G[:,p]@rot;P[:,j]=P[:,p]+np.einsum('nij,nj->ni',G[:,p],loc)
    b.G=G;b.P=P;b.n=n;b.ix={k:i for i,k in enumerate(names)};return b
