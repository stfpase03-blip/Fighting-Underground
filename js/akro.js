// Sprung, Rolle, Feger: eigene Bewegungen aus Schlüsselhaltungen (kein fremdes Material).
// Grundlage ist die mittlere Kampfhaltung (idle). Knochen drehen um Achsen im Körperraum: x quer (+ = linke Seite), y hoch, z vorn.
// Zwischen den Schlüsseln wird weich gemischt, 60 Bilder/s, gleiches Format wie clips.daten.json (Q Int16, P Float32).
import * as T from '../lib/three.module.js';import{sample}from'./figur.js';
const PAR=[-1,0,1,2,3,4,3,6,7,8,0,10,11,12,3,14,15,16,0,18,19,20],AX={x:new T.Vector3(1,0,0),y:new T.Vector3(0,1,0),z:new T.Vector3(0,0,1)};
// Knochen: Becken 0, Wirbel 1-3, Hals 4, Kopf 5; links Schlüsselbein 6, Oberarm 7, Unterarm 8, Hand 9, Oberschenkel 10, Wade 11, Fuß 12, Ballen 13; rechts +8
const B={bk:0,w1:1,w2:2,w3:3,hals:4,kopf:5,oaL:7,uaL:8,hL:9,osL:10,wL:11,fL:12,oaR:15,uaR:16,hR:17,osR:18,wR:19,fR:20};
const W=Array.from({length:22},()=>new T.Quaternion()),r=new T.Quaternion(),ip=new T.Quaternion();
function dreh(q,k,a,g){for(let i=0;i<22;i++){const p=PAR[i];W[i].copy(p<0?q[i]:W[p]).multiply(p<0?ip.identity():q[i])}
 r.setFromAxisAngle(AX[a],g*Math.PI/180);if(k==0){q[0].premultiply(r);return}ip.copy(W[PAR[k]]);q[k].premultiply(ip).premultiply(r).premultiply(ip.invert())}
function mittel(c){const q=Array.from({length:22},()=>new T.Vector4()),m=new T.Vector3(),qq=Array.from({length:22},()=>new T.Quaternion()),pp=new T.Vector3();
 for(let i=0;i<c.n;i++){sample(c,i/60,qq,pp,true);m.add(pp);for(let k=0;k<22;k++){const a=qq[k],s=i&&(q[k].x*a.x+q[k].y*a.y+q[k].z*a.z+q[k].w*a.w)<0?-1:1;q[k].x+=a.x*s;q[k].y+=a.y*s;q[k].z+=a.z*s;q[k].w+=a.w*s}}
 return{q:q.map(v=>new T.Quaternion(v.x,v.y,v.z,v.w).normalize()),p:m.multiplyScalar(1/c.n)}}
// Schlüssel: [Zeit, [Höhe, vor], [[Knochen, Achse, Grad], ...]]; Becken (bk) zuletzt drehen, sonst stimmen die Achsen der Glieder nicht
function clip(name,base,keys,ex){const K=keys.map(([t,d,ops])=>{const q=base.q.map(a=>a.clone());for(const[b,a,g]of[...ops].sort((x,y)=>(x[0]=='bk')-(y[0]=='bk')))dreh(q,B[b],a,g);return{t,q,p:[base.p.x,base.p.y+d[0],d[1]]}});
 const T_=K[K.length-1].t,n=Math.round(T_*60)+1,Q=new Int16Array(n*88),P=new Float32Array(n*3),tq=new T.Quaternion();
 for(let i=0;i<n;i++){const t=i/60;let j=0;while(j<K.length-2&&t>K[j+1].t)j++;const a=K[j],b=K[j+1],u0=Math.min(1,Math.max(0,(t-a.t)/(b.t-a.t))),u=u0*u0*(3-2*u0);
  for(let k=0;k<22;k++){tq.copy(a.q[k]).slerp(b.q[k],u);Q[i*88+k*4]=tq.x*32767;Q[i*88+k*4+1]=tq.y*32767;Q[i*88+k*4+2]=tq.z*32767;Q[i*88+k*4+3]=tq.w*32767}
  for(let k=0;k<3;k++)P[i*3+k]=a.p[k]+(b.p[k]-a.p[k])*u}
 return{name,n,T:(n-1)/60,Q,P,...ex}}
// Rückwärts abspielen (Rolle rückwärts aus der Rolle vorwärts)
function rueck(c,name){const n=c.n,Q=new Int16Array(n*88),P=new Float32Array(n*3),e=c.P[(n-1)*3+2];for(let i=0;i<n;i++){Q.set(c.Q.subarray((n-1-i)*88,(n-i)*88),i*88);P[i*3]=c.P[(n-1-i)*3];P[i*3+1]=c.P[(n-1-i)*3+1];P[i*3+2]=c.P[(n-1-i)*3+2]-e}return{...c,name,Q,P}}
const hock=(g,k)=>[['osL','x',-g],['osR','x',-g],['wL','x',k],['wR','x',k],['fL','x',-k*.35],['fR','x',-k*.35]];
export function akro(C){const b=mittel(C.idle);
 // Sprung: in die Knie, hoch mit angezogenen Beinen, Landung federt ab. luft = Zeit in der Luft (Füße frei, kein Bodenausgleich)
 // Sprung: kurz in die Knie, gestreckt abspringen (Fußspitzen zeigen nach unten), oben Knie nur leicht gebeugt, Landung federt ab.
 // luft = Zeit in der Luft (Füße frei, kein Bodenausgleich)
 const spitz=g=>[['fL','x',g],['fR','x',g]],arme=g=>[['oaL','x',-g],['oaR','x',-g]];
 C.sprung=clip('sprung',b,[[0,[0,0],[]],[.12,[-.1,0],[...hock(32,58),['w2','x',10]]],[.22,[.22,0],[...hock(4,6),...spitz(28),...arme(22)]],
  [.4,[.42,0],[...hock(28,48),...spitz(18),...arme(15)]],[.54,[.24,0],[...hock(10,16),...spitz(10),...arme(8)]],[.65,[-.1,0],[...hock(34,62),['w2','x',10]]],[.86,[0,0],[]]],{luft:[.2,.62]});
 // Rolle vorwärts: Hände zum Boden, Kopf einziehen, rund über Schulter und Rücken abrollen, aus der Hocke wieder hoch.
 // lie = der tiefste Körperpunkt bleibt am Boden (rollt statt zu schweben); Haltung bleibt gleich rund, nur das Becken dreht
 const rund=[...hock(105,125),['w1','x',28],['w2','x',28],['w3','x',14],['hals','x',38],['oaL','x',-30],['oaR','x',-30],['uaL','x',-30],['uaR','x',-30]];
 C.rolle=clip('rolle',b,[[0,[0,0],[]],[.14,[-.28,.1],[...hock(60,95),['w1','x',22],['w2','x',22],['hals','x',20],['oaL','x',-45],['oaR','x',-45],['uaL','x',40],['uaR','x',40]]],
  [.26,[-.45,.32],[...rund,['bk','x',60]]],[.36,[-.5,.52],[...rund,['bk','x',120]]],[.46,[-.5,.74],[...rund,['bk','x',180]]],[.56,[-.5,.95],[...rund,['bk','x',240]]],[.66,[-.45,1.15],[...rund,['bk','x',300]]],
  [.76,[-.32,1.3],[...hock(70,105),['w2','x',18],['bk','x',350]]],[.94,[0,1.4],[]]],{lie:1});
 C.rolleR=rueck(C.rolle,'rolleR');
 // Feger: tief auf das vordere Bein, Hände am Boden, Becken bleibt ruhig; das hintere Bein liegt gestreckt seitlich am Boden
 // und fegt im flachen Bogen nach vorn gegen die Knöchel, danach zurück in die Hocke
 const tief=[['osL','x',-80],['wL','x',130],['fL','x',-40],['w1','x',30],['w2','x',28],['w3','x',10],['hals','x',-30],['oaL','x',-35],['oaR','x',-25],['uaL','x',85],['uaR','x',85]],bein=(y,z=-80)=>[['osR','z',z],['osR','y',y],['wR','x',4]];
 C.feger=clip('feger',b,[[0,[0,0],[]],[.15,[-.4,.08],[...tief,['osR','z',-45],['osR','y',15],['wR','x',35]]],[.26,[-.42,.15],[...tief,...bein(20)]],
  [.4,[-.42,.24],[...tief,...bein(85)]],[.52,[-.42,.25],[...tief,...bein(110)]],[.7,[-.32,.22],[...tief,['osR','z',-35],['osR','y',70],['wR','x',50]]],[.92,[0,.22],[]]],{limb:'RF',hit:.4,frei:[0,1]});
 return C}
export{clip,mittel,dreh,rueck};
