// Spiel: Regeln, Gegner, Kamera, Steuerung
import * as T from '../lib/three.module.js';
import{loadClips}from'./figur.js';import{bau,baukasten,SPIELER,AMBOSS}from'./mensch.js';import*as ED from'./editor.js';import{tattoos}from'./tattoo.js';import{Kaempfer}from'./kaempfer.js';import{halle}from'./halle.js';import{grafik}from'./grafik.js';import{WAFFEN,bewaffnen}from'./waffen.js';import{Wunden,Boden}from'./wunden.js';import*as snd from'./ton.js';
const $=i=>document.getElementById(i),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),V=(x,y,z)=>new T.Vector3(x,y,z);
// Techniken: d Schaden, z Ziel, F Richtung der Kraft (vorn, hoch, quer), kb Rueckstoss, kd Chance auf Niederschlag, r Tempo
const A={
 jab:{n:'Führhand',d:5,z:'head',F:[1,.1,.1],kb:.9,r:1.2,nx:.12},
 cross:{n:'Gerade',d:8,z:'head',F:[1.1,.05,-.3],kb:1.4,r:1.2,nx:.13},
 hook:{n:'Haken',d:11,z:'head',F:[.45,.1,1.15],kb:1.5,hv:1,r:1.15,kd:.12},
 over:{n:'Schwinger',d:13,z:'head',F:[.8,-.35,-.8],kb:2,hv:1,r:1.15,kd:.22},
 upper:{n:'Aufwärtshaken',d:14,z:'head',F:[.45,1.25,0],kb:1.2,hv:1,r:1.25,kd:.42},
 bolo:{n:'Leberhaken',d:13,z:'torso',F:[.8,.35,-.5],kb:1.6,hv:1,r:1.2},
 low:{n:'Körpertreffer',d:8,z:'torso',F:[1,0,0],kb:1.1,r:1.2,low:1},
 kick:{n:'Tritt',d:10,z:'torso',F:[1.2,.1,-.2],kb:2,r:1.15,ft:1},
 push:{n:'Stoßtritt',d:12,z:'torso',F:[1.7,0,0],kb:4,hv:1,r:1.15,ft:1,kd:.18},
 high:{n:'Kopftritt',d:17,z:'head',F:[.7,.15,-1.35],kb:2,hv:1,r:1.2,ft:1,kd:.5},
 side:{n:'Seittritt',d:15,z:'torso',F:[1.9,0,.2],kb:4.4,hv:1,r:1.2,ft:1,kd:.3},
 lowk:{n:'Beintritt',d:8,z:'leg',F:[.8,0,-.6],kb:.7,r:1.2,ft:1,low:1,kd:.14}};
const meiner=()=>{try{const d=JSON.parse(localStorage.getItem('bf3d-figur'));if(d&&d.sex)return{...SPIELER,...d}}catch(_){}return structuredClone(SPIELER)};
// Gegner der Reihe nach, jeder stärker. re Reaktionszeit, ag Angriffslust, bl Blocken, sk Können (Konter, Kombos), kick Anteil Tritte
const K=(t,c,c2='#202020')=>({t,c,c2}),O0={haende:K('bandage','#ded6c6'),fuesse:K('',''),tat:{},cup:.5,b:{}};
const LIGA=[
 {n:'Bruno',ai:{re:.46,ag:.42,bl:.22,sk:.3,kick:.25},hp:90,pw:.75,d:{...O0,sex:'m',muscle:.45,weight:.72,height:.45,face:2,haut:1,bart:1,haare:'short04',hairc:'#6a4a2a',brauen:'brow5',augen:'eye4',unten:K('jogger','#3a3d44','#cfc8b8'),oben:K('tank','#9c9686')}},
 {n:'Mira',ai:{re:.4,ag:.5,bl:.32,sk:.4,kick:.5},hp:90,pw:.8,d:{...O0,sex:'f',muscle:.6,weight:.4,height:.45,cup:.45,face:1,haut:2,haare:'zopf',hairc:'#1d1512',brauen:'brow6',augen:'eye2',unten:K('gihose','#f2efe8'),oben:K('gijacke','#f2efe8','#1b1b1d')}},
 {n:'Amboss',ai:{re:.32,ag:.6,bl:.42,sk:.52,kick:.35},hp:105,pw:.88,d:{...O0,sex:'m',muscle:.95,weight:.66,height:.6,face:1,haut:4,bart:2,haare:'',hairc:'#15100e',brauen:'brow2',augen:'eye2',unten:K('boxer','#7d1512','#14110f'),oben:K('',''),haende:K('bandage','#96201e')}},
 {n:'Viper',ai:{re:.27,ag:.66,bl:.5,sk:.62,kick:.6},hp:100,pw:.92,d:{...O0,sex:'f',muscle:.75,weight:.35,height:.55,cup:.4,face:3,haut:3,haare:'flecht',hairc:'#0e0b0a',brauen:'brow4',augen:'eye6',unten:K('mma','#1f6b3a','#0d0d0d'),oben:K('bh','#1f6b3a'),haende:K('handschuh','#151515')}},
 {n:'Kalle',ai:{re:.27,ag:.56,bl:.55,sk:.6,kick:.2},hp:125,pw:1,d:{...O0,sex:'m',muscle:.7,weight:.95,height:.7,face:4,haut:0,bart:2,haare:'messy',hairc:'#8a6a3a',brauen:'brow7',augen:'eye1',unten:K('jeans','#2b3c5c'),oben:K('leder','#2a1d16'),fuesse:K('schuhe','#151515','#151515'),b:{schulter:.8,arme:.8}}},
 {n:'Rika',ai:{re:.22,ag:.7,bl:.58,sk:.72,kick:.55},hp:110,pw:1,d:{...O0,sex:'f',muscle:.85,weight:.45,height:.6,cup:.55,face:0,haut:1,haare:'bobpony',hairc:'#a3341c',brauen:'brow3',augen:'eye3',unten:K('jogger','#141414','#b3261e'),oben:K('tank','#b3261e'),fuesse:K('schuhe','#efefef','#b3261e')}},
 {n:'Hammer',ai:{re:.2,ag:.72,bl:.62,sk:.78,kick:.3},hp:135,pw:1.1,d:{...O0,sex:'m',muscle:1,weight:.8,height:.66,face:5,haut:5,bart:1,haare:'',hairc:'#111',brauen:'brow2',augen:'eye2',unten:K('mma','#111','#c9a227'),oben:K('',''),haende:K('handschuh','#c9a227'),b:{schulter:.9,brustm:.9,arme:.95,schenkel:.8}}},
 {n:'Schatten',ai:{re:.16,ag:.78,bl:.7,sk:.86,kick:.5},hp:140,pw:1.18,d:{...O0,sex:'m',muscle:.9,weight:.5,height:.65,face:6,haut:2,bart:0,haare:'zopf',hairc:'#0b0909',brauen:'brow1',augen:'eye4',unten:K('gihose','#151517'),oben:K('gijacke','#151517','#b3261e'),haende:K('bandage','#151517')}}];
// ab dem Ende geht es von vorn los, jedes Mal stärker
const stufe=()=>{try{return Math.max(0,+localStorage.getItem('bf3d-liga')||0)}catch(_){return 0}};
function gegner(L=stufe()){const g=LIGA[L%LIGA.length],k=Math.floor(L/LIGA.length),m=1+.14*k,ai={};for(const q in g.ai)ai[q]=q=='re'?g.ai.re/m:q=='kick'?g.ai.kick:Math.min(.95,g.ai[q]*m);
 return{n:g.n+(k?' '+'I'.repeat(k+1):''),ai,hp:Math.round(g.hp*m),pw:g.pw*(1+.1*k),d:{...g.d,name:g.n},L}}
let FOE=gegner();
const cv=$('c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;const GR=grafik(R);
const S=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.1,60),cs={x:0,y:1,d:7,yaw:0,sh:0,cy:1.2};
let P1,P2,H,CL,BKI,qual=1,time=0,keys={},touch={x:0,y:0};
const G={mode:'load',slow:1,stop:0,t:0,round:1,w:[0,0],tm:90};

// Schweiss und Staub
const PN=600,pp=new Float32Array(PN*3).fill(-9),pc=new Float32Array(PN*3),pr=new Uint8Array(PN),pv=[],pa=new Float32Array(PN);let pi=0,pts,BD;for(let i=0;i<PN;i++)pv.push(V());
function spray(p,dir,n,v=2.6,red=0){for(let i=0;i<n;i++){pi=(pi+1)%PN;pr[pi]=red;if(red)pc.set([.17,.007,.005],pi*3);else pc.set([1,.94,.87],pi*3);pp[pi*3]=p.x+rnd(-.03,.03);pp[pi*3+1]=p.y+rnd(-.03,.03);pp[pi*3+2]=p.z+rnd(-.03,.05);pv[pi].set(dir*rnd(.3,v)+rnd(-.5,.5),rnd(-.1,v*.8),rnd(-.8,1.1));pa[pi]=red?3:rnd(.35,.8)}pts&&(pts.geometry.attributes.color.needsUpdate=true)}
function drip(p){pi=(pi+1)%PN;pr[pi]=1;pc.set([.17,.007,.005],pi*3);pp.set([p.x,p.y-.01,p.z],pi*3);pv[pi].set(0,-.3,0);pa[pi]=3;pts.geometry.attributes.color.needsUpdate=true}
function stepP(dt){for(let i=0;i<PN;i++){if(pa[i]<=0)continue;pa[i]-=dt;pv[i].y-=8*dt;pp[i*3]+=pv[i].x*dt;pp[i*3+1]+=pv[i].y*dt;pp[i*3+2]+=pv[i].z*dt;if(pa[i]<=0||pp[i*3+1]<.01){if(pr[i]&&pp[i*3+1]<.01&&pa[i]>0)BD.add(pp[i*3],pp[i*3+2],rnd(.012,.03)*(pr[i]==2?1.6:1));pp[i*3+1]=-9;pa[i]=0}}pts.geometry.attributes.position.needsUpdate=true}

// Reichweite je Technik in Beinlaengen; fehlt ein Stueck, rutscht der Koerper beim Schlag mit nach vorn
const RE={jab:.97,cross:1.05,hook:.71,over:.89,upper:.66,bolo:.89,low:1.05,kick:1.28,push:1.27,high:1.3,side:1.5,lowk:.95};
const pan=f=>clamp((f.hip.x-cs.x)/2.6,-1,1)*.7,VO=f=>f===P1?1.06:.9;
function doAtt(f,m,T_){const e=f.tg||(f===P1?P2:P1),r=(!A[m].ft&&f.waffe?WAFFEN[f.waffe].r||0:0)+RE[m]*f.f.leg+(A[m].z=='head'?.1:A[m].z=='leg'?.12:.15);f.go('att',m,T_,A[m].r*rnd(.96,1.04));{const w=Math.max(0,(f.clip.hit/f.rate-.15)/G.slow),k=A[m].hv?1:.7;snd.whoosh(k*(A[m].ft?1.15:1),pan(f),w);if(Math.random()<.75)snd.breath(VO(f),k,pan(f))}f.ser=(f.ser||0)+1;const g=Math.abs(e.x-f.x)-r;f.lun=e.rag?0:g>.55?.12:clamp(g+.03,-.12,.5)}
function attack(f,k,i){if(f.rag)return;const fw=i.x*f.dir;let m;
 if(k=='p'){if(i.y<-.5)m='low';else if(i.y>.5)m='upper';else if(fw>.5)m='over';else if(fw<-.5)m='bolo';else m=f.cn=='jab'&&f.busy?'cross':f.cn=='cross'&&f.busy?'hook':'jab'}
 else m=i.y<-.5?'lowk':i.y>.5?'high':fw>.5?'push':fw<-.5?'side':'kick';
 doAtt(f,m,f.busy?.11:.1);f.bt=0}
function control(f,e,dt){const i=f.in;if(f.buf&&(f.buf.t-=dt)<0)f.buf=null;
 if(f.buf){const a=f.st=='att'?A[f.cn]:null,can=!f.busy||a&&f.t>f.clip.hit+(a.nx||.24);if(can){attack(f,f.buf.k,f.buf.d);f.buf=null;return}}
 if(f.busy)return;
 const want=e.x>=f.x?1:-1;if(want!=f.dir&&Math.abs(e.x-f.x)>.2){f.snap(.3);f.dir=want}
 if(f.dash){f.kb=f.dash*3.4;f.dash=0;f.bt=0}
 const cr=i.y<-.5;f.cr+=((cr?1:0)-f.cr)*Math.min(1,dt*13);
 const fw=Math.abs(i.x)>.35&&!cr?i.x*f.dir:0,t=fw>0?1.15:fw<0?-.95:0;f.mv+=(t-f.mv)*Math.min(1,dt*9);if(Math.abs(f.mv)<.03)f.mv=0;f.x+=f.mv*f.dir*dt}
const blocks=(f,a)=>!f.busy&&!(f.in.x*f.dir>.35)&&(f.o.ai?f.ab:true)&&(!a||(a.x-f.x)*f.dir>0);
const wfn=(f,m)=>!m.ft&&f.waffe?WAFFEN[f.waffe]:null;
// Zielpunkt am Gegner
function target(a,d){const m=A[a.cn];if(d.rag||d.st=='getup')return null;const s=a.dir;if(m.z=='head'){if(d.cr>.5&&a.cn!='over')return null;const h=d.head;return V(h.x-s*.055,h.y-.015,h.z+(m.F[2]>.5?-.03:m.F[2]<-.5?.03:0))}
 if(m.z=='leg'){const k=d.pos[d.dir>0?11:19];return V(k.x-s*.06,k.y+.12,k.z+.03)}const b=d.belly;return V(b.x-s*.13,b.y+(m.ft?-.02:.06),b.z+.02)}
function strike(a,d){if(a.st!='att'||a.rag)return;const m=A[a.cn],h=a.clip.hit;if(a.t<h+.02||a.lim)a.aim=target(a,d);if(a.hit||a.t<h-.015||a.t>h+.075)return;if(!a.aim)return;
 const e=a.end(a.limb()),D=e.distanceTo(a.aim);if(D>(m.ft?.25:.23)+(wfn(a,m)?.r||0))return;a.hit=true;land(a,d,m,a.aim.clone())}
function land(a,d,m,pt){const s=a.dir,wf=wfn(a,m),mz=G.mode=='horde',q=m.d*a.pw*(wf?wf.dm:1),F=V(m.F[0]*s,m.F[1],m.F[2]).multiplyScalar(.45+q*.075);cs.sh=Math.min(1,q/15);
 if(blocks(d,a)&&m.z!='leg'&&!(m.low&&d.cr<.4&&Math.random()<.35)){snd.hit('block',q/15,pan(d));d.wd.hit(m.z,pt,F,q,1);d.guard-=q*2.3;d.hp-=q*.1;d.kb=s*m.kb*.7;d.bt=.42;d.bz=m.z;d.push('torso',pt,F.multiplyScalar(.5));spray(pt,s,3,1.4);G.stop=.035;if(d.guard<=0){d.guard=60;d.bt=0;d.push(m.z,pt,F.multiplyScalar(2.2));d.go('stun',null,.12);d.kb=s*2.4;tag(d,'Deckung gebrochen')}if(d.hp<=0)ko(a,d,m,pt);return}
 const crit=m.z=='head'&&m.hv&&Math.random()<.28,dm=q*(m.z=='head'?1.15:m.z=='leg'?.85:1)*(crit?1.5:1);d.hp-=dm;a.combo++;{let b=d.wd.hit(m.z,pt,F,dm,0);if(wf&&wf.cut)b=Math.max(b,d.wd.schnitt(m.z,pt,F,dm));const bk=(mz?2.2:1)*(wf?wf.bl||1:1);if(mz&&dm>5)spray(pt,s,(6*bk)|0,2,1);snd.hit(m.ft&&m.z=='leg'?'leg':m.z,dm/15,pan(d),crit,b);if(b)spray(pt,s,((b>1?14:7)*bk)|0,1.6+(wf&&wf.cut?.8:0),1);if(b||d.wd.bleeding&&m.z=='head'&&Math.random()<.6)a.wd.smear(m.ft?'foot':'fist',a.end(a.limb()));if(dm>9&&Math.random()<.6)snd.grunt(VO(d),Math.min(1,dm/14),pan(d))}a.ct=1.2;d.hurt=1;d.bt=0;d.buf=null;
 if(m.z=='head')d.f.skin.userData.u.uSweat.value=Math.min(1,d.f.skin.userData.u.uSweat.value+.02);
 spray(pt,s,m.hv?16:7,m.hv?3.4:2.2);G.stop=m.hv?.085:.05;if(crit)tag(a,'Volltreffer');else if(a.combo>2)tag(a,a.combo+' Treffer');
 d.push(m.z,pt,F);if(d.hp<=0){ko(a,d,m,pt);return}
 d.kb=s*m.kb*(wf&&wf.kb||1);if(G.mode!='show'&&Math.random()<(m.kd||0)+(d.hp/d.max<.3?.08:0)){drop(a,d,m,.8);return}
 d.go('stun',null,.12);d.stun=m.hv?.5:.27}
function drop(a,d,m,k){const s=a.dir,v=(1.1+m.kb*.42)*k,h=m.z=='head',u=m.F[1]>1?1.6:.45,z=m.F[2]*.7;const im=[[0,V(s*v*1.1,u,z*.5)],[1,V(s*v*(h?1.5:1),u+(m.F[1]>1?1.6:0),z*1.6)],[2,V(s*v,u,z*.5)],[3,V(s*v,u,z*.5)],[8,V(s*v*(h?.35:1.2),.25,0)],[9,V(s*v*(h?.35:1.2),.25,0)]];if(m.z=='leg')im.push([12,V(s*2.2,.8,0)],[13,V(s*2.2,.8,0)]);d.fall(im,d.dtl||1/60);d.kb=0}
function ko(a,d,m,pt){d.hp=0;drop(a,d,m,1.15);spray(pt,a.dir,26,4);if(G.mode=='show')return;if(G.mode=='horde'){mzKo(a,d,pt);return}G.slow=.2;G.stop=.13;cs.sh=1;msg('K.O.');snd.clang(3);G.mode='ko';G.t=0;G.win=a;hud()}
const tt={};function tag(f,s){const e=$(f===P1?'t1':'t2');e.textContent=s;e.classList.add('on');clearTimeout(tt[e.id]);tt[e.id]=setTimeout(()=>e.classList.remove('on'),1000)}
function msg(s){const e=$('msg');e.textContent=s;e.classList.remove('s');void e.offsetWidth;e.classList.add('s')}

function ai(f,e,dt){const c=f.o.ai,d=Math.abs(e.x-f.x),tw=f.dir;f.th=(f.th||0)-dt;if(f.rag)return;
 if(f.wait){f.buf=null;f.in={x:d<1.6?-tw:d>2.2?tw:0,y:0};return}
 if(e.st=='att'&&e.t<.12&&e.cn+e.ser!=f.seen){f.seen=e.cn+e.ser;f.ab=Math.random()<c.bl;if(!f.busy&&A[e.cn].hv&&Math.random()<c.sk*.2)f.dash=-tw}
 if(f.st=='att'&&f.hit&&A[f.cn].nx&&!f.buf&&Math.random()<c.sk*dt*13)f.buf={k:'p',t:.3,d:{x:0,y:0}};
 if(f.th>0)return;f.th=c.re*rnd(.6,1.5);const r=Math.random(),i={x:0,y:0};
 if(e.rag||e.st=='getup')i.x=d<1.7?-tw:0;
 else if(d>1.5){i.x=tw;if(d>2.3&&r<.15)f.dash=tw}
 else{const pun=e.st=='att'&&e.t>e.clip.hit+.05;if(r<c.ag||pun&&Math.random()<c.sk){const k=d>1.2||Math.random()<c.kick,q=Math.random();let D;if(k)D=d<.9?{x:0,y:-1}:q<.34?{x:0,y:0}:q<.54?{x:tw,y:0}:q<.7?{x:0,y:1}:q<.88?{x:0,y:-1}:{x:-tw,y:0};else D=q<.58?{x:0,y:0}:q<.7?{x:0,y:1}:q<.82?{x:tw,y:0}:q<.92?{x:0,y:-1}:{x:-tw,y:0};f.buf={k:k?'k':'p',t:.25,d:D};if(d>1.25)i.x=tw}else if(r<c.ag+.18)i.x=-tw;else if(d>1.15)i.x=tw}
 f.in=i}
function stepF(f,e,dt){f.dtl=dt;f.lag+=(f.hp-f.lag)*Math.min(1,dt*2.5);f.bt=Math.max(0,f.bt-dt);if(f.bt<=0)f.guard=Math.min(100,f.guard+dt*9);if(f.ct>0&&(f.ct-=dt)<=0)f.combo=0;
 const sw=f.f.skin.userData.u.uSweat;sw.value=Math.min(1,sw.value+dt*.008);
 if(f.rag){f.remember();f.ragStep(dt);f.pose(dt);if(f.hp>0&&(f.rag.calm>.12&&f.rag.t>.9||f.rag.t>2.4)){f.rise()}return}
 f.remember();if(G.mode=='fight'||G.mode=='horde')control(f,e,dt);else if(!f.busy){f.mv*=Math.exp(-9*dt);f.cr*=Math.exp(-9*dt)}
 if(f.kb){f.x+=f.kb*dt;f.kb*=Math.exp(-6*dt);if(Math.abs(f.kb)<.03)f.kb=0}
 if(f.st=='stun'){f.t+=dt;f.mv=0;if(f.t>(f.stun||.35))f.st='idle'}
 if(f.st=='att'&&f.t<f.clip.hit)f.x+=f.dir*f.lun*dt*f.rate/f.clip.hit;
 if(f.clip){f.t+=dt*f.rate;if(f.t>=f.clip.T-.02&&f.st!='win'){f.go('idle',null,f.st=='getup'?.3:.26);f.mv=0}}
 f.pose(dt)}
function collide(){if(P1.rag||P2.rag)return;const d=P2.hip.x-P1.hip.x,m=.62;if(P1.st=='getup'||P2.st=='getup')return;if(Math.abs(d)<m){const p=(m-Math.abs(d))*.5*(d>=0?1:-1);P1.x-=p;P2.x+=p}}
const bound=(f,L=4.1)=>{if(!f.rag){const h=f.hip.x;if(h>L)f.x-=h-L;if(h<-L)f.x+=-L-h}};

function camera(dt){const a=cv.width/cv.height,x1=P1.rag?P1.pos[0].x:P1.hip.x,x2=P2.rag?P2.pos[0].x:P2.hip.x,s=Math.abs(x1-x2),tf=Math.tan(cam.fov*Math.PI/360);let h,y=1.0,x=(x1+x2)/2,yaw=0,cy=1.28;
 if(a>1)h=Math.max(2.3,(s+2)/a);else{h=Math.max((s+1.15)/a,2.6);y=1-(h-2.2)*.17}
 if(!P1.rag&&!P2.rag){const t=Math.max(P1.head.y,P2.head.y)+.42;if(a>1&&t>y+h/2)h=(t-y)*2}
 if(MZ.on){x=P1.rag?P1.pos[0].x:P1.hip.x;h=a>1?2.7:Math.max(5.4/a,2.6);y=a>1?1.0:1-(h-2.2)*.17;cy=1.28}
 if(G.mode=='menu'){h=a>1?2.25:4.1;y=a>1?1.02:.35;yaw=Math.sin(time*.16)*.22-.12;x=a>1?-.55:0}
 if(G.mode=='edit'){const z=ED.ed.zoom;h=z?.7:2.15;x=a>1?h*a*(z?.2:.21):0;y=z?P1.head.y+.06:1.0;cy=z?1.0:1.12;yaw=0;if(a<=1){h=z?.75:3.3;y=z?P1.head.y-.16:.25;cy=1.05}}
 if(G.mode=='show'){yaw=sw.yaw;y-=a>1?.16:.15;h*=1.1}
 if(G.mode=='ko'){h=a>1?Math.max(2.25,(s+1.5)/a):h;cy=1;yaw=G.win===P1?-.3:.3;y*=.97}
 const D=h/2/tf,k=dt?1-Math.exp(-(G.mode=='ko'?2.4:5)*dt):1;cs.x+=(clamp(x,MZ.on?-6.5:-3.3,MZ.on?6.5:3.3)-cs.x)*k;cs.y+=(y-cs.y)*k;cs.d+=(D-cs.d)*k;cs.yaw+=(yaw-cs.yaw)*(dt?1-Math.exp(-3*dt):1);cs.cy+=(cy-cs.cy)*k;cs.sh*=Math.exp(-9*dt);
 const j=cs.sh*.035,t=time;cam.aspect=a;cam.position.set(cs.x+Math.sin(cs.yaw)*cs.d+Math.sin(t*71)*j+Math.sin(t*.7)*.018,cs.cy+(cs.y-1)+Math.sin(t*83)*j+Math.sin(t*.9)*.012,Math.cos(cs.yaw)*cs.d);cam.lookAt(cs.x+Math.sin(t*67)*j,cs.y,0);cam.updateProjectionMatrix()}

const sc=(e,v)=>e.style.transform=`scaleX(${clamp(v)})`;
function hud(){for(const[f,i]of[[P1,1],[P2,2]]){const b=$('b'+i).children;sc(b[0],f.lag/f.max);sc(b[1],f.hp/f.max);sc($('g'+i).firstChild,f.guard/100)}$('tm').textContent=Math.ceil(G.tm)}
const dots=()=>['d1','d2'].forEach((d,i)=>[...$(d).children].forEach((e,j)=>e.className=j<G.w[i]?'on':''));
function update(dt){time+=dt;G.t+=dt;if(G.stop>0){G.stop-=dt;camera(dt);return}const d=dt*G.slow;
 if(G.mode=='horde'||G.mode=='mzko'){mzStep(d,dt);camera(dt);mzHud();return}
 if(G.mode!='pause'&&G.mode!='edit'){if(G.mode=='fight'){P1.in=inp();ai(P2,P1,d);if(G.train){P1.hp=P1.max;P2.hp=P2.max}else G.tm-=d;if(G.tm<=0){G.tm=0;G.win=P1.hp/P1.max>=P2.hp/P2.max?P1:P2;G.mode='ko';G.t=0;msg('Zeit!');snd.clang(2)}}
  stepF(P1,P2,d);stepF(P2,P1,d);if(G.mode=='fight'){strike(P1,P2);if(G.mode=='fight')strike(P2,P1)}else if(G.mode=='show'){strike(P1,P2);strike(P2,P1)}collide();bound(P1);bound(P2);stepP(d);H.tick(time);for(const f of[P1,P2]){f.wd.tick(d,drip);if(f.f.feder)f.f.feder.tick(d)}}
 if(G.mode=='edit'){P1.amp=.06;stepF(P1,P2,d);P1.f.root.rotation.y=-Math.PI/2+ED.ed.yaw;P1.f.root.updateMatrixWorld(true);if(P1.f.feder)P1.f.feder.tick(d);H.tick(time)}
 if(G.mode=='show')stepShow(d);
 if(G.mode=='intro'&&G.t>1.25){G.mode='fight';msg('Kampf!');snd.clang(1);P2.th=.5}
 if(G.mode=='ko'){if(G.t>1.1)G.slow=Math.min(1,G.slow+dt*1.5);const w=G.win;if(G.t>2.1&&w.st!='win'&&!w.busy&&!w.rag)w.go('win','win',.5);if(G.t>5)roundEnd()}
 camera(dt);if(G.mode=='fight'||G.mode=='ko'||G.mode=='intro')hud()}
function roundEnd(){const i=G.win===P1?0:1;G.w[i]++;dots();if(G.w[i]>=2){G.mode='end';$('ctl').hidden=true;$('end').hidden=false;if(!i){localStorage.setItem('bf3d-liga',FOE.L+1)}const nx=gegner();$('et').textContent=i?'Du liegst.':FOE.n+' liegt.';$('ep').textContent=i?'Steh auf und versuch es noch mal.':FOE.L+1==LIGA.length?'Du hast alle geschlagen. Ab jetzt werden sie noch stärker. Nächster Gegner: '+nx.n:'Nächster Gegner: '+nx.n+' ('+(nx.L%LIGA.length+1)+' von '+LIGA.length+')';$('en').textContent=i?'Noch mal':'Weiter'}else{G.round++;start()}}
function start(){P1.reset(-.95,1);P2.reset(.95,-1);G.slow=1;G.stop=0;G.tm=90;G.mode='intro';G.t=0;if(!G.train)msg('Runde '+G.round);dots();hud()}
const heal=()=>{P1.wd.clear();P2.wd.clear();BD.clear()};
function hook(f){f.land=q=>{cs.sh=Math.max(cs.sh,.6);spray(V(q.pos[4].x,.05,q.pos[4].z),0,14,1.2);snd.fall(1,pan(q));if(q.hp>0)setTimeout(()=>snd.grunt(VO(q),.6,pan(q)),400)};f.step=q=>snd.step(pan(q))}
function setFig(i,fig){const o=i?P2:P1;o.f.dispose();o.wd.dispose();const k=new Kaempfer(fig,CL,o.x,o.dir,i?FOE:{});S.add(fig.root);k.wd=new Wunden(R,fig);hook(k);tattoos(R,fig,fig.d.tat);if(i)P2=k;else P1=k;Object.assign(window,{P1,P2});return k}
// ---------- Massaker: Gegner kommen in Wellen von links und rechts, Waffen, viel Blut ----------
const MZ={on:0,lv:1,E:[],pool:[],left:0,kills:0,w:'faust',st:0,nt:0};
const ZU=a=>a[Math.random()*a.length|0],rf=()=>'#'+[0,0,0].map(()=>((25+Math.random()*170)|0).toString(16).padStart(2,'0')).join('');
const maxA=lv=>Math.min(3,1+Math.floor(lv/2)),zahl=lv=>3+2*lv;
const mzBest=()=>+(localStorage.getItem('bf3d-mbest')||0);
function strolch(){const f=Math.random()<.3;
 return{...O0,name:'s'+Math.random(),sex:f?'f':'m',muscle:rnd(.3,.95),weight:rnd(.2,.9),height:rnd(.35,.68),cup:rnd(.3,.7),face:rnd(0,7)|0,haut:rnd(0,6)|0,bart:f?0:rnd(0,3)|0,
  haare:ZU(f?['zopf','bob1','lang','flecht','messy','bobpony','bobrund']:['','short01','short02','short03','short04','messy','afro']),hairc:ZU(['#15100e','#3a2a20','#6a4a2a','#a3341c','#8a6a3a','#d8c49a']),
  brauen:ZU(['brow1','brow2','brow3','brow5','brow6']),augen:ZU(['eye1','eye2','eye3','eye4','eye6']),
  unten:K(ZU(['jeans','jogger','jeans','mma','boxer']),rf(),rf()),oben:K(ZU(f?['tank','shirt','hoodie','bh']:['','tank','shirt','hoodie','leder']),rf(),rf()),haende:K(''),fuesse:K(ZU(['schuhe','schuhe','']),'#151515','#d0d0d0')}}
function mzWerte(lv){const k=lv-1;return{n:'',ai:{re:Math.max(.16,.5-.03*k),ag:Math.min(.88,.45+.04*k),bl:Math.min(.72,.12+.05*k),sk:Math.min(.9,.3+.05*k),kick:.35},hp:45+8*k,pw:.5+.05*k}}
// neue Gegner fuers Level bauen (die alten weg)
async function mzBau(lv){mzWeg();const n=Math.min(4,maxA(lv)+1),figs=await Promise.all(Array.from({length:n},()=>bau(strolch())));
 for(const fig of figs){const k=new Kaempfer(fig,CL,99,-1,mzWerte(lv));S.add(fig.root);k.wd=new Wunden(R,fig);hook(k);tattoos(R,fig,{});fig.root.visible=false;k.aus=1;
  if(lv>=3&&Math.random()<Math.min(.75,.18*(lv-2))){k.waffe=ZU(['ring','stock','messer']);bewaffnen(fig,k.waffe)}MZ.pool.push(k)}}
function mzWeg(){for(const k of MZ.pool){k.f.dispose();k.wd.dispose()}MZ.pool=[];MZ.E=[]}
function mzSpawn(){const k=MZ.pool.find(e=>e.aus);if(!k)return;let s=Math.random()<.5?-1:1;const n=MZ.E.filter(e=>!e.dead&&Math.sign(e.x-P1.x)==s).length,m=MZ.E.filter(e=>!e.dead&&Math.sign(e.x-P1.x)==-s).length;if(n>m+1)s=-s;
 k.reset(clamp(P1.x+s*5,-9.5,9.5),-s);k.wd.clear();k.f.root.visible=true;k.aus=0;k.dead=0;k.wait=0;MZ.E.push(k);MZ.left--}
function mzKo(a,d,pt){if(d===P1){G.mode='mzko';G.t=0;G.slow=.25;G.stop=.13;cs.sh=1;msg('K.O.');snd.clang(3);const b=Math.max(mzBest(),MZ.lv);localStorage.setItem('bf3d-mbest',b);return}
 d.dead=1;d.dt=0;MZ.kills++;tag(P1,MZ.kills+' besiegt');G.stop=.1;cs.sh=.8;
 // Blutlache waechst unter dem Koerper
 for(let i=1;i<=4;i++)setTimeout(()=>{if(!d.dead||d.aus)return;const p=d.pos[0];for(let j=0;j<2;j++)BD.add(p.x+rnd(-.25,.25)*i/2,p.z+rnd(-.15,.15)*i/2,rnd(.06,.1)+i*.035)},500+i*700)}
function mzStep(d,dt){const live=MZ.E.filter(e=>!e.dead);
 if(G.mode=='horde'){P1.in=inp();let tg=null,bd=1e9;for(const e of live){const q=Math.abs(e.x-P1.x)-((e.x-P1.x)*P1.dir>0?.5:0);if(q<bd){bd=q;tg=e}}P1.tg=tg||{x:P1.x+P1.dir*3};
  live.sort((a,b)=>Math.abs(a.x-P1.x)-Math.abs(b.x-P1.x));const K=MZ.lv<3?1:2;live.forEach((e,i)=>{e.wait=i>=K;e.tg=P1;ai(e,P1,d)});
  stepF(P1,tg||{x:P1.x+P1.dir},d);for(const e of MZ.E)stepF(e,P1,d);if(tg)strike(P1,tg);for(const e of live)if(G.mode=='horde')strike(e,P1)}
 else{stepF(P1,P1,d);for(const e of MZ.E){e.wait=1;stepF(e,P1,d)}if(G.t>3.5&&$('end').hidden){$('ctl').hidden=true;$('end').hidden=false;$('et').textContent='Du liegst.';$('ep').textContent='Level '+MZ.lv+', '+MZ.kills+' besiegt. Bestes Level: '+mzBest()+'.';$('en').textContent='Noch mal'}}
 // alle schieben sich auseinander (nur wer steht)
 const L=[P1,...MZ.E.filter(e=>!e.dead)].filter(f=>!f.rag&&f.st!='getup');for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],q=b.hip.x-a.hip.x,m=.6;if(Math.abs(q)<m){const p=(m-Math.abs(q))*.5*(q>=0?1:-1);a.x-=p;b.x+=p}}
 bound(P1,6);for(const e of MZ.E)bound(e,10);stepP(d);H.tick(time);
 for(const f of[P1,...MZ.E]){f.wd.tick(d,drip);if(f.f.feder)f.f.feder.tick(d)}
 for(const e of MZ.E)if(e.dead&&(e.dt+=d)>5){e.f.root.visible=false;e.aus=1;e.x=99}MZ.E=MZ.E.filter(e=>!e.aus);
 if(G.mode!='horde')return;
 if(MZ.left>0&&live.length<maxA(MZ.lv)&&(MZ.st-=d)<0){mzSpawn();MZ.st=rnd(.5,1.5)}
 if(MZ.left<=0&&!live.length&&!MZ.nt&&!MZ.bau){MZ.nt=2.6;msg('Level '+MZ.lv+' geschafft');snd.clang(2);P1.hp=P1.lag=Math.min(P1.max,P1.hp+35)}
 if(MZ.nt>0&&(MZ.nt-=d)<=0){MZ.nt=0;MZ.bau=1;localStorage.setItem('bf3d-mbest',Math.max(mzBest(),MZ.lv+1));mzBau(MZ.lv+1).then(()=>{MZ.bau=0;if(!MZ.on)return mzWeg();MZ.lv++;mzLevel()})}}
function mzLevel(){MZ.left=zahl(MZ.lv);MZ.st=1.2;MZ.nt=0;msg('Level '+MZ.lv);snd.clang(1)}
async function mzStart(w){if(G.busy)return;G.busy=1;for(const e of['menu','end','help','shw','mzw'])$(e).hidden=true;heal();MZ.on=1;MZ.w=w;MZ.lv=1;MZ.kills=0;P1.waffe=w=='faust'?null:w;bewaffnen(P1.f,w);P2.f.root.visible=false;
 G.mode='mzko';G.t=-99;$('mzi').textContent='Lade ...';$('hud').hidden=false;$('hud').classList.add('mz');P1.reset(0,1);
 try{await mzBau(1)}finally{G.busy=0}if(!MZ.on)return mzWeg();G.mode='horde';G.t=0;G.slow=1;G.stop=0;$('ctl').hidden=false;mzLevel()}
function mzAus(){if(!MZ.on)return;MZ.on=0;mzWeg();bewaffnen(P1.f,null);P1.waffe=null;P1.tg=null;P2.f.root.visible=true;$('hud').classList.remove('mz');$('en').textContent='Noch mal'}
function mzHud(){sc($('b1').children[0],P1.lag/P1.max);sc($('b1').children[1],P1.hp/P1.max);sc($('g1').firstChild,P1.guard/100);P1.lag+=(P1.hp-P1.lag)*.05;$('tm').textContent=MZ.lv;if(MZ.on&&G.t>-50)$('mzi').textContent='Level '+MZ.lv+' · noch '+(MZ.left+MZ.E.filter(e=>!e.dead).length)+' · '+MZ.kills+' besiegt'}
$('mz').onclick=()=>{$('menu').hidden=true;$('mzw').hidden=false;$('mzb').textContent=mzBest()?'Bestes Level: '+mzBest():'';$('mzl').innerHTML=Object.entries(WAFFEN).map(([k,w])=>`<button class="btn" data-w="${k}">${w.n}</button>`).join('')};
$('mzl').onclick=e=>{const w=e.target.dataset.w;if(w)mzStart(w)};$('mzx').onclick=()=>{$('mzw').hidden=true;$('menu').hidden=false};

// Editor
function edit(){heal();G.mode='edit';$('menu').hidden=true;P2.f.root.visible=false;P1.reset(0,1);ED.open({canvas:cv,faces:s=>BKI.faces[s],rebuild:async d=>{const f=await bau(d);if(G.mode=='edit'){setFig(0,f).reset(0,1)}else f.dispose()},done:()=>{P1.f.root.rotation.y=0;P1.amp=undefined;P2.f.root.visible=true;menu()}},P1.f.d)}
// richtigen Gegner aufstellen (neu bauen, wenn er wechselt)
async function aufstellen(){const g=gegner();if(P2.f.d.name!=g.d.name){$('lg').textContent='Lade '+g.n+' ...';const f=await bau(g.d);FOE=g;setFig(1,f).reset(.72,-1)}else{FOE=g;P2.o=g;P2.max=g.hp;P2.pw=g.pw}$('n2').textContent=FOE.n;liga()}
const liga=()=>{const g=gegner();$('lg').textContent='Gegner '+(g.L+1)+': '+g.n}
async function fight(){if(G.busy)return;G.busy=1;try{await aufstellen()}finally{G.busy=0}G.train=0;fight2()}
async function training(){if(G.busy)return;G.busy=1;try{await aufstellen()}finally{G.busy=0}G.train=1;fight2();$('hud').hidden=true;msg('Training')}
function fight2(){heal();G.round=1;G.w=[0,0];for(const e of['menu','end','help','shw'])$(e).hidden=true;$('hud').hidden=$('ctl').hidden=false;start()}
function menu(){mzAus();heal();G.mode='menu';G.slow=1;G.stop=0;$('msg').classList.remove('s');for(const e of['hud','ctl','end','help','shw'])$(e).hidden=true;$('menu').hidden=false;P1.reset(-.72,1);P2.reset(.72,-1);liga()}

// Bewegungen ansehen
const SH=[...Object.keys(A).map(k=>[A[k].n,k]),['Block','cross',2],['K.o.','hook',3]],sw={i:0,slow:1,w:0,go:0,yaw:0};
function showUI(){$('sl').innerHTML=SH.map((s,i)=>`<button data-i="${i}" aria-pressed="${i==sw.i}">${s[0]}</button>`).join('');$('sz').textContent=sw.slow?'Zeitlupe an':'Zeitlupe aus'}
function showRun(){const k=SH[sw.i],d=A[k[1]].ft?1.28:1.12;P1.reset(-d/2,1);P2.reset(d/2,-1);P2.ab=k[2]==2;P2.o.ai.x=0;if(k[2]==3)P2.hp=1;G.slow=sw.slow?.3:1;sw.w=.25;sw.go=0}
function stepShow(d){if(!sw.go){P2.ab=SH[sw.i][2]==2;if((sw.w-=d)<0){sw.go=1;doAtt(P1,SH[sw.i][1],.1);sw.w=SH[sw.i][2]==3?1.9:.35}}else if(P1.st=='idle'&&(P2.st=='idle'||P2.rag)&&(sw.w-=d)<0)showRun()}
$('bw').onclick=()=>{heal();G.mode='show';sw.yaw=0;$('menu').hidden=true;$('shw').hidden=false;showUI();showRun()};
$('sl').onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;sw.i=+i;for(const b of $('sl').children)b.setAttribute('aria-pressed',b.dataset.i==i);showRun()};
$('sz').onclick=()=>{sw.slow^=1;showUI();G.slow=sw.slow?.3:1};$('sx').onclick=menu;
{let px=null;cv.addEventListener('pointerdown',e=>{if(G.mode=='show')px=e.clientX});addEventListener('pointermove',e=>{if(px!==null){sw.yaw=clamp(sw.yaw-(e.clientX-px)*.008,-1.2,1.2);px=e.clientX}});addEventListener('pointerup',()=>px=null)}
const gl=()=>$('gf').textContent=GR.comic?'Grafik: Comic':'Grafik: Echt';gl();$('gf').onclick=()=>{GR.comic=!GR.comic;gl()};
const tl=()=>{for(const i of['ts','ts2'])$(i).textContent=snd.ton.on?'Ton: an':'Ton: aus'};tl();for(const i of['ts','ts2'])$(i).onclick=()=>{snd.ton.on=!snd.ton.on;snd.unlock();tl()};
for(const n of['pointerdown','keydown'])addEventListener(n,snd.unlock,{capture:true});
$('go').onclick=fight;$('tr').onclick=training;$('kf').onclick=edit;$('hw').onclick=()=>{$('hx').textContent='Zurück';$('hm').hidden=true;$('help').hidden=false;$('menu').hidden=true};
$('hx').onclick=()=>{$('help').hidden=true;if(G.pm){G.mode=G.pm;G.pm=null;$('ctl').hidden=false}else $('menu').hidden=false};$('en').onclick=()=>MZ.on?mzStart(MZ.w):fight();$('lr').onclick=()=>{localStorage.setItem('bf3d-liga',0);liga()};$('em').onclick=menu;$('hm').onclick=()=>{G.pm=null;menu()};
$('pz').onclick=()=>{if(G.mode=='fight'||G.mode=='intro'||G.mode=='horde'){G.pm=G.mode;G.mode='pause';$('help').hidden=false;$('ctl').hidden=true;$('hx').textContent='Weiter';$('hm').hidden=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(G.mode=='fight'||G.mode=='horde'))$('pz').onclick()});

// Steuerung wie bisher: Steuerkreuz links, Schlag und Tritt rechts
const inp=()=>({x:(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0)||touch.x,y:(keys.ArrowUp||keys.w?1:0)-(keys.ArrowDown||keys.s?1:0)||touch.y});
const press=k=>{if(G.mode=='fight'||G.mode=='horde')P1.buf={k,t:.28,d:inp()}};
for(const[i,k]of[['bp','p'],['bk','k']]){const b=$(i);b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('dn');press(k)});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>b.classList.remove('dn'))}
let last={d:0,t:0},pid=null,lx=0;const tap=d=>{const n=performance.now();if(last.d==d&&n-last.t<290&&P1&&(G.mode=='fight'||G.mode=='horde')){P1.dash=d;setTimeout(()=>{P1.dash=0},250)}last={d,t:n}};
function stick(e){const r=$('pad').getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const l=Math.hypot(x,y),m=52;if(l>m){x*=m/l;y*=m/l}$('nub').style.transform=`translate(${x}px,${y}px)`;let X=0,Y=0;if(l>16){const a=Math.round(Math.atan2(-y,x)/(Math.PI/4))*Math.PI/4;X=Math.round(Math.cos(a));Y=Math.round(Math.sin(a))}touch={x:X,y:Y};const h=Y?0:X;if(h&&h!=lx)tap(h);lx=h}
$('pad').addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;try{$('pad').setPointerCapture(pid)}catch(_){}stick(e)});$('pad').addEventListener('pointermove',e=>{if(e.pointerId===pid)stick(e)});
for(const n of['pointerup','pointercancel'])$('pad').addEventListener(n,e=>{if(e.pointerId!==pid)return;pid=null;touch={x:0,y:0};lx=0;$('nub').style.transform=''});
addEventListener('keydown',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;if(e.repeat)return;keys[k]=1;if(k=='j')press('p');if(k=='k')press('k');if(k=='ArrowRight'||k=='d')tap(1);if(k=='ArrowLeft'||k=='a')tap(-1);if(k.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.length==1?e.key.toLowerCase():e.key]=0});addEventListener('blur',()=>{keys={}});addEventListener('contextmenu',e=>e.preventDefault());for(const e of[cv,$('ctl')])e.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});

let lw=0,lh=0,lq=0;function size(){const d=Math.min(devicePixelRatio||1,2.5)*qual;if(innerWidth!=lw||innerHeight!=lh||d!=lq){lw=innerWidth;lh=innerHeight;lq=d;R.setPixelRatio(d);R.setSize(lw,lh,false)}}
let lt=0,sl=0,fc=0;function frame(t){if(!window.TEST)requestAnimationFrame(frame);const dt=Math.min((t-lt)/1000,.05);if(lt&&!document.hidden){sl+=t-lt;if(++fc==60){const a=sl/fc;if(a>24&&qual>.7)qual*=.9;else if(a<15&&qual<1)qual=Math.min(1,qual/.9);fc=0;sl=0}}lt=t;size();for(let r=dt;r>1e-5;r-=1/60)update(Math.min(r,1/60));GR.render(S,cam)}
(async()=>{try{let n=0;const tick=p=>p.then(v=>{$('ld').firstChild.style.transform=`scaleX(${++n/5})`;return v});
 const[c,a,b,h,bk]=await Promise.all([loadClips(),bau(meiner()),bau(FOE.d),halle(S,R),baukasten()].map(tick));CL=c;BKI=bk.I;
 H=h;S.add(a.root,b.root);P1=new Kaempfer(a,c,-.72,1);P2=new Kaempfer(b,c,.72,-1,FOE);BD=new Boden(S);for(const f of[P1,P2]){f.wd=new Wunden(R,f.f);hook(f);tattoos(R,f.f,f.f.d.tat)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('color',new T.BufferAttribute(pc,3));pts=new T.Points(g,new T.PointsMaterial({map:H.pt,size:.022,vertexColors:true,transparent:true,opacity:.85,depthWrite:false}));pts.frustumCulled=false;S.add(pts);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});size();menu();liga();$('n2').textContent=FOE.n;camera(0);$('ld').hidden=true;$('mm').hidden=false;Object.assign(window,{edit,training,roundEnd,MZ,mzStart,mzBau,mzLevel,ED,BD,snd,P1,P2,G,update,R,S,cam,A,sw,SH,showRun,fight,cs,render:()=>GR.render(S,cam),GR,touchIn:t=>touch=t,press,READY:1});if(!window.TEST)requestAnimationFrame(frame)
}catch(e){console.error(e);$('ld').hidden=true;$('mm').hidden=false;$('mm').innerHTML='<p>Die Grafik lässt sich hier nicht starten. Öffne das Spiel in einem aktuellen Browser wie Safari oder Chrome.</p>'}})();
