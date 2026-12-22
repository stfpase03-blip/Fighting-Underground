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
// Aufprall: gelber Stern = Treffer, blauer Ring = geblockt
const BL=[];let bli=0;
function bild(ring){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);
 const r=g.createRadialGradient(0,0,0,0,0,62);r.addColorStop(0,ring?'rgba(200,230,255,.55)':'rgba(255,255,255,1)');r.addColorStop(.28,ring?'rgba(120,180,255,.18)':'rgba(255,210,90,.85)');r.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,62,0,7);g.fill();
 if(ring){g.strokeStyle='rgba(190,225,255,.95)';g.lineWidth=7;g.beginPath();g.arc(0,0,40,0,7);g.stroke()}else{g.fillStyle='rgba(255,245,200,.95)';g.beginPath();for(let i=0;i<20;i++){const a=i*Math.PI/10,l=i%2?11:i%4?38:62;g.lineTo(Math.cos(a)*l,Math.sin(a)*l)}g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function blitz(p,staerke=1,block=false){if(!BL.length)return;const b=BL[bli=(bli+1)%BL.length];b.s.position.set(p.x,p.y,p.z+.14);b.t=b.d=block?.13:.11+.05*staerke;b.g=(block?.4:.2+.2*staerke);b.s.material.map=block?b.ring:b.stern;b.s.material.rotation=rnd(0,3);b.s.visible=true}
function stepB(dt){for(const b of BL){if(!b.s.visible)continue;b.t-=dt;if(b.t<=0){b.s.visible=false;continue}const k=b.t/b.d;b.s.scale.setScalar(b.g*(1.35-.5*k));b.s.material.opacity=Math.min(1,k*1.8)}}
function stepP(dt){W.BD.tick(dt);stepB(dt);for(let i=0;i<PN;i++){if(pa[i]<=0)continue;pa[i]-=dt;pv[i].y-=8*dt;pp[i*3]+=pv[i].x*dt;pp[i*3+1]+=pv[i].y*dt;pp[i*3+2]+=pv[i].z*dt;if(pa[i]<=0||pp[i*3+1]<.01){pp[i*3+1]=-9;pa[i]=0}}pts.geometry.attributes.position.needsUpdate=true;
 let k=0;for(let i=0;i<BN;i++){const j=i*4;if(bv[j+3]<=0)continue;k++;bv[j+3]-=dt;bv[j+1]-=9.8*dt;const r=Math.exp(-(bp[j+3]<.004?1.6:.5)*dt);bv[j]*=r;bv[j+2]*=r;bp[j]+=bv[j]*dt;bp[j+1]+=bv[j+1]*dt;bp[j+2]+=bv[j+2]*dt;
  if(bp[j+1]<.006||bv[j+3]<=0){if(bp[j+1]<.006){const s=bp[j+3];if(s>.004)W.BD.add(bp[j],bp[j+2],s*rnd(3.6,5.2),bv[j],bv[j+2]);else if(Math.random()<.14)W.BD.fein(bp[j],bp[j+2],rnd(.08,.17))}bv[j+3]=0;bp[j+3]=0;bp[j+1]=-9}}
 if(k||an){bm.geometry.attributes.iP.needsUpdate=true;bm.geometry.attributes.iV.needsUpdate=true}an=k;bm.visible=k>0}
function punkte(){
 const stern=bild(false),ring=bild(true);for(let i=0;i<4;i++){const s=new T.Sprite(new T.SpriteMaterial({map:stern,transparent:true,depthWrite:false,depthTest:false}));s.visible=false;s.renderOrder=9;S.add(s);BL.push({s,stern,ring,t:0,d:1,g:.3})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('color',new T.BufferAttribute(pc,3));pts=new T.Points(g,new T.PointsMaterial({map:W.H.pt,size:.022,vertexColors:true,transparent:true,opacity:.85,depthWrite:false}));pts.frustumCulled=false;S.add(pts);
 const b=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(2,2);b.index=q.index;b.setAttribute('position',q.attributes.position);for(const[n,a]of[['iP',bp],['iV',bv]]){const t=new T.InstancedBufferAttribute(a,4);t.setUsage(T.DynamicDrawUsage);b.setAttribute(n,t)}b.instanceCount=BN;
 bm=new T.Mesh(b,new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'attribute vec4 iP,iV;varying vec2 vQ;varying float vL;void main(){vec4 c=viewMatrix*vec4(iP.xyz,1.);vec2 v=(viewMatrix*vec4(iV.xyz,0.)).xy;float l=length(v),k=min(l*.0085,.034);vec2 d=l>.05?v/l:vec2(0.,1.),s=vec2(d.y,-d.x);float r=iP.w;vL=(r+k)/max(r,1e-5);vQ=position.xy;c.xy+=d*position.y*(r+k)+s*position.x*r;gl_Position=projectionMatrix*c;}',
  fragmentShader:'varying vec2 vQ;varying float vL;void main(){float y=vQ.y*vL,w=mix(.45,1.,smoothstep(-vL,vL*.4,y)),e=max(abs(y)-(vL-1.),0.);float d=length(vec2(vQ.x/w,e));if(d>1.)discard;float g=smoothstep(.35,0.,length(vec2(vQ.x+.35,e*.8-.2)));gl_FragColor=vec4(mix(vec3(.15,.004,.003),vec3(.05,.001,.001),d*d)+g*vec3(.35,.2,.18)*.5,smoothstep(1.,.75,d)*.93);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
 bm.frustumCulled=false;bm.visible=false;S.add(bm);
}
export{blitz,drip,punkte,spray,stepP};
