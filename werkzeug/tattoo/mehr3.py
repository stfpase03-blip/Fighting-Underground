import mehr
from mehr import *
N=None
T3=[
('geryon','Geryon','Himmel und Hölle','new-terror',(.03,.12,.97,.95),'S'),
('excalibur','Excalibur','Krieger','excalibur',(.02,.08,.98,.95),'W'),
('zauberin','Zauberin','Krieger','morgan-le-fay',(.04,.04,.96,.96),'S'),
('quijote','Don Quijote','Krieger','don-quixote',(.02,.13,.98,.99),'W'),
('lanze','Reiter mit Lanze','Krieger','flocks-sheep',(.03,.13,.97,.95),'W'),
('mumie','Mumie','Tod','bolivian-mummy',(.07,.02,.60,.94),'W'),
('abu','Abu Simbel','Ägypten','great-temple-abu-simbel',(.13,.03,.75,.88),'S'),
('kapitaen','Piratenkapitän','Krieger','kidd-adventure-galley',(.17,.13,.72,.75),'Sf'),
('planke','Über die Planke','Meer','walking-plank',(.03,.05,.97,.75),'S'),
('galeone','Galeone','Meer','attack-galeon',(.03,.02,.97,.80),'S'),
('riese','Schwarzer Riese','Krieger','giant-strength',(.03,.03,.97,.98),'S'),
('wurzelhexe','Hexe im Baum','Tod','tree-mine',(.03,.02,.97,.90),'S'),
('kutte','Mann in der Kutte','Tod','suitable-present',(.17,.10,.80,.70),'S'),
('wal','Wal-Flosse','Meer','dive-life',(.03,.03,.97,.97),'S'),
('leuchtturm','Leuchtturm im Sturm','Meer','eddystone-waves',(.04,.03,.96,.97),'S'),
('turm2','Alter Leuchtturm','Meer','eddystone-lighthouse',(.10,.0,.95,.90),'W'),
('blitzreiter','Reiter im Gewitter','Krieger','lightnings-flash',N,'W'),
('sturmengel','Engel im Sturm','Himmel und Hölle','how-near',(.03,.03,.97,.95),'S'),
('gerfalke','Gerfalke','Vögel','gyrfalcon',(.05,.05,.95,.90),'S'),
('baumfalke','Baumfalke','Vögel','eurasian-hobby',(.03,.10,.90,.90),'S'),
('weissfalke','Weißer Falke','Vögel','greenland-gyrfalcon',(.12,.05,.92,.85),'S'),
('schwalben','Schwalben','Vögel','white-bellied-swallow',(.05,.03,.95,.92),'F'),
('purpurreiher','Purpurreiher','Vögel','purple-heron',(.05,.03,.95,.95),'F'),
('reiher','Reiher mit Aal','Vögel','common-heron',N,'W'),
('greifritt','Ritt auf dem Geier','Vögel','riding-vultures',N,'W'),
('kondor','Kondor','Vögel','condor',(.02,.02,.98,.86),'W'),
('flamingo','Flamingo','Vögel','greater-flamingo',(.05,.08,.93,.97),'F'),
('fregatt','Fregattvogel','Vögel','lesser-frigatebird',(.08,.03,.95,.97),'F'),
('rotkehl','Rotkehl-Vogel','Vögel','red-ruffed-fruitcrow',(.08,.05,.92,.93),'F'),
('kotinga','Purpurvogel','Vögel','pompadour-cotinga',(.10,.03,.95,.90),'F'),
('blauvogel','Blauer Vogel','Vögel','swallow-tanager',(.08,.03,.95,.92),'F'),
('meise','Meise mit Blüte','Vögel','black-capped-chickadee',(.10,.10,.90,.93),'F2'),
('fliegenschnaepper','Vogel mit Blüten','Vögel','flycatcher',(.03,.03,.95,.89),'F'),
('leierschwanz','Leierschwanz','Vögel','superb-lyrebird',(.05,.05,.95,.98),'F'),
('star','Star','Vögel','starling-bewick',N,'W'),
('keiler','Keiler','Tiere','fox-boar',(.03,.30,.97,.97),'S'),
('ziegenbock','Bergziege','Tiere','thar-goat-wolf',(.10,.05,.80,.95),'S'),
('widder','Widder','Tiere','ram-portrait',(.08,.02,.92,.90),'W'),
('kudu','Kudu','Tiere','kudu',(.10,.25,.95,.92),'S'),
('ziegenkampf','Bock auf dem Felsen','Tiere','goat-lion',(.05,.12,.95,.85),'S'),
('wolfkutte','Wolf in der Kutte','Tiere','wolf-lamb',(.45,.05,.97,.85),'S'),
('pferdekopf','Pferdekopf','Tiere','horse-profile',(.05,.02,.95,.82),'W'),
('zebra','Zebras','Tiere','zebras',(.03,.35,.97,.97),'S'),
('rappe','Wilder Rappe','Tiere','horse-elephant',(.0,.02,1,.92),'W'),
('giraffe','Giraffe','Tiere','giraffe-savannah',(.10,.05,.97,.96),'F'),
('nilpferd','Nilpferde','Tiere','hippopotamus',(.02,.05,.97,.97),'S'),
('walross','Walross','Meer','walrus',(.0,.05,1,.84),'W'),
('flugechse','Flugechse','Schlangen und Echsen','flying-lizard',(.02,.02,.97,.85),'W'),
('gecko','Gecko','Schlangen und Echsen','gecko',(.02,.02,.97,.80),'W'),
('leguan','Leguan','Schlangen und Echsen','iguana',(.02,.02,.98,.90),'W'),
('stachel','Stachelschwein','Tiere','porcupine',(.03,.03,.97,.97),'S'),
('zikade','Bunte Zikade','Tiere','tacua-speciosa',(.03,.08,.97,.86),'F'),
('zikaden','Zikaden','Tiere','cicada',(.02,.0,.98,.84),'W'),
('falterblume','Falter auf Kamelie','Blumen','ornithoptera-priamus',(.02,.04,.98,.97),'F'),
('burg','Märchenburg','Symbole','castle-golden-pillars',(.05,.04,.95,.95),'S'),
('sternschnuppen','Sternschnuppen','Symbole','november-meteors',(.04,.03,.96,.92),'S'),
('saturn','Saturn','Symbole','planet-saturn',(.02,.08,.98,.90),'S'),
('eiche','Alte Eiche','Symbole','cowthorpe-oak',(.02,.02,.98,.92),'S'),
('eiche2','Große Eiche','Symbole','beggars-oak',(.02,.02,.98,.92),'S'),
('eiche3','Knorriger Baum','Symbole','king-oak-windsor',(.03,.03,.97,.97),'S'),
('schnecke','Schnecke im Rahmen','Ornament','natures-course',(.0,.0,1,.82),'W'),
('skelettherr','Skelett mit Hut','Tod','spectre-tappington',(.38,.30,1,.98),'W'),
('gespenst','Gespenst','Tod','ghost',(.05,.05,.95,.97),'W'),
('kachel2','Rosette','Ornament','designs-1861-24',(.18,.03,.85,.95),'F2'),
('kachel3','Maurische Kachel','Ornament','designs-1861-8',(.02,.02,.98,.98),'S'),
('gitter','Sternengitter','Ornament','pavement-dressing-room-sultana',(.07,.07,.93,.93),'W'),
('ranken','Blüten-Ornament','Ornament','leaves-fleurons',(.05,.02,.95,.92),'F2'),
('schwaene','Schwäne','Vögel','canto-three',N,'W'),
('federn','Feder und Pinsel','Symbole','quill-pencil',(.08,.05,.92,.90),'W'),
('satyr','Satyr','Himmel und Hölle','satyr-rams-head',(.05,.18,.90,.82),'W'),
('tierkopf','Tierkopf-Medaillon','Ornament','tailpiece-animal-head',(.05,.08,.95,.92),'W'),
('kobold','Kobold','Himmel und Hölle','tailpiece-fuchs-9',(.10,.12,.90,.80),'W'),
('gesichter','Zwei Gesichter','Statuen','tailpiece-fuchs-8',(.08,.12,.92,.90),'W'),
('zierde1','Zierde Akanthus','Ornament','scroll-book-22',(.17,.12,.83,.88),'I'),
('zierde2','Zierde Adler','Ornament','scroll-book-9',(.22,.03,.78,.70),'I'),
('zierde3','Zierde Palmette','Ornament','scroll-book-27',(.32,.05,.70,.75),'I'),
('medaillon','Medaillon Paar','Ornament','tailpiece-queen-bee',(.05,.08,.95,.92),'W'),
('schlange','Schlange im Rahmen','Schlangen und Echsen','serpent',(.02,.0,.98,.97),'W'),
('narrenschiff','Narr im Boot','Himmel und Hölle','lament',(.02,.0,.98,.97),'W'),
('kobold2','Tanzender Kobold','Himmel und Hölle','woe-unto-you',(.02,.0,.98,.97),'W'),
('drachenei','Drache im Rahmen','Himmel und Hölle','jolly-god',(.02,.0,.98,.97),'W'),
('narr','Narr mit Bogen','Himmel und Hölle','fulsome-idiot',(.02,.02,.98,.97),'W'),
('renaissance','Renaissance','Ornament','renaissance-style-2',(.03,.05,.97,.92),'W'),
('stern2','Blütenstern','Ornament','tailpiece1',(.12,.10,.88,.90),'W'),
('aeskulap','Schlangenstab','Symbole','gille-caduceus',(.28,.28,.72,.72),'W'),
('alhambra','Alhambra','Ornament','wall-tower-comares',(.08,.05,.92,.95),'S'),
('mosaik','Punkt-Mosaik','Ornament','mosaic-golden-saloon',(.03,.03,.97,.97),'W'),
('drachenfisch','Stachelfisch','Meer','south-australian-cobbler',N,'W'),
('flugfisch','Fliegender Fisch','Meer','flying-fish',(.02,.03,.98,.86),'W'),
('flughahn','Flughähne','Meer','flying-gurnards',(.03,.03,.97,.97),'S'),
('schwertsprung','Schwertfisch im Sturm','Meer','swordfish-brehm',(.03,.03,.97,.97),'S'),
('knurrhahn','Bunter Flughahn','Meer','oriental-flying-gurnard',(.02,.08,.98,.93),'F'),
('soldatenfisch','Soldatenfisch','Meer','straighthead-soldierfish',(.02,.05,.98,.88),'F'),
('sachmet','Sachmet','Ägypten','cma_v1_0',(.18,.02,.77,.70),'G'),
('pharao','Pharao','Ägypten','cma_v1_1',(.12,.08,.88,.90),'G'),
('bastet','Bastet','Ägypten','cma_v1_2',(.25,.08,.88,.96),'G'),
('katze2','Ägyptische Katze','Ägypten','cma_v1_3',(.30,.10,.70,.96),'G'),
('horus','Horus','Ägypten','cma_v1_6',(.25,.17,.72,.93),'G'),
('sarg','Sarkophag','Ägypten','cma_v1_14',(.28,.04,.74,.98),'G'),
('sarg2','Goldener Sarkophag','Ägypten','cma_v1_15',(.27,.07,.72,.96),'G'),
('durga','Durga','Statuen','cma_v1_26',(.05,.05,.95,.96),'G'),
('vishnu','Vishnu auf Garuda','Statuen','cma_v1_28',(.10,.04,.90,.96),'G'),
('khmer','Khmer-Dämon','Statuen','cma_v1_30',(.17,.10,.78,.90),'G'),
('krieger2','Tempelkrieger','Statuen','cma_v1_37',(.10,.12,.80,.95),'G'),
('hanuman2','Hanuman kniend','Statuen','cma_v1_39',(.15,.27,.82,.92),'G'),
('krishna','Krishna tanzend','Statuen','cma_v1_48',(.20,.10,.88,.95),'G'),
('nagabuddha','Buddha mit Schlangen','Statuen','cma_v1_50',(.18,.14,.77,.93),'G'),
('khmerbuddha','Sitzender Buddha','Statuen','cma_v1_52',(.13,.18,.85,.92),'G'),
('kaefer','Geschnitzte Krabbe','Japan','cma_v2_2',(.17,.18,.83,.83),'G'),
('tigermann','Krieger mit Tiger','Japan','cma_v2_19',(.03,.02,.97,.97),'W2'),
('spiegel','Bronzespiegel','Japan','cma_v2_23',(.10,.08,.90,.95),'Kr'),
('affenstatue','Affenwächter','Japan','cma_v2_28',(.18,.17,.82,.90),'G'),
('tsuba','Tsuba','Japan','cma_v2_36',(.08,.05,.92,.95),'Kr'),
('nachtblume','Blume mit Gesicht','Tod','cma_v3_3',(.08,.05,.92,.90),'S'),
('augen2','Blick im Dunkeln','Tod','cma_v3_7',(.25,.06,.97,.85),'S'),
('kerker','Kerker','Tod','cma_v3_19',(.05,.05,.95,.93),'S'),
('licht','Kopf im Licht','Statuen','cma_v3_28',(.05,.04,.95,.94),'S'),
('melancholie','Melancholie','Himmel und Hölle','cma_v3_36',(.04,.03,.96,.97),'S'),
('reiter','Apokalyptische Reiter','Himmel und Hölle','cma_v3_43',(.03,.03,.97,.97),'S'),
('roemerin','Römerin','Statuen','cma_v3_50',(.10,.05,.95,.97),'G'),
('artemis','Artemis','Statuen','cma_v3_52',(.15,.06,.85,.95),'G'),
('bronzekopf','Bronzekopf','Statuen','cma_v3_54',(.12,.07,.88,.97),'G'),
('denker','Der Denker','Statuen','cma_v3_58',(.15,.07,.83,.98),'G'),
('baertiger','Bärtiger Mann','Statuen','cma_v3_59',(.15,.07,.85,.96),'G'),
('vanitas','Schädel mit Buch','Tod','cma_v3_70',(.08,.15,.85,.72),'S'),
('schaedel2','Alter Schädel','Tod','cma_v3_70',(.505,.24,.745,.62),'Sch'),
('hand','Goldene Hand','Symbole','cma_v3_72',(.28,.08,.70,.96),'G'),
]
def lauf(e):
    k,n,g,q,c,a=e
    if a not in('I','Kr','Sch'):return mach1(e)
    i=lade(q,c);h,w=i.shape[:2];L=lum(i)
    if a=='I':
        K=sm(.25,.85,L);kl,cc,st,_c=cv2.connectedComponentsWithStats((K>.4).astype(np.uint8));mi=cc[int(h*.3):int(h*.7),int(w*.35):int(w*.65)];z=set(np.unique(mi))-{0};
        far=np.array([j not in z and not(w*.12<_c[j][0]<w*.88) for j in range(kl)]);K[far[cc]&(cc>0)]=0;aus(K*.96,k)
        if k!='zierde1':
            j=cv2.imread(f'm/{k}.png');q=(j.min(2)<200).astype(np.uint8);nn,cc,st,_=cv2.connectedComponentsWithStats(cv2.dilate(q,np.ones((5,5))));H_,W_=q.shape
            for z in range(1,nn):
                x,y,b,o_,_a=st[z]
                if (x<=2 or y+o_>=H_-2 or x+b>=W_-2 or (y<=2 and b<W_*.3 and abs(x+b/2-W_/2)>W_*.15)) and _a<q.sum()*.5:j[cc==z]=255
            cv2.imwrite(f'm/{k}.png',j)
        else:
            j=cv2.imread('m/zierde1.png');W_=j.shape[1];q=(j.min(2)<200).astype(np.uint8);nn,cc,st,_=cv2.connectedComponentsWithStats(cv2.dilate(q,np.ones((5,5))))
            for z in range(1,nn):
                if abs(st[z][0]+st[z][2]/2-W_/2)>W_*.12:j[cc==z]=255
            cv2.imwrite('m/zierde1.png',j)
    elif a=='Kr':
        y,x=np.mgrid[0:h,0:w].astype(np.float32);m=1-sm(.468,.482,np.hypot((x-w/2)/w,(y-h/2)/h));aus(foto(i,m,1.1,um=1.1,clahe=3),k)
    elif a=='Sch':
        m=grab(i,(.03,.03,.97,.97),8);aus(foto(i,m,1.1,um=.8,clahe=1.8),k)
def loecher(k,mi=.002,gr=5,nur=None):
    "glatte Hintergrundflecken in Loechern eines Museumsfotos entfernen"
    j=cv2.imread(f'm/{k}.png');g=cv2.GaussianBlur(j[...,1],(0,0),1).astype(np.float32);b=lambda x:cv2.blur(x,(9,9));sd=np.sqrt(np.maximum(b(g*g)-b(g)**2,0));q=((sd<gr)&(g<250)).astype(np.uint8);q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((5,5)));nn,cc,st,ce=cv2.connectedComponentsWithStats(q);m=np.zeros(q.shape,np.uint8);h,w=q.shape
    for z in range(1,nn):
        if st[z][4]>mi*h*w and (nur is None or nur(ce[z][0]/w,ce[z][1]/h)):m[cc==z]=1
    m=cv2.GaussianBlur(cv2.dilate(m,np.ones((11,11))).astype(np.float32),(0,0),1.2)[...,None];cv2.imwrite(f'm/{k}.png',(j*(1-m)+255*m).astype(np.uint8))
def nach():
    for k,F in(('zierde1',[]),('zierde2',[(.70,0,1,.16)]),('zierde3',[(.68,0,1,.16)])):
        j=cv2.imread(f'm/{k}.png');h,w=j.shape[:2]
        for a,b,c,d in F:j[int(b*h):int(d*h),int(a*w):int(c*w)]=255
        g=cv2.GaussianBlur(j[...,1],(0,0),4);j[g>232]=255;cv2.imwrite(f'm/{k}.png',j)
    loecher('tsuba',.002,6);loecher('kaefer',.004,5,lambda x,y:x<.22 or x>.78 or y<.2);loecher('krishna',.002,5,lambda x,y:.3<y<.85);loecher('vishnu',.003,5,lambda x,y:y>.6)
    j=cv2.imread('m/knurrhahn.png');h,w=j.shape[:2];j[int(h*.80):,:int(w*.42)]=255;cv2.imwrite('m/knurrhahn.png',j)
if __name__=='__main__':
    import sys,os;w=sys.argv[1:]
    for e in T3:
        if w and e[0] not in w:continue
        if not os.path.exists(f'o/{e[3]}.jpg'):print('fehlt',e[3]);continue
        try:lauf(e)
        except Exception as x:print('FEHLER',e[0],x)
    if not w:nach()
    C=[];SK=np.array([150,185,217],np.float32)
    for e in T3:
        if w and e[0] not in w:continue
        i=cv2.imread(f'm/{e[0]}.png')
        if i is None:continue
        s=min(196/i.shape[1],200/i.shape[0]);i=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c=np.full((220,200,3),255,np.uint8);c[:i.shape[0],:i.shape[1]]=i;c=(c/255*SK).astype(np.uint8);cv2.putText(c,e[0],(2,216),0,.45,(0,0,120),1);C.append(c)
    while len(C)%12:C.append(np.zeros((220,200,3),np.uint8))
    R=[np.hstack(C[i:i+12]) for i in range(0,len(C),12)]
    cv2.imwrite('q/mm1.jpg',np.vstack(R[:6]));len(R)>6 and cv2.imwrite('q/mm2.jpg',np.vstack(R[6:]))
