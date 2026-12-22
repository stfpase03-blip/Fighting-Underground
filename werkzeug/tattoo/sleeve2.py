from sleeve import *
import sleeve
sleeve.SZ|={'hirsch','haimaul','riesenkalmar','sturmschiff','ohreule','bulldogge','affe','mandrill','panther','kroete','fledermaus','hexe','todesengel','todgraf','auge','wikinger','siegfried','drachenflug','sturz','sonne','weisselilie','teerose','sitztiger','lotus'}
def alle2():
    a=S(11,.42);a.setz('teerose',.5,.17,.72);a.setz('magnolie',.0,.20,.60);a.setz('wildrose',.74,.36,.44,dreh=-12);a.setz('dahlie',.27,.38,.46,dreh=8);a.setz('blumen',.5,.50,.56);a.setz('pfingstrose',.0,.54,.56);a.setz('lilie',.5,.70,.56,dreh=-14);a.setz('mohn',.02,.80,.46);a.setz('rose',.5,.86,.44,dreh=8);a.setz('schmetterling',.75,.64,.30,dreh=22);a.setz('blaufalter',.26,.70,.26,dreh=-20);a.raus('blumen')
    a=S(12,.70);a.setz('siegfried',.0,.19,.62);a.setz('helm2',.5,.18,.54);a.setz('schwerter',.0,.45,.44);a.setz('wikinger',.5,.43,.84);a.setz('sparta',.5,.635,.44);a.setz('georg',.0,.70,.54);a.setz('greif',.5,.84,.60);a.streif('zopf',.925,.055);a.raus('krieger')
    a=S(13,.60);a.setz('panther',.5,.17,.74);a.setz('basilisk',.0,.20,.48);a.setz('leopard',.02,.45,.62);a.setz('boa',.5,.405,.70);a.setz('tiger',.5,.61,.66);a.setz('orchidee',.0,.68,.40);a.setz('kaiman',.5,.81,.72);a.setz('passion',.0,.88,.40);a.setz('chamaeleon',.52,.935,.44);a.raus('dschungel')
    a=S(14,.72);a.setz('oktopus',.5,.18,.78);a.setz('riesenkalmar',.0,.22,.60);a.setz('hai',.5,.375,.74,dreh=-14);a.setz('taschen',.0,.5,.4) if 0 else a.setz('sturmschiff',.0,.50,.54);a.setz('haimaul',.5,.555,.60);a.setz('krabbe',.5,.745,.58);a.setz('kalmar',.0,.76,.26,dreh=16);a.setz('anker',.5,.89,.36,dreh=8);a.setz('schwertfisch',.0,.92,.56);a.raus('tiefsee')
    a=S(15,.55);a.setz('shiva',.0,.19,.60);a.setz('buddha',.5,.19,.58);a.setz('lotus',.0,.45,.56);a.setz('tara',.5,.47,.56);a.setz('ganesha',.0,.71,.44);a.setz('mandala',.5,.70,.62);a.setz('guanyin',.0,.90,.24) if 0 else None;a.setz('fudog',.5,.865,.42);a.streif('zacken',.90,.09) if 0 else None;a.raus('tempel')
    a=S(16,.60);a.setz('ohreule',.0,.20,.62);a.setz('seeadler',.5,.19,.62);a.setz('kraehe',.5,.40,.66);a.setz('pfau',.0,.52,.56);a.setz('eule',.5,.59,.40);a.setz('fasan',.0,.80,.50);a.setz('phoenix',.5,.82,.60);a.setz('elster',.0,.95,.0001) if 0 else None;a.raus('voegel')
    a=S(17,.80);a.setz('hexe',.0,.19,.66);a.setz('auge',.5,.18,.78);a.setz('pirat',.5,.41,.62);a.setz('todgraf',.0,.45,.56);a.setz('fledermaus',.5,.585,.74);a.setz('todesengel',.0,.72,.60);a.setz('katzen',.5,.755,.56);a.setz('spinne',.5,.905,.52);a.raus('dunkel')
    # Geometrie: Blackwork aus Bändern
    a=S(18,0);a.I[:]=1;y=.03;B=[('zacken',.145,0),('zopf',.055,0),('lorbeer',.05,0),('zacken',.145,.04),('kette',.045,0),('maeander',.065,0),('ornament',.13,0),('zacken',.145,.02),('lorbeer',.05,.1),('zopf',.055,.3)]
    for n,h,r in B:
        i=cv2.imread(f'm/{n}.png').astype(np.float32)/255;i=cv2.resize(i,(W,int(h*H)),interpolation=cv2.INTER_AREA);i=np.roll(i,int(r*W),1);y0=int(y*H);a.I[y0:y0+i.shape[0]]=np.minimum(a.I[y0:y0+i.shape[0]],i);y+=h+.008
    a.raus('baender',punkt=0)
    # Schuppen: Drachenhaut
    a=S(19,0);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);n=10;c=W/n;hh=c*.62;K=np.zeros((H,W),np.float32);off=np.arange(-2,int(H/hh)+3)
    for j in off[::-1]:
        cy=j*hh;x=((xx+(j%2)*c/2)%c)-c/2;d=np.sqrt((x/(c*.54))**2+((yy-cy)/(hh*1.55))**2);m=(d<1)&(yy>=cy-hh*.3);sch=np.clip(1-(yy-cy)/(hh*1.5),0,1);t=np.abs(((x*.55+np.abs(yy-cy)*.0)/9%1)-.5)*2;v=np.clip(sch*1.5-.28,0,1);k=np.where(t<v,.95,0.);k=np.maximum(k,sm(.90,.945,d));k=np.maximum(k,np.where(np.abs(x)<2.2,.8,0)*(sch<.75)*(d<.82));K=np.where(m,k,K)
    a.I=np.repeat((1-K)[...,None].astype(np.float32),3,2);a.setz('drachenkopf',.5,.27,.88,halo=22);a.setz('drachenkopf',.5,.70,.80,halo=22,spiegel=True);a.raus('schuppen',punkt=.05)
if __name__=='__main__':
    alle2();N_='blumen krieger dschungel tiefsee tempel voegel dunkel baender schuppen'.split();SK=np.array([150,185,217])/255
    cv2.imwrite('q/sl2.jpg',np.hstack([(cv2.resize(cv2.imread(f's/{f}.png'),(290,580),interpolation=cv2.INTER_AREA)*SK).astype(np.uint8) for f in N_]))
