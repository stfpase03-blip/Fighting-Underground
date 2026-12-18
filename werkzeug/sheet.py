import bvh,numpy as np,cv2,sys
C={}
def get(n):
    if n not in C: C[n]=bvh.load(f'/home/claude/src/cmu/{n}.bvh')
    return C[n]
def sheet(items,fn,ts=np.linspace(-.45,.6,10),H=150,W=125):
    rows=[]
    for n,t,side in items:
        b=get(n);I=b.ix;leg=sum(np.linalg.norm(b.P[0,I[a]]-b.P[0,I[c]]) for a,c in[('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot')]);S=.86/leg
        P=b.P[1:]*S;g=np.percentile(P[:,[I['LeftToeBase'],I['RightToeBase']],1],2);f=int(t*120)
        e=I[{'P':'%sHand','K':'%sToeBase'}[side[0]]%{'L':'Left','R':'Right'}[side[1]]] if side[0] in 'PK' else None
        if e is not None: d=P[f,e]-P[f,I['Hips']]
        else: d=b.G[f+1,I['Hips']]@np.array([0,0,1.])
        d[1]=0;d/=np.linalg.norm(d);nrm=np.cross(d,[0,1,0]);o=P[f,I['Hips']]
        row=[]
        for q in ts:
            k=min(max(0,f+int(q*120)),len(P)-1);im=np.full((H,W,3),24,np.uint8);X=(P[k]-o)@d*60+W/2-8;Y=H-8-(P[k,:,1]-g)*68;Z=(P[k]-o)@nrm
            for j,p in enumerate(b.par):
                if p<0:continue
                c=(90,170,255) if b.names[j].startswith(('Left','LHip','LTh')) or 'Left' in b.names[j] else (255,190,90) if 'R' in b.names[j][:6] and b.names[j][0] in'RE' else (230,230,230)
                cv2.line(im,(int(X[p]),int(Y[p])),(int(X[j]),int(Y[j])),c,2,cv2.LINE_AA)
            cv2.putText(im,f'{q:+.2f}',(3,11),0,.33,(150,150,150),1);row.append(im)
        r=np.hstack(row);cv2.putText(r,f'{n} {t} {side}',(40,24),0,.42,(90,255,120),1);rows.append(r)
    cv2.imwrite(fn,np.vstack(rows))
if __name__=='__main__':
    sheet([('13_17',1.98,'PR'),('13_17',17.38,'PR'),('14_01',19.35,'PR'),('14_01',23.7,'PR'),('14_01',24.31,'PL'),('14_01',37.42,'PR'),('14_02',8.37,'PR'),('14_02',16.58,'PL'),('14_02',37.22,'PR'),('14_03',20.74,'PR'),('14_03',25.35,'PR'),('14_03',29.82,'PR')],'s1.png')
    sheet([('141_14',.95,'PR'),('141_14',1.34,'PL'),('141_14',1.64,'PR'),('143_23',1.9,'PL'),('143_23',2.63,'PR'),('17_10',18.08,'PR'),('79_08',2.06,'PL'),('79_08',2.62,'PR'),('80_10',4.82,'PL'),('80_10',5.12,'PL'),('15_13',18.98,'PR'),('13_17',20.61,'PR')],'s2.png')
    sheet([('135_04',3.12,'KR'),('135_04',4.86,'KL'),('135_07',.99,'KR'),('135_07',3.68,'KL'),('135_11',5.09,'KR'),('135_11',10.93,'KL'),('141_14',2.14,'KR'),('141_14',2.98,'KL'),('143_24',2.44,'KL'),('143_24',5.17,'KR'),('113_13',8.25,'KR'),('135_01',31.36,'KR')],'s3.png',np.linspace(-.7,.8,11))
