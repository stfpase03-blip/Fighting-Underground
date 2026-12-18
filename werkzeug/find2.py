from find import prep
import numpy as np
from scipy.signal import find_peaks
from scipy.ndimage import gaussian_filter1d as gf
it=[]
for n in['13_17','13_18','14_01','14_02','14_03','17_10','15_13']:
    b,I,P,h,_=prep(n)
    for s in('Left','Right'):
        r=gf(P[:,I[s+'Hand']]-P[:,I['Hips']],2,axis=0);v=np.gradient(r,axis=0)*120;sp=np.linalg.norm(v,axis=1)
        for p in find_peaks(sp,height=3.4 if s=='Left' else 4.5,distance=24)[0]:
            f=h[p];sd=np.cross([0,1,0],f);w=slice(p,min(len(P)-1,p+14));a=P[:,I[s+'Hand']]-P[:,I[s+'Arm']];e=(a[w]@f);m=p+int(e.argmax());lead=(P[p,I['LeftFoot']]-P[p,I['RightFoot']])@f
            vf,vs,vu=v[p]@f,v[p]@sd*(1 if s=='Left' else -1),v[p,1]
            if lead<.1 or vf<1.2 and abs(vs)<2.5 and vu<3: continue
            ty='jab/cross' if vf>.75*sp[p] else 'HOOK' if vs<-.55*sp[p] else 'UPPER' if vu>.6*sp[p] else '-'
            it.append((ty,n,s[0],round(m/120,2),round(sp[p],1),round(e.max(),2),'h%.2f'%P[m,I[s+'Hand'],1],'hip%.2f'%P[m,I['Hips'],1],'lead%.2f'%lead))
for k in('jab/cross','HOOK','UPPER','-'):
    for s in'LR':
        x=sorted([i for i in it if i[0]==k and i[2]==s],key=lambda i:-i[4])[:14];print(k,s);[print('  ',*i[1:]) for i in x]
