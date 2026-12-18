import bvh,glob,os,numpy as np
from scipy.signal import find_peaks
from scipy.ndimage import gaussian_filter1d as gf
from concurrent.futures import ProcessPoolExecutor
def go(f):
    b=bvh.load(f);n=os.path.basename(f)[:-4];I=b.ix;P=b.P;out=[]
    leg=np.linalg.norm(P[0,I['LeftUpLeg']]-P[0,I['LeftLeg']])+np.linalg.norm(P[0,I['LeftLeg']]-P[0,I['LeftFoot']])
    S=.86/leg;P=gf(P[1:],2,axis=0)*S;g=np.percentile(P[:,[I['LeftToeBase'],I['RightToeBase']],1],2)
    for s in('Left','Right'):
        h=P[:,I[s+'Hand']];sh=P[:,I[s+'Arm']];v=np.linalg.norm(np.gradient(h,axis=0),axis=1)*120
        e=np.linalg.norm(h-sh,axis=1)
        rel=h-P[:,I['Hips']]; sp=np.linalg.norm(np.gradient(rel,axis=0),axis=1)*120
        pk,_=find_peaks(sp,height=4.2,distance=30)
        for p in pk:
            q=min(len(P)-1,p+12);w=slice(max(0,p-5),q);m=p-5+int(np.argmax(e[w])) if p>=5 else p
            d=h[m]-sh[m];hyp=np.hypot(d[0],d[2])
            if h[m,1]-g>.85: out.append((round(m/120,2),'P'+s[0],'v%.1f'%sp[p],'ext%.2f'%hyp,'h%.2f'%(h[m,1]-g)))
        a=P[:,I[s+'ToeBase']];y=a[:,1]-g;hp=P[:,I['Hips']];hy=np.hypot(a[:,0]-hp[:,0],a[:,2]-hp[:,2])
        pk,_=find_peaks(y,height=.55,distance=40)
        for p in pk:
            vv=np.linalg.norm(np.gradient(a,axis=0),axis=1)[max(0,p-40):p+10].max()*120
            if vv>4.5: out.append((round(p/120,2),'K'+s[0],'v%.1f'%vv,'ext%.2f'%hy[max(0,p-10):p+15].max(),'h%.2f'%y[p]))
    return n,sorted(out)
if __name__=='__main__':
    with ProcessPoolExecutor(2) as ex:
        for n,o in ex.map(go,sorted(glob.glob('/home/claude/src/cmu/*.bvh'))):
            K=[x for x in o if x[1][0]=='K'];Q=sorted([x for x in o if x[1][0]=='P'],key=lambda x:-float(x[2][1:]))[:14]
            print(n,'| K:',' '.join('%s/%s/%s/%s/%s'%x for x in K[:22]),'| P:',' '.join('%s/%s/%s/%s/%s'%x for x in sorted(Q)))
