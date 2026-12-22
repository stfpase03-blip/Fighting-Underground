from sleeve2 import *
from mehr3 import T3
sleeve.SZ|={e[0] for e in T3 if e[5]=='S'}
N3=[('aegypten','Ägypten'),('piraten','Piraten'),('apokalypse','Apokalypse'),('indien','Indien'),('sturm','Sturm'),('wald','Wald'),('barock','Barock'),('reptilien','Echsen'),('sagen','Sagen'),('kosmos','Kosmos'),('marmor','Marmor'),('vanitas','Vergänglichkeit')]
def alle3():
    a=S(31,.60);a.setz('abu',.0,.19,.70);a.setz('pharao',.5,.20,.52);a.setz('horus',.0,.44,.34);a.setz('sachmet',.5,.41,.58);a.setz('sarg',.5,.665,.27);a.setz('bastet',.22,.66,.33);a.setz('katze2',.78,.66,.27);a.setz('auge3',.0,.80,.42);a.streif('rauten',.885,.09);a.raus('aegypten')
    a=S(32,.72);a.setz('galeone',.0,.20,.60);a.setz('kapitaen',.5,.262,.60);a.setz('planke',.0,.47,.64);a.setz('kompass',.5,.455,.36,dreh=10);a.setz('totenkopf',.5,.625,.52);a.setz('krake',.0,.72,.50);a.setz('schiff',.5,.80,.70);a.streif('kette',.925,.05,False);a.raus('piraten')
    a=S(33,.78);a.setz('reiter',.5,.20,.80);a.setz('geryon',.0,.24,.62);a.setz('melancholie',.0,.55,.68);a.setz('schaedel2',.5,.47,.56);a.setz('luzifer',.5,.68,.74);a.setz('sturmengel',.0,.82,.54);a.setz('sanduhr',.5,.875,.30,dreh=8);a.raus('apokalypse')
    a=S(34,.50);a.setz('vishnu',.5,.235,.56);a.setz('durga',.0,.235,.54);a.setz('nagabuddha',.5,.49,.46);a.setz('khmer',.0,.48,.48);a.setz('lotus',.0,.70,.50);a.setz('khmerbuddha',.5,.735,.62);a.setz('mandala',.0,.86,.40) if 0 else None;a.streif('lorbeer',.865,.05);a.streif('rauten',.915,.07);a.raus('indien')
    a=S(35,.70);a.setz('leuchtturm',.5,.235,.74);a.setz('wal',.0,.23,.62);a.setz('sturmschiff',.0,.51,.62);a.setz('schwertsprung',.5,.50,.62);a.setz('flugfisch',.5,.71,.70);a.setz('flughahn',.0,.77,.54);a.setz('anker',.5,.845,.32,dreh=-8);a.streif('wellenband',.92,.06);a.raus('sturm')
    a=S(36,.55);a.setz('eiche',.5,.17,.90);a.setz('wurzelhexe',.0,.20,.62);a.setz('hirsch',.5,.37,.62);a.setz('wolfkutte',.0,.48,.42);a.setz('keiler',.5,.58,.62);a.setz('eule',.0,.72,.34);a.setz('eiche3',.5,.81,.58);a.setz('eiche2',.0,.90,.62);a.raus('wald')
    a=S(37,.0);a.k[:]=0;a.I[:]=1;q=dict(halo=0,frei=0)
    a.streif('lilien',.03,.055);a.setz('schlange',.5,.235,.52,**q);a.setz('kobold2',.0,.235,.44,**q);a.streif('lorbeer',.385,.05);a.setz('schnecke',.0,.545,.46,**q);a.setz('drachenei',.5,.555,.42,**q);a.streif('lilien',.685,.055);a.setz('tierkopf',.5,.82,.42,**q);a.setz('medaillon',.0,.82,.42,**q);a.streif('maeander',.915,.06)
    b=1-cv2.GaussianBlur((1-a.I[...,0]),(0,0),30);fern=np.clip(1.15-(1-b)*4.2,0,1);g=a.r.random((H//3,W//3)).astype(np.float32);g=cv2.resize((g<.16).astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR);a.I=np.minimum(a.I,1-(g*fern*.8)[...,None]);a.raus('barock',punkt=0)
    a=S(38,.55);a.setz('leguan',.5,.235,.70);a.setz('drachenflug',.0,.20,.60);a.setz('boa',.0,.42,.66);a.setz('gecko',.5,.455,.54,dreh=60);a.setz('flugechse',.0,.62,.62);a.setz('kaiman',.5,.62,.74);a.setz('chamaeleon',.0,.80,.56);a.setz('basilisk',.5,.84,.52);a.raus('reptilien')
    a=S(39,.66);a.setz('burg',.5,.20,.66);a.setz('excalibur',.0,.21,.58);a.setz('zauberin',.0,.49,.52);a.setz('riese',.5,.49,.58);a.setz('georg',.5,.75,.60);a.setz('blitzreiter',.0,.74,.62);a.setz('krone',.0,.885,.36);a.streif('zopf',.93,.05);a.raus('sagen')
    a=S(40,.86);a.setz('saturn',.5,.16,.92);a.setz('sonne',.0,.24,.56);a.setz('sternschnuppen',.5,.40,.62);a.setz('mond',.0,.47,.50);a.setz('auge',.5,.61,.70);a.setz('kompass',.0,.69,.42);a.setz('licht',.5,.82,.54);a.setz('auge3',.0,.88,.40);a.raus('kosmos')
    a=S(41,.60);a.setz('artemis',.5,.185,.46);a.setz('denker',.0,.21,.42);a.setz('medusa',.0,.46,.50);a.setz('imperator',.5,.44,.50);a.setz('roemerin',.0,.70,.46);a.setz('baertiger',.5,.70,.42);a.streif('lorbeer',.865,.05);a.streif('maeander',.92,.055);a.raus('marmor')
    a=S(42,.70);a.setz('schaedel2',.5,.20,.60);a.setz('skelettherr',.0,.21,.54);a.setz('falterblume',.5,.385,.42,dreh=8);a.setz('mumie',.0,.49,.36);a.setz('sanduhr',.5,.55,.36,dreh=-6);a.setz('vanitas',.5,.715,.78);a.setz('kutte',.0,.73,.54);a.setz('rose',.28,.87,.34,dreh=-20);a.setz('zikade',.70,.88,.44,dreh=-12);a.setz('rose',.0,.93,.26,dreh=20);a.raus('vanitas')
if __name__=='__main__':
    alle3();SK=np.array([150,185,217])/255;C=[(cv2.resize(cv2.imread(f's/{f}.png'),(330,660),interpolation=cv2.INTER_AREA)*SK).astype(np.uint8) for f,_ in N3]
    cv2.imwrite('q/sl3.jpg',np.vstack([np.hstack(C[:6]),np.hstack(C[6:])]))
