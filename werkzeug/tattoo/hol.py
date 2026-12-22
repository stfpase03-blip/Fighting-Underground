import json,re,os,time
from such import get
B='https://www.oldbookillustrations.com';info={}
for n in "use-dental-mirror skull-crossbones jang-buzzed-over lion-in-love tigers leopard-wolf stellers-sea-eagle spotted-eagle harpy-eagle snowy-owl-gould victim-feather destruction-indiaman cutting-away-masts satan-pain labyrinth-many-round besieged-house-ghost pale-horse rosa-centifolia rose-anemone-clematis sebastien-gryphe geolycosa-fatifera battles longsword-bascinet-surcoat body-death wolf-mastiff whipped-up-snakes album-galerie-39 stately-raven hear-ancients-word almighty-power knight-wood stallion-reared-up pinnoctopus-cordiformis".split():
    h=(get(f'{B}/illustrations/{n}/',2) or b'').decode('utf8','ignore')
    r=re.findall(r"/site/assets/high-res/[^']+?-(\d+)\.jpg",h);L=re.findall(r"(/site/assets/high-res/[^']+?-\d+\.jpg)",h)
    if not L:print('fehlt',n);continue
    p=sorted(L,key=lambda x:abs(int(re.search(r'-(\d+)\.jpg',x)[1])-1600))[0]
    a=re.search(r'"author":\s*\{[^}]*"name":"([^"]*)"',h);t=re.sub(r'<[^>]*>',' ',h);ci=re.search(r'\{\{cite web[^}]*author=([^|]*)\|[^}]*year=([^|]*)',t)
    info[n]=dict(kuenstler=ci[1].strip() if ci else '',jahr=ci[2].strip() if ci else '',url=f'{B}/illustrations/{n}/')
    open(f'o/{n}.jpg','wb').write(get(B+p));time.sleep(.3)
for f,I in dict(c=[27,37,46,48,54,18,31],e=[29,36,52,28,37],i=[2,5,10,12,15,30,53,46,25,23,0,8]).items():
    d=json.load(open(f'q/{f}.json'))
    for i in I:
        x=d[i];k=f'cma_{f}{i}';open(f'o/{k}.jpg','wb').write(get(x['pr']));info[k]=dict(titel=x['t'],kuenstler=x['c'],jahr=x['d'],url=x['src'])
json.dump(info,open('info.json','w'),indent=0,ensure_ascii=False)
for k,v in info.items():print(k,'|',v.get('titel',''),'|',v['kuenstler'],'|',v['jahr'])
