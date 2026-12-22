import sys,json,urllib.parse,cv2,numpy as np,time
from such import get
def suche(q,n=8,typ=None):
    a=dict(q=q,cc0=1,has_image=1,limit=n,fields='id,title,creation_date,creators,type,images,url,share_license_status')
    if typ:a['type']=typ
    d=json.loads(get('https://openaccess-api.clevelandart.org/api/artworks/?'+urllib.parse.urlencode(a)) or '{"data":[]}')['data']
    return [dict(t=x['title'],d=x.get('creation_date'),c=(x['creators'] or [{}])[0].get('description',''),web=x['images']['web']['url'],pr=(x['images'].get('print') or x['images']['web'])['url'],w=int((x['images'].get('print') or x['images']['web'])['width']),src=x['url'],lic='CC0') for x in d if x.get('images') and x['images'].get('web')]
name=sys.argv[1];rows=[];alle=[]
for q in sys.argv[2:]:
    q,_,typ=q.partition('|');row=[]
    for x in suche(q,9,typ or None):
        b=get(x['web'],2);im=cv2.imdecode(np.frombuffer(b,np.uint8),1) if b else None;c=np.full((250,230,3),255,np.uint8)
        if im is not None:
            s=min(226/im.shape[1],230/im.shape[0]);im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c[:im.shape[0],:im.shape[1]]=im
        cv2.putText(c,f"{len(alle)} {x['w']}",(2,246),0,.5,(0,0,200),1);row.append(c);alle.append(x)
    while len(row)<9:row.append(np.full((250,230,3),230,np.uint8))
    rows.append(np.hstack(row[:9]))
cv2.imwrite(f'q/{name}.jpg',np.vstack(rows));json.dump(alle,open(f'q/{name}.json','w'))
