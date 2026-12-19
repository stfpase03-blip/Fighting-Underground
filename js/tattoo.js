// Tattoos: eigene Motive (im Browser gezeichnet) werden auf die Haut gemalt, genau wie die Wunden in einer eigenen Bildschicht
import * as T from '../lib/three.module.js';import{blank}from'./figur.js';
const INK='#11161d',RED='#9c1b17',GRN='#2f5a33',BLU='#1f3a6a';
const star=(g,cx,cy,r1,r2,n,rot=-Math.PI/2)=>{g.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=rot+i*Math.PI/n;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath()};
// Motive: Zeichnen auf 256x256, durchsichtiger Grund. band = rundherum (Armband)
export const TATS=[
 {n:'Stern',d:g=>{star(g,128,132,112,46,5);g.fillStyle=INK;g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.fillStyle='#0000';for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5,b=a+Math.PI/5;g.beginPath();g.moveTo(128,132);g.lineTo(128+Math.cos(a)*112,132+Math.sin(a)*112);g.lineTo(128+Math.cos(b)*46,132+Math.sin(b)*46);g.closePath();g.fillStyle=RED;g.fill()}}},
 {n:'Anker',d:g=>{g.strokeStyle=INK;g.lineWidth=16;g.lineCap='round';g.beginPath();g.arc(128,40,18,0,7);g.stroke();g.beginPath();g.moveTo(128,58);g.lineTo(128,220);g.moveTo(84,86);g.lineTo(172,86);g.stroke();g.beginPath();g.arc(128,150,72,.25,Math.PI-.25);g.stroke();
  for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*70,170);g.lineTo(128+s*82,146);g.lineTo(128+s*52,158);g.fillStyle=INK;g.fill();g.stroke()}g.lineWidth=5;g.beginPath();for(let t=0;t<1;t+=.02)g.lineTo(128+Math.sin(t*18)*22,70+t*140);g.stroke()}},
 {n:'Rose',d:g=>{g.fillStyle=GRN;for(const[x,y,a]of[[70,190,-.6],[186,186,.6]]){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,46,20,0,0,7);g.fill();g.restore()}
  g.fillStyle=RED;g.beginPath();g.arc(128,118,78,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=6;for(let i=0;i<5;i++){g.beginPath();g.arc(128+Math.cos(i*1.3)*8,118+Math.sin(i*1.3)*8,70-i*14,i*1.2,i*1.2+4.2);g.stroke()}g.beginPath();g.arc(128,118,78,0,7);g.stroke()}},
 {n:'Totenkopf',d:g=>{g.fillStyle=INK;g.beginPath();g.ellipse(128,108,82,86,0,0,7);g.fill();g.fillRect(84,160,88,58);g.fillStyle='#0000';g.globalCompositeOperation='destination-out';
  g.beginPath();g.ellipse(96,116,24,28,0,0,7);g.ellipse(160,116,24,28,0,0,7);g.fill();g.beginPath();g.moveTo(128,140);g.lineTo(114,170);g.lineTo(142,170);g.fill();for(let i=0;i<5;i++)g.fillRect(92+i*16,196,8,24);g.globalCompositeOperation='source-over'}},
 {n:'Herz',d:g=>{g.fillStyle=RED;g.beginPath();g.moveTo(128,214);g.bezierCurveTo(10,130,40,30,128,80);g.bezierCurveTo(216,30,246,130,128,214);g.fill();g.lineWidth=8;g.strokeStyle=INK;g.stroke();
  g.fillStyle='#efe2c8';g.fillRect(24,112,208,46);g.strokeRect(24,112,208,46);g.fillStyle=INK;g.font='italic bold 38px Georgia,serif';g.textAlign='center';g.fillText('Mama',128,148)}},
 {n:'Schrift',d:g=>{g.fillStyle=INK;g.font='italic bold 64px Georgia,serif';g.textAlign='center';g.fillText('Familie',128,150);g.fillRect(40,166,176,5)}},
 {n:'Mandala',d:g=>{g.strokeStyle=INK;g.lineWidth=5;for(const r of[22,50,80,112]){g.beginPath();g.arc(128,128,r,0,7);g.stroke()}for(let i=0;i<16;i++){const a=i*Math.PI/8;g.beginPath();g.ellipse(128+Math.cos(a)*96,128+Math.sin(a)*96,16,8,a,0,7);g.stroke();g.beginPath();g.moveTo(128+Math.cos(a)*22,128+Math.sin(a)*22);g.lineTo(128+Math.cos(a)*80,128+Math.sin(a)*80);g.stroke()}g.fillStyle=INK;g.beginPath();g.arc(128,128,12,0,7);g.fill()}},
 {n:'Flammen',d:g=>{g.fillStyle=INK;for(let i=0;i<7;i++){const x=24+i*35,hh=120+Math.sin(i*1.7)*50;g.beginPath();g.moveTo(x-22,236);g.quadraticCurveTo(x-30,236-hh*.5,x+6,236-hh);g.quadraticCurveTo(x-4,236-hh*.45,x+24,236);g.fill()}}},
 {n:'Tribal-Band',band:1,d:g=>{g.fillStyle=INK;g.fillRect(0,96,256,14);g.fillRect(0,150,256,14);for(let i=0;i<4;i++){const x=i*64;g.beginPath();g.moveTo(x,110);g.quadraticCurveTo(x+40,112,x+62,60);g.quadraticCurveTo(x+40,130,x+6,150);g.quadraticCurveTo(x+40,150,x+62,200);g.quadraticCurveTo(x+30,150,x,150);g.fill()}}},
 {n:'Stacheldraht',band:1,d:g=>{g.strokeStyle=INK;g.lineWidth=7;for(const o of[0,Math.PI]){g.beginPath();for(let x=0;x<=256;x+=4)g.lineTo(x,128+Math.sin(x/256*Math.PI*6+o)*16);g.stroke()}for(let i=0;i<6;i++){const x=21+i*42.6;g.beginPath();g.moveTo(x-12,110);g.lineTo(x+12,146);g.moveTo(x+12,110);g.lineTo(x-12,146);g.stroke()}}},
 {n:'Schwalbe',d:g=>{g.fillStyle=BLU;g.beginPath();g.moveTo(40,90);g.quadraticCurveTo(110,96,128,126);g.quadraticCurveTo(160,80,236,70);g.quadraticCurveTo(170,120,160,150);g.lineTo(210,220);g.lineTo(140,170);g.lineTo(96,214);g.lineTo(112,150);g.quadraticCurveTo(80,120,40,90);g.fill();g.strokeStyle=INK;g.lineWidth=6;g.stroke();g.fillStyle=RED;g.beginPath();g.arc(124,140,12,0,7);g.fill()}},
 {n:'Dolch',d:g=>{g.fillStyle=INK;g.beginPath();g.moveTo(128,250);g.lineTo(108,110);g.lineTo(148,110);g.closePath();g.fill();g.fillRect(70,96,116,16);g.fillRect(118,28,20,70);g.beginPath();g.arc(128,24,14,0,7);g.fill();g.strokeStyle='#efe2c8';g.lineWidth=3;g.beginPath();g.moveTo(128,120);g.lineTo(128,230);g.stroke()}},
 {n:'Welle',d:g=>{g.strokeStyle=BLU;g.lineWidth=9;for(let k=0;k<4;k++){g.beginPath();for(let x=0;x<=256;x+=4){const y=70+k*42+Math.sin(x/40+k)*14;g.lineTo(x,y)}g.stroke()}g.fillStyle=INK;g.beginPath();g.arc(196,54,28,0,7);g.fill()}},
 {n:'Kompass',d:g=>{g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.arc(128,128,96,0,7);g.stroke();star(g,128,128,118,22,4);g.fillStyle=INK;g.fill();star(g,128,128,70,16,4,-Math.PI/4);g.fillStyle=RED;g.fill()}},
 {n:'XIII',d:g=>{g.fillStyle=INK;g.font='bold 104px Georgia,serif';g.textAlign='center';g.fillText('XIII',128,166)}},
 // Kampfnarben: helle, wulstige Linien mit Stichspuren (kein Tattoo, sieht verheilt aus)
 {n:'Kampfnarben',d:g=>{g.lineCap='round';for(const[x0,y0,x1,y1,w]of[[40,60,200,120,14],[70,170,190,210,10],[150,30,120,110,8]]){g.strokeStyle='rgba(205,140,130,.9)';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+10,(y0+y1)/2-12,x1,y1);g.stroke();
  g.strokeStyle='rgba(240,200,190,.8)';g.lineWidth=w*.35;g.stroke();g.strokeStyle='rgba(170,100,95,.8)';g.lineWidth=3;for(let t=.1;t<.95;t+=.12){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,dx=-(y1-y0),dy=x1-x0,l=Math.hypot(dx,dy);g.beginPath();g.moveTo(x-dx/l*w*.9,y-dy/l*w*.9);g.lineTo(x+dx/l*w*.9,y+dy/l*w*.9);g.stroke()}}}}];
// Stellen am Koerper: Projektion (eben oder rund um ein Glied)
export const ORTE=[['brust','Brust'],['bauch','Bauch'],['ruecken','Rücken'],['hals','Hals'],['oarmL','Oberarm links'],['oarmR','Oberarm rechts'],['uarmL','Unterarm links'],['uarmR','Unterarm rechts'],['wade','Wade']];
let ATL=null;
function atlas(){if(ATL)return ATL;const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');TATS.forEach((t,i)=>{g.save();g.translate((i%4)*256,(i>>2)*256);g.beginPath();g.rect(2,2,252,252);g.clip();t.d(g);g.restore()});ATL=new T.CanvasTexture(c);ATL.flipY=false;return ATL}
export function bild(i,s=56){const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.scale(s/256,s/256);g.fillStyle='#d9b99a';g.fillRect(0,0,256,256);TATS[i].d(g);return c}
const PV=`uniform vec2 uOff;varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=vec4(uv*2.-1.+uOff,0.,1.);}`;
const PF=`precision highp float;uniform sampler2D uA;uniform int uK,uC,uBand;uniform vec3 uO,uN,uU,uX,uD;uniform float uW,uH,uT0,uT1,uL,uS,uR;varying vec3 vP,vN;
void main(){vec3 q=vP-uO,n=normalize(vN);vec2 st;float ok;
 if(uK==0){st=vec2(dot(q,uX)/uW+.5,.5-dot(q,uU)/uH);ok=step(.3,dot(n,uN))*step(-.02,dot(q,uN));}
 else{float t=dot(q,uD)/uL;vec3 r=q-uD*t*uL;float a=atan(dot(r,cross(uD,uX)),dot(r,uX));st=vec2(uBand==1?fract(a/6.2832*2.):a/uS+.5,(uT1-t)/(uT1-uT0));ok=step(length(r),uR)*step(.2,dot(n,normalize(r)));}
 if(st.x<0.||st.x>1.||st.y<0.||st.y>1.||ok<.5)discard;
 vec2 c=vec2(float(uC%4),float(uC/4));vec4 s=texture2D(uA,(c+.01+st*.98)*.25);gl_FragColor=vec4((1.-s.rgb)*s.a,s.a);}`;
let PM=null;
function mat(){if(PM)return PM;PM=new T.ShaderMaterial({uniforms:{uA:{value:atlas()},uOff:{value:new T.Vector2()},uK:{value:0},uC:{value:0},uBand:{value:0},uO:{value:new T.Vector3()},uN:{value:new T.Vector3()},uU:{value:new T.Vector3()},uX:{value:new T.Vector3()},uD:{value:new T.Vector3()},uW:{value:1},uH:{value:1},uT0:{value:0},uT1:{value:1},uL:{value:1},uS:{value:1},uR:{value:.1}},vertexShader:PV,fragmentShader:PF,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,side:T.DoubleSide});return PM}
// Stelle -> Projektion aus den Gelenken
function ort(o,J){const V=(x,y,z)=>new T.Vector3(x,y,z),j=n=>J[n].clone(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
 const limb=(a,b,t0,t1,out,span,R)=>{const A=j(a),B=j(b),d=B.clone().sub(A),L=d.length();d.normalize();const e=out.clone().addScaledVector(d,-out.dot(d)).normalize();return{k:1,O:A,D:d,L,T0:t0,T1:t1,X:e,S:span,R}};
 switch(o){case'brust':return{k:0,O:j('spine_03').add(V(0,.11,0)),N:Z,U:Y,X,W:.25,H:.17};case'bauch':return{k:0,O:j('spine_01').add(V(0,.06,0)),N:Z,U:Y,X,W:.15,H:.17};
  case'ruecken':return{k:0,O:j('spine_03').add(V(0,.02,0)),N:Z.clone().negate(),U:Y,X:X.clone().negate(),W:.3,H:.3};case'hals':return{k:0,O:j('neck_01').add(V(0,.03,0)),N:X,U:Y,X:Z.clone().negate(),W:.07,H:.07};
  case'oarmL':return limb('upperarm_l','lowerarm_l',.25,.72,X,1.6,.075);case'oarmR':return limb('upperarm_r','lowerarm_r',.25,.72,X.clone().negate(),1.6,.075);
  case'uarmL':return limb('lowerarm_l','hand_l',.15,.7,Z,1.5,.06);case'uarmR':return limb('lowerarm_r','hand_r',.15,.7,Z,1.5,.06);case'wade':return limb('calf_r','foot_r',.08,.55,Z.clone().negate(),1.7,.08)}}
// Alle Tattoos eines Entwurfs auf die Haut malen
export function tattoos(R,fig,tat){const u=fig.skin.userData.u;if(!u.uTat)return;let rt=fig.tatRT;const n=Object.keys(tat||{}).length;
 if(!n){u.uTat.value=blank;return}
 if(!rt)rt=fig.tatRT=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,generateMipmaps:false});u.uTat.value=rt.texture;
 const body=fig.m.body,G=body.geometry,g=new T.BufferGeometry();g.setAttribute('position',G.attributes.position);g.setAttribute('normal',G.attributes.normal);g.setAttribute('uv',G.attributes.uv);g.setIndex(new T.BufferAttribute(fig.tAll||G.index.array,1));
 const m=mat(),me=new T.Mesh(g,m),sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);me.frustumCulled=false;sc.add(me);const J=Object.fromEntries(fig.BN.map((b,i)=>[b,fig.J[i]]));
 const old=R.getRenderTarget(),ac=R.autoClear,cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.setRenderTarget(rt);R.setClearColor(0,0);R.clear(true,false,false);R.autoClear=false;
 for(const o in tat){const p=ort(o,J),i=tat[o]-1;if(!p||!TATS[i])continue;const U=m.uniforms;U.uK.value=p.k;U.uC.value=i;U.uBand.value=TATS[i].band?1:0;U.uO.value.copy(p.O);U.uX.value.copy(p.X);
  if(p.k==0){U.uN.value.copy(p.N);U.uU.value.copy(p.U);U.uW.value=p.W;U.uH.value=p.H}else{U.uD.value.copy(p.D);U.uL.value=p.L;U.uT0.value=p.T0;U.uT1.value=TATS[i].band?p.T0+(p.T1-p.T0)*.45:p.T1;U.uS.value=p.S;U.uR.value=p.R}
  for(const[x,y]of[[1,1],[-1,1],[1,-1],[-1,-1],[0,0]]){U.uOff.value.set(x/1024,y/1024);R.render(sc,cam)}}
 R.setRenderTarget(old);R.autoClear=ac;R.setClearColor(cc,ca);g.dispose()}
