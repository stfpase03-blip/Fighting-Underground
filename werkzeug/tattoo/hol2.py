import json,re,time,sys
from such import get
B='https://www.oldbookillustrations.com';info=json.load(open('info.json'))
N="""greyhound-profile wapiti-deer-wolf brown-bear rhinoceros-meunier boa-constrictor natal-rock-python spectacled-caiman hammerhead-shark scops-owl little-owl rook magpie jay threw-himself-water crab homalaspis-plana chameleon-ryley common-basilisk saltwater-crocodile beautiful-monster lion-tailed-macaque mandrillus-sphinx-sketch hadrosaurus canada-lynx cheetah faster-sister iron-keel caverns-creeping-reptiles witch-elders nothung-sword clad-warlike-gear bird-greatest death-firstborn fencing-master bascinet-jupon coat-of-arms diving-gear on-guard-boxer head-gear hallstatt-skeleton tournament-head-gear victorious-lion lilium-brownii magnolia-campbellii magnolia-hodgsonii giant-granadilla iris-florist french-marygold crown-imperial-florist white-lily wood-lily iris-susiana-redoute rosa-stylosa-1 kamchatka-rose indian-peacock golden-pheasant oval-tile doorway-entrance-corps scroll-book-5 eclipse-sun water-lemon paphiopedilum-lowii echinocereus-berlandieri witchs-head headpiece-bat bat flying-foxes squid-colossal clubhook-squid swordfish american-water-turtles suriname-toad tailpiece-cats-skull death melon-cactus hand-glory morning-star evil-star two-headed dreamt-it validated-sultana elfinland-wud-1 almighty-power umbrella-squid sunflower opium-poppy tulip dahlia wild-boar wild-boar-brehm grandville-lion hermit-devil half-title-skeleton raven-frontispiece enormous-dragon scaly-dragonfish great-serpent octopus octopus-vulgaris emperor-butterfly swallowtail blue-mountain-swallowtail cauldron gryphon phoenix""".split()
ok=[]
for n in N:
    h=(get(f'{B}/illustrations/{n}/',1) or b'').decode('utf8','ignore');L=re.findall(r"(/site/assets/high-res/[^']+?-\d+\.jpg)",h)
    if not L:continue
    p=sorted(L,key=lambda x:abs(int(re.search(r'-(\d+)\.jpg',x)[1])-1600))[0];t=re.sub(r'<[^>]*>',' ',h);ci=re.search(r'\{\{cite web[^}]*author=([^|]*)\|[^}]*year=([^|]*)',t);b=get(B+p,2)
    if not b:continue
    info[n]=dict(kuenstler=ci[1].strip() if ci else '',jahr=ci[2].strip() if ci else '',url=f'{B}/illustrations/{n}/');open(f'o/{n}.jpg','wb').write(b);ok.append(n);time.sleep(.2)
for f,I in dict(n3=[5,9,11,15,25,33,36,37,39,41,46,47,72,73,74,78,30,17],n4=[3,4,16,28,30,34,44,45,48,49,56,58,60,64,24,19],n6=[5,23,35,14]).items():
    d=json.load(open(f'q/{f}.json'))
    for i in I:
        x=d[i];k=f'cma_{f}_{i}';b=get(x['pr'],3)
        if b:open(f'o/{k}.jpg','wb').write(b);info[k]=dict(titel=x['t'],kuenstler=x['c'],jahr=x['d'],url=x['src']);ok.append(k)
json.dump(info,open('info.json','w'),indent=0,ensure_ascii=False);json.dump(ok,open('neu.json','w'));print(len(ok));print([n for n in N if n not in ok])
for n in ok:
    j=info[n]['jahr'];y=re.findall(r'1[89]\d\d',j)
    if y and int(y[-1])>1905 and not n.startswith('cma'):print(n,info[n]['kuenstler'],j)
