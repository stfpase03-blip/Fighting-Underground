import sys,re,json,cv2,numpy as np,time
from such import get
B='https://www.oldbookillustrations.com'
name=sys.argv[1];C=[];alle=[]
seen=set()
for a in sys.argv[2:]:
    n=int(a.split(':')[1]) if ':' in a else 12;tag=a.split(':')[0];b=get(f'{B}/illustrations/tag/{tag}/',2)
    if not b:continue
    h=b.decode('utf8','ignore');k=0
    for m in re.finditer(r"/site/assets/files/(\d+)/([\w-]+)\.\d+x\d+\.jpg",h):
        if m[2] in seen or k>=n:continue
        seen.add(m[2]);k+=1
        d=get(B+m[0],1);im=cv2.imdecode(np.frombuffer(d,np.uint8),1) if d else None
        if im is None:continue
        c=np.full((190,190,3),255,np.uint8);s=min(188/im.shape[1],172/im.shape[0]);im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c[:im.shape[0],:im.shape[1]]=im
        cv2.putText(c,f"{len(alle)} {m[2][:20]}",(2,187),0,.42,(0,0,200),1);C.append(c);alle.append(m[2]);time.sleep(.12)
    time.sleep(.3)
while len(C)%12:C.append(np.full((190,190,3),230,np.uint8))
cv2.imwrite(f'q/{name}.jpg',np.vstack([np.hstack(C[i:i+12]) for i in range(0,len(C),12)]));json.dump(alle,open(f'q/{name}.json','w'));print(len(alle))
