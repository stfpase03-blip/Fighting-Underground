// Federn: lange Haare, Hosenbeine, Jackensaum, Kapuze und Guertelenden schwingen nach
// Jede Feder ist ein Pendel an einem Knochen: der Punkt will zur Ruhelage, haengt an einem festen Abstand zum Drehpunkt,
// faellt mit der Schwerkraft (wenn der Knochen kippt), stoesst an Kugeln des Koerpers und am Boden an.
// Die Verschiebung (Punkt - Ruhelage) geht als Uniform an den Vertex-Shader; jeder Punkt eines Teils hat Gewichte fw (bis 4 Federn).
import * as T from '../lib/three.module.js';
const V=()=>new T.Vector3(),M=new T.Matrix4(),t1=V(),t2=V(),t3=V(),M3=new T.Matrix3(),UP=new T.Vector3(0,1,0);
const H=1/120;

// Shader: nach dem Skinning verschieben. Stoff (uFo=1) nur seitlich oder nach aussen, nie in den Koerper
export function federMat(m,u){const old=m.onBeforeCompile,ok=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{if(old)old(s,r);s.uniforms.uFd=u.uFd;s.uniforms.uFo=u.uFo;
 s.vertexShader='attribute vec4 fw;uniform vec3 uFd[4];uniform vec4 uFo;\n'+s.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
 {vec4 a=fw*uFo,b=fw-a;vec3 fd=uFd[0]*a.x+uFd[1]*a.y+uFd[2]*a.z+uFd[3]*a.w;vec3 fn=normalize(objectNormal);float dn=dot(fd,fn);fd-=fn*min(dn,0.);transformed+=fd+uFd[0]*b.x+uFd[1]*b.y+uFd[2]*b.z+uFd[3]*b.w;}`)};
 m.customProgramCacheKey=()=>'feder'+(old?old.toString():'')+(ok?ok.call(m):'')}// ok: Varianten desselben Materials (Stoffe) behalten ihr eigenes Programm

export class Feder{
 // f: Figur; S: Federn [{b,a,p,k,c,g,max,hit}] im Ruhe-Koerper; K: Kugeln [{b,c,r}]
 constructor(f,S,K){this.f=f;this.S=S.map(s=>({...s,P:V(),v:V(),A:V(),Q:V(),d:V(),L:s.a.distanceTo(s.p),on:false}));this.K=K.map(k=>({...k,W:V()}));this.U=[];this.acc=0}
 // Material bekommt Uniforms; ix = welche Federn die 4 Gewichte meinen (-1 = keine)
 // fl: je Feder 1 = Stoff (nur nach aussen), 0 = frei (Haare, Koerper wackelt)
 use(mat,ix,fl){const u={uFd:{value:[V(),V(),V(),V()]},uFo:{value:new T.Vector4(...fl)}};federMat(mat,u);this.U.push({u,ix});return u}
 // Haare stoßen an den Körper: Kugeln (Radius so, dass die Haare in Ruhe außen liegen) im Vertex-Shader nach dem Skinning
 kollision(mats,P){const K=this.K;if(!K.length)return;const n=P.length/3,R=K.map(k=>{let m=k.r;for(let i=0;i<n;i++){const d=Math.hypot(P[i*3]-k.c.x,P[i*3+1]-k.c.y,P[i*3+2]-k.c.z)-.004;if(d<m)m=d}return m>.025?m:0});
  this.KU={value:K.map(()=>new T.Vector4())};this.KR=R;const NK=K.length,u=this.KU;
  for(const m of mats){const old=m.onBeforeCompile,ok=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{if(old)old(s,r);s.uniforms.uKs=u;
   s.vertexShader='uniform vec4 uKs['+NK+'];\n'+s.vertexShader.replace('#include <project_vertex>',`for(int i=0;i<${NK};i++){vec4 k=uKs[i];vec3 d=transformed-k.xyz;float l=length(d);if(l<k.w&&l>1e-4)transformed=k.xyz+d*(k.w/l);}
#include <project_vertex>`)};m.customProgramCacheKey=()=>'koll'+NK+(ok?ok.call(m):'');m.needsUpdate=true}}
 reset(){for(const s of this.S)s.on=false}
 mat(b){const f=this.f;return M.multiplyMatrices(f.bones[b].matrixWorld,f.skel.boneInverses[b])}
 tick(dt){if(!this.S.length)return;const f=this.f;
  for(const k of this.K)k.W.copy(k.c).applyMatrix4(this.mat(k.b));
  for(const s of this.S){const m=this.mat(s.b);s.A.copy(s.a).applyMatrix4(m);s.Q.copy(s.p).applyMatrix4(m);
   // wie stark der Knochen gekippt ist: dann zieht die Schwerkraft
   t1.copy(UP).transformDirection(m);s.gk=Math.max(0,1-t1.y)*s.g;
   if(!s.on||s.P.distanceTo(s.A)>.6){s.P.copy(s.A);s.v.set(0,0,0);s.on=true}}
  this.acc=Math.min(this.acc+dt,.05);
  while(this.acc>=H){this.acc-=H;
   for(const s of this.S){const P=s.P,v=s.v;t2.copy(P);
    t1.copy(s.A).sub(P).multiplyScalar(s.k).addScaledVector(v,-s.c);t1.y-=9.81*s.gk;v.addScaledVector(t1,H);P.addScaledVector(v,H);
    if(s.L>.02){t1.copy(P).sub(s.Q);const l=t1.length()||1;P.copy(s.Q).addScaledVector(t1,s.L/l)}
    t1.copy(P).sub(s.A);if(t1.length()>s.max)P.copy(s.A).addScaledVector(t1,s.max/t1.length());
    if(s.hit)for(const k of this.K){t1.copy(P).sub(k.W);const l=t1.length(),r=Math.min(k.r+s.hit,s.A.distanceTo(k.W));if(l<r&&l>1e-5)P.copy(k.W).addScaledVector(t1,r/l)} // nie tiefer als in Ruhe
    if(P.y<.01)P.y=.01;
    v.copy(P).sub(t2).multiplyScalar(1/H)}}
  // Verschiebung in den Raum der Netze (Kinder von root)
  M3.setFromMatrix4(f.root.matrixWorld).invert();
  for(const s of this.S)s.d.copy(s.P).sub(s.A).applyMatrix3(M3);
  if(this.KU){M.copy(f.root.matrixWorld).invert();this.K.forEach((k,i)=>{t1.copy(k.W).applyMatrix4(M);this.KU.value[i].set(t1.x,t1.y,t1.z,this.KR[i])})}
  for(const{u,ix}of this.U)for(let i=0;i<4;i++){const d=u.uFd.value[i];if(ix[i]>=0)d.copy(this.S[ix[i]].d);else d.set(0,0,0)}}
}

// ---------- Aufbau aus den Netzen (Ruhe-Koerper, Meter) ----------
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// Kugeln am Koerper: je Knochen Scheiben, links/rechts getrennt beim Rumpf
export function kugeln(bp,bji,bjw,J,ix,par){const K=[],n=bp.length/3;
 const dom=new Int16Array(n);for(let i=0;i<n;i++){let b=0,w=-1;for(let k=0;k<4;k++)if(bjw[i*4+k]>w){w=bjw[i*4+k];b=bji[i*4+k]}dom[i]=w>150?b:-1}
 const kid=b=>par.indexOf(b);
 const add=(b,sel,c)=>{if(sel.length<12)return;const d=sel.map(i=>t1.set(bp[i*3],bp[i*3+1],bp[i*3+2]).distanceTo(c)).sort((a,b)=>a-b);K.push({b,c,r:d[d.length>>1]*.85})};
 const torso=['pelvis','spine_01','spine_02','spine_03','neck_01','head'].map(n=>ix[n]);
 const limbs=['upperarm','thigh','calf'].flatMap(n=>[ix[n+'_l'],ix[n+'_r']]);
 for(const b of[...torso,...limbs]){const vs=[];for(let i=0;i<n;i++)if(dom[i]==b)vs.push(i);if(!vs.length)continue;
  const a=J[b],e=J[kid(b)]||a,ax=t3.copy(e).sub(a),L=ax.length()||1;ax.multiplyScalar(1/L);
  const tt=vs.map(i=>t2.set(bp[i*3],bp[i*3+1],bp[i*3+2]).sub(a).dot(ax)/L);
  for(const[lo,hi]of[[-.2,.35],[.35,.7],[.7,1.2]]){const sel=vs.filter((_,q)=>tt[q]>=lo&&tt[q]<hi),c=V().copy(a).addScaledVector(ax,L*(lo+hi)/2);if(b==ix.head){c.set(0,0,0);for(const i of sel)c.add(t2.set(bp[i*3],bp[i*3+1],bp[i*3+2]));c.multiplyScalar(1/(sel.length||1))}add(b,sel,c)}}
 for(let i=K.length-1;i>=0;i--)if(K[i].b==ix.head)K.splice(i,1);
 K.push({b:ix.head,c:V().copy(J[ix.head]).add(t1.set(0,.08,.0)),r:.085});
 for(const s of['_l','_r']){const a=J[ix['clavicle'+s]],e=J[ix['upperarm'+s]];for(const f of[.45,.8])K.push({b:ix['clavicle'+s],c:V().copy(a).lerp(e,f).add(t1.set(0,-.01,-.01)),r:.05})}
 return K}

// Haare: Teile unter der Ohrhoehe oder weit vom Kopf weg haengen an 3 Federn (links, hinten, rechts)
export function haarFedern(P,J,ix,S,lo){const n=P.length/3,hb=ix.head,hj=J[hb],yN=J[ix.neck_01].y,Hc=V().copy(hj).add(t1.set(0,.085,0)),fw=new Float32Array(n*4),acc=[V(),V(),V()],ws=[0,0,0],tip=V();let tw=0;let mx=0;
 for(let i=0;i<n;i++){const x=P[i*3]-Hc.x,y=P[i*3+1],z=P[i*3+2]-Hc.z,dist=Math.hypot(x,P[i*3+1]-Hc.y,z);
  const h=Math.max(ss(0,.15,hj.y+.03-y),ss(.135,.26,dist))*(1-.75*ss(yN,yN-.1,y))*(lo?lo[i]:1);if(h<.01)continue;mx=Math.max(mx,h);
  let wl=Math.max(0,x),wb=Math.max(0,-z)*1.2,wr=Math.max(0,-x);const sm=wl+wb+wr||1;const w=[wl/sm,wb/sm,wr/sm];
  for(let k=0;k<3;k++){fw[i*4+k]=h*w[k];const q=h*h*w[k]*w[k];acc[k].add(t1.set(P[i*3],P[i*3+1],P[i*3+2]).multiplyScalar(q));ws[k]+=q}
  // Spitzen: eigene, weiche Feder, die nachhinkt (die Strähne biegt sich in einer Welle statt steif zu pendeln)
  const sp=ss(.14,.3,dist)*h;fw[i*4+3]=sp;if(sp>.01){tip.add(t1.set(P[i*3],P[i*3+1],P[i*3+2]).multiplyScalar(sp*sp));tw+=sp*sp}}
 if(mx<.3)return null;const ix4=[-1,-1,-1,-1];
 for(let k=0;k<3;k++){if(ws[k]<.5)continue;const a=acc[k].multiplyScalar(1/ws[k]);ix4[k]=S.length;S.push({b:hb,a:a.clone(),p:Hc.clone(),k:95,c:9,g:1,max:Math.max(.035,a.distanceTo(Hc)*.25),hit:.02})}
 if(tw>.5){const a=tip.multiplyScalar(1/tw);ix4[3]=S.length;S.push({b:hb,a:a.clone(),p:Hc.clone(),k:42,c:4,g:.5,max:Math.max(.03,a.distanceTo(Hc)*.18),hit:.02})}
 return{fw,ix:ix4}}

// Stoff: Gewichte je Kleidungsstueck (aux.y = Abstand zum Saum in Metern)
export function stoffFedern(key,P,aux,uv,J,ix,S){const n=P.length/3,fw=new Float32Array(n*4),ix4=[-1,-1,-1,-1];let any=false;
 const pend=(slot,b,piv,sel,o)=>{const a=V();let w=0;for(let i=0;i<n;i++){const q=sel(i);if(q>0){a.add(t1.set(P[i*3],P[i*3+1],P[i*3+2]).multiplyScalar(q));w+=q;fw[i*4+slot]=q}}
  if(w<1e-3)return;a.multiplyScalar(1/w);ix4[slot]=S.length;any=true;S.push({b,a,p:piv.clone(),k:o.k??110,c:o.c??9,g:o.g??.6,max:o.max,hit:o.hit||0})};
 const side=i=>P[i*3]>=0?'_l':'_r',yc=J[ix.thigh_l].y-.04;
 if(key=='boxer'||key=='mma')for(const[s,sl]of[['_l',0],['_r',1]])pend(sl,ix['thigh'+s],J[ix['thigh'+s]],i=>side(i)==s&&P[i*3+1]<yc?1-ss(0,.12,aux[i*2+1]):0,{max:.035});
 if(key=='gihose'||key=='jogger')for(const[s,sl]of[['_l',0],['_r',1]])pend(sl,ix['calf'+s],J[ix['calf'+s]],i=>side(i)==s&&P[i*3+1]<J[ix['calf'+s]].y?(1-ss(0,.3,aux[i*2+1]))*(key=='jogger'?.4:1):0,{max:key=='jogger'?.015:.05});
 if(key=='gijacke'){const yb=J[ix.spine_01].y+.015,pv=V().copy(J[ix.pelvis]);pv.y=yb;for(const[s,sl]of[['_l',0],['_r',1]])pend(sl,ix.pelvis,pv,i=>side(i)==s?ss(yb,yb-.16,P[i*3+1]):0,{max:.05,k:90})}
 // Saum von Hoodie, Lederjacke, Shirt: unterer Rand schwingt leicht nach (je Seite eine Feder)
 if(key=='hoodie'||key=='leder'||key=='shirt'){const yb=J[ix.spine_01].y+.015,pv=V().copy(J[ix.pelvis]),mx={hoodie:.03,leder:.035,shirt:.018}[key];pv.y=yb;for(const[s,sl]of[['_l',0],['_r',1]])pend(sl,ix.pelvis,pv,i=>side(i)==s?ss(yb,yb-.14,P[i*3+1])*(1-ss(0,.12,aux[i*2+1])*.6):0,{max:mx,k:key=='leder'?80:100})}
 if(key=='kapuze')pend(0,ix.spine_03,J[ix.neck_01],()=>.7,{max:.03,k:140,g:.3});
 if(key=='gende'){const kn=V();let c=0;for(let i=0;i<n;i++)if(uv[i*2+1]==0){kn.add(t1.set(P[i*3],P[i*3+1],P[i*3+2]));c++}kn.multiplyScalar(1/(c||1));for(const[sg,sl]of[[1,0],[-1,1]])pend(sl,ix.pelvis,kn,i=>Math.sign(P[i*3]-kn.x||1)==sg?uv[i*2+1]:0,{max:.14,k:60,c:4,g:1,hit:.012})}
 return any?{fw,ix:ix4}:null}

// Koerper wackelt: Brust und Po der Frau federn nach (Ruhelage = Punkt selbst, keine Pendellaenge)
// v: Punkte (Index wie Baukasten), J: Gelenke [x,y,z], ix: Knochen-Index; gibt Federn und Gewicht je Punkt
export function wackel(v,n,J,ix,sex,cup){const S=[],W=[];if(sex!='f')return{S,W};
 const P=i=>[v[i*3],v[i*3+1],v[i*3+2]],y2=J[ix.spine_02][1],yN=J[ix.neck_01][1],yT=J[ix.thigh_l][1],yP=J[ix.pelvis][1];
 const reg=(b,sel,pick,off,R,front,o)=>{for(const sg of[1,-1]){let best=-1,bv=-9;for(let i=0;i<n;i++){const x=v[i*3]*sg;if(x<.03||x>.2||!sel(v[i*3+1]))continue;const q=pick(v[i*3+2]);if(q>bv){bv=q;best=i}}if(best<0)continue;
  const a=P(best),c=[a[0],a[1],a[2]+off],w=new Float32Array(n);let tot=0;
  for(let i=0;i<n;i++){const dx=(v[i*3]-c[0])/R[0],dy=(v[i*3+1]-c[1])/R[1],dz=(v[i*3+2]-c[2])/R[2],d=Math.hypot(dx,dy,dz);if(d>=1)continue;const f=ss(0,.035,front*(v[i*3+2]-c[2])+.01);w[i]=(1-ss(.2,1,d))*f;tot+=w[i]}
  if(tot<5)continue;const av=new T.Vector3(...a);S.push({b:ix[b],a:av,p:av.clone(),...o});W.push(w)}};
 const cu=cup??.5;
 reg('spine_03',y=>y>y2-.02&&y<yN-.08,z=>z,-.045,[.085,.09,.075],1,{k:300,c:7,g:.25,max:.012+.022*cu,hit:0});
 reg('pelvis',y=>y>yT-.08&&y<yP+.04,z=>-z,.05,[.095,.1,.08],-1,{k:260,c:8,g:.2,max:.014,hit:0});
 return{S,W}}
