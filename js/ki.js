// Gegner-KI: sieht deine Angriffe erst nach einer menschlichen Reaktionszeit (je Stufe), blockt, pariert, weicht aus,
// bestraft Schläge ins Leere und in die Deckung, merkt sich Wiederholungen, mischt hoch/tief/Körper, täuscht an,
// hält Abstand, schlägt Kombos (2-4), macht Druck wenn du müde bist oder wackelst, zieht sich zurück wenn selbst schwach.
// Liest nie Tasten: nur was am Körper des Spielers zu sehen ist (Zustand, Bewegung).
import{AKRO,rnd,clamp}from'./kern.js';import{E}from'./einst.js';import{A,RE}from'./technik.js';import{tag}from'./kampf.js';import{STIL as STW,FAUST as FW}from'./stil.js';

// Stufen: rz Reaktionszeit (s), q Können-Faktor, fe Fehler (Anteil verpasster Reaktionen), mx längste Kombo, dm Schaden der Gegner, lohn Geld/XP
export const STUFEN=[['Leicht',{rz:.45,q:.45,fe:.35,mx:2,dm:.75,ag:.6,pa:1.3,lohn:.8}],['Normal',{rz:.35,q:.85,fe:.12,mx:3,dm:1,ag:.85,pa:.6,lohn:1}],['Schwer',{rz:.27,q:1.12,fe:.06,mx:4,dm:1.1,ag:1,pa:.4,lohn:1.3}],['Albtraum',{rz:.22,q:1.35,fe:.02,mx:4,dm:1.15,ag:1.1,pa:.25,lohn:1.6}]];
export const LV=()=>(STUFEN[E.diff]||STUFEN[1])[1];
// Stile: ab Wunschabstand, kick Anteil Tritte, pa Parade, ag Angriffslust, KO Kombos (Taste p/k + Richtung m Mitte, u hoch, d runter, v vor, z zurück)
const STIL={
 boxer:{ab:1.05,kick:.12,pa:.25,ag:1,KO:[['pm','pm'],['pm','pm','pm'],['pd','pu'],['pm','pd','pu'],['pm','pm','pd','pu'],['pv','pz']]},
 kicker:{ab:1.45,kick:.7,pa:.15,ag:1,KO:[['pm','ku'],['kd','ku'],['km','pm'],['pm','kd','ku'],['kd','kd','ku'],['kv','pm']]},
 konter:{ab:1.3,kick:.3,pa:.5,ag:.6,KO:[['pm','pm'],['pd','pu'],['pm','ku'],['pm','pm','pd']]},
 wild:{ab:.95,kick:.25,pa:.08,ag:1.3,KO:[['pv','pz'],['pz','pv','pu'],['pv','pv','pu','ku'],['pm','pv','pz']]}};
const SCHNELL=[['pm','pm'],['pm','pm','pm'],['pm','pd'],['kd','pm'],['pd','pm','pm'],['kd'],['pm','kd']];
const TN={p:{m:'jab',d:'low',u:'upper',v:'over',z:'bolo'},k:{m:'kick',d:'lowk',u:'high',v:'push',z:'side'}};
const WKO=[['pm','pm','pm'],['pm','pd'],['pv'],['pm','pz'],['pu','pm']];// mit Waffe: Kombos aus dem Waffenstil (gleiche Steuerung)
const stil=f=>{if(f.ph2)return f.ph2;const a=f.o.ai;return f.o.stil||(a.kick>=.5?'kicker':a.bl>=.5?'konter':a.ag>=.58?'wild':'boxer')};
const dir=(k,tw)=>k=='u'?{x:0,y:1}:k=='d'?{x:0,y:-1}:k=='v'?{x:tw,y:0}:k=='z'?{x:-tw,y:0}:{x:0,y:0};
const st=f=>f.o.st||'',sw=f=>f.o.sw||'';
// merkt sich deine Angriffe: ab dem 3. gleichen Angriff wird er erkannt (0..0.85); wechselst du, lässt das Wissen nach. Bleibt über die Runden.
function lerne(f,cn){if(cn=='cross'||cn=='hook')cn='jab';const m=f.mem||(f.mem={});for(const k in m)if(k!=cn)m[k]*=.8;m[cn]=(m[cn]||0)+1;const g=st(f)=='lernt'?1.5:1;
 const b=m[cn]>=3?Math.min(.85,(m[cn]-2)*.22*g*LV().q)*(.45+.55*Math.min(1,(f.o.ai?.sk??.5)/.8)):0;if(b>.4&&!(f.ds||(f.ds={}))[cn]){f.ds[cn]=1;tag(f,'Durchschaut')}return b}
// Reichweite eines Angriffs (wie doAtt in kampf.js)
const reich=(f,cn)=>RE[cn]*f.f.leg+(A[cn].z=='head'?.1:A[cn].z=='leg'?.12:.15)+(!A[cn].ft&&f.waffe?.35:0);
function werte(f){const a=f.o.ai,L=LV();return{re:a.re,ag:Math.min(.95,a.ag*(.75+.25*L.q)+(f.ph2?.2:0)),bl:Math.min(.95,a.bl*L.q+(st(f)=='deckung'?.15:0)),sk:Math.min(.97,a.sk*L.q),kick:a.kick??.35}}
function ai(f,e,dt){if(f.rag)return;const L=LV(),c=werte(f),d=Math.abs(e.x-f.x),tw=f.dir,s=stil(f),WS=f.waffe&&(STW[f.waffe]||FW[f.waffe]),S=WS?{...STIL[s],...WS.ki,kick:.1,KO:WKO}:STIL[s],i={x:0,y:0};
 f.th=(f.th||0)-dt;f.gs=Math.max(0,(f.gs||0)-dt);f.zt=Math.max(0,(f.zt||0)-dt);f.offen=Math.max(0,(f.offen||0)-dt);f.cd=Math.max(0,(f.cd||0)-dt);f.hb=(f.hb||0)-dt;
 if(f.wait){f.buf=null;f.kq=null;f.ab=false;f.in={x:d<1.6?-tw:d>2.2?tw:Math.random()<.02?(Math.random()<.5?tw:-tw):0,y:0};return}
 // Endgegner: unter 40 % Leben anderer Stil
 if(f.o.boss&&!f.ph2&&f.hp<.4*f.max&&f.hp>0){f.ph2=f.o.boss;tag(f,'Stilwechsel');f.th=0}
 // was der Spieler zeigt: hält er nur die Deckung?
 f.pg=clamp((f.pg||0)+(e.wb&&e.st!='att'?dt:-dt*.5),0,3);
 // 1. Angriff des Spielers gesehen: erst nach der Reaktionszeit verteidigen
 const id=e.st=='att'?e.cn+':'+e.ser:null;
 if(id&&id!=f.seen){f.seen=id;const k=lerne(f,e.cn);f.rx={t:0,k,done:0,need:L.rz*(.8+(c.re-.16))*(1-.5*k)*rnd(.9,1.15)}}
 if(!id&&f.hb<=0)f.pary=false;f.ab=f.hb>0||!!f.gd&&!f.busy;
 // noch betäubt/beschäftigt: Reaktion wartet, bis die Figur wieder frei ist (solange der Schlag noch nicht durch ist)
 if(id&&f.rx&&!f.rx.done&&(f.rx.t+=dt)>=f.rx.need&&!(f.busy&&f.st!='att')){f.rx.done=1;if(e.t<e.clip.hit)wehren(f,e,c,S,L,d,tw,f.rx.k)}
 // 2. bestrafen: Spieler schlägt ins Leere oder in die Deckung, oder Parade gelungen -> sofort kontern
 const nach=e.st=='att'&&e.t>e.clip.hit+.06,leer=nach&&!e.hit,mr=reich(f,'jab')+.15;
 if(!f.busy&&!f.buf&&f.gs<=0&&(leer||nach&&f.bt>0||f.kon>0)&&d<mr+.35&&f.pz!=id){f.pz=id;if(Math.random()<(.15+c.sk*.8)*L.ag){f.ab=false;f.kq=null;f.buf={k:'p',t:.3,d:dir(Math.random()<.6?'m':'d',tw)};if(d>mr)i.x=tw;f.in=i;return}}
 // 3. Kombo weiterführen (2-4 Schläge, nie endlos); danach kurz raus
 if(f.kq&&f.st=='att'&&!f.buf&&f.t>f.clip.hit-.02){if(!f.kq.length||e.rag){f.kq=null;if(sw(f)=='offen')f.offen=.6;else if(Math.random()<c.sk)f.zt=.35}else if(e.bt>.3&&Math.random()<.7){f.kq=null;f.zt=.3}// geblockt: abbrechen und raus
  else if(f.hit||Math.random()<.45){const n=f.kq.shift();f.buf={k:n[0]=='k'?'k':'p',t:.3,d:dir(n[1],tw)}}else f.kq=null}
 if(f.st=='att'&&(e.bt>.3&&L.q>=1||L.q>=1.2))f.wbl=1;else if(f.wbl&&!f.busy){f.wbl=0;f.hb=.45;f.ab=true}// eigener Schlag geblockt: gleich Deckung, der Spieler kontert
 if(f.zt>0&&!f.busy){f.in={x:-tw,y:0};return}
 f.vor=Math.max(0,(f.vor||0)-dt);if(f.vor>0&&!f.busy&&!f.hb){f.in={x:tw,y:0};f.gd=false;if(f.vor<dt*1.5)f.th=0;return}
 if(f.hb>0){f.in={x:0,y:0};return}// Deckung halten (nicht vorlaufen)
 if(f.th>0)return;f.th=rnd(.18,.5)*(.7+c.re);
 const r=Math.random(),mude=(f.sta??100)<(s=='wild'?12:25),schwach=!f.o.boss&&f.hp/f.max<.3&&e.hp/e.max>f.hp/f.max+.1,druck=e.wob>0||(e.sta??100)<25,pr=reich(e,'jab')+.1;
 if(e.rag||e.st=='getup'){f.gs=.9;i.x=d<1.7?-tw:0}
 else if(f.gs>0)i.x=d<1.5?-tw:0;// kurzer Schutz nach dem Aufstehen
 else if(druck&&!mude){if(d>S.ab)i.x=tw;if(r<(.5+c.sk*.5)*L.ag)starte(f,S,L,c,d,tw,1)}
 else if(mude||schwach){i.x=d<pr+.5?-tw:0;if(schwach&&d<pr&&r<.2)starte(f,S,L,c,d,tw)}
 else{const rand=S.ab+.3;
  if(d>rand+.5){i.x=tw;if(d>2.5&&r<.15)f.dash=tw}
  else if(f.feint){f.feint=0;i.x=-tw;f.th=.2}
  else if(r<c.ag*S.ag*.55*L.ag){if(Math.random()<c.sk*.22&&d>S.ab){i.x=tw;f.th=.12;f.feint=1}// antäuschen: rein und gleich wieder raus
   else{starte(f,S,L,c,d,tw);if(d>S.ab)i.x=tw}}
  else if(d<pr&&r<.75)i.x=-tw;// aus der Reichweite gehen statt stehen zu bleiben
  else if(d>rand)i.x=tw}
 // Grundhaltung: in der Reichweite des Spielers Deckung oben (nicht beim Angreifen/Vorgehen); Disziplin je Gegner und Stufe
 f.gd=!f.buf&&!(i.x*tw>.35)&&d<pr+.35&&Math.random()<Math.min(L.q>=1.2?.97:.92,c.bl*.85+.15)-(mude?.2:0);
 f.in=i}
// Verteidigung nach der Reaktionszeit
function wehren(f,e,c,S,L,d,tw,k){if(f.busy||f.offen>0||f.wob>0)return;const m=A[e.cn];if(d>reich(e,e.cn)+.3){f.pz=null;return}// verfehlt sowieso -> bestrafen
 if(Math.random()<L.fe*(1-k))return;// Fehler
 if(m.z=='leg'){if(sw(f)=='tief')return;if(Math.random()<.3+k+c.sk*.3){if(AKRO&&Math.random()<.4)f.ak={k:'sprung',d:0,t:.2};else f.dash=-tw}return}
 let p=c.bl*1.05+k*1.1-((f.sta??100)<20?.2:0)-(f.ph2?.08:0);if(m.low&&sw(f)=='koerper')p*=.35;if(Math.random()>clamp(p,0,.97))return;
 const pa=clamp(c.sk*S.pa*(1+2*k)*(st(f)=='konter'?1.5:1)+Math.max(0,L.q-1)*.8,0,.7);
 if(Math.random()<pa){f.pary=true;f.ab=true;f.hb=.4}
 else if(k>.3&&Math.random()<.35){f.dash=-tw;f.kon=.6}// ausweichen und kontern
 else{f.ab=true;f.hb=.45}f.in={x:0,y:0};f.kq=null;f.buf=null}
// Angriff/Kombo wählen: hoch, tief, Körper gemischt; gegen Dauer-Deckung tief und schwer
function starte(f,S,L,c,d,tw,druck){if(f.cd>0)return;f.cd=L.pa*rnd(.7,1.3);// Pause zwischen eigenen Angriffen (je Stufe)
 const deck=f.pg>1.1||(f.gbl||0)>1.5;f.gbl=(f.gbl||0)*.5;let K=S.KO;if(deck&&!f.waffe)K=[['kd'],['pd','kd'],['kd','pd','pu'],['kv']];
 if(!f.waffe&&!deck&&Math.random()<(L.q-.85)*1.5)K=SCHNELL;// starke Gegner nehmen schnelle Schläge (kaum zu sehen)
 let n=K[(Math.random()*K.length)|0];if(n==f.lk&&K.length>1)n=K[(K.indexOf(n)+1)%K.length];f.lk=n;
 if(d>1.3&&!f.waffe&&!deck&&Math.random()<S.kick*(.6+c.kick))n=['k'+(Math.random()<.5?'m':'d')];
 const lang=Math.max(1,Math.min(n.length,L.mx-(druck?0:Math.random()<.4?1:0))),q=n.slice(0,lang),a=q.shift();
 // nur angreifen, wenn der Schlag auch ankommt (schwache Gegner verschätzen sich öfter)
 if(d>reich(f,f.waffe?'jab':TN[a[0]][a[1]])+(L.q<.6?.9:L.q<1?.55:.45)){f.cd=0;f.vor=.25;return}
 f.buf={k:a[0]=='k'?'k':'p',t:.3,d:dir(a[1],tw)};f.kq=q}
export{ai};
