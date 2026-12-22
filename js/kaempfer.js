// Kaempfer: mischt Bewegungen, setzt Fuesse, zielt Faeuste, federt Treffer ab und faellt als Ragdoll
import * as T from '../lib/three.module.js';
import{sample}from'./figur.js';import{WAFFEN}from'./waffen.js';import{STIL,bahnAt}from'./stil.js';import{A}from'./technik.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const PEL=0,S1=1,S2=2,S3=3,NK=4,HD=5,CL=6,UA=7,LA=8,HA=9,TH=10,CA=11,FO=12,BA=13,R_=8; // rechts = +8
export const HIP=PEL,HEAD=HD,CHEST=S3;
const t1=V(),t2=V(),t3=V(),t4=V(),t5=V(),s1=V(),s2=V(),s3=V(),s4=V(),s5=V(),s6=V(),s7=V(),s8=V(),s9=V(),s10=V(),s11=V(),s12=V(),s13=V(),s14=V(),s15=V(),sq1=Q(),sq2=Q(),sq3=Q(),sq4=Q(),sm2=new T.Matrix4(),// feste Zwischenwerte (keine neuen Objekte je Bild)
 q1=Q(),q2=Q(),q3=Q(),m1=new T.Matrix4(),UP=V(0,1,0);
const rotv=(v,q)=>{const a=v.length();return a<1e-6?q.identity():q.setFromAxisAngle(t5.copy(v).multiplyScalar(1/a),a)};
// Beinarbeit: Dauer eines Schrittpaars beim Gehen (vorderer und hinterer Fuß im Wechsel)
const TAKT=.34;
// Faustschläge wie beim Boxen, ganz aus der Grundstellung gebaut (keine Aufnahme mit riesigem Ausfallschritt).
// hip/brust = Drehung in den Schlag, hol = Ausholen dagegen, vor = Vorbeugen, tief = in die Knie, duck = kurz abtauchen vorher,
// schub = Gewicht nach vorn (m), ell = Ellbogen-Richtung (vor, hoch, raus), weg = Umweg der Faust (hoch, raus)
const SCHLAG={jab:{hip:.12,brust:.2,hol:0,vor:.05,tief:.015,duck:0,schub:.05,ell:[0,-1,.45],weg:[0,0]},
 cross:{hip:.42,brust:.34,hol:.15,vor:.09,tief:.03,duck:0,schub:.09,ell:[0,-1,.45],weg:[0,0]},
 hook:{hip:.42,brust:.4,hol:.45,vor:.03,tief:.035,duck:0,schub:.11,ell:[-.2,.12,1],weg:[.02,.42]},
 over:{hip:.4,brust:.36,hol:.3,vor:.17,tief:.035,duck:0,schub:.11,ell:[-.1,.75,.8],weg:[.15,.24]},
 upper:{hip:.3,brust:.28,hol:.3,vor:-.05,tief:-.015,duck:.065,schub:.11,ell:[.1,-1,.35],weg:[-.3,.06]},
 bolo:{hip:.4,brust:.32,hol:.4,vor:.1,tief:.055,duck:.01,schub:.11,ell:[-.35,-.55,.9],weg:[-.2,.3]},
 low:{hip:.3,brust:.28,hol:.1,vor:.24,tief:.09,duck:0,schub:.11,ell:[0,-1,.45],weg:[0,0]}};
// Tritte: wie weit sich der Oberkörper zum Ausgleich zurücklehnt
const LEHNEN={kick:.17,push:.26,high:.1,lowk:.09};
const basis=(x,y,q)=>{t3.copy(x).normalize();t4.copy(y).addScaledVector(t3,-y.dot(t3)).normalize();t5.crossVectors(t3,t4);return q.setFromRotationMatrix(m1.makeBasis(t3,t4,t5))};

// Grundstellung nur leicht wippen lassen: Mischung aus mittlerer Haltung und Bewegung (a=0 ganz ruhig)
function calm(c,tq,p,a){if(!c.mq){const q=Array.from({length:22},()=>new T.Vector4()),m=V(),qq=Array.from({length:22},Q),pp=V();for(let i=0;i<c.n;i++){sample(c,i/60,qq,pp,true);m.add(pp);for(let k=0;k<22;k++){const r=qq[k],s=i&&(q[k].x*r.x+q[k].y*r.y+q[k].z*r.z+q[k].w*r.w)<0?-1:1;q[k].x+=r.x*s;q[k].y+=r.y*s;q[k].z+=r.z*s;q[k].w+=r.w*s}}
 c.mq=q.map(v=>new T.Quaternion(v.x,v.y,v.z,v.w).normalize());c.mp=m.multiplyScalar(1/c.n)}
 for(let k=0;k<22;k++)tq[k].copy(c.mq[k]).slerp(q1.copy(tq[k]),a);p.lerpVectors(c.mp,t2.copy(p),a)}
export class Kaempfer{
 constructor(fig,C,x,dir,o={}){this.f=fig;this.C=C;this.o=o;this.max=o.hp||100;this.pw=o.pw||1;
  const c=fig.c;this.par=c.par.slice(0,22);this.off=[];for(let i=0;i<22;i++)this.off.push(fig.bones[i].position.clone());
  this.q=Array.from({length:22},Q);this.W=Array.from({length:22},Q);this.pos=Array.from({length:22},()=>V());this.from=Array.from({length:22},Q);this.hip=V();this.fromH=V();this.p=V();this.p2=V();this.tq=Array.from({length:22},Q);
  this.sp={head:[V(),V(),150,11],chest:[V(),V(),115,12],spine:[V(),V(),105,12],hip:[V(),V(),140,14]};
  const J=fig.J,ix=fig.ix;this.fist=['_l','_r'].map(s=>J[ix['middle_01'+s]].clone().sub(J[ix['hand'+s]]));this.ankR=J[ix.foot_l].y;this.balR=J[ix.ball_l].y;this.headC=V(0,.085,.035);
  this.feet=[0,1].map(()=>({w:V(),on:false,s:-1,a:V(),h:0,d:.16}));this.reset(x,dir);this.hp=this.lag=this.max}
 reset(x,dir){Object.assign(this,{x,dir,st:'idle',clip:null,t:0,rate:1,hit:false,bl:0,bT:0,mv:0,ph:Math.random()*1.7,wph:0,cr:0,kb:0,rag:null,guard:100,blink:1,hurt:0,in:{x:0,y:0},buf:null,combo:0,ct:0,bt:0,loc:0,aim:null,lim:0,tm:Math.random()*9,open:0,hit2:0,sta:100,wak:0,wob:0,wimm:0,kon:0,lahm:0,kette:[],zb:9,wb:false,pary:false,blt:0,gL:null,gw:1});
  for(const k in this.sp){this.sp[k][0].set(0,0,0);this.sp[k][1].set(0,0,0)}for(const g of this.feet){g.on=false;g.s=-1}this.hp=this.lag=this.max;this.first=true;this.pose(0)}
 get busy(){return this.st!='idle'}
 // in der Luft (Sprung): Füße frei, Boden nicht nachführen
 get luft(){const c=this.clip;return!!(c&&c.luft&&this.st=='akro'&&this.t>c.luft[0]&&this.t<c.luft[1])}
 snap(T_){// Arme und Beine so übernehmen, wie man sie sieht (nach dem Zurechtziehen), sonst zuckt das Glied beim Übergang zurück
  for(const o of[0,R_])for(const i of[UA,LA,HA,TH,CA,FO])this.q[i+o].copy(q1.copy(this.W[this.par[i+o]]).invert().multiply(this.W[i+o]));
  for(let i=0;i<22;i++)this.from[i].copy(this.q[i]);(this.fromW||(this.fromW=Q())).copy(this.yaw).multiply(this.q[0]);this.fromH.copy(this.hip);this.bT=T_;this.bl=0}
 // Wechsel der Bewegung: weicher Uebergang aus der gerade sichtbaren Haltung
 go(st,clip,T_=.12,rate=1){if(this.clip)this.x+=this.root*this.dir;this.snap(T_);this.st=st;this.clip=clip?this.C[clip]:null;this.cn=clip;this.t=0;this.rate=rate;this.hit=false;this.aim=null;this.root=0;this.kf=this.kz=null}
 // Faustschlag (ohne Waffen-Stil): wird aus der Grundstellung gebaut
 boxt(){const c=this.clip;return this.st=='att'&&c&&c.hit&&!c.bahn&&!c.lie&&!c.frei&&!(this.f.waffe&&STIL[this.waffe])&&SCHLAG[c.name]||null}
 sampleTo(dt){const C=this.C,L=this.f.leg;let p=this.p;const box=this.boxt();
  if(this.clip&&!box){const c=this.clip,h=c.hit,att=this.st=='att'&&h&&!c.bahn&&!c.lie,t=att&&this.t<h?h*Math.pow(this.t/h,1.3):this.t;sample(c,t,this.tq,p,c.name=='win')}
  else{this.ph+=dt*(.8+.3*(1-this.hp/this.max));sample(C.idle,this.ph,this.tq,p,true);calm(C.idle,this.tq,p,this.amp??.4)}
  const rm=this.clip&&this.clip.hit&&!box?.8:1,vorn=p.z*L*rm;this.root=box?0:vorn;
  if(this.dir<0)for(let i=0;i<22;i++){ // spiegeln: beide zeigen der Kamera die Brust
   const j=i<6?i:i<14?i+8:i-8;if(j<i)continue;const a=this.tq[i],b=this.tq[j];if(i==j)a.set(a.x,-a.y,-a.z,a.w);else{const x=a.x,y=a.y,z=a.z,w=a.w;a.set(b.x,-b.y,-b.z,b.w);b.set(x,-y,-z,w)}}
  const cr=this.cr*.3*(this.clip?.6:1);t1.set(this.x+vorn*this.dir,p.y*L-cr,-p.x*L*.55);
  if(this.bT>0){this.bl+=dt;const u=clamp(this.bl/this.bT),k=u*u*u*(u*(u*6-15)+10);if(u>=1)this.bT=0;for(let i=0;i<22;i++)this.q[i].copy(this.from[i]).slerp(this.tq[i],k);this.q[0].copy(this.fromW).slerp(q1.copy(this.yaw).multiply(this.tq[0]),k).premultiply(q2.copy(this.yaw).invert());this.hip.copy(this.fromH).lerp(t1,k)}
  else{for(let i=0;i<22;i++)this.q[i].copy(this.tq[i]);this.hip.copy(t1)}}
 fk(i){const p=this.par[i],W=this.W[i];if(p<0)W.copy(this.yaw).multiply(this.q[i]);else{W.copy(this.W[p]).multiply(this.q[i]);this.pos[i].copy(this.off[i]).applyQuaternion(this.W[p]).add(this.pos[p])}
  const a=i==S2?this.aS:i==S3?this.aC:i==NK?this.aN:i==HD?this.aN:null;if(a)W.premultiply(a)}
 kids(i){for(let j=i+1;j<22;j++)if(this.par[j]==i)(this.fk(j),this.kids(j))}
 // Tempo über den Boden, Neigen beim Anlaufen/Bremsen, leichtes Federn im Stand
 schwung(dt){if(this.first||this.lx==null){this.lx=this.x;this.vx_=0;this.ax_=0;this.puls=Math.random()*9}
  if(dt>0){const v=clamp((this.x-this.lx)/dt,-3,3),a=clamp((v-this.vx_)/dt,-12,12),k=1-Math.exp(-dt*14);this.vx_+=(v-this.vx_)*k;this.ax_+=(a-this.ax_)*(1-Math.exp(-dt*7));this.lx=this.x}
  const ruhig=!this.clip&&this.st=='idle'&&!this.wob&&!this.locker,frisch=.35+.65*(this.sta??100)/100;this.feder=(this.feder||0)+((ruhig?1:0)-(this.feder||0))*Math.min(1,dt*6);this.puls+=dt*(5+4*frisch);
  const geht=Math.min(1,Math.abs(this.vx_)/.8);this.bob=this.feder*(Math.sin(this.puls)*.009*frisch*(1-geht)-.004*geht);this.wiege=this.feder*Math.sin(this.puls*.37)*.014*(1-geht);
  this.neig=clamp(-(this.vx_*.045+this.ax_*.008),-.11,.11)*this.feder;
  const c=this.clip;if(this.st=='att'&&c&&c.hit&&!c.bahn){const h=c.hit,e=ss(h-.16,h,this.t)*(1-ss(h+.05,h+.28,this.t));this.neig+=this.dir*e*(LEHNEN[c.name]||(c.name=='cross'||c.name=='over'?-.09:0))}}
 spring(dt){const n=Math.max(1,Math.ceil(dt/.009)),h=dt/n;for(const k in this.sp){const[x,v,K,D]=this.sp[k];for(let i=0;i<n;i++){v.addScaledVector(x,-K*h).multiplyScalar(Math.exp(-D*h));x.addScaledVector(v,h)}const m=k=='hip'?.3:k=='head'?1.05:.75;if(x.length()>m){x.setLength(m);v.multiplyScalar(.6)}}
  this.aN=rotv(t1.copy(this.sp.head[0]).multiplyScalar(.5),this.aN||Q()).clone();this.aC=rotv(this.sp.chest[0],Q());t2.copy(this.sp.spine[0]);t2.z+=this.neig||0;this.aS=rotv(t2,Q())}
 // Zwei-Knochen-IK: a Wurzel, b Gelenk, c Ende
 ik(a,b,c,tg,keep){const P=this.pos,W=this.W,A=P[a],l1=A.distanceTo(P[b]),l2=P[b].distanceTo(P[c]),d=clamp(A.distanceTo(tg),Math.abs(l1-l2)+.02,(l1+l2)*.9985);if(keep)q3.copy(W[c]);
  t1.copy(P[b]).sub(A);t2.copy(P[c]).sub(A);const ax=s1.crossVectors(t2,t1);if(ax.lengthSq()<1e-7)ax.set(0,0,1).applyQuaternion(W[a]).cross(t2);ax.normalize();
  const c0=t2.length(),an=(x,y,z)=>Math.acos(clamp((x*x+y*y-z*z)/(2*x*y),-1,1)),dA=an(l1,d,l2)-an(l1,c0,l2),dB=an(l1,l2,d)-an(l1,l2,c0);
  q1.setFromAxisAngle(ax,dA);const qA=sq1.copy(q1),qB=sq2.setFromAxisAngle(ax,dA+dB);
  t1.applyQuaternion(qA);const e=s2.copy(P[c]).sub(P[b]).applyQuaternion(qB);t2.copy(t1).add(e).normalize();q2.setFromUnitVectors(t2,t3.copy(tg).sub(A).normalize());
  W[a].premultiply(qA).premultiply(q2);W[b].premultiply(qB).premultiply(q2);P[b].copy(t1.applyQuaternion(q2)).add(A);P[c].copy(e.applyQuaternion(q2)).add(P[b]);
  if(keep)W[c].copy(q3);else W[c].premultiply(qB).premultiply(q2)}
 end(l){const r=l[0]=='R'?1:0;if(l[1]=='H'){const i=HA+r*R_;return V().copy(this.fist[r]).applyQuaternion(this.W[i]).add(this.pos[i])}const i=FO+r*R_;return V().copy(this.pos[i]).lerp(this.pos[BA+r*R_],.55)}
 get head(){return V().copy(this.headC).applyQuaternion(this.W[HD]).add(this.pos[HD])}
 get belly(){return V().copy(this.pos[S1]).lerp(this.pos[NK],.38)}
 limb(){const l=this.clip.limb;return this.dir>0?l:(l[0]=='L'?'R':'L')+l[1]}
 pose(dt){
  if(this.rag){this.ragPose();this.write();this.face(dt);return}
  this.yaw=(this.yaw||Q()).setFromAxisAngle(UP,this.dir*Math.PI/2);this.sampleTo(dt);this.schwung(dt);this.spring(dt);
  const P=this.pos,W=this.W,lie=this.st=='getup'||!!(this.clip&&this.clip.lie),hoch=this.luft;
  // Schlag: e = wie weit drin, w = Ausholen; rechte Hand dreht anders herum als linke
  const box=this.boxt();let be=0,bw=0,br=0,drop=0,schub=0;if(box){const t=this.t,h=this.clip.hit;br=this.limb()[0]=='R'?1:0;be=t<h?ss(h*.3,h,t):1-ss(h+.05,h+.34,t);bw=ss(0,h*.4,t)*(1-ss(h*.4,h*.85,t));
   const sg=br?1:-1,k=be-bw*box.hol,hip=sg*box.hip*k,br2=sg*box.brust*k,vor=-this.dir*box.vor*be;drop=box.tief*be+box.duck*bw;schub=this.dir*(box.schub*be-.02*bw);
   this.q[0].premultiply(q1.setFromAxisAngle(UP,hip*ss(0,.08,t)));const Z=t5.set(0,0,1);this.aS.premultiply(q2.setFromAxisAngle(UP,br2*.5)).premultiply(q3.setFromAxisAngle(Z,vor*.6));this.aC.premultiply(q2.setFromAxisAngle(UP,br2*.5)).premultiply(q3.setFromAxisAngle(Z,vor*.4));
   // Kopf bleibt beim Gegner
   this.aN.premultiply(q2.setFromAxisAngle(UP,-(hip+br2)*.42)).premultiply(q3.setFromAxisAngle(Z,-vor*.4))}
  P[0].copy(this.hip).add(this.sp.hip[0]);P[0].add(t1.copy(this.f.hipOff).applyQuaternion(q1.copy(this.yaw).multiply(this.q[0])));this.fk(0);this.kids(0);
  // Bodenkontakt: kein Schweben, kein Einsinken
  const low=s=>Math.min(P[FO+s*R_].y-this.ankR,P[BA+s*R_].y-this.balR),l0=low(0),l1=low(1);let dy=-Math.min(l0,l1);if(lie){if(!(this.clip&&this.clip.lie))dy=Math.max(0,dy);for(const[i,r]of[[0,.1],[S3,.1],[NK,.08],[HD,.06],[UA,.07],[UA+R_,.07],[LA,.04],[LA+R_,.04],[HA,.03],[HA+R_,.03],[CA,.05],[CA+R_,.05]])dy=Math.max(dy,r-P[i].y);dy=(this.ly||0)+(dy-(this.ly||0))*Math.min(1,dt*42);this.ly=dy}else {this.ly=0;dy=clamp(dy,-.14,.14)}this.gy=this.first||lie?dy:hoch?this.gy:this.gy+(dy-this.gy)*Math.min(1,dt*22);P[0].y+=this.gy;for(let i=1;i<22;i++)P[i].y+=this.gy;
  // Federn und Gewicht verlagern: nur der Körper, die Füße bleiben am Boden
  const bob=this.bob||0,wg=this.wiege||0;for(let i=0;i<22;i++){P[i].y+=bob-drop;P[i].x+=wg+schub}
  const vx=this.vx_||0,geht=!this.clip&&this.st=='idle'&&Math.abs(vx)>.22&&!lie,takt=TAKT/Math.sqrt(this.C.gang||1),F=this.feet;
  // neu losgehen: der Fuß in Laufrichtung setzt zuerst (nie überkreuzen)
  if(geht&&(!this.lief||Math.sign(vx)!=this.lief))this.nf=(P[FO].x-P[FO+R_].x)*vx>0?0:1;this.lief=geht?Math.sign(vx):0;
  // Fuesse bleiben stehen und setzen mit echten Schritten nach
  // Waffenschlag: Ausfallschritt mit dem vorderen Fuß, der hintere stützt (zieht nur leicht nach)
  const c_=this.clip,hieb=this.st=='att'&&c_&&c_.waffe;let aus=0,vf=0;
  if(hieb){if(!this.anker||this.t<.03)this.anker=F.map((g,i)=>(g.c||P[FO+i*R_]).x);const h=c_.hit;aus=ss(h*.45,h*.95,this.t)*(1-ss(h+.22,c_.T-.08,this.t));vf=(this.anker[0]-this.anker[1])*this.dir>0?0:1}
  for(let s=0;s<2;s++){const g=F[s],a=FO+s*R_,b=BA+s*R_,D=V().copy(P[a]),lift=low(s)-bob+drop;D.x-=wg+schub;D.y-=bob-drop;if(hieb){const z=this.anker[s]+this.dir*(s==vf?.27:.05)*aus;D.x+=(z-D.x)*(1-ss(c_.T-.15,c_.T,this.t))}if(D.y-this.ankR<0)D.y=this.ankR;const sink=this.balR-P[b].y;if(sink>0)D.y+=sink*.9;
   // beim Schlag rücken beide Füße mit: vorderer zuerst, hinterer gleich nach (Stand bleibt kompakt, kein Spagat)
   if(box){const vorn=(P[a].x-P[FO+(1-s)*R_].x)*this.dir>0;if(!g.on){g.on=true;g.r=null;g.w.copy(g.c&&!this.first?g.c:D)}g.s=-1;const k=1-Math.exp(-dt*(vorn?30:24)),dx=D.x-g.w.x,dz=D.z-g.w.z;g.w.x+=dx*k;g.w.z+=dz*k;g.h=Math.min(.04,Math.hypot(dx,dz)*.3);
    D.x=g.w.x;D.z=g.w.z;D.y+=g.h+(!vorn&&s==br?.05*be:0)/* hintere Ferse hoch bei der Schlaghand */;g.c=V().copy(D);const bo=V().copy(P[b]).sub(P[a]);this.ik(TH+s*R_,CA+s*R_,a,D,true);P[b].copy(bo).add(P[a]);continue}
   const fr=this.clip&&this.clip.frei,air=lie||hoch||this.st=='win'||lift>.075||this.first||this.st=='att'&&this.cn=='lowk'&&s==(this.limb()[0]=='R'?1:0)||!!(fr&&fr[s^(this.dir<0?1:0)]);
   if(air){if(g.on||g.s>=0){g.r=V().copy(g.c||D).sub(D);g.on=false;g.s=-1}if(g.r){g.r.multiplyScalar(Math.exp(-15*dt));D.add(g.r)}}
   else{if(!g.on){g.on=true;g.r=null;g.w.copy(g.c&&!this.first?t1.copy(g.c).lerp(D,.35):D);g.s=-1}
    if(g.s>=0){g.s+=dt/g.d;const u=Math.min(1,g.s),k=ss(0,1,u);
     // beim Gehen ein Stück voraus aufsetzen, damit der Körper über den Fuß läuft
     const zx=D.x+(g.geht?vx*takt*.25:0);g.w.x=g.a.x+(zx-g.a.x)*k;g.w.z=g.a.z+(D.z-g.a.z)*k;g.h=Math.sin(u*Math.PI)*g.H;if(g.s>=1){g.s=-1;g.h=0;if(g.geht)this.nf=1-s;if(!g.geht||s==0)this.step&&this.step(this)}}
    else{g.h=0;const e=Math.hypot(g.w.x-D.x,g.w.z-D.z),o=F[1-s];if(e>1.4)g.w.copy(D);
     else if(geht&&e<.45){if(this.nf==s&&o.s<0){g.s=0;g.geht=true;g.a.copy(g.w);g.d=takt*.46;g.H=.028}}
     else if(e>.075&&(o.s<0||e>.3)){g.s=0;g.geht=false;g.a.copy(g.w);g.d=clamp(.1+e*.4,.12,.24);g.H=Math.min(.1,.015+e*.2)}}
    D.x=g.w.x;D.z=g.w.z;D.y+=g.h}
   g.c=V().copy(D);const bo=V().copy(P[b]).sub(P[a]);this.ik(TH+s*R_,CA+s*R_,a,D,true);P[b].copy(bo).add(P[a])}
  // Beintritt: eigene, saubere Fussbahn (die Aufnahme tritt kaum nach vorn, das Zurechtziehen liess das Bein wabbeln)
  const eigen=this.st=='att'&&this.cn=='lowk'&&this.clip;if(eigen)this.beintritt();
  // Faust oder Fuss ins Ziel fuehren
  const faust=this.schlag();
  if(!eigen&&!faust&&this.clip&&this.clip.hit&&this.aim&&!this.clip.bahn){const h=this.clip.hit,w=this.stopAim??(ss(h-.13,h-.01,this.t)*(1-ss(h+.05,h+.2,this.t)));if(w>.01){const l=this.limb(),r=l[0]=='R'?1:0,e=this.end(l),d=t4.copy(this.aim).sub(e),m=l[1]=='H'?.42:.4;if(d.length()>m)d.setLength(m);d.multiplyScalar(w);const base=(l[1]=='H'?UA:TH)+r*R_,tg=V().copy(P[base+2]).add(d);
   // Bein nie ganz durchstrecken (sonst schnappt das Knie und wirkt wie Gummi)
   if(l[1]!='H'){const o=V().copy(tg).sub(P[base]),max=(P[base].distanceTo(P[base+1])+P[base+1].distanceTo(P[base+2]))*.975;if(o.length()>max)tg.copy(P[base]).add(o.setLength(max))}if(l[1]=='H')this.ik(base,base+1,base+2,tg,false);else{const bo=V().copy(P[base+3]).sub(P[base+2]);this.ik(base,base+1,base+2,tg,true);P[base+3].copy(bo).add(P[base+2])}}}
  const wm=this.waffenArm(dt);
  // Deckung: Unterarme vors Gesicht oder vor den Bauch (Hände mit Waffe hält waffenArm)
  if(this.bt>0){const k=ss(0,.1,this.bt)*ss(0,.05,this.bage=(this.bage||0)+dt)*.92,H=this.head,lo=this.bz=='torso';for(let r=0;r<2;r++){if(wm>>r&1)continue;const zz=(r?1:-1)*(this.dir>0?1:-1)*.075,tg=lo?V(this.belly.x+this.dir*.27,this.belly.y+.12+r*.07,this.belly.z+zz):V(H.x+this.dir*.17,H.y-.12+r*.03,H.z+zz),c=P[HA+r*R_];tg.lerpVectors(c,tg,k);this.ik(UA+r*R_,LA+r*R_,HA+r*R_,tg,false)}}else this.bage=0;
  // Editor: entspannte Pose, Arme hängen locker neben dem Körper (freie Sicht auf Brust und Arme)
  if(this.locker>.01){const k=this.locker;for(let r=0;r<2;r++){const a=UA+r*R_,s=P[a],o=V().copy(s).sub(P[UA+(1-r)*R_]);o.y=0;o.normalize();const l=s.distanceTo(P[a+1])+P[a+1].distanceTo(P[a+2]),tg=V(s.x+o.x*.07*l+this.dir*.05*l,s.y-l*.95,s.z+o.z*.07*l);tg.lerpVectors(P[a+2],tg,k);this.ik(a,a+1,a+2,tg,false)}}
  this.first=false;this.write();this.face(dt)}
 // Schläge und Tritte wie beim Boxen: die freie Hand bleibt als Deckung am Kinn, die Faust geht auf ihrem Weg ins Ziel und zurück.
 // Gibt true zurück, wenn die Faust schon geführt ist.
 schlag(){const c=this.clip;if(this.st!='att'||!c||!c.hit||c.bahn||c.lie||c.frei||this.f.waffe&&STIL[this.waffe])return false;
  const P=this.pos,s=this.dir,t=this.t,h=c.hit,l=this.limb(),fuss=l[1]=='F',r=l[0]=='R'?1:0,w=ss(0,.08,t),H=this.head;
  // welche Seite außen ist, wird beim Ausholen festgelegt (bei quer gedrehtem Körper würde es sonst hin- und herspringen)
  if(t<.03||this.aussen==null)this.aussen=Math.sign(P[UA+R_].z-P[UA].z)||s;const aus=i=>i?this.aussen:-this.aussen,deckung=i=>V(H.x+s*.16,H.y-.14,H.z+aus(i)*.085),pol=(i,v)=>{const S=P[UA+i*R_];return V(S.x+s*v[0],S.y+v[1],S.z+aus(i)*v[2])};
  const arm=(i,tg,p)=>this.ikPole(UA+i*R_,LA+i*R_,HA+i*R_,tg,p);
  for(let i=0;i<2;i++){if(!fuss&&i==r)continue;const d=deckung(i);
   // beim Tritt sinkt der Arm auf der Trittseite etwas (Gleichgewicht)
   if(fuss&&i==r){d.y-=.16;d.x-=s*.05}arm(i,d.lerpVectors(P[HA+i*R_],d,w*(fuss?.97:.92)),pol(i,SCHLAG.jab.ell))}
  if(fuss)return false;
  const art=SCHLAG[c.name]||SCHLAG.jab,S=P[UA+r*R_],G=deckung(r),z=this.aim||V(S.x+s*.55,H.y-(c.name=='low'?.4:.03),H.z);
  // schnell raus (zum Treffer hin immer schneller), kurz halten, zurück in die Deckung
  const u=t<h?Math.pow(t/h,2.1):1-ss(h+.04,Math.min(c.T-.05,h+.3),t),E=V().copy(z).sub(S).setLength(.07).negate().add(z),
   M=V().copy(G).add(E).multiplyScalar(.5);if(c.name=='upper')E.y-=.02;M.y+=art.weg[0];M.z+=aus(r)*art.weg[1];if(c.name=='upper')M.y=Math.min(G.y,E.y)-.3;
  const v=1-u,B=V().copy(G).multiplyScalar(v*v).addScaledVector(M,2*u*v).addScaledVector(E,u*u),ziel=V().copy(P[HA+r*R_]).lerp(B,w),p=pol(r,SCHLAG.jab.ell).lerp(pol(r,art.ell),Math.min(1,u*1.5));
  arm(r,ziel,p);
  // Faust genau auf den Punkt (Handgelenk sitzt etwas davor)
  if(u>.6){const fehlt=V().copy(B).sub(E).add(z).setY(c.name=='upper'?z.y-.02+B.y-E.y:z.y+B.y-E.y).sub(this.end(l));if(fehlt.length()<.2)arm(r,ziel.addScaledVector(fehlt,w*ss(.6,.95,u)),p)}
  return true}
 beintritt(){const P=this.pos,c=this.clip,h=c.hit,s=this.dir,r=this.limb()[0]=='R'?1:0,a=TH+r*R_,f=FO+r*R_,g=this.feet[r];
  if(!this.kf){const st=g.c||P[f];this.kf=V(st.x-this.x,Math.max(this.ankR,st.y),st.z)}
  if(this.t<h-.04||!this.kz){const z=this.aim&&Math.abs(this.aim.x-this.x)<1.15?this.aim:null;this.kz=z?V(z.x,Math.min(.62,z.y),z.z):V(this.x+s*.75,.45,P[a].z)}
  const start=V(this.kf.x+this.x,this.kf.y,this.kf.z),ziel=this.kz,mitte=V(start.x+(ziel.x-start.x)*.3,Math.max(start.y,ziel.y)*.9,(start.z+ziel.z)/2);
  const u=this.t<h?ss(0,1,this.t/h):1-ss(h+.05,c.T-.03,this.t),v=1-u,tg=V().copy(start).multiplyScalar(v*v).addScaledVector(mitte,2*u*v).addScaledVector(ziel,u*u);
  const o=V().copy(tg).sub(P[a]),max=(P[a].distanceTo(P[a+1])+P[a+1].distanceTo(P[f]))*.97;if(o.length()>max)tg.copy(P[a]).add(o.setLength(max));
  const bo=V().copy(P[BA+r*R_]).sub(P[f]);this.ikPole(a,a+1,f,tg,V(P[a].x+s,P[a].y+.25,P[a].z));P[BA+r*R_].copy(P[f]).add(bo)}
 // Waffen: große Waffen nur in der Waffenhand (hinten) sichtbar. Mit Kampfstil (stil.js) führt die Hand die Waffe auf ihrer Bahn:
 // Griffpunkt + Richtung (Ruhe, Block oder Bahn der Technik), die Hand dreht so, dass der Stiel quer in der Faust liegt (Handgelenk gerade,
 // Unterarm dreht die Hälfte mit). Zweihänder: die zweite Hand greift am Griff darunter (Block: am anderen Ende).
 // Gibt zurück, welche Hände geführt sind (Bit 0 links, Bit 1 rechts), die Deckung lässt diese in Ruhe.
 waffenArm(dt){const fw=this.f.waffe;this.wseg=null;if(!fw)return 0;const rm=this.dir>0?1:0;if(!fw.zwei){fw[0].visible=rm==0;fw[1].visible=rm==1}
  const S=STIL[this.waffe];if(!S)return 0;
  const P=this.pos,s=this.dir,ua=UA+rm*R_,uo=UA+(1-rm)*R_,Sh=P[ua],c=this.clip,att=this.st=='att'&&c&&c.bahn,k=1-Math.exp(-dt*(att?45:14));
  let zs=Math.sign(Sh.z-P[uo].z);if(Math.abs(Sh.z-P[uo].z)<.03)zs=1;
  const frei=this.st=='getup'||this.st=='akro'||this.st=='win';this.gw=(this.gw??1)+((frei?0:1)-(this.gw??1))*Math.min(1,dt*(frei?20:6));if(this.gw<.02)return 0;
  if(!this.gL){this.gL=V(...S.g);this.dL=V(...S.gd).normalize();this.zw2=0}
  let zw=S.zw||0,end=0,u=-1;const gT=t4,dT=t5;
  if(att){u=this.t/c.hit;bahnAt(c.bahn,u,S,gT,dT);const a=A[this.cn];if(a&&a.zw)zw=a.zw;
   const la=c.bahn[c.bahn.length-1][0],ue=c.T/c.hit*.94;if(u>la){const w=ss(la,ue,u);gT.lerp(t1.set(...S.g),w);dT.lerp(t2.set(...S.gd),w)}}
  else if(this.bt>0){gT.set(...S.bl);dT.set(...S.bd);if(S.bo){zw=0;end=S.bo}}else{gT.set(...S.g);dT.set(...S.gd);gT.y+=.008*Math.sin(this.ph*3.1)}
  if(this.first||(this.gk=(this.gk||0)+dt)<.05&&false){this.gL.copy(gT);this.dL.copy(dT)}else{const kw=att?1-Math.exp(-dt*(45+140*ss(.45,.85,u))):k;this.gL.lerp(gT,kw);this.dL.lerp(dT,kw)}this.dL.normalize();
  this.zw2+=((zw||end?1:0)-this.zw2)*Math.min(1,dt*(att?30:12));
  const L2W=(v,o)=>o.set(s*v.x,v.y,zs*v.z),G=L2W(this.gL,V()).add(Sh),D=L2W(this.dL,V()).normalize();
  // Treffer: die Schlagfläche der Waffe trifft genau den Zielpunkt (Bahn wird um den Unterschied gebogen)
  if(att&&this.aim){const kk=c.bahn.find(x=>x[0]==1);if(kk){const g1=L2W(V(...(kk[1]||S.g)),V()).add(Sh),d1=L2W(V(...(kk[2]||S.gd)),V()).normalize(),cv=V().copy(this.aim).sub(g1.addScaledVector(d1,S.sw));if(cv.length()>.38)cv.setLength(.38);G.addScaledVector(cv,ss(.66,1,u)*(1-ss(1.12,1.55,u)))}}
  const wt=this.gw,gr=fw[rm].userData.griff,h=HA+rm*R_,la=LA+rm*R_;
  const pole=s15.copy(Sh).addScaledVector(t1.set(0,0,zs),.35).addScaledVector(t2.set(s,0,0),.1+.3*ss(0,.35,this.gL.y)).add(t3.set(0,-.5+.9*ss(0,.35,this.gL.y),0));
  this.greif(ua,la,h,gr,G,D,pole,wt);
  const len=(WAFFEN[this.waffe]||{}).len||.5,sw=S.sw;this.wseg=[V().copy(G).addScaledVector(D,sw*.45),V().copy(G).addScaledVector(D,Math.min(len,sw*1.15))];
  let mask=1<<rm;
  if(this.zw2>.02){const ro=1-rm,go=fw[ro].userData.griff,G2=s3.copy(G).addScaledVector(D,end?end:-zw),po=s4.copy(P[uo]).addScaledVector(t1.set(0,0,-zs),.3).add(t2.set(0,-.5,0));
   this.greif(uo,LA+ro*R_,HA+ro*R_,go,G2,D,po,wt*this.zw2);mask|=1<<ro}
  return mask}
 // Hand mit Waffe an Griffpunkt G, Waffe zeigt nach D: Handdrehung aus Unterarm und Waffe, Arm per IK mit Ellbogen zum Pol
 greif(a,b,h,gr,G,D,pole,wt){const P=this.pos,W=this.W;
  for(let it=0;it<2;it++){t1.copy(P[h]).sub(P[b]).normalize();const n=t2.copy(t1).addScaledVector(D,-t1.dot(D));if(n.lengthSq()<1e-4)n.set(0,1,0).addScaledVector(D,-D.y);n.normalize();
   const aL=t3.copy(gr.a).addScaledVector(gr.b,-gr.a.dot(gr.b)).normalize();m1.makeBasis(gr.b,aL,s5.crossVectors(gr.b,aL));const m2=sm2.makeBasis(D,n,s6.crossVectors(D,n));
   const qh=sq3.setFromRotationMatrix(m2.multiply(m1.transpose()));const tg=s7.copy(G).sub(s8.copy(gr.G).applyQuaternion(qh)).lerp(P[h],1-wt);
   this.ikPole(a,b,h,tg,pole);if(it==1){W[h].slerp(qh,wt)}}
  // Unterarm dreht die Hälfte der Handdrehung mit (sonst verdreht sich das Handgelenk)
  const rel=sq4.copy(W[b]).invert().multiply(W[h]),ax=t1.copy(this.off[h]).normalize(),pr=ax.dot(t2.set(rel.x,rel.y,rel.z)),tw=2*Math.atan2(pr,rel.w),an=((tw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
  const axW=t3.copy(P[h]).sub(P[b]).normalize();q1.setFromAxisAngle(axW,an*.5);W[b].premultiply(q1)}
 // Zwei-Knochen-IK mit Ellbogen-Richtung (Pol); Drehung der Knochen um sich selbst bleibt
 ikPole(a,b,c,tg,pole){const P=this.pos,W=this.W,A_=P[a],l1=A_.distanceTo(P[b]),l2=P[b].distanceTo(P[c]),dv=s9.copy(tg).sub(A_),D=clamp(dv.length(),Math.abs(l1-l2)+.02,(l1+l2)*.999);dv.normalize();
  const ca=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),pp=s10.copy(pole).sub(A_);pp.addScaledVector(dv,-pp.dot(dv));if(pp.lengthSq()<1e-6)pp.copy(P[b]).sub(A_).addScaledVector(dv,-s11.copy(P[b]).sub(A_).dot(dv));pp.normalize();
  const E=s12.copy(A_).addScaledVector(dv,l1*ca).addScaledVector(pp,l1*Math.sqrt(1-ca*ca)),Tg=s13.copy(A_).addScaledVector(dv,D);
  q1.setFromUnitVectors(t1.copy(P[b]).sub(A_).normalize(),t2.copy(E).sub(A_).normalize());const ce=s14.copy(P[c]).sub(P[b]).applyQuaternion(q1);W[a].premultiply(q1);W[b].premultiply(q1);W[c].premultiply(q1);P[b].copy(E);
  q2.setFromUnitVectors(ce.normalize(),t2.copy(Tg).sub(E).normalize());W[b].premultiply(q2);W[c].premultiply(q2);P[c].copy(Tg)}
 write(){const f=this.f;for(let i=0;i<22;i++){const p=this.par[i];f.bones[i].quaternion.copy(p<0?this.W[0]:q1.copy(this.W[p]).invert().multiply(this.W[i]))}f.bones[0].position.copy(this.pos[0]);
  f.root.updateMatrixWorld(true)}
 face(dt){const m=this.f.mo,d=1-this.hp/this.max;this.tm+=dt;this.blink-=dt;if(this.blink<-.13)this.blink=1.2+Math.random()*3.4;this.hurt=Math.max(0,this.hurt-dt*2.2);
  const at=this.clip&&this.clip.hit?1:0,ko=this.rag&&this.hp<=0;m.blink=ko?Math.min(1,(m.blink||0)+dt*3):Math.max(this.blink<0?Math.sin(-this.blink/.13*Math.PI):0,this.hurt*.75,this.rag?.5:0);m.pain+=((ko?.15:clamp(this.hurt*1.3)+(this.st=='getup'?.5:0))-m.pain)*Math.min(1,dt*18);m.angry+=((ko?0:at*.95+.45)*(1-m.pain)-m.angry)*Math.min(1,dt*10);m.open+=((ko?.75:.12+.38*d*(.5+.5*Math.sin(this.tm*(3.2+3*d)))+at*.1)-m.open)*Math.min(1,dt*10);
  const zu=this.f.zu||[0,0];m.blink_l=Math.max(m.blink,zu[0]);m.blink_r=Math.max(m.blink,zu[1]);this.f.c.morphs.forEach((n,i)=>{for(const k of['body','brows','lash'])this.f.m[k].morphTargetInfluences[i]=clamp(m[n])})}
 // Treffer: Kraft F greift am Punkt an, Wirbelsaeule und Kopf federn
 push(zone,pt,F){const k=(s,o,g)=>{const r=t1.copy(pt).sub(o),c=t2.crossVectors(r,F).multiplyScalar(g);this.sp[s][1].add(c)};
  if(zone=='head'){k('head',this.pos[NK],58);k('chest',this.pos[S3],11)}else if(zone=='torso'){const f=t3.copy(F);this.sp.chest[1].add(t2.crossVectors(UP,f).multiplyScalar(-3.6));this.sp.spine[1].add(t2.crossVectors(UP,f).multiplyScalar(-5));this.sp.head[1].add(t2.crossVectors(UP,f).multiplyScalar(4.4))}else{this.sp.hip[1].y-=F.length()*.5;this.sp.spine[1].add(t2.crossVectors(UP,F).multiplyScalar(3))}
  this.sp.hip[1].addScaledVector(F,.8);this.sp.hip[1].y-=F.length()*.5}

 // ───────── Ragdoll ─────────
 fall(imp,dt0){const P=this.pos,L=[NK,HD,UA,UA+R_,LA,LA+R_,HA,HA+R_,TH,TH+R_,CA,CA+R_,FO,FO+R_,BA,BA+R_],pt=L.map(i=>i==HD?this.head:P[i].clone()),o=this.old||pt,n=pt.length;
  const v=pt.map((p,i)=>{const w=o[i]?V().copy(p).sub(o[i]).multiplyScalar(1/Math.max(dt0,.008)):V();if(w.length()>5)w.setLength(5);return w});for(const[i,f]of imp)v[i].add(f);
  const C=[],d=(a,b,k=1,lo=0)=>C.push([a,b,pt[a].distanceTo(pt[b]),k,lo]),f=this.f,leg=f.leg;
  d(0,1);d(0,2);d(0,3);d(2,3);d(8,9);d(2,4);d(4,6);d(3,5);d(5,7);d(8,10);d(10,12);d(9,11);d(11,13);d(12,14);d(13,15);for(const[a,b]of[[0,8],[0,9],[2,8],[3,9],[2,9],[3,8],[8,9]])d(a,b,1);
  const mn=(a,b,x)=>C.push([a,b,x,.7,1]);mn(8,12,leg*.42);mn(9,13,leg*.42);mn(2,6,.17);mn(3,7,.17);mn(10,11,.13);mn(12,13,.11);mn(1,2,pt[1].distanceTo(pt[2])*.78);mn(1,3,pt[1].distanceTo(pt[3])*.78);mn(8,14,leg*.45);mn(9,15,leg*.45);mn(1,8,.46);mn(1,9,.46);mn(0,10,.3);mn(0,11,.3);mn(6,0,.16);mn(7,0,.16);
  const w=[1.2,1,1.3,1.3,.6,.6,.4,.4,1.8,1.8,.9,.9,.5,.5,.3,.3].map(x=>1/x),rad=[.085,.105,.085,.085,.045,.045,.045,.045,.115,.115,.065,.065,this.ankR*.8,this.ankR*.8,this.balR,this.balR];
  this.rag={pt,v,C,w,rad,L,t:0,acc:0,calm:0,hit:false};const r=this.rag,x=V(),y=V();
  r.frP=(q)=>basis(x.copy(r.pt[8]).sub(r.pt[9]),y.copy(r.pt[0]).sub(t1.copy(r.pt[8]).add(r.pt[9]).multiplyScalar(.5)),q);r.frC=(q)=>basis(x.copy(r.pt[2]).sub(r.pt[3]),y.copy(r.pt[0]).sub(t1.copy(r.pt[8]).add(r.pt[9]).multiplyScalar(.5)),q);
  r.cP=r.frP(Q()).invert().multiply(this.W[0]);r.cC=r.frC(Q()).invert().multiply(this.W[S3]);r.hip=P[0].clone().sub(t1.copy(pt[8]).add(pt[9]).multiplyScalar(.5)).applyQuaternion(q1.copy(this.W[0]).invert());
  r.d={};for(const[a,b,i,j]of[[2,4,UA,0],[3,5,UA+R_,0],[4,6,LA,0],[5,7,LA+R_,0],[8,10,TH,0],[9,11,TH+R_,0],[10,12,CA,0],[11,13,CA+R_,0],[12,14,FO,0],[13,15,FO+R_,0]])r.d[i]=[a,b,pt[b].clone().sub(pt[a]).normalize()];
  r.sR=[this.W[S1],this.W[S2]].map((q,i)=>i);r.hR=q1.copy(this.W[S3]).invert().multiply(this.W[HD]).clone();r.hD=pt[1].clone().sub(pt[0]).applyQuaternion(q1.copy(this.W[S3]).invert()).normalize();r.cl=[CL,CL+R_].map(i=>q1.copy(this.W[S3]).invert().multiply(this.W[i]).clone());r.ha=[HA,HA+R_].map((i,s)=>q1.copy(this.W[LA+s*R_]).invert().multiply(this.W[i]).clone());r.ba=[BA,BA+R_].map((i,s)=>q1.copy(this.W[FO+s*R_]).invert().multiply(this.W[i]).clone());this.st='down';this.clip=null}
 ragStep(dt){const r=this.rag;r.t+=dt;r.acc+=dt;const h=1/120;while(r.acc>h){r.acc-=h;const{pt,v,C,w,rad}=r,old=pt.map(p=>p.clone());for(let i=0;i<pt.length;i++){v[i].y-=9.81*h;v[i].multiplyScalar(.9975);pt[i].addScaledVector(v[i],h)}
   for(let it=0;it<9;it++){for(const[a,b,l,k,lo]of C){t1.copy(pt[b]).sub(pt[a]);const d=t1.length()||1e-6;if(lo&&d>=l)continue;const s=k*(d-l)/d/(w[a]+w[b]);pt[a].addScaledVector(t1,s*w[a]);pt[b].addScaledVector(t1,-s*w[b])}
    // Knie und Ellbogen knicken nur in die richtige Richtung
    for(const[a,b,c,bn,z,mi]of[[8,10,12,TH,1,.012],[9,11,13,TH+R_,1,.012],[2,4,6,UA,-1,.012],[3,5,7,UA+R_,-1,.012],[0,8,10,PEL,-1,-.06],[0,9,11,PEL,-1,-.06]]){const f=t2.set(0,0,z).applyQuaternion(this.W[bn]);t3.copy(pt[c]).sub(pt[a]).normalize();f.addScaledVector(t3,-f.dot(t3)).normalize();const e=t1.copy(pt[b]).sub(t4.copy(pt[a]).add(pt[c]).multiplyScalar(.5)).dot(f);if(e<mi){const s=(mi-e)*.35;pt[b].addScaledVector(f,s);pt[a].addScaledVector(f,-s*.5);pt[c].addScaledVector(f,-s*.5)}}
    for(let i=0;i<pt.length;i++)if(pt[i].y<rad[i]){pt[i].y=rad[i];const f=.22;pt[i].x+=(old[i].x-pt[i].x)*f;pt[i].z+=(old[i].z-pt[i].z)*f}}
   for(let i=0;i<pt.length;i++)v[i].copy(pt[i]).sub(old[i]).multiplyScalar(1/h);
   // Nachschwingen dämpfen: verbundene Punkte bewegen sich ähnlicher (kein Wabbeln)
   for(const[a,b,,,lo]of C){if(lo)continue;t1.copy(v[b]).sub(v[a]).multiplyScalar(.025);v[a].add(t1);v[b].sub(t1)}
   let e=0;for(let i=0;i<pt.length;i++){if(pt[i].y<=rad[i]+.002){v[i].multiplyScalar(.93);if(v[i].y>0)v[i].y*=.25}const s=v[i].length();if(s>9)v[i].setLength(9);e+=s}
   r.calm=e/pt.length<.22?r.calm+h:0;const top=Math.min(pt[0].y,pt[1].y);if(!r.hit&&top<.2){r.hit=true;this.land&&this.land(this)}}}
 ragPose(){const r=this.rag,W=this.W,P=this.pos,pt=r.pt;r.frP(W[0]).multiply(r.cP);r.frC(W[S3]).multiply(r.cC);W[S1].copy(W[0]).slerp(W[S3],.33);W[S2].copy(W[0]).slerp(W[S3],.66);P[0].copy(r.hip).applyQuaternion(W[0]).add(t1.copy(pt[8]).add(pt[9]).multiplyScalar(.5));
  for(const i of[S1,S2,S3,NK])P[i].copy(this.off[i]).applyQuaternion(W[this.par[i]]).add(P[this.par[i]]);
  // Kopf
  W[HD].copy(W[S3]).multiply(r.hR);t1.copy(r.hD).applyQuaternion(W[S3]);t2.copy(pt[1]).sub(pt[0]).normalize();q1.setFromUnitVectors(t1,t2);const a=2*Math.acos(clamp(q1.w,-1,1));if(a>.75)q1.slerp(q2.identity(),1-.75/a);W[HD].premultiply(q1);W[NK].copy(W[S3]).slerp(W[HD],.5);P[HD].copy(this.off[HD]).applyQuaternion(W[NK]).add(P[NK]);
  for(let s=0;s<2;s++){const o=s*R_;W[CL+o].copy(W[S3]).multiply(r.cl[s]);P[CL+o].copy(this.off[CL+o]).applyQuaternion(W[S3]).add(P[S3]);
   for(const i of[UA,LA,TH,CA,FO]){const e=r.d[i+o],d=V().copy(pt[e[1]]).sub(pt[e[0]]).normalize();q1.setFromUnitVectors(e[2],d);W[i+o].premultiply(q1).normalize();e[2].copy(d)}
   // Arme und Beine haengen am Rumpf, Laengen bleiben gleich
   W[HA+o].copy(W[LA+o]).multiply(r.ha[s]);W[BA+o].copy(W[FO+o]).multiply(r.ba[s]);for(const i of[UA,LA,HA,TH,CA,FO,BA])P[i+o].copy(this.off[i+o]).applyQuaternion(W[this.par[i+o]]).add(P[this.par[i+o]])}
  this.hip.copy(P[0])}
 // Aufstehen aus der Lage am Boden
 rise(){const W=this.W;for(let i=0;i<22;i++){const p=this.par[i];this.q[i].copy(p<0?q1.setFromAxisAngle(UP,this.dir*Math.PI/2).invert().multiply(W[0]):q1.copy(W[p]).invert().multiply(W[i]))}
  this.yaw.setFromAxisAngle(UP,this.dir*Math.PI/2);const c=V().copy(this.pos[0]).sub(t1.copy(this.f.hipOff).applyQuaternion(W[0]));this.x=c.x;this.hip.copy(c);this.rag=null;for(const k in this.sp){this.sp[k][0].set(0,0,0);this.sp[k][1].set(0,0,0)}for(const g of this.feet){g.on=false;g.s=-1;g.r=null;g.c=null}this.gy=0;this.root=0;this.clip=null;this.go('getup','getup',.55,1.05)}
 remember(){this.old=[NK,HD,UA,UA+R_,LA,LA+R_,HA,HA+R_,TH,TH+R_,CA,CA+R_,FO,FO+R_,BA,BA+R_].map(i=>i==HD?this.head:this.pos[i].clone())}
}
