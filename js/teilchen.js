// Schweiß, Staub und Blutspritzer (Punkte)
import * as T from '../lib/three.module.js';import{S}from'./bild.js';import{V,W,rnd}from'./kern.js';import{BLUT}from'./einst.js';
// Schweiss und Staub
const PN=600,pp=new Float32Array(PN*3).fill(-9),pc=new Float32Array(PN*3),pr=new Uint8Array(PN),pv=[],pa=new Float32Array(PN);let pi=0,pts;for(let i=0;i<PN;i++)pv.push(V());
function spray(p,dir,n,v=2.6,red=0){if(red)n=Math.round(n*BLUT());for(let i=0;i<n;i++){pi=(pi+1)%PN;pr[pi]=red;if(red)pc.set([.17,.007,.005],pi*3);else pc.set([1,.94,.87],pi*3);pp[pi*3]=p.x+rnd(-.03,.03);pp[pi*3+1]=p.y+rnd(-.03,.03);pp[pi*3+2]=p.z+rnd(-.03,.05);pv[pi].set(dir*rnd(.3,v)+rnd(-.5,.5),rnd(-.1,v*.8),rnd(-.8,1.1));pa[pi]=red?3:rnd(.35,.8)}pts&&(pts.geometry.attributes.color.needsUpdate=true)}
function drip(p){if(!BLUT())return;pi=(pi+1)%PN;pr[pi]=1;pc.set([.17,.007,.005],pi*3);pp.set([p.x,p.y-.01,p.z],pi*3);pv[pi].set(0,-.3,0);pa[pi]=3;pts.geometry.attributes.color.needsUpdate=true}
function stepP(dt){for(let i=0;i<PN;i++){if(pa[i]<=0)continue;pa[i]-=dt;pv[i].y-=8*dt;pp[i*3]+=pv[i].x*dt;pp[i*3+1]+=pv[i].y*dt;pp[i*3+2]+=pv[i].z*dt;if(pa[i]<=0||pp[i*3+1]<.01){if(pr[i]&&pp[i*3+1]<.01&&pa[i]>0)W.BD.add(pp[i*3],pp[i*3+2],rnd(.012,.03)*(pr[i]==2?1.6:1));pp[i*3+1]=-9;pa[i]=0}}pts.geometry.attributes.position.needsUpdate=true}
function punkte(){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('color',new T.BufferAttribute(pc,3));pts=new T.Points(g,new T.PointsMaterial({map:W.H.pt,size:.022,vertexColors:true,transparent:true,opacity:.85,depthWrite:false}));pts.frustumCulled=false;S.add(pts);
}
export{PN,drip,pa,pc,pi,pp,pr,pts,punkte,pv,spray,stepP};
