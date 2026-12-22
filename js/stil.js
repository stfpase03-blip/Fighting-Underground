// Kampfstile je Waffe: eigene Haltung, eigenes Gehen, eigene Angriffe (Kombo, starker Angriff, tief), eigener Block und Treffer-Effekt.
// Körper: Schlüsselhaltungen über der Grundhaltung (akro.js clip), Waffenhand(e): Bahn der Waffe (Griffpunkt + Richtung) per IK in kaempfer.js (waffenArm).
// Bahn-Raum: vom Schultergelenk der Waffenhand aus, x = zum Gegner, y = hoch, z = zur Seite der Waffenhand (positiv) bzw. Führhand (negativ).
// Zeiten u der Bahn: 0 Start, 1 Treffer, danach Nachschwung. Vorbild für Abläufe und Zeiten: KayKit Character Animations (CC0, Melee 1H/2H).
import * as T from '../lib/three.module.js';import{clip,mittel,dreh}from'./akro.js';import{sample}from'./figur.js';import{A,RE}from'./technik.js';
const KN={bk:0,w1:1,w2:2,w3:3,hals:4,kopf:5,oaL:7,uaL:8,hL:9,osL:10,wL:11,fL:12,oaR:15,uaR:16,hR:17,osR:18,wR:19,fR:20};
// Stellung der Beine: k = in die Knie (Grad), b = breiter (Grad)
const knie=(k,b=0)=>[['osL','x',-k],['osR','x',-k],['wL','x',k*1.7],['wR','x',k*1.7],['fL','x',-k*.7],['fR','x',-k*.7],['osL','z',b],['osR','z',-b]];
// Rumpf: d = Drehung (+ = hintere Schulter nach vorn), v = vorbeugen, s = seitlich
const rumpf=(d,v=0,s=0)=>[['bk','y',d*.45],['w1','y',d*.2],['w2','y',d*.2],['w3','y',d*.15],['w1','x',v*.35],['w2','x',v*.4],['w3','x',v*.25],['w2','z',s]];
const kopf=(d)=>[['hals','y',-d*.5],['kopf','y',-d*.3]];
// Bahnen (Griff g und Richtung d der Waffe) für Grundformen; p skaliert (w Ausholen, r Reichweite, y Höhe, z Breite)
const B_={
 // Vorhand: von der Waffenseite über den Kopf schräg nach vorn und quer durch
 vor:p=>[[0,null,null],[.55,[-.1*p.w,.12*p.w+.04,.3],[-.8,.38,.46]],[.82,[.12,.13*p.y+.07,.32],[-.35,.34,.87]],[1,[.42*p.r,.02*p.y,.04],[.88,.12,-.42]],[1.38,[.28,-.18,-.3],[.45,-.7,-.55]]],
 // Rückhand: erst zur Führhand-Seite, dann zurück durch
 rueck:p=>[[0,null,null],[.55,[.02,.14*p.w+.04,-.34],[-.3,.45,-.84]],[.82,[.22,.1,-.22],[.25,.3,-.92]],[1,[.42*p.r,.03*p.y,.05],[.84,.14,.5]],[1.38,[.22,0,.38],[.05,.1,1]]],
 // Hieb von oben
 oben:p=>[[0,null,null],[.55,[-.04*p.w,.22*p.w+.07,.15],[-.94,.18,.1]],[.8,[.15,.33,.09],[-.15,.98,.08]],[1,[.42*p.r,.06*p.y,.02],[.78,-.55,0]],[1.38,[.3,-.42,-.06],[.3,-.95,0]]],
 // tief zu den Beinen
 tief:p=>[[0,null,null],[.55,[-.1*p.w,.08*p.w,.31],[-.72,.42,.55]],[.82,[.16,-.12,.26],[.3,-.2,.9]],[1,[.4*p.r,-.55,.08],[.62,-.62,-.45]],[1.38,[.2,-.6,-.28],[.2,-.7,-.7]]],
 // Stoß mit der Spitze (oder dem Ende) gerade nach vorn
 stoss:p=>[[0,null,null],[.5,[-.12*p.w,-.08+.1*p.y,.12],[.95,.15,-.12]],[1,[.55*p.r,.02*p.y-.02,.02],[1,.04,-.06]],[1.4,[.45,-.02,.04],[.96,0,-.1]]],
 // aufwärts (Stich in den Bauch oder Schwung zum Kinn)
 auf:p=>[[0,null,null],[.55,[-.06,-.38,.16],[.5,-.6,.3]],[1,[.42*p.r,-.04+.1*p.y,.02],[.5,.86,-.08]],[1.4,[.3,.2,-.04],[.1,1,-.1]]],
 // quer durch den Bauch (Vorhand, waagerecht)
 quer:p=>[[0,null,null],[.55,[-.16*p.w,-.02,.4],[-.62,.18,.76]],[.82,[.12,-.12,.34],[.05,0,1]],[1,[.42*p.r,-.2,.04],[.9,0,-.42]],[1.38,[.28,-.24,-.3],[.6,-.35,-.72]]]};
// Körper je Grundform: Schlüssel in Bruchteilen der Trefferzeit h (Ausholen .55, Treffer 1, Nachschwung 1.38) + Ende
const K_={
 vor:p=>[[.55,[...rumpf(-22*p.t,-4),...kopf(-22*p.t)]],[1,[...rumpf(20*p.t,10),...kopf(20*p.t),...knie(8)]],[1.38,[...rumpf(30*p.t,12),...kopf(30*p.t),...knie(10)]]],
 rueck:p=>[[.55,[...rumpf(16*p.t,4),...kopf(16*p.t)]],[1,[...rumpf(-16*p.t,8),...kopf(-16*p.t),...knie(6)]],[1.38,[...rumpf(-24*p.t,6),...kopf(-24*p.t),...knie(6)]]],
 oben:p=>[[.55,[...rumpf(-12*p.t,-10),...kopf(-12*p.t)]],[1,[...rumpf(10*p.t,18),...kopf(10*p.t),...knie(14)]],[1.38,[...rumpf(14*p.t,24),...kopf(14*p.t),...knie(18)]]],
 tief:p=>[[.55,[...rumpf(-18*p.t,0),...kopf(-18*p.t)]],[1,[...rumpf(16*p.t,26),...kopf(16*p.t),...knie(26)]],[1.38,[...rumpf(24*p.t,28),...kopf(24*p.t),...knie(26)]]],
 stoss:p=>[[.5,[...rumpf(-10*p.t,-2),...kopf(-10*p.t),...knie(4)]],[1,[...rumpf(18*p.t,14),...kopf(18*p.t),...knie(12)]],[1.4,[...rumpf(14*p.t,10),...kopf(14*p.t),...knie(10)]]],
 auf:p=>[[.55,[...rumpf(-12*p.t,8),...kopf(-12*p.t),...knie(18)]],[1,[...rumpf(16*p.t,-4),...kopf(16*p.t),...knie(4)]],[1.4,[...rumpf(18*p.t,-6),...kopf(18*p.t)]]],
 quer:p=>[[.55,[...rumpf(-24*p.t,2),...kopf(-24*p.t),...knie(6)]],[1,[...rumpf(22*p.t,12),...kopf(22*p.t),...knie(12)]],[1.38,[...rumpf(32*p.t,12),...kopf(32*p.t),...knie(12)]]]};
// Gewicht je Schlüssel der Grundform: [tiefer, nach vorn] für Ausholen, Treffer, Nachschwung
const SCHRITT={vor:[[0,-.1],[-.03,.26],[-.03,.23]],rueck:[[0,-.06],[-.02,.2],[-.02,.17]],oben:[[.01,-.11],[-.07,.29],[-.09,.26]],tief:[[-.02,-.07],[-.1,.23],[-.1,.2]],
 stoss:[[0,-.09],[-.03,.33],[-.02,.23]],auf:[[-.07,-.08],[0,.2],[.01,.15]],quer:[[0,-.09],[-.04,.23],[-.04,.2]]};
// Technik: f Grundform, h Trefferzeit (s), T Länge (s), d Schaden, z Ziel, kd Niederschlag, p Bahn-Maße, zw beide Hände (Abstand am Griff), x weitere Werte für A
const t=(n,f,h,T_,d,z,x={})=>({n,f,h,T:T_,d,z,...x});
// Waffen: g = Griff in Ruhe, gd = Richtung in Ruhe, bl/bd = Block, zw = zweite Hand am Griff (Abstand zur ersten, m), zh = Haltung der Führhand
// st = Körper in Ruhe (Grundhaltung idle + diese Drehungen), gang = Schritt-Tempo, ki = Wunschabstand der KI und Anteile Richtungen
export const STIL={
 messer:{n:'Messerkampf',g:[.1,-.36,.06],gd:[.85,.42,-.1],bl:[.2,.1,.02],bd:[.25,.95,-.1],st:[...knie(9,3),...rumpf(-6,8)],gang:1.15,sw:.18,
  ki:{ab:.9,P:[['m',.45],['v',.2],['z',.15],['d',.1],['u',.1]]},fx:'blutung',
  t:{k1:t('Stich','stoss',.13,.42,7,'torso',{p:{r:1,y:-2.2,w:.6,t:.6},wn:'stich',F:[1.2,0,0],kb:.5}),
     k2:t('Schnitt','vor',.15,.45,6,'head',{p:{r:.95,y:1,w:.6,t:.6},wn:'schnitt',F:[.5,-.2,.9],kb:.4}),
     k3:t('Rückhandschnitt','rueck',.16,.5,7,'head',{p:{r:.95,y:1,w:.6,t:.6},wn:'schnitt',F:[.5,0,-.9],kb:.4}),
     vor:t('Ausfallstich','stoss',.22,.62,10,'torso',{p:{r:1.25,y:-1.5,w:1,t:1},wn:'stich',F:[1.4,0,0],kb:.8,re:1.3}),
     zur:t('Bauchschnitt','quer',.17,.5,8,'torso',{p:{r:1,y:1,w:.7,t:.7},wn:'schnitt',F:[.5,0,-.9],kb:.4}),
     tief:t('Beinstich','tief',.2,.55,7,'leg',{p:{r:.9,y:1,w:.5,t:.6},wn:'stich',F:[.8,0,-.3],kb:.3,kd:.1,low:1}),
     stark:t('Aufwärtsstich','auf',.32,.85,15,'torso',{p:{r:1,y:-1,w:1,t:1.1},wn:'stich',F:[.6,1,0],kb:.9,kd:.25,fin:1})}},
 machete:{n:'Machete',g:[.15,-.05,.15],gd:[.42,.9,.1],bl:[.3,.16,.02],bd:[.45,.7,-.55],st:[...knie(6,2),...rumpf(-8,4)],gang:1,sw:.36,
  ki:{ab:1.15,P:[['m',.45],['v',.15],['z',.15],['d',.15],['u',.1]]},fx:'tiefschnitt',
  t:{k1:t('Schräger Hieb','vor',.2,.56,11,'head',{p:{r:1,y:1,w:1,t:1},wn:'schnitt',F:[.5,-.4,1],kb:1.6}),
     k2:t('Rückhandhieb','rueck',.2,.56,10,'head',{p:{r:1,y:1,w:1,t:1},wn:'schnitt',F:[.5,-.3,-1],kb:1.4}),
     k3:t('Kopfhieb','oben',.25,.66,13,'head',{p:{r:1,y:1,w:1,t:1},wn:'schnitt',F:[.5,-1.1,0],kb:1.6,kd:.2}),
     vor:t('Stoß','stoss',.18,.52,8,'torso',{p:{r:1.1,y:-1,w:.8,t:.8},wn:'stich',F:[1.3,0,0],kb:1,re:1.15}),
     zur:t('Bauchhieb','quer',.22,.6,11,'torso',{p:{r:1,y:1,w:1,t:1},wn:'schnitt',F:[.6,0,-1],kb:1.8}),
     tief:t('Beinhieb','tief',.26,.68,10,'leg',{p:{r:1,y:1,w:1,t:1},wn:'schnitt',F:[.6,0,-1],kb:.9,kd:.3,low:1}),
     stark:t('Beidhändiger Hieb','oben',.42,1,20,'head',{p:{r:1,y:1,w:1.3,t:1.3},wn:'schnitt',F:[.6,-1.4,0],kb:2.6,kd:.5,fin:1,zw:.09})}},
 stock:{n:'Schlagstock',g:[-.08,.12,.16],gd:[-.42,.82,.3],bl:[.3,.16,.02],bd:[.45,.7,-.55],st:[...knie(5,2),...rumpf(-10,2)],gang:1.1,sw:.4,
  ki:{ab:1.15,P:[['m',.5],['v',.15],['z',.1],['d',.15],['u',.1]]},fx:'taub',
  t:{k1:t('Schnappschlag','vor',.14,.4,8,'head',{p:{r:1,y:1,w:.7,t:.7},F:[.5,-.3,1],kb:1.3}),
     k2:t('Rückhandschlag','rueck',.14,.4,8,'head',{p:{r:1,y:1,w:.7,t:.7},F:[.5,-.2,-1],kb:1.2}),
     k3:t('Kopfschlag','oben',.17,.46,9,'head',{p:{r:1,y:1,w:.8,t:.7},F:[.5,-1,0],kb:1.3,kd:.12}),
     vor:t('Spitzenstoß','stoss',.13,.38,6,'head',{p:{r:1.1,y:2.5,w:.6,t:.6},F:[1.4,0,0],kb:1.8}),
     zur:t('Armschlag','quer',.16,.44,8,'torso',{p:{r:1,y:1,w:.8,t:.8},F:[.6,0,-1],kb:1.4}),
     tief:t('Knieschlag','tief',.18,.5,8,'leg',{p:{r:1,y:1,w:.8,t:.7},F:[.6,0,-1],kb:.8,kd:.18,low:1}),
     stark:t('Überkopfschlag','oben',.3,.78,14,'head',{p:{r:1.1,y:1,w:1.3,t:1.2},F:[.6,-1.4,0],kb:2.2,kd:.35,fin:1})}},
 holz:{n:'Baseballschläger',g:[-.08,.08,.08],gd:[-.42,.88,.18],bl:[.3,.1,.06],bd:[.55,.6,-.58],bo:.42,st:[...knie(3,4),...rumpf(10,2)],gang:.85,sw:.55,zw:.095,
  ki:{ab:1.3,P:[['m',.5],['v',.1],['z',.15],['d',.15],['u',.1]]},fx:'wucht',
  t:{k1:t('Schwung','vor',.3,.85,14,'head',{p:{r:1,y:.6,w:1.2,t:1.4},F:[.5,0,1.3],kb:2.6,kd:.25}),
     k2:t('Rückschwung','rueck',.28,.8,12,'head',{p:{r:1,y:.6,w:1,t:1.3},F:[.5,0,-1.2],kb:2.2,kd:.18}),
     k3:t('Hammerschlag','oben',.36,.92,16,'head',{p:{r:1,y:1,w:1.3,t:1.2},F:[.6,-1.3,0],kb:2.2,kd:.35}),
     vor:t('Stoß','stoss',.2,.56,8,'torso',{p:{r:1.05,y:0,w:.8,t:.8},F:[1.8,0,0],kb:3.2,re:1.1}),
     zur:t('Aufwärtsschwung','auf',.3,.82,13,'torso',{p:{r:1,y:1,w:1,t:1.2},F:[.5,1.2,0],kb:2,kd:.4}),
     tief:t('Knieschwung','tief',.32,.85,11,'leg',{p:{r:1,y:1,w:1.1,t:1.3},F:[.6,0,-1],kb:1,kd:.45,low:1}),
     stark:t('Homerun','vor',.55,1.3,24,'head',{p:{r:1.05,y:.5,w:1.6,t:2},F:[.6,.2,1.6],kb:5,kd:.7,fin:1})}},
 alu:{n:'Alu-Schläger',g:[.16,-.12,.02],gd:[.3,.92,-.22],bl:[.3,.1,.06],bd:[.55,.6,-.58],bo:.34,st:[...knie(5,3),...rumpf(2,6)],gang:1,sw:.5,zw:.11,
  ki:{ab:1.2,P:[['m',.5],['v',.15],['z',.15],['d',.1],['u',.1]]},fx:'klingeln',
  t:{k1:t('Kurzer Hieb','oben',.2,.56,10,'head',{p:{r:.95,y:1,w:.7,t:.8},F:[.5,-1,.3],kb:1.6,kd:.12}),
     k2:t('Stoß','stoss',.15,.44,7,'torso',{p:{r:1,y:0,w:.6,t:.6},F:[1.6,0,0],kb:2.2}),
     k3:t('Kurzer Rückhieb','rueck',.2,.56,10,'head',{p:{r:.95,y:.8,w:.7,t:.9},F:[.5,-.2,-1.1],kb:1.6}),
     vor:t('Knaufstoß','auf',.16,.48,8,'head',{p:{r:.85,y:2.2,w:.6,t:.6},F:[.6,1,0],kb:1.2,kd:.1}),
     zur:t('Rippenschlag','quer',.22,.62,11,'torso',{p:{r:1,y:1,w:.8,t:1},F:[.6,0,-1.1],kb:2}),
     tief:t('Schienbeinschlag','tief',.22,.62,9,'leg',{p:{r:1,y:1,w:.8,t:.9},F:[.6,0,-1],kb:.8,kd:.3,low:1}),
     stark:t('Schmetterschlag','oben',.42,1.02,20,'head',{p:{r:1.05,y:1,w:1.4,t:1.4},F:[.6,-1.5,0],kb:2.8,kd:.55,fin:1})}},
 rohr:{n:'Eisenrohr',g:[.12,-.18,.0],gd:[.62,.72,-.3],bl:[.3,.1,.06],bd:[.55,.6,-.58],bo:.4,st:[...knie(6,5),...rumpf(14,6)],gang:.8,sw:.5,zw:.3,
  ki:{ab:1.3,P:[['m',.45],['v',.15],['z',.15],['d',.15],['u',.1]]},fx:'bruch',
  t:{k1:t('Rammstoß','stoss',.24,.66,10,'torso',{p:{r:1.05,y:0,w:.8,t:.9},F:[2,0,0],kb:3.4}),
     k2:t('Querschlag','vor',.34,.9,15,'head',{p:{r:1,y:.6,w:1.1,t:1.4},F:[.5,0,1.3],kb:2.6,kd:.25}),
     k3:t('Hammer','oben',.42,1.02,18,'head',{p:{r:1,y:1,w:1.3,t:1.3},F:[.6,-1.5,0],kb:2.4,kd:.45}),
     vor:t('Langer Stoß','stoss',.3,.8,12,'head',{p:{r:1.25,y:2,w:1,t:1},F:[2,.1,0],kb:3.6,kd:.2,re:1.2}),
     zur:t('Aufwärtsschlag','auf',.34,.9,14,'torso',{p:{r:1,y:1,w:1,t:1.2},F:[.5,1.3,0],kb:2.2,kd:.4}),
     tief:t('Feger','tief',.36,.92,10,'leg',{p:{r:1.05,y:1.1,w:1.1,t:1.3},F:[.5,.2,-1],kb:.8,kd:.65,low:1}),
     stark:t('Pfahlschlag','oben',.62,1.45,27,'head',{p:{r:1.1,y:1,w:1.7,t:1.6},F:[.6,-1.7,0],kb:3.4,kd:.8,fin:1})}},
 brech:{n:'Brechstange',g:[.12,-.42,.1],gd:[.38,-.9,.12],bl:[.3,.16,.02],bd:[.45,.7,-.55],st:[...knie(5,3),...rumpf(-4,6)],gang:.95,sw:.52,
  ki:{ab:1.2,P:[['m',.4],['v',.2],['z',.15],['d',.15],['u',.1]]},fx:'haken',
  t:{k1:t('Hakenschlag','vor',.24,.66,12,'head',{p:{r:1,y:.8,w:1,t:1},F:[.5,-.3,1.1],kb:1.8,kd:.15}),
     k2:t('Rückhandhaken','rueck',.24,.66,11,'head',{p:{r:1,y:.8,w:1,t:1},F:[.5,-.2,-1.1],kb:1.6}),
     k3:t('Endstoß','stoss',.2,.56,8,'torso',{p:{r:1.05,y:0,w:.7,t:.7},F:[1.6,0,0],kb:2.2}),
     vor:t('Heranziehen','vor',.28,.8,9,'head',{p:{r:1.1,y:.6,w:.9,t:.9},F:[-1,0,.5],kb:-1.6,zieh:1}),
     zur:t('Hakenhieb','oben',.3,.8,14,'head',{p:{r:1,y:1,w:1.1,t:1},F:[.5,-1.2,0],kb:2,kd:.3}),
     tief:t('Kniehaken','tief',.3,.8,9,'leg',{p:{r:1.05,y:1,w:1,t:1},F:[-.4,.2,-1],kb:-.4,kd:.55,low:1}),
     stark:t('Brecher','oben',.5,1.18,23,'head',{p:{r:1.05,y:1,w:1.5,t:1.5},F:[.6,-1.5,0],kb:2.8,kd:.6,fin:1,zw:.12})}}};
// Faustwaffen: Boxbewegungen (Aufnahmen), aber eigene Auswahl, eigene Haltung und eigenes Tempo
export const FAUST={
 ring:{n:'Schlagring',st:[...knie(10,2),...rumpf(-4,10),['hals','x',12]],gang:1.12,fx:'platz',ki:{ab:.95,P:[['m',.5],['v',.15],['z',.15],['d',.1],['u',.1]]},
  t:{k1:['jab',{d:5}],k2:['hook',{d:11}],k3:['upper',{d:14}],vor:['over',{d:13}],zur:['bolo',{d:13}],tief:['low',{d:8}],stark:['cross',{n:'Knöchelhammer',d:17,r:.82,kd:.35,fin:1,hv:1}]}},
 kette:{n:'Kette',st:[...knie(4,3),...rumpf(-14,4)],gang:.95,fx:'schuerf',ki:{ab:1,P:[['m',.4],['v',.25],['z',.15],['d',.1],['u',.1]]},
  t:{k1:['hook',{d:11,r:1.02}],k2:['over',{d:13,r:1}],k3:['bolo',{d:13,r:1}],vor:['cross',{d:9}],zur:['upper',{d:14}],tief:['low',{d:8}],stark:['over',{n:'Kettenhammer',d:18,r:.75,kd:.45,fin:1}]}}};
// Ruhehaltung + Gehen: gleiche Bewegung mit Drehungen darüber (Atmen und Schritte bleiben)
const qa=Array.from({length:22},()=>new T.Quaternion()),pa=new T.Vector3();
function ueber(c,ops,name){const n=c.n,Q=new Int16Array(n*88),srt=[...ops].sort((x,y)=>(x[0]=='bk')-(y[0]=='bk'));
 for(let i=0;i<n;i++){sample(c,i/60,qa,pa,false);for(const[b,a,g]of srt)dreh(qa,KN[b],a,g);for(let k=0;k<22;k++){const q=qa[k];Q[i*88+k*4]=q.x*32767;Q[i*88+k*4+1]=q.y*32767;Q[i*88+k*4+2]=q.z*32767;Q[i*88+k*4+3]=q.w*32767}}
 return{...c,name,Q,mq:null}}
// baut für jede Waffe einen eigenen Satz Bewegungen (C erbt alles andere) und trägt die Techniken in A/RE ein
export function stile(C){const S={};
 for(const w in FAUST){const s=FAUST[w],c=S[w]=Object.create(C);c.idle=ueber(C.idle,s.st,w+'_idle');c.fwd=ueber(C.fwd,s.st,w+'_fwd');c.back=ueber(C.back,s.st,w+'_back');c.gang=s.gang;
  for(const k in s.t){const[b,x]=s.t[k],m=w+'_'+k;A[m]={...A[b],c:b,...x};RE[m]=RE[b]}}
 for(const w in STIL){const s=STIL[w],c=S[w]=Object.create(C);c.idle=ueber(C.idle,s.st,w+'_idle');c.fwd=ueber(C.fwd,s.st,w+'_fwd');c.back=ueber(C.back,s.st,w+'_back');c.gang=s.gang;const base=mittel(c.idle);
  for(const k in s.t){const x=s.t[k],m=w+'_'+k,p={r:1,y:1,w:1,t:1,...x.p},h=x.h,keys=[[0,[0,0],[]],...K_[x.f]({...p,t:Math.min(2.1,p.t*1.35)}).map(([u,o],i)=>[u*h,SCHRITT[x.f][i],o]),[x.T,[0,0],[]]];
   c[m]=clip(m,base,keys,{hit:h,limb:'RH',waffe:1});c[m].bahn=B_[x.f](p);
   A[m]={n:x.n,c:m,d:x.d,z:x.z,F:x.F||[1,0,0],kb:x.kb??1,r:1,hv:x.d>=10?1:0,kd:x.kd||0,low:x.low,wn:x.wn,fin:x.fin,zw:x.zw,zieh:x.zieh,wf:x.f,w:m,nx:.18};RE[m]=x.re||1}}
 return S}
// Auswahl der Technik nach Stick (gleiche Steuerung wie ohne Waffe): Mitte = Kombo k1 -> k2 -> k3, vor, zurück, runter = tief, hoch = stark
export function wahlStil(f,i,fw){const w=f.waffe,s=STIL[w]||FAUST[w];if(!s)return null;const k=i.y<-.5?'tief':i.y>.5?'stark':fw>.5?'vor':fw<-.5?'zur':
 f.busy&&f.cn==w+'_k1'?'k2':f.busy&&f.cn==w+'_k2'?'k3':'k1';return w+'_'+k}
// Kombos je Waffe (Folge gelandeter Treffer): Name und Bonus
export const KOMBOS=[];for(const w in{...STIL,...FAUST})KOMBOS.push([[w+'_k1',w+'_k2',w+'_k3'],(STIL[w]||FAUST[w]).n+'-Kombo',1.35]);
// Bahn an Stelle u: Griff g und Richtung d im Bahn-Raum (fehlende Werte = Ruhehaltung); vor dem Treffer beschleunigt, sonst weich
const v3=a=>new T.Vector3(...a);
export function bahnAt(K,u,S,g,d){let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],x=Math.min(1,Math.max(0,(u-a[0])/(b[0]-a[0]))),e=b[0]==1?Math.pow(x,1.6):x*x*(3-2*x);
 const ga=a[1]||S.g,gb=b[1]||S.g,da=a[2]||S.gd,db=b[2]||S.gd,p=K[i-1]?K[i-1][1]||S.g:ga,q=K[i+2]?K[i+2][1]||S.g:gb;
 // Catmull-Rom für runde Bögen
 const cr=(p0,p1,p2,p3)=>{const t=e,t2=t*t,t3=t2*t;return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)};
 g.set(cr(p[0],ga[0],gb[0],q[0]),cr(p[1],ga[1],gb[1],q[1]),cr(p[2],ga[2],gb[2],q[2]));d.set(da[0]+(db[0]-da[0])*e,da[1]+(db[1]-da[1])*e,da[2]+(db[2]-da[2])*e).normalize();return g}
