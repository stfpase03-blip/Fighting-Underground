import cv2,numpy as np,os,json,glob
Z='/home/claude/fu/r/a/tat';os.makedirs(Z,exist_ok=True)
# Schlüssel, Anzeigename, Gruppe
M=[('uhr','Taschenuhr','Symbole'),('schiff','Segelschiff','Meer'),('rose','Rose','Blumen'),('totenkopf','Totenkopf','Tod'),('blumen','Rosenstrauß','Blumen'),('familie','Familie','Schrift'),('mandala','Mandala','Ornament'),('luzifer','Luzifer','Himmel und Hölle'),('ornament','Ornament-Band','Ornament'),('draht','Stacheldraht','Ornament'),('adler','Adler','Tiere'),('georg','Drachentöter','Himmel und Hölle'),('krake','Krake','Meer'),('kompass','Kompass','Meer'),('xiii','XIII','Schrift'),None,('drache','Japanischer Drache','Japan'),('oni','Oni-Maske','Japan'),('koi','Koi','Japan'),('michael','Erzengel Michael','Himmel und Hölle'),('loewe','Löwe','Tiere'),('medusa','Medusa','Statuen'),('spinne','Spinne','Tiere'),('tiger','Tiger','Tiere'),('eule','Eule','Tiere'),('greif','Greif','Tiere'),('madonna','Madonna','Himmel und Hölle'),('buddha','Buddha','Statuen'),('ehre','Ehre','Schrift'),None,
 ('wolf','Wolf','Tiere'),('leopard','Leopard','Tiere'),('drachenkopf','Drache','Tiere'),('knochen','Gekreuzte Knochen','Tod'),('tod','Tod zu Pferd','Tod'),('skelett','Skelett im Rahmen','Tod'),('krieger','Krieger','Himmel und Hölle'),('imperator','Römer','Statuen'),('aphrodite','Göttin','Statuen'),('maeander','Griechisches Band','Ornament'),('unbesiegt','Unbesiegt','Schrift'),('loyal','Loyalität','Schrift'),
 ('s_goetter','Sleeve Götter','Sleeves'),('s_japan','Sleeve Japan','Sleeves'),('s_tod','Sleeve Tod und Rosen','Sleeves'),('s_raubtiere','Sleeve Raubtiere','Sleeves'),('s_meer','Sleeve Meer','Sleeves'),('s_himmel','Sleeve Himmel und Hölle','Sleeves'),('s_ornament','Sleeve Ornament','Sleeves')]
from mehr import T
G2={'adler':'Vögel','eule':'Vögel','krieger':'Krieger','imperator':'Statuen'}
M=[e and (e[0],e[1],G2.get(e[0],e[2])) for e in M]
M+=[(e[0],e[1],e[2]) for e in T]
M+=[('anker','Anker','Meer'),('sanduhr','Sanduhr','Symbole'),('schwerter','Gekreuzte Schwerter','Krieger'),('dolch','Dolch mit Rose','Symbole'),('krone','Krone','Symbole'),('herz','Flammendes Herz','Symbole'),('mama','Mama','Symbole'),('ass','Pik-Ass','Symbole'),('wuerfel','Würfel','Symbole'),('blitz','Blitz','Symbole'),('auge3','Auge im Dreieck','Symbole'),('mond','Mond und Sterne','Symbole'),('kette','Kette','Ornament'),('zopf','Flechtband','Ornament'),('zacken','Zackenband','Ornament'),('lorbeer','Lorbeerband','Ornament')]
M+=[('w_'+k,n,'Schrift') for k,n in(('staerke','Stärke'),('freiheit','Freiheit'),('respekt','Respekt'),('kaempfer','Kämpfer'),('liebe','Liebe'),('hoffnung','Hoffnung'),('glaube','Glaube'),('schicksal','Schicksal'),('memento','Memento Mori'),('carpe','Carpe Diem'),('mut','Nur Mut'),('furchtlos','Furchtlos'),('jahr','MMXXVI'),('immer','Für immer'))]
M+=[('s_'+k,'Sleeve '+n,'Sleeves') for k,n in(('blumen','Blumen'),('krieger','Krieger'),('dschungel','Dschungel'),('tiefsee','Tiefsee'),('tempel','Tempel'),('voegel','Vögel'),('dunkel','Dunkelheit'),('baender','Bänder'),('schuppen','Drachenhaut'))]
from mehr3 import T3
from symb3 import W3
from sleeve3 import N3
M+=[(e[0],e[1],e[2]) for e in T3]+[('lilien','Lilienband','Ornament'),('wellenband','Wellenband','Ornament'),('rauten','Rautenband','Ornament')]+[(n,t,'Schrift') for t,n,_ in W3]+[('s_'+k,'Sleeve '+n,'Sleeves') for k,n in N3]
K_=[e[0] for e in M if e];assert len(K_)==len(set(K_)),[k for k in K_ if K_.count(k)>1]
N_=[e[1] for e in M if e];print('doppelte Namen',{k for k in N_ if N_.count(k)>1})
SK=np.array([154,185,217],np.float32)/255;C=[];out=[];tot=0
for e in M:
    if not e:C.append(np.full((112,112,3),0,np.uint8));out.append(None);continue
    k,n,g=e;sl=k.startswith('s_');i=cv2.imread(f"s/{k[2:]}.png" if sl else f'm/{k}.png');sat=(i.max(2).astype(int)-i.min(2)).mean()>1.5
    i[i.min(2)>246]=255
    if k in('draht','maeander','ornament'):pass
    J=i if sat else i[...,1];f=f'{Z}/{k}.jpg';cv2.imwrite(f,J,[cv2.IMWRITE_JPEG_QUALITY,74 if sl else 80,cv2.IMWRITE_JPEG_PROGRESSIVE,0]);tot+=os.path.getsize(f)
    v=i[int(.02*2048):int(.02*2048)+1024] if sl else i
    s=min(106/v.shape[1],106/v.shape[0]);t=cv2.resize(cv2.GaussianBlur(v,(0,0),.35/s) if s<.7 else v,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);c=np.full((112,112,3),255,np.uint8);y=(112-t.shape[0])//2;x=(112-t.shape[1])//2;c[y:y+t.shape[0],x:x+t.shape[1]]=t;C.append((c*SK).astype(np.uint8))
    o=dict(n=n,f=k,g=g,a=round(i.shape[1]/i.shape[0],3))
    if sat:o['c']=1
    if sl:o['s']=1
    if k in('draht','maeander','ornament','kette','zopf','zacken','lorbeer','lilien','wellenband','rauten'):o['band']=1
    out.append(o)
while len(C)%8:C.append(np.zeros((112,112,3),np.uint8))
cv2.imwrite(f'{Z}/blatt.jpg',np.vstack([np.hstack(C[i:i+8]) for i in range(0,len(C),8)]),[cv2.IMWRITE_JPEG_QUALITY,84]);print(len(out),tot//1024,'KB',os.path.getsize(f'{Z}/blatt.jpg')//1024)
js=lambda o:'null' if o is None else '{'+','.join(f"{k}:{json.dumps(v,ensure_ascii=False)}" if not isinstance(v,str) else f"{k}:'{v}'" for k,v in o.items())+'}'
open('liste.js','w').write('['+',\n '.join(js(o) for o in out)+']')
