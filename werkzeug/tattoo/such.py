import sys,json,urllib.request,urllib.parse,os,cv2,numpy as np,time
UA={'User-Agent':'FightingUndergroundTattoo/1.0 (https://github.com/stfpase03-blip/Fighting-Underground)'}
def get(u,n=4):
    for i in range(n):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read()
        except Exception as e:
            err=e;time.sleep(8+15*i)
    print('FEHLER',err,u[:90]);return None
def suche(q,n=8):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=n,prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=330))
    d=json.loads(get(u) or '{}');P=sorted(d.get('query',{}).get('pages',{}).values(),key=lambda p:p['index']);o=[]
    for p in P:
        i=p['imageinfo'][0];m=i.get('extmetadata',{});o.append(dict(t=p['title'],w=i['width'],h=i['height'],url=i['url'],thumb=i.get('thumburl'),lic=m.get('LicenseShortName',{}).get('value','?'),src=i['descriptionurl']))
    return o
if __name__=='__main__':
    name=sys.argv[1];Q=sys.argv[2:];rows=[];alle=[]
    for q in Q:
        r=suche(q);row=[]
        for x in r:
            b=get(x['thumb'],2) if x['thumb'] else None;time.sleep(.9)
            im=cv2.imdecode(np.frombuffer(b,np.uint8),1) if b else None
            c=np.full((250,230,3),255,np.uint8)
            if im is not None:
                s=min(226/im.shape[1],215/im.shape[0]);im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c[:im.shape[0],:im.shape[1]]=im
            cv2.putText(c,f"{len(alle)} {x['lic'][:16]} {x['w']}",(2,240),0,.42,(0,0,200),1);row.append(c);alle.append(x)
        while len(row)<8:row.append(np.full((250,230,3),230,np.uint8))
        rows.append(np.hstack(row[:8]))
    cv2.imwrite(f'q/{name}.jpg',np.vstack(rows));json.dump(alle,open(f'q/{name}.json','w'))
