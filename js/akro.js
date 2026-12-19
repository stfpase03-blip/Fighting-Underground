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
 C.sprung=clip('sprung',b,[[0,[0,0],[]],[.13,[-.12,0],[...hock(38,70),['w2','x',12]]],[.22,[.3,0],[...hock(20,30),['oaL','x',-25],['oaR','x',-25]]],
  [.4,[.6,0],[...hock(75,115),['w2','x',10],['oaL','x',-35],['oaR','x',-35]]],[.56,[.25,0],[...hock(30,40),['oaL','x',-20],['oaR','x',-20]]],[.66,[-.12,0],[...hock(40,75),['w2','x',14]]],[.86,[0,0],[]]],{luft:[.2,.62]});
 // Rolle vorwärts: tief, Kopf einziehen, einmal über den Rücken, wieder hoch. lie = Körper bleibt über dem Boden
 const tuck=[...hock(95,135),['w1','x',25],['w2','x',25],['w3','x',15],['hals','x',30],['oaL','x',-50],['oaR','x',-50],['uaL','x',-40],['uaR','x',-40]];
 C.rolle=clip('rolle',b,[[0,[0,0],[]],[.14,[-.3,.12],[...hock(70,110),['w1','x',20],['w2','x',25],['hals','x',25],['oaL','x',-40],['oaR','x',-40]]],
  [.28,[-.5,.4],[...tuck,['bk','x',90]]],[.42,[-.55,.72],[...tuck,['bk','x',180]]],[.56,[-.5,1.02],[...tuck,['bk','x',270]]],[.7,[-.32,1.28],[...hock(85,125),['w2','x',25],['bk','x',345]]],[.92,[0,1.42],[]]],{lie:1});
 C.rolleR=rueck(C.rolle,'rolleR');
 // Feger: tief auf das vordere Bein, Hände am Boden, hinteres Bein gestreckt im Bogen flach über den Boden gegen die Knöchel
 const tief=[['osL','x',-75],['wL','x',135],['fL','x',-45],['w1','x',30],['w2','x',25],['w3','x',10],['hals','x',-25],['oaL','x',-25],['oaR','x',-15],['uaL','x',85],['uaR','x',85],['bk','x',18]];
 C.feger=clip('feger',b,[[0,[0,0],[]],[.16,[-.36,.05],[...tief,['osR','z',-78],['osR','y',-35],['wR','x',8]]],[.3,[-.4,.08],[...tief,['osR','z',-82],['osR','y',25],['bk','y',18]]],
  [.4,[-.4,.1],[...tief,['osR','z',-84],['osR','y',80],['bk','y',30]]],[.55,[-.38,.1],[...tief,['osR','z',-80],['osR','y',125],['bk','y',36]]],[.72,[-.3,.08],[...tief,['osR','z',-40],['osR','y',90],['bk','y',15]]],[.95,[0,.08],[]]],{limb:'RF',hit:.4,frei:[0,1]});
 return C}
