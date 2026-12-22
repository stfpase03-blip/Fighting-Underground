from extra import *
import json
N=None
T=[# Schlüssel, Name, Gruppe, Quelle, Ausschnitt, Art, Zusatz
('windhund','Windhund','Tiere','greyhound-profile',(.05,.08,.92,.84),'W'),
('hirsch','Hirsch','Tiere','wapiti-deer-wolf',(.16,.0,.80,.92),'S'),
('baer','Bär','Tiere','brown-bear',(.14,.12,.86,.90),'W'),
('nashorn','Nashorn','Tiere','rhinoceros-meunier',(.08,.10,.93,.86),'W'),
('boa','Boa','Schlangen und Echsen','boa-constrictor',N,'F'),
('python','Python','Schlangen und Echsen','natal-rock-python',(.05,.03,.97,.85),'W'),
('kaiman','Kaiman mit Schlange','Schlangen und Echsen','spectacled-caiman',(.03,.02,.97,.93),'W'),
('krokodil','Krokodil','Schlangen und Echsen','saltwater-crocodile',(.0,.05,1,.80),'W'),
('chamaeleon','Chamäleon','Schlangen und Echsen','chameleon-ryley',(.05,.05,.92,.95),'W'),
('basilisk','Basilisk','Schlangen und Echsen','common-basilisk',N,'F'),
('hai','Hammerhai','Meer','hammerhead-shark',(.03,.03,.97,.60),'W'),
('haimaul','Haimaul','Meer','threw-himself-water',(.05,.18,.95,.96),'S'),
('oktopus','Oktopus','Meer','octopus',(.0,.02,1,.87),'W'),
('kalmar','Kalmar','Meer','clubhook-squid',(.17,.0,.60,.88),'F'),
('riesenkalmar','Riesenkrake am Fenster','Meer','squid-colossal',(.04,.03,.96,.97),'S'),
('krabbe','Krabbe','Meer','crab',(.02,.02,.98,.86),'W'),
('krebs','Taschenkrebs','Meer','homalaspis-plana',(.02,.02,.98,.93),'F'),
('schwertfisch','Schwertfisch','Meer','swordfish',(.0,.02,1,.72),'W'),
('sturmschiff','Schiff im Sturm','Meer','cma_n4_3',(.04,.12,.95,.96),'S'),
('ohreule','Ohreule','Vögel','scops-owl',(.10,.07,.95,.86),'S'),
('kauz','Steinkauz','Vögel','little-owl',(.12,.06,.92,.80),'G'),
('kraehe','Krähe','Vögel','rook',(.05,.1,1,.88),'W'),
('elster','Elster','Vögel','magpie',(.0,.05,1,.95),'W'),
('haeher','Häher im Flug','Vögel','jay',(.06,.08,.97,.78),'F'),
('seeadler','Seeadler','Vögel','stellers-sea-eagle',(.08,.08,.96,.80),'G'),
('pfau','Pfau','Vögel','indian-peacock',N,'F'),
('fasan','Goldfasan','Vögel','golden-pheasant',(.02,.02,.98,.93),'W'),
('phoenix','Phönix','Vögel','cma_n3_78',(.15,.13,.85,.92),'P'),
('bulldogge','Bulldogge','Tiere','beautiful-monster',(.28,.22,.80,.82),'S'),
('affe','Affen','Tiere','lion-tailed-macaque',(.05,.10,.95,.95),'S'),
('mandrill','Mandrill','Tiere','mandrillus-sphinx-sketch',(.18,.08,.95,.88),'S'),
('luchs','Luchs','Tiere','canada-lynx',(.1,.0,1,.88),'W'),
('gepard','Gepard','Tiere','cheetah',(.0,.02,1,.82),'W'),
('panther','Schwarzer Panther','Tiere','leopard-wolf',(.13,.28,.56,.92),'S'),
('kroete','Kröte','Tiere','suriname-toad',(.02,.05,1,.92),'S'),
('fledermaus','Fledermaus','Tiere','bat',(.03,.06,.97,.78),'S'),
('schmetterling','Schwalbenschwanz','Tiere','swallowtail',(.0,.0,1,.90),'W'),
('blaufalter','Blauer Falter','Tiere','blue-mountain-swallowtail',(.05,.26,.80,.875),'F'),
('katzen','Katzen mit Schädel','Tod','tailpiece-cats-skull',N,'W'),
('dino','Dino-Skelett','Tod','hadrosaurus',(.0,.0,1,.93),'W'),
('pirat','Piraten-Schädel','Tod','validated-sultana',(.24,.15,.98,.76),'Sultan'),
('hexe','Hexe','Tod','witch-elders',(.02,.02,.98,.98),'S'),
('todesengel','Todesengel','Tod','death-firstborn',(.05,.05,.97,.97),'S'),
('todgraf','Tod und Ritter','Tod','cma_n4_4',(.04,.10,.95,.96),'S'),
('auge','Dunkles Gesicht','Tod','cma_n4_48',(.12,.22,.95,.98),'S'),
('wikinger','Wikingerschiff','Krieger','iron-keel',(.03,.05,.97,.97),'S'),
('siegfried','Schwertkämpfer','Krieger','nothung-sword',(.08,.03,.97,.97),'S'),
('ritter','Ritter','Krieger','bascinet-jupon',(.05,.05,.9,.95),'W'),
('boxer','Boxer','Krieger','on-guard-boxer',(.02,.0,.95,.86),'W'),
('fechter','Fechter','Krieger','fencing-master',(.05,.0,1,.95),'W'),
('helm1','Ritterhelm','Krieger','cma_n3_33',(.12,.05,.88,.98),'G'),
('helm2','Maskenhelm','Krieger','cma_n3_36',(.10,.10,.90,.95),'G'),
('sparta','Griechischer Helm','Krieger','cma_n3_39',(.12,.05,.88,.97),'G'),
('samurai','Himmelswächter','Japan','cma_n4_16',(.15,.02,.85,.94),'G'),
('drachenflug','Flugdrache','Himmel und Hölle','caverns-creeping-reptiles',(.03,.02,.97,.97),'S'),
('sturz','Engelssturz','Himmel und Hölle','almighty-power',(.04,.03,.96,.97),'S'),
('monster','Ungeheuer','Himmel und Hölle','dreamt-it',(.0,.0,1,1),'W'),
('kreuz','Kreuz','Himmel und Hölle','cma_n3_46',(.08,.05,.86,.99),'G'),
('christus','Christus','Himmel und Hölle','cma_n3_47',(.08,.03,.95,.95),'G'),
('sonne','Sonnenfinsternis','Symbole','eclipse-sun',(.12,.03,.90,.92),'Sonne'),
('shiva','Shiva','Statuen','cma_n3_15',(.07,.08,.93,.97),'G'),
('ganesha','Ganesha','Statuen','cma_n3_11',(.12,.08,.90,.95),'G'),
('ganesha2','Ganesha stehend','Statuen','cma_n3_9',(.08,.05,.92,.95),'G'),
('guanyin','Guanyin','Statuen','cma_n3_25',(.05,.02,.95,.98),'G'),
('tara','Tara','Statuen','cma_n3_30',(.18,.12,.82,.95),'G'),
('pavian','Ägyptischer Pavian','Statuen','cma_n3_5',(.08,.05,.95,.98),'G'),
('mithras','Lockenkopf','Statuen','cma_n6_35',(.12,.12,.85,.95),'G'),
('steinloewe','Steinlöwe','Statuen','cma_n4_56',(.03,.08,.95,.99),'G'),
('fudog','Wächterlöwe','Japan','cma_n4_60',(.20,.12,.95,.95),'G'),
('fluegelloewe','Flügellöwe','Statuen','cma_n4_58',(.05,.12,.95,.88),'G'),
('amulett','Amulett','Ornament','cma_n4_34',(.10,.15,.92,.92),'G'),
('sitztiger','Sitzender Tiger','Japan','cma_n6_5',(.02,.44,.95,.92),'W2'),
('lotus','Lotus','Japan','cma_n6_23',(.12,.12,.90,.92),'W2'),
('lilie','Lilie','Blumen','lilium-brownii',N,'F'),
('magnolie','Magnolie','Blumen','magnolia-campbellii',(.0,.0,1,.97),'F'),
('passion','Passionsblume','Blumen','giant-granadilla',(.05,.03,.95,.90),'F'),
('iris','Schwertlilie','Blumen','iris-florist',(.05,.095,.92,.93),'W'),
('nelke','Nelke','Blumen','french-marygold',(.05,.055,.92,.88),'W'),
('kaiserkrone','Kaiserkrone','Blumen','crown-imperial-florist',(.05,.07,.92,.88),'W'),
('weisselilie','Weiße Lilien','Blumen','white-lily',(.05,.02,.95,.88),'S'),
('rotelilie','Feuerlilie','Blumen','wood-lily',(.1,.08,.92,.9),'F'),
('wildrose','Wildrose','Blumen','kamchatka-rose',(.08,.04,1,.86),'F'),
('dahlie','Dahlie','Blumen','dahlia',(.0,.0,1,.82),'W'),
('pfingstrose','Pfingstrose','Blumen','cma_n3_73',(.05,.03,.95,.95),'F2'),
('mohn','Mohnstrauß','Blumen','cma_n3_72',(.05,.03,.95,.95),'F2'),
('teerose','Japanische Rose','Blumen','cma_n3_74',(.08,.08,.92,.92),'Sf'),
('kaktus','Kaktus','Blumen','melon-cactus',(.02,.0,1,.87),'W'),
('orchidee','Orchidee','Blumen','paphiopedilum-lowii',(.0,.03,1,.88),'F'),
('kachel','Orientalisch','Ornament','oval-tile',(.05,.05,.95,.95),'K'),
]
def mach1(e):
    k,n,g,q,c,a=e;i=lade(q,c);h,w=i.shape[:2]
    if a=='W':K=weiss(i,.15,.86);_l,cc,st,_c=cv2.connectedComponentsWithStats((K>.25).astype(np.uint8));  # winzige lose Flecken weg
    if a=='W':
        klein=np.isin(cc,np.where(st[:,4]<14)[0])&(K>0);K[klein]*=.4;aus(K,k)
    elif a=='W2':
        L=cv2.GaussianBlur(lum(i),(0,0),.8);B=cv2.GaussianBlur(cv2.dilate(L,np.ones((31,31))),(0,0),40);K=np.clip((.90-L/B)/.45,0,1)**1.05;aus(rand(K,.12,.18,.75),k)
    elif a in('F','F2'):
        L=lum(i);
        if a=='F2':B=np.array([np.percentile(i[...,z],93) for z in range(3)],np.float32);i=np.clip(i.astype(np.float32)/B*255,0,255).astype(np.uint8);L=lum(i)
        K=np.clip((.93-L)/.75,0,1)**1.05;m=(poly(i.shape,[(.41,0),(.80,0),(.86,.2),(1,.2),(1,1),(0,1),(0,.2),(.41,.16)],.01) if k=='krebs' else poly(i.shape,[(.2,0),(.8,0),(.74,.5),(.98,.72),(.62,1),(.45,1),(.02,.8),(.02,.68),(.28,.5)],.02) if k=='kalmar' else 1)*sm(.05 if a=='F' else .10,.14 if a=='F' else .2,1-i.min(2).astype(np.float32)/255);aus(np.maximum(K,m*.12),k,farbe=1-(1-tinte_farbe(i,K,K,.85))*m[...,None])
    elif a=='G':
        FG={'helm3':[[(.2,.2),(.8,.2),(.85,.6),(.7,.9),(.25,.9),(.15,.5)]]}.get(k);BG={'pferd':[[(0,.60),(.24,.60),(.27,.93),(0,.93)],[(.36,.70),(.62,.70),(.62,.90),(.36,.90)]],'helm3':[[(0,0),(.1,0),(.05,.3),(0,.4)]]}.get(k)
        m=grab(i,(.02,.02,.98,.98),8,fg=FG,bg=BG);aus(foto(i,m,1.15,um=1.,clahe=2.6),k)
    elif a=='P':
        L=cv2.GaussianBlur(lum(i),(0,0),1.5);m=sm(.36,.44,L);aus(foto(i,m,1.0,um=1.4,clahe=3),k)
    elif a=='Sf':
        L=lum(i);K=np.clip((.85-L)/.7,0,1);r=rand(np.ones_like(K),.12,.2,.8);aus(K*r,k,farbe=1-(1-tinte_farbe(i,K,np.ones_like(K)*.6,.8))*r[...,None])
    elif a=='S':
        L=lum(i);v=np.percentile(L,96);u=np.percentile(L,3);K=np.clip((v*.97-L)/(v*.97-u),0,1);K=np.clip(K+.4*(K-cv2.GaussianBlur(K,(0,0),8)),0,1);aus(rand(K,.13,.22,.8),k)
    elif a=='Sultan':
        K=weiss(i,.15,.86);L=lum(i);m=poly(i.shape,[(.28,.13),(.5,.0),(.75,.02),(.95,.22),(.99,.42),(.93,.62),(.80,.80),(.62,.93),(.45,.88),(.30,.66),(.12,.99),(.0,.97),(.10,.6),(.18,.3)],.02);aus(np.clip((.9-L)/.75,0,1)*m,k)
    elif a=='Sonne':
        L=lum(i);y,x=np.mgrid[0:h,0:w].astype(np.float32);d=np.hypot(x-w*.5,y-h*.5)/h;K=np.clip(1.02-L*1.35,0,1);cy=None;aus(rand(K,.2,.25,1),k)
    elif a=='K':
        L=lum(i);y,x=np.mgrid[0:h,0:w].astype(np.float32);K=np.clip((.88-L)/.62,0,1);m=(1-sm(.03,.07,1-0*L))*0+1;hell=cv2.GaussianBlur((L<.9).astype(np.float32),(0,0),6);aus(K*np.clip(hell*3,0,1),k)
if __name__=='__main__':
    import sys;w=sys.argv[1:]
    for e in T:
        if w and e[0] not in w:continue
        try:mach1(e)
        except Exception as x:print('FEHLER',e[0],x)
    C=[];SK=np.array([150,185,217],np.float32)
    for e in T:
        i=cv2.imread(f'm/{e[0]}.png')
        if i is None:continue
        s=min(196/i.shape[1],200/i.shape[0]);i=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c=np.full((220,200,3),255,np.uint8);c[:i.shape[0],:i.shape[1]]=i;c=(c/255*SK).astype(np.uint8);cv2.putText(c,e[0],(2,216),0,.45,(0,0,120),1);C.append(c)
    while len(C)%12:C.append(np.zeros((220,200,3),np.uint8))
    cv2.imwrite('q/mm.jpg',np.vstack([np.hstack(C[i:i+12]) for i in range(0,len(C),12)]))
