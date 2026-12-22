// Schweiß, Staub (Punkte) und Blutspritzer (längliche Tropfen in Flugrichtung)
import * as T from '../lib/three.module.js';import{S}from'./bild.js';import{V,W,rnd}from'./kern.js';import{BLUT}from'./einst.js';
// Schweiss und Staub
const PN=360,pp=new Float32Array(PN*3).fill(-9),pc=new Float32Array(PN*3),pv=[],pa=new Float32Array(PN);let pi=0,pts;for(let i=0;i<PN;i++)pv.push(V());
// Blut: Ort + Größe, Geschwindigkeit + Leben; ein Zeichenaufruf für alle
const BN=420,bp=new Float32Array(BN*4),bv=new Float32Array(BN*4);let bi=0,bm,an=0;const X=V();
function tropfen(x,y,z,vx,vy,vz,s){bi=(bi+1)%BN;bp.set([x,y,z,s],bi*4);bv.set([vx,vy,vz,3],bi*4)}
// F: Richtung des Schlags (Welt). Blut fliegt mit dem Schlag, wenige große und viele feine Tropfen
function spray(p,dir,n,v=2.6,red=0,F=null){
 if(red){n=Math.round(n*BLUT()*1.5);if(F)X.copy(F).normalize();else X.set(dir,.1,0);for(let i=0;i<n;i++){const k=rnd(.25,1)*v*1.15,st=.32,s=Math.random()<.2?rnd(.0055,.009):rnd(.0018,.0045);tropfen(p.x+rnd(-.02,.02),p.y+rnd(-.02,.02),p.z+rnd(-.02,.03),X.x*k+rnd(-st,st)*v,X.y*k+rnd(-.1,.5)*v*.7,X.z*k*.6+rnd(-st,st)*v,s)}return}
 for(let i=0;i<n;i++){pi=(pi+1)%PN;pc.set([1,.94,.87],pi*3);pp[pi*3]=p.x+rnd(-.03,.03);pp[pi*3+1]=p.y+rnd(-.03,.03);pp[pi*3+2]=p.z+rnd(-.03,.05);pv[pi].set(dir*rnd(.3,v)+rnd(-.5,.5),rnd(-.1,v*.8),rnd(-.8,1.1));pa[pi]=rnd(.35,.8)}pts&&(pts.geometry.attributes.color.needsUpdate=true)}
function drip(p){if(BLUT())tropfen(p.x,p.y-.01,p.z,0,-.2,0,rnd(.0045,.0065))}
function stepP(dt){W.BD.tick(dt);for(let i=0;i<PN;i++){if(pa[i]<=0)continue;pa[i]-=dt;pv[i].y-=8*dt;pp[i*3]+=pv[i].x*dt;pp[i*3+1]+=pv[i].y*dt;pp[i*3+2]+=pv[i].z*dt;if(pa[i]<=0||pp[i*3+1]<.01){pp[i*3+1]=-9;pa[i]=0}}pts.geometry.attributes.position.needsUpdate=true;
 let k=0;for(let i=0;i<BN;i++){const j=i*4;if(bv[j+3]<=0)continue;k++;bv[j+3]-=dt;bv[j+1]-=9.8*dt;const r=Math.exp(-(bp[j+3]<.004?1.6:.5)*dt);bv[j]*=r;bv[j+2]*=r;bp[j]+=bv[j]*dt;bp[j+1]+=bv[j+1]*dt;bp[j+2]+=bv[j+2]*dt;
  if(bp[j+1]<.006||bv[j+3]<=0){if(bp[j+1]<.006){const s=bp[j+3];if(s>.004)W.BD.add(bp[j],bp[j+2],s*rnd(3.6,5.2),bv[j],bv[j+2]);else if(Math.random()<.14)W.BD.fein(bp[j],bp[j+2],rnd(.08,.17))}bv[j+3]=0;bp[j+3]=0;bp[j+1]=-9}}
 if(k||an){bm.geometry.attributes.iP.needsUpdate=true;bm.geometry.attributes.iV.needsUpdate=true}an=k;bm.visible=k>0}
function punkte(){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('color',new T.BufferAttribute(pc,3));pts=new T.Points(g,new T.PointsMaterial({map:W.H.pt,size:.022,vertexColors:true,transparent:true,opacity:.85,depthWrite:false}));pts.frustumCulled=false;S.add(pts);
 const b=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(2,2);b.index=q.index;b.setAttribute('position',q.attributes.position);for(const[n,a]of[['iP',bp],['iV',bv]]){const t=new T.InstancedBufferAttribute(a,4);t.setUsage(T.DynamicDrawUsage);b.setAttribute(n,t)}b.instanceCount=BN;
 bm=new T.Mesh(b,new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'attribute vec4 iP,iV;varying vec2 vQ;varying float vL;void main(){vec4 c=viewMatrix*vec4(iP.xyz,1.);vec2 v=(viewMatrix*vec4(iV.xyz,0.)).xy;float l=length(v),k=min(l*.0085,.034);vec2 d=l>.05?v/l:vec2(0.,1.),s=vec2(d.y,-d.x);float r=iP.w;vL=(r+k)/max(r,1e-5);vQ=position.xy;c.xy+=d*position.y*(r+k)+s*position.x*r;gl_Position=projectionMatrix*c;}',
  fragmentShader:'varying vec2 vQ;varying float vL;void main(){float y=vQ.y*vL,w=mix(.45,1.,smoothstep(-vL,vL*.4,y)),e=max(abs(y)-(vL-1.),0.);float d=length(vec2(vQ.x/w,e));if(d>1.)discard;float g=smoothstep(.35,0.,length(vec2(vQ.x+.35,e*.8-.2)));gl_FragColor=vec4(mix(vec3(.15,.004,.003),vec3(.05,.001,.001),d*d)+g*vec3(.35,.2,.18)*.5,smoothstep(1.,.75,d)*.93);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
 bm.frustumCulled=false;bm.visible=false;S.add(bm);
}
export{drip,punkte,spray,stepP};
