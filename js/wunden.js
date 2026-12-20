// Wunden: blaue Flecken, Schwellungen, Platzwunden und Blut direkt auf der Haut, genau an der Trefferstelle
// Die Haut bekommt eine eigene Bildschicht (r Fleck, b Wunde, a Blut). Gemalt wird im Ruhe-Koerper (3D), darum gibt es keine Naehte.
import * as T from '../lib/three.module.js';import{BLUT}from'./einst.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a);
export const NSW=8; // Schwellungen je Kaempfer
const RES=1024,tw=new T.Vector3(),tm=new T.Matrix4();
const DIRT=[['pelvis',.12,.9],['spine_02',.13,.9],['spine_03',.13,.9],['head',.1,.8],['thigh_l',.08,.9],['thigh_r',.08,.9],['calf_l',.06,.9],['calf_r',.06,.9],['upperarm_l',.05,.9],['upperarm_r',.05,.9],['lowerarm_l',.045,.9],['lowerarm_r',.045,.9],['foot_l',.05,.45],['foot_r',.05,.45]];

const PV=`uniform vec2 uOff;varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=vec4(uv*2.-1.+uOff,0.,1.);}`;
const PF=`precision highp float;uniform int uK;uniform vec3 uC,uD,uN;uniform float uR,uS,uL,uE;varying vec3 vP,vN;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .5*n3(p)+.3*n3(p*2.13)+.2*n3(p*4.37);}
void main(){vec3 q=vP-uC,n=normalize(vN);float fa=dot(n,uN);vec4 o=vec4(0.);
 if(uK==0){ // Fleck: fleckig, zum Rand weich
  float d=length(q)/uR;o.r=uS*exp(-d*d*2.4)*(.45+.85*fb(vP*65.+uE))*smoothstep(-.35,.15,fa);}
 else if(uK==1){ // Platzwunde: ausgefranster Riss, geroeteter Rand, Blut drumherum
  float t=clamp(dot(q,uD)/uL,-1.,1.);vec3 e=q-uD*t*uL;e-=uN*dot(e,uN);float w=uR*(1.-t*t*.8)*(.55+.9*fb(vP*420.+uE));float d=length(e)/max(w,1e-4);float ok=step(.2,fa);
  o.b=ok*mix(1.-.4*d,.6*(1.-smoothstep(1.,6.,d)),step(1.,d));
  o.a=ok*max(step(d,1.2),smoothstep(.6,.45,length(q)/(uL*.95)+.3*fb(vP*140.+uE)))*uS;}
 else if(uK==3){ // Blutspritzer auf Faust oder Fuss
  float d=length(q)/uR;o.a=uS*smoothstep(.75,.55,d*.8+.45*fb(vP*160.+uE));}
 else if(uK==4){ // Schmutz vom Boden, nur auf der Seite, die unten liegt
  float d=length(q)/uR;o.g=uS*smoothstep(1.,.35,d+.4*fb(vP*55.+uE))*smoothstep(-.3,.35,fa)*(.6+.5*fb(vP*300.+uE));}
 else{ // Blutspur: laeuft nach unten, schlaengelt sich, unten ein Tropfen
  float y=-q.y,s=dot(q,uD)+sin(y*85.+uE)*.0016+sin(y*31.+uE*1.7)*.0024,dn=dot(q,uN);
  float w=uR*(1.-.45*clamp(y/uL,0.,1.))+uR*.8*exp(-pow((y-uL+uR*1.1)/(uR*1.2),2.));
  o.a=(.55+.45*smoothstep(.25,.65,fb(vP*90.+uE)))*smoothstep(w,w*.55,abs(s))*smoothstep(-uR*1.5,0.,y)*smoothstep(uL+uR*.3,uL-uR*.7,y)*step(.1,fa)*step(abs(dn),.032)*uS;}
 gl_FragColor=o;}`;

// Boden: Blutstropfen bleiben liegen
export class Boden{
 constructor(S){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';
  for(let i=0;i<9;i++){const a=Math.random()*6.3,r=i?rnd(3,8):17,d=i?rnd(10,22):0;g.beginPath();g.arc(32+Math.cos(a)*d,32+Math.sin(a)*d,r,0,7);g.fill()}
  const t=new T.CanvasTexture(c);this.max=420;this.m=new T.InstancedMesh(new T.CircleGeometry(.5,14).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x2a0202,alphaMap:t,transparent:true,depthWrite:false,roughness:.14,metalness:0,polygonOffset:true,polygonOffsetFactor:-4}),this.max);
  this.m.receiveShadow=true;this.m.frustumCulled=false;this.n=0;this.m.count=0;this.o=new T.Object3D();S.add(this.m)}
 add(x,z,s){const bf=BLUT();if(!bf)return;s*=Math.sqrt(bf);const o=this.o,i=this.n%this.max;o.position.set(x,.003+i*1e-6,z);o.rotation.set(0,Math.random()*6.3,0);o.scale.set(s*rnd(.8,1.3),1,s);o.updateMatrix();this.m.setMatrixAt(i,o.matrix);this.n++;this.m.count=Math.min(this.n,this.max);this.m.instanceMatrix.needsUpdate=true}
 clear(){this.n=0;this.m.count=0}}

export class Wunden{
 constructor(R,fig){this.R=R;this.f=fig;const body=fig.m.body,G=body.geometry;
  this.rt=new T.WebGLRenderTarget(RES,RES,{depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const u=fig.skin.userData.u;u.uDmg.value=this.rt.texture;this.sw=u.uSw.value;
  // Malflaeche: gleiche Punkte wie der Koerper, aber flach ausgebreitet nach der Bildlage
  const g=new T.BufferGeometry();g.setAttribute('position',G.attributes.position);g.setAttribute('normal',G.attributes.normal);g.setAttribute('uv',G.attributes.uv);g.setIndex(fig.tAll?new T.BufferAttribute(fig.tAll,1):G.index); // auch unter der Kleidung malen (Stoff liest diese Schicht)
  this.pu={uOff:{value:new T.Vector2()},uK:{value:0},uC:{value:V()},uD:{value:V()},uN:{value:V()},uR:{value:0},uS:{value:1},uL:{value:0},uE:{value:0}};
  this.pm=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.pu,vertexShader:PV,fragmentShader:PF,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,side:T.DoubleSide}));
  this.pm.frustumCulled=false;this.ps=new T.Scene();this.ps.add(this.pm);this.pc=new T.OrthographicCamera(-1,1,1,-1,0,1);
  // Ruhe-Koerper: Lage und Richtung jedes Punktes
  this.P=G.attributes.position.array;const N=G.attributes.normal;this.N=i=>V(N.getX(i),N.getY(i),N.getZ(i)).normalize();
  const ji=G.attributes.skinIndex.array,jw=G.attributes.skinWeight.array,Z={head:[],torso:[],leg:[],arm:[],fist:[],foot:[]},n=this.P.length/3;
  for(let i=0;i<n;i++){let b=0,w=-1;for(let k=0;k<4;k++)if(jw[i*4+k]>w){w=jw[i*4+k];b=ji[i*4+k]}
   const z=b==4||b==5?'head':b<=3?'torso':b==10||b==11||b==18||b==19?'leg':b==7||b==8||b==15||b==16?'arm':b==9||b==17||b>=22?'fist':b==12||b==13||b==20||b==21?'foot':null;if(z)Z[z].push(i)}
  this.Z=Z;let nt=0;for(const i of Z.head)if(this.P[i*3+2]>this.P[nt*3+2])nt=i;this.nose=this.bp(nt);
  this.clear()}
 bp(i){return V(this.P[i*3],this.P[i*3+1],this.P[i*3+2])}
 clear(){this.pq=[];const R=this.R,o=R.getRenderTarget(),c=R.getClearColor(new T.Color()),a=R.getClearAlpha();R.setRenderTarget(this.rt);R.setClearColor(0,0);R.clear(true,false,false);R.setRenderTarget(o);R.setClearColor(c,a);
  this.hits=[];this.cuts=[];this.dg={};this.dp={};this.rips=0;this.nb=null;for(const s of this.sw)s.set(0,-9,0,0)}
 // Malen wird gesammelt und auf mehrere Bilder verteilt (sonst Ruckler beim Treffer: jeder Auftrag malt den Körper 5-mal)
 paint(k,o,one){const c={};for(const x in o)c[x]=o[x]&&o[x].clone?o[x].clone():o[x];c.e=c.e??Math.random()*99;(this.pq||(this.pq=[])).push([k,c,one])}
 malQ(n){const q=this.pq;if(!q||!q.length)return;for(let i=0;i<n&&q.length;i++){const[k,o,one]=q.shift();this.mal(k,o,one)}}
 mal(k,o,one){const u=this.pu;u.uK.value=k;u.uC.value.copy(o.c);u.uN.value.copy(o.n);if(o.d)u.uD.value.copy(o.d);u.uR.value=o.r;u.uS.value=o.s??1;u.uL.value=o.l||0;u.uE.value=o.e??Math.random()*99;
  const R=this.R,old=R.getRenderTarget(),ac=R.autoClear,px=2/RES;R.autoClear=false;R.setRenderTarget(this.rt);
  for(const[x,y]of one?[[0,0]]:[[px,px],[-px,px],[px,-px],[-px,-px],[0,0]]){u.uOff.value.set(x,y);R.render(this.ps,this.pc)} // Raender etwas breiter malen gegen Naehte
  R.setRenderTarget(old);R.autoClear=ac}
 // Wo trifft der Stoss die Haut? Strahl in Stossrichtung, erster Punkt der Haut
 pick(zone,pt,F,j){const L=this.Z[zone],m=this.f.m.body,d=V().copy(F).normalize(),side=V().crossVectors(d,V(0,1,0)).normalize(),o=V().copy(pt).addScaledVector(d,-.35).addScaledVector(side,rnd(-j,j)*.7).add(V(0,rnd(-j,j),0));
  this.f.skel.update();const v=V(),r2=(zone=='head'?.016:.035)**2;let best=-1,bt=1e9,cb=-1,cd=1e9;
  for(const i of L){m.getVertexPosition(i,v);v.sub(o);const t=v.dot(d),p2=v.lengthSq()-t*t;if(t>0&&p2<r2&&t<bt){bt=t;best=i}if(p2+t*t*.02<cd){cd=p2+t*t*.02;cb=i}}
  return best>=0?best:cb}
 near(c,r){let s=0;for(const h of this.hits)s+=h.v*Math.exp(-c.distanceToSquared(h.p)/(r*r));return s}
 // Treffer: gibt zurueck, ob Blut spritzt
 hit(zone,pt,F,dm,blocked){const bf=BLUT();if(!bf)return 0;dm*=bf;if(blocked)zone='arm';const i=this.pick(zone,pt,F,zone=='head'?.03:zone=='arm'?.03:.06);if(i<0)return 0;
  const c=this.bp(i),n=this.N(i),old=this.near(c,zone=='head'?.025:.05);this.hits.push({p:c,v:dm*(blocked?.25:1)});const now=old+dm*(blocked?.25:1);
  const R={head:.024,torso:.05,leg:.055,arm:.035}[zone];this.paint(0,{c,n,r:R*(blocked?.8:clamp(.8+now/40,.8,1.4)),s:clamp((blocked?.06:.16)+now/(zone=='head'?34:44),0,1)});
  // Stoff reisst bei schweren Treffern (auf nackter Haut: Schuerfung)
  if(zone!='head'&&now>26&&dm>8&&(this.rips=(this.rips||0))<6&&Math.random()<.4){this.rips++;const up=V(0,1,0),d=V().crossVectors(up,n).normalize().applyAxisAngle(n,rnd(-1.2,1.2));this.paint(1,{c,n,d,r:rnd(.002,.0035),l:rnd(.012,.025),s:0})}
  if(zone!='head')return 0;let blood=0;
  // Schwellung: wird mit jedem Treffer an der gleichen Stelle dicker
  let sw=null,sd=1e9;for(const s of this.sw){const e=c.distanceTo(V(s.x,s.y,s.z));if(e<sd){sd=e;sw=s}}
  if(sd>.025){const fr=this.sw.find(s=>s.w==0);if(fr){sw=fr;sw.set(c.x-n.x*.004,c.y,c.z-n.z*.004,0)}}
  sw.w=Math.min(.007,sw.w+dm*.00024);
  // Platzwunde: an Stellen, die schon viel abbekommen haben
  const cut=this.cuts.find(k=>k.c.distanceTo(c)<.025);
  if(cut){cut.rate+=dm*.0011;cut.max=Math.min(.16,cut.max+.02);blood=1}
  else if(this.cuts.length<5&&(now>30||dm>12&&now>18&&Math.random()<.5)){
   const up=V(0,1,0),d=V().crossVectors(up,n).normalize().applyAxisAngle(n,rnd(-.6,.6)),k={c,n,d,l:rnd(.007,.013),side:V().crossVectors(up,n).normalize(),L:0,dl:0,rate:.012+dm*.0006,max:rnd(.07,.13),st:[]};
   const sn=rnd(1,2.6)|0;for(let s=0;s<sn;s++)k.st.push({o:V().copy(c).addScaledVector(d,rnd(-.7,.7)*k.l),e:Math.random()*99,w:rnd(.0009,.0015)});
   this.paint(1,{c,n,d,r:rnd(.0012,.0019),l:k.l,s:1});this.cuts.push(k);blood=2}
  // Nasenbluten
  if(c.distanceTo(this.nose)<.035&&dm>7&&(this.nb||Math.random()<.45)){if(!this.nb){const n0=V(0,0,1),side=V(1,0,0);this.nb={n:n0,side,L:0,dl:0,rate:.02,max:.065,st:[-1,1].map(s=>({o:V(this.nose.x+s*.0075,this.nose.y-.024,this.nose.z-.008),e:Math.random()*99,w:.0013})),c:this.nose.clone()};this.cuts.push(this.nb)}else this.nb.rate+=.01;blood=Math.max(blood,1)}
  return blood}
 // Messer: Schnitt an Kopf, Bauch oder Arm, blutet lange und laeuft herunter
 // stich: kurze, tiefe Stichwunde (blutet stärker), sonst langer Schnitt; Arme bei Abwehr
 schnitt(zone,pt,F,dm,stich){const bf=BLUT();if(!bf||bf<1&&Math.random()>bf)return 0;dm*=bf;if(zone=='leg')zone='torso';const i=this.pick(zone,pt,F,zone=='head'||zone=='arm'?.03:.06);if(i<0)return 0;
  const c=this.bp(i),n=this.N(i),up=V(0,1,0),side=V().crossVectors(up,n).normalize(),d=side.clone().applyAxisAngle(n,stich?rnd(1.2,1.9):rnd(-.9,.9)),l=stich?rnd(.005,.008):rnd(.014,zone=='head'?.026:.04);
  this.paint(1,{c,n,d,r:stich?rnd(.0024,.0032):rnd(.0013,.0022),l,s:1});if(stich)this.paint(0,{c,n,r:.02,s:.35});
  if(this.cuts.length<16){const k={c,n,d,l,side,L:0,dl:0,rate:(.02+dm*.0012)*(stich?1.6:1),max:rnd(.08,zone=='head'?.13:.2),st:[],chest:zone=='head'?0:1};
   const sn=rnd(1,3.4)|0;for(let q=0;q<sn;q++)k.st.push({o:V().copy(c).addScaledVector(d,rnd(-.7,.7)*l),e:Math.random()*99,w:rnd(.0012,.0022)});this.cuts.push(k)}
  return 2}
 // Blut vom Gegner auf Faust oder Fuss
 smear(zone,pt){if(!BLUT())return;this.f.skel.update();const m=this.f.m.body,v=V();let b=-1,bd=1e9;for(const i of this.Z[zone]){m.getVertexPosition(i,v);const e=v.distanceToSquared(pt);if(e<bd){bd=e;b=i}}
  if(b>=0)this.paint(3,{c:this.bp(b),n:this.N(b),r:zone=='fist'?rnd(.011,.018):rnd(.012,.02),s:rnd(.6,1)})}
 // Blut laeuft weiter, wird langsam weniger; tropft vom Kinn
 // Schmutz: was am Boden liegt, wird dreckig
 dirt(dt){const f=this.f;if(!f.ix)return;this.dacc=(this.dacc||0)+dt;if(this.dacc<.1)return;const h=this.dacc;this.dacc=0;this.dg=this.dg||{};
  for(const[nm,r,mx]of DIRT){const b=f.ix[nm];if(b===undefined)continue;const bo=f.bones[b];bo.getWorldPosition(tw);if(tw.y>r+.05)continue;
   tm.multiplyMatrices(bo.matrixWorld,f.skel.boneInverses[b]).invert();const c=V(tw.x,Math.max(0,tw.y-r*1.2),tw.z).applyMatrix4(tm),n=V(0,-1,0).transformDirection(tm);
   const l=this.dg[nm]=Math.min(mx,(this.dg[nm]||0)+h*(mx<.6?.04:.9)),o=this.dp[nm]; // nur neu malen, wenn es dreckiger wird oder woanders aufliegt
   if(o&&l-o.l<.08&&o.c.distanceTo(c)<.03)continue;this.dp[nm]={l,c};this.paint(4,{c,n,r:r*1.6,s:l},1)}}
 tick(dt,drop){this.malQ(3);this.dirt(dt);let last=this.lp=(this.lp||0)-dt;for(const k of this.cuts){k.rate*=Math.exp(-dt/26);if(k.L<k.max)k.L=Math.min(k.max,k.L+k.rate*dt*(1-.6*k.L/k.max));
   if(k.L-k.dl>.004&&last<=0){k.dl=k.L;last=this.lp=.12;for(const s of k.st)this.paint(2,{c:s.o,n:k.n,d:k.side,r:s.w,l:k.L,e:s.e,s:1});k.end=null}
   if(k.L>=k.max*.92&&k.rate>.004){if(!k.ch&&!k.chest&&(k.cht=(k.cht||0)+dt)>2.5)this.chest(k);k.dt=(k.dt||rnd(.4,1.5))-dt*k.rate*60;if(k.dt<0){k.dt=rnd(.6,1.8);if(drop&&this.endIdx(k)>=0)drop(this.endPos(k))}}}}
 // Tropfen vom Kinn laufen ueber die Brust
 chest(k){k.ch=1;if(this.endIdx(k)<0)return;const e=this.bp(k.end);let b=-1,by=-9;for(const i of this.Z.torso){const p=this.bp(i);if(Math.abs(p.x-e.x)<.012&&p.y<e.y-.06&&this.N(i).z>.5&&p.y>by){by=p.y;b=i}}
  if(b<0)return;const c=this.bp(b);this.cuts.push({chest:1,c,n:V(0,0,1),side:V(1,0,0),L:0,dl:0,rate:k.rate*.8,max:rnd(.12,.22),st:[{o:c,e:Math.random()*99,w:rnd(.0018,.0026)}]})}
 // Ende der Blutspur in der Welt
 endIdx(k){if(k.end==null){const s=k.st[0],y=s.o.y-k.L;let b=-1,bd=1e9;for(const i of k.chest?this.Z.torso:this.Z.head){const p=this.bp(i),q=V().copy(p).sub(s.o);if(Math.abs(q.dot(k.n))>.034)continue;const e=q.dot(k.side)**2+(p.y-y)**2;if(e<bd){bd=e;b=i}}k.end=b}return k.end}
 endPos(k){this.endIdx(k);this.f.skel.update();return this.f.m.body.getVertexPosition(k.end,V())}
 dispose(){this.rt.dispose();this.pm.geometry.dispose();this.pm.material.dispose()}
 get bleeding(){return this.cuts.some(k=>k.rate>.004)}}
