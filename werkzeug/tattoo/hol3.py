import json,re,time
from such import get
B='https://www.oldbookillustrations.com';info=json.load(open('info.json'))
R={f:json.load(open(f'q/{f}.json')) for f in('r1','r2','r3','r4')}
W=dict(r1=[0,1,2,7,17,18,23,24,27,32,36,38,39,48,50,55,63,64,69,70,72,73,75],r2=[0,1,2,3,5,7,8,10,12,14,15,17,18,19,20,22,23,24,30,33,35,37,38,39,40,42,43,44,47,50,51,52,54,55,56,57,59,60],
 r3=[10,12,19,20,21,22,31,32,33,35,38,41,46,51],r4=[0,1,3,8,13,14,15,19,21,24,25,26,27,29,30,31,32,33,43,44,45,46,48,49,50,51,57,60,61,63,64,67,72,75,78,80,87,88,89,90,91,92,94])
ok=[]
for f,I in W.items():
    for i in I:
        n=R[f][i];h=(get(f'{B}/illustrations/{n}/',1) or b'').decode('utf8','ignore');L=re.findall(r"(/site/assets/high-res/[^']+?-\d+\.jpg)",h)
        if L:p=sorted(L,key=lambda x:abs(int(re.search(r'-(\d+)\.jpg',x)[1])-1600))[0]
        else:
            m=re.search(r"/site/assets/files/\d+/"+re.escape(n)+r"\.\w+",h)
            if not m:print('-',n);continue
            p=m[0]
        t=re.sub(r'<[^>]*>',' ',h);ci=re.search(r'\{\{cite web[^}]*author=([^|]*)\|[^}]*year=([^|]*)',t);b=get(B+p,2)
        if not b:continue
        info[n]=dict(kuenstler=ci[1].strip() if ci else '',jahr=ci[2].strip() if ci else '',url=f'{B}/illustrations/{n}/');open(f'o/{n}.jpg','wb').write(b);ok.append(n);time.sleep(.15)
for f,I in dict(v1=[0,1,2,3,6,14,15,21,26,28,30,37,38,39,48,50,52],v2=[2,19,23,28,36],v3=[3,7,12,19,28,36,40,43,50,52,54,55,58,59,62,70,72]).items():
    d=json.load(open(f'q/{f}.json'))
    for i in I:
        x=d[i];k=f'cma_{f}_{i}';b=get(x['pr'],3)
        if b:open(f'o/{k}.jpg','wb').write(b);info[k]=dict(titel=x['t'],kuenstler=x['c'],jahr=x['d'],url=x['src']);ok.append(k)
json.dump(info,open('info.json','w'),indent=0,ensure_ascii=False);json.dump(ok,open('neu3.json','w'));print(len(ok))
for n in ok:
    y=re.findall(r'1[89]\d\d',info[n]['jahr'] or '')
    if y and int(y[-1])>1905 and not n.startswith('cma'):print(n,'|',info[n]['kuenstler'],'|',info[n]['jahr'])
