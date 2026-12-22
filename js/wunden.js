// Wunden und Blut auf der Haut. Zwei Bildschichten je Kämpfer, gemalt im Ruhe-Körper (3D), darum keine Nähte:
//  Schicht 1 (uDmg): r Rötung/Bluterguss, g Schmutz, b offene Wunde, a Blut (Dicke)
//  Schicht 2 (uDm2): r Zeitstempel des Bluts (damit es trocknet), g Schürfung, b Blauviolett im Bluterguss, a frei
// Blut läuft wirklich: Tropfenköpfe wandern über die Haut dorthin, wo in der Haltung gerade unten ist (auch im Liegen).
import * as T from '../lib/three.module.js';import{BLUT}from'./einst.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a,b)=>a+Math.random()*(b-a),UP=V(0,1,0);
export const NSW=8; // Schwellungen je Kaempfer
export const ZMAX=1000; // Sekunden, die der Zeitstempel fasst
const RES=1024,NS=12,CELL=.02,tw=new T.Vector3(),tm=new T.Matrix4(),v1=V(),v2=V(),v3=V();
const DIRT=[['pelvis',.12,.9],['spine_02',.13,.9],['spine_03',.13,.9],['head',.1,.8],['thigh_l',.08,.9],['thigh_r',.08,.9],['calf_l',.06,.9],['calf_r',.06,.9],['upperarm_l',.05,.9],['upperarm_r',.05,.9],['lowerarm_l',.045,.9],['lowerarm_r',.045,.9],['foot_l',.05,.45],['foot_r',.05,.45]];

const PV=`uniform vec2 uOff;out vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=vec4(uv*2.-1.+uOff,0.,1.);}`;
const PF=`precision highp float;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform int uK,uM;uniform vec3 uC,uD,uN,uX;uniform float uR,uS,uL,uE,uZ;uniform vec4 uA[${NS}],uB[${NS}];uniform sampler2D uMa;uniform float uRa;in vec3 vP,vN;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .5*n3(p)+.3*n3(p*2.13)+.2*n3(p*4.37);}
vec3 h33(vec3 p){return vec3(h3(p),h3(p+31.7),h3(p+67.3));}
// kleine runde Tropfen, unregelmäßig verteilt; längs uD gestreckt
float tropf(vec3 q,float z,float wo){vec3 p=(q-uD*dot(q,uD)*.5)/z+uE,i=floor(p);float m=0.;for(int k=0;k<8;k++){vec3 g=i+vec3(k&1,(k>>1)&1,k>>2)-step(fract(p),vec3(.5))*1.;vec3 r=h33(g);if(h3(g+9.1)>wo)continue;float s=.1+.3*r.x*r.x;m=max(m,smoothstep(s,s*.7,length(p-g-.25-.5*r)));}return m;}
void main(){ if(uRa>.5&&texelFetch(uMa,ivec2(gl_FragCoord.xy),0).r>.5)discard; // versetzte Durchgänge füllen nur den Rand außerhalb der Hautbilder (sonst werden feine Tropfen dick)
 vec3 q=vP-uC,n=normalize(vN);float fa=dot(n,uN);vec4 a=vec4(0.),b=vec4(0.);
 if(uK==0){ // Bluterguss: Kapsel (Faust rund, Stock länglich), ausgefranst; uX.x Doppelstreifen, uX.y Blauviolett, uX.z Rötung
  float t=clamp(dot(q,uD),-uL,uL),d=length(q-uD*t)/uR;d+=(fb(vP*48.+uE)-.5)*.75;float f=smoothstep(-.3,.2,fa),k=exp(-d*d*2.2);
  float p=mix(k,exp(-pow((d-.75)/.3,2.))*.95+.25*k,uX.x);
  a.r=f*uS*uX.z*p*(.62+.6*fb(vP*95.+uE));a.r=max(a.r,f*uS*uX.z*k*.95*smoothstep(.66,.8,n3(vP*760.+uE)));
  b.b=f*uX.y*pow(p,1.4)*(.1+1.15*smoothstep(.2,.8,fb(vP*70.-uE)));}
 else if(uK==1){ // offene Wunde: uX.x 1 = gerissen (Faust, Stock), 0 = sauber geschnitten
  float t0=dot(q,uD)/uL,t=clamp(t0,-1.,1.);vec3 e=q-uD*t*uL;e-=uN*dot(e,uN);vec3 s=cross(uN,uD);
  float la=dot(q,s)+(n3(vec3(t*3.+uE,uE,1.))-.5)*uL*.45*uX.x+(n3(vec3(t*11.+uE,uE,5.))-.5)*uR*1.3*uX.x,ov=max(abs(t0)-1.,0.)*uL;
  float w=uR*(1.-pow(abs(t),mix(1.6,2.4,uX.x)))*(1.-uX.x*.45+uX.x*.9*fb(vP*380.+uE))+.0002,d=length(vec2(la,ov))/w,m=length(vec2(la,ov));
  float ok=step(.15,fa)*step(abs(dot(q,uN)),.02);
  a.b=ok*max(1.-smoothstep(.75,1.25,d),.5*exp(-m/.0032));a.r=ok*.55*exp(-m/.006);
  a.a=ok*uS*max(.5*smoothstep(1.5,1.,d),.4*smoothstep(.62,.8,fb(vP*230.+uE)+.35*exp(-m/.004))*smoothstep(.009,.003,m));}
 else if(uK==2){ // Blutspur: viele kurze Stücke auf einmal; Breite atmet, Rand glatt, innen mal dünner
  float m=0.;for(int i=0;i<uM;i++){vec3 A=uA[i].xyz,D=uB[i].xyz-A,r=vP-A;float h=clamp(dot(r,D)/max(dot(D,D),1e-9),0.,1.),w=mix(uA[i].w,uB[i].w,h);m=max(m,1.-length(r-D*h)/w);}
  float br=m-.34*n3(vP*330.)-.12*n3(vP*900.);float so=uX.x; // so = Fleck im Stoff: weiche Kante
  a.a=mix(smoothstep(-.02,.1,br)*(.22+.72*smoothstep(.0,.5,br)*smoothstep(.12,.7,n3(vP*105.)*.7+n3(vP*41.+7.)*.45)),smoothstep(0.,.75,m+.35*(fb(vP*80.)-.5))*.85,so)*uS;}
 else if(uK==3){ // Spritzer: viele kleine Tropfen, außen weniger
  float d=length(q)/uR,wo=uS*exp(-d*d*2.2);if(d<1.7)a.a=smoothstep(-.15,.25,fa)*max(tropf(q,.0062,wo*.22),max(tropf(q,.0034,wo*.45),tropf(q,.012,wo*.07)))*.8;}
 else if(uK==4){ // Schmutz vom Boden, nur auf der Seite, die unten liegt
  float d=length(q)/uR;a.g=uS*smoothstep(1.,.35,d+.4*fb(vP*55.+uE))*smoothstep(-.3,.35,fa)*(.6+.5*fb(vP*300.+uE));}
 else if(uK==5){ // Schürfung: feine Kratzer in Schlagrichtung, dazwischen Blutpunkte
  float u=dot(q,uD),w=dot(q,cross(uN,uD)),d=length(vec2(u/uL,w/uR))+(fb(vP*90.+uE)-.5)*.8,k=smoothstep(1.,.35,d)*step(.0,fa);
  float s=n3(vec3(w*900.+uE,u*55.,uE))*.6+n3(vec3(w*2100.,u*90.,uE))*.4;b.g=k*uS*(.25+.85*smoothstep(.35,.7,s));a.a=k*uS*.6*smoothstep(.68,.8,n3(vP*620.+uE)*.75+s*.3);a.r=k*uS*.35;}
 else if(uK==6){ // verwischtes Blut
  float u=dot(q,uD),w=dot(q,cross(uN,uD)),d=length(vec2(u/uL,w/uR))+(fb(vP*70.+uE)-.5)*.7,k=smoothstep(1.,.5,d)*step(-.1,fa);
  a.a=k*uS*(.12+.42*smoothstep(.35,.75,n3(vec3(w*620.+uE,u*38.,uE))));}
 if(a.a>.015)b.r=uZ;o0=a;o1=b;}`;

// Boden: Tropfen, längliche Spritzer und Lachen. Eine Bildtafel mit 4 Formen; Blut wird mit der Zeit dunkler und matter
const TAFEL=()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,512,512);g.fillStyle='#fff';g.strokeStyle='#fff';g.lineCap='round';
 const kl=(x,y,r,z=.12,n=40)=>{const f=[1,2,3,5,7].map(k=>[k,rnd(0,6.3),rnd(.3,1)/Math.sqrt(k)]);g.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.2832;let s=1;for(const[k,p,m]of f)s+=z*m*Math.sin(k*a+p);g.lineTo(x+Math.cos(a)*r*s,y+Math.sin(a)*r*s)}g.fill()};
 // 0: runder Tropfen mit Zacken und kleinen Spritzern
 kl(128,128,56,.05);for(let i=0;i<16;i++){const a=i/16*6.2832+rnd(-.15,.15),r=rnd(60,78);g.lineWidth=rnd(3,8);g.beginPath();g.moveTo(128+Math.cos(a)*48,128+Math.sin(a)*48);g.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r);g.stroke()}for(let i=0;i<9;i++){const a=rnd(0,6.3),r=rnd(84,112);kl(128+Math.cos(a)*r,128+Math.sin(a)*r,rnd(2,6),.1,10)}
 // 1: länglicher Spritzer, Schwanz in Flugrichtung (+x)
 g.beginPath();g.ellipse(340,128,42,26,0,0,7);g.fill();g.beginPath();g.moveTo(350,104);g.quadraticCurveTo(410,118,452,127);g.quadraticCurveTo(410,138,350,152);g.fill();kl(474,127,6,.1,10);kl(490,129,3,.1,8);kl(430,104,4,.1,8);
 // 2: Lache mit weichen Buchten
 kl(128,384,88,.13,90);kl(196,410,30,.1);kl(74,340,28,.1);
 // 3: Schwarm kleiner Tropfen
 for(let i=0;i<46;i++){const a=rnd(0,6.3),r=Math.pow(Math.random(),.7)*108;kl(384+Math.cos(a)*r,384+Math.sin(a)*r,rnd(2,5)+(Math.random()<.2?rnd(4,9):0),.12,12)}
 const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
export class Boden{
 constructor(S){this.max=520;const g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),t=TAFEL();this.at=new T.InstancedBufferAttribute(new Float32Array(this.max*2),2);g.setAttribute('aB',this.at);this.uz={value:0};
  const m=new T.MeshStandardMaterial({color:0xffffff,transparent:true,depthWrite:false,roughness:.12,metalness:0,polygonOffset:true,polygonOffsetFactor:-4});
  m.onBeforeCompile=s=>{s.uniforms.uTf={value:t};s.uniforms.uBz=this.uz;s.vertexShader='attribute vec2 aB;varying vec2 vB2;varying float vBt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec2 q0=vec2(position.x,-position.z)+.5;vB2=(q0+vec2(mod(aB.x,2.),1.-floor(aB.x*.5)))*.5;vBt=aB.y;');
   s.fragmentShader='uniform sampler2D uTf;uniform float uBz;varying vec2 vB2;varying float vBt;\n'+s.fragmentShader.replace('#include <map_fragment>',`float bm=texture2D(uTf,vB2).r;if(bm<.25)discard;float bi=smoothstep(.25,.95,bm),bt=1.-exp(-max(uBz-vBt,0.)/45.);
    diffuseColor=vec4(mix(mix(vec3(.07,.003,.0025),vec3(.03,.0009,.0009),bi),mix(vec3(.036,.008,.005),vec3(.022,.005,.004),bi),bt),smoothstep(.25,.6,bm)*.95);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.1,.62,bt);')};
  this.m=new T.InstancedMesh(g,m,this.max);this.m.receiveShadow=true;this.m.frustumCulled=false;this.n=0;this.m.count=0;this.o=new T.Object3D();this.L=[];S.add(this.m)}
 setz(i,x,z,sx,sz,r){const o=this.o;o.position.set(x,.003+i*1e-6,z);o.rotation.set(0,r,0);o.scale.set(sx,1,sz);o.updateMatrix();this.m.setMatrixAt(i,o.matrix);this.m.instanceMatrix.needsUpdate=true}
 neu(art,x,z,sx,sz,r){const i=this.n%this.max;this.setz(i,x,z,sx,sz,r);this.at.setXY(i,art,this.uz.value);this.at.needsUpdate=true;this.n++;this.m.count=Math.min(this.n,this.max);this.L=this.L.filter(l=>l.i!=i);return i}
 // s Größe; vx, vz Geschwindigkeit beim Aufprall: schräg = länglicher Spritzer
 add(x,z,s,vx=0,vz=0){const bf=BLUT();if(!bf)return;s*=Math.sqrt(bf)*1.7;const v=Math.hypot(vx,vz);if(v>.7){const k=clamp(v*.45,1,2.2);this.neu(1,x,z,s*1.35*k,s*1.35,Math.atan2(-vz,vx))}else this.neu(0,x,z,s*rnd(.9,1.15),s,rnd(0,6.3))}
 // Schwarm feiner Spritzer
 fein(x,z,s){if(BLUT())this.neu(3,x,z,s,s*rnd(.6,1),rnd(0,6.3))}
 // Lache wächst langsam bis zum Durchmesser d
 lache(x,z,d,T_=7){const bf=BLUT();if(!bf)return;d*=Math.sqrt(bf);const r=rnd(0,6.3),i=this.neu(2,x,z,.01,.01,r);this.L.push({i,x,z,d,r,t:0,T:T_,k:rnd(.72,1)})}
 tick(dt){this.uz.value+=dt;for(const l of this.L){l.t+=dt;const u=1-Math.exp(-l.t/l.T*2.6);this.setz(l.i,l.x,l.z,l.d*u,l.d*u*l.k,l.r);this.at.setXY(l.i,2,this.uz.value);this.at.needsUpdate=true}this.L=this.L.filter(l=>l.t<l.T)}
 clear(){this.n=0;this.m.count=0;this.L=[];this.uz.value=0}}

// Zielpunkte im Gesicht: je Technik [Stelle, Gewicht]
const ZIEL={jab:['nase',3,'auge',3,'lippe',2,'braue',2,'stirn',1],cross:['nase',3,'auge',3,'jochbein',3,'lippe',2,'braue',2],hook:['kiefer',3,'jochbein',3,'schlaefe',2,'ohr',1,'auge',1],over:['braue',3,'jochbein',3,'schlaefe',2,'auge',2],upper:['kinn',4,'lippe',3,'nase',1],high:['schlaefe',2,'ohr',2,'kiefer',2,'jochbein',2],
 oben:['stirn',4,'braue',2,'schlaefe',1],seit:['schlaefe',2,'jochbein',3,'braue',2,'kiefer',2],stoss:['jochbein',2,'nase',2,'lippe',2,'stirn',1]};
// Körper-Ziele: [quer, hoch, Streuung] ab Bauchmitte
const KZIEL={bolo:[.09,.05,.025],low:[0,-.02,.05],kick:[.05,-.01,.06],push:[0,.05,.05],side:[.03,.09,.06]};
// Knochen dicht unter der Haut: platzt leicht auf
const PLATZ={braue:1.6,jochbein:1.3,stirn:1.15,lippe:1.25,schlaefe:.8,nase:1,kinn:.9,kiefer:.55,ohr:.7,auge:.45};

export class Wunden{
 constructor(R,fig){this.R=R;this.f=fig;const body=fig.m.body,G=body.geometry;
  this.rt=new T.WebGLRenderTarget(RES,RES,{count:2,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const u=this.u=fig.skin.userData.u;u.uDmg.value=this.rt.textures[0];u.uDm2.value=this.rt.textures[1];this.sw=u.uSw.value;
  // Malfläche: gleiche Punkte wie der Körper, flach ausgebreitet nach der Bildlage; je Auftrag nur die Dreiecke in der Nähe
  const tri=fig.tAll||G.index.array;this.tri=tri;const g=new T.BufferGeometry();g.setAttribute('position',G.attributes.position);g.setAttribute('normal',G.attributes.normal);g.setAttribute('uv',G.attributes.uv);
  this.ib=new T.BufferAttribute(new Uint32Array(tri.length),1);this.ib.setUsage(T.DynamicDrawUsage);g.setIndex(this.ib);
  this.pu={uOff:{value:new T.Vector2()},uK:{value:0},uM:{value:0},uC:{value:V()},uD:{value:V()},uN:{value:V()},uX:{value:V()},uR:{value:0},uS:{value:1},uL:{value:0},uE:{value:0},uZ:{value:0},uMa:{value:null},uRa:{value:0},uA:{value:Array.from({length:NS},()=>new T.Vector4())},uB:{value:Array.from({length:NS},()=>new T.Vector4())}};
  this.pm=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:this.pu,vertexShader:PV,fragmentShader:PF,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,side:T.DoubleSide}));
  this.pm.frustumCulled=false;this.ps=new T.Scene();this.ps.add(this.pm);this.pc=new T.OrthographicCamera(-1,1,1,-1,0,1);
  // Ruhe-Körper: Lage, Richtung und Hauptknochen jedes Punktes
  this.P=G.attributes.position.array;const N=G.attributes.normal,n=this.P.length/3;this.Na=N.array;this.N=i=>V(N.getX(i),N.getY(i),N.getZ(i)).normalize();
  const ji=G.attributes.skinIndex.array,jw=G.attributes.skinWeight.array,Z={head:[],torso:[],leg:[],arm:[],fist:[],foot:[]};this.B=new Uint8Array(n);
  for(let i=0;i<n;i++){let b=0,w=-1;for(let k=0;k<4;k++)if(jw[i*4+k]>w){w=jw[i*4+k];b=ji[i*4+k]}this.B[i]=b;
   const z=b==4||b==5?'head':b<=3?'torso':b==10||b==11||b==18||b==19?'leg':b==7||b==8||b==15||b==16?'arm':b==9||b==17||b>=22?'fist':b==12||b==13||b==20||b==21?'foot':null;if(z)Z[z].push(i)}
  this.Z=Z;let nt=Z.head[0];for(const i of Z.head)if(this.P[i*3+2]>this.P[nt*3+2])nt=i;this.nose=this.bp(nt);
  // Haut unter Stoff (dort wird Blut zum Fleck)
  this.nackt=new Uint8Array(n);{const ix=G.index.array;for(let i=0;i<ix.length;i++)this.nackt[ix[i]]=1}
  // Raster für schnelle Nachbarsuche, Dreiecke je Punkt
  this.gr=new Map();for(let i=0;i<n;i++){const k=this.key(this.P[i*3],this.P[i*3+1],this.P[i*3+2]),a=this.gr.get(k);if(a)a.push(i);else this.gr.set(k,[i])}
  this.vo=new Uint32Array(n+1);for(let i=0;i<tri.length;i++)this.vo[tri[i]+1]++;for(let i=0;i<n;i++)this.vo[i+1]+=this.vo[i];this.vt=new Uint32Array(tri.length);{const c=this.vo.slice();for(let i=0;i<tri.length;i++)this.vt[c[tri[i]]++]=i/3|0}
  this.ts=new Uint32Array(tri.length/3);this.tn=0;this.gesicht();this.maske();this.clear()}
 // welche Bildpunkte gehören zur Haut (einmal je Kämpfer)
 maske(){const R=this.R,m=this.ma=new T.WebGLRenderTarget(RES,RES,{depthBuffer:false,generateMipmaps:false,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),o=R.getRenderTarget(),c=R.getClearColor(new T.Color()),a=R.getClearAlpha();this.ib.array.set(this.tri);this.ib.needsUpdate=true;this.pm.geometry.setDrawRange(0,this.tri.length);
  const mm=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{uOff:{value:new T.Vector2()}},vertexShader:PV,fragmentShader:'precision highp float;out vec4 o0;void main(){o0=vec4(1.);}',depthTest:false,depthWrite:false,side:T.DoubleSide}),pm=this.pm.material;this.pm.material=mm;R.setRenderTarget(m);R.setClearColor(0,0);R.clear(true,false,false);const ac=R.autoClear;R.autoClear=false;R.render(this.ps,this.pc);R.autoClear=ac;R.setRenderTarget(o);R.setClearColor(c,a);this.pm.material=pm;mm.dispose();this.pu.uMa.value=m.texture}
 key(x,y,z){return(Math.floor(x/CELL)+512)*1048576+(Math.floor(y/CELL)+512)*1024+Math.floor(z/CELL)+512}
 bp(i){return V(this.P[i*3],this.P[i*3+1],this.P[i*3+2])}
 um(c,r,f){const a=Math.ceil(r/CELL),x=Math.floor(c.x/CELL)+512,y=Math.floor(c.y/CELL)+512,z=Math.floor(c.z/CELL)+512;for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++)for(let k=-a;k<=a;k++){const l=this.gr.get((x+i)*1048576+(y+j)*1024+z+k);if(l)for(const v of l)f(v)}}
 // Stellen im Gesicht aus Augen und Nasenspitze ableiten (passt für jedes Gesicht)
 gesicht(){const e=this.f.m.eyes&&this.f.m.eyes.geometry.attributes.position,N=this.nose,c=V(.031,N.y+.036,0);if(e){let s=0,y=0,k=0;for(let i=0;i<e.count;i++){s+=Math.abs(e.getX(i));y+=e.getY(i);k++}if(k)c.set(s/k,y/k,0)}
  const ex=c.x,ey=c.y,ny=N.y,H=this.Z.head.filter(i=>this.B[i]==5&&this.nackt[i]),mx=H.reduce((m,i)=>Math.max(m,Math.abs(this.P[i*3])),0);
  const D={stirn:[.7*ex,ey+.047,1],braue:[1.12*ex,ey+.021,1],auge:[1.15*ex,ey-.016,1],jochbein:[1.62*ex,ey-.026,1],nase:[.006,ny+.014,1],lippe:[.013,ny-.03,1],kinn:[.012,ny-.064,1],kiefer:[1.72*ex,ny-.036,1],schlaefe:[2.05*ex,ey+.014,1],ohr:[mx,ey-.014,0]};
  this.S={};this.ey=c;for(const k in D){const[x,y,vorn]=D[k];this.S[k]=[-1,1].map(s=>{let b=H[0],bd=1e9;for(const i of H){const X=this.P[i*3],Y=this.P[i*3+1];if(vorn&&this.P[i*3+2]<N.z-.1)continue;const d=(X-s*x)**2+(Y-y)**2-(vorn?this.P[i*3+2]*.0015:0)+(this.Na[i*3+1]<-.75?1e-3:0);if(d<bd){bd=d;b=i}}return b})}}
 // wo am Kopf wurde getroffen (Name der nächsten Stelle)
 stelle(c){let r='stirn',bd=1e9;for(const k in this.S)for(const i of this.S[k]){const d=(this.P[i*3]-c.x)**2+(this.P[i*3+1]-c.y)**2+(this.P[i*3+2]-c.z)**2;if(d<bd){bd=d;r=k}}return r}
 // Richtung aus der Welt in den Ruhe-Körper (Knochen b)
 inv(b){const s=this.f.skel;return tm.multiplyMatrices(this.f.bones[b].matrixWorld,s.boneInverses[b]).invert()}
 // Vor dem Schlag: Stelle am Kopf wählen, die zur Technik passt. F = Kraft in der Welt. Rückgabe: Punkt der Haut
 waehle(m,F){const nm=m.w?(m.wf=='oben'?'oben':m.wf=='stoss'?'stoss':m.wf=='auf'?'upper':'seit'):m.k,L=ZIEL[nm]||ZIEL.cross;let s=0;for(let i=1;i<L.length;i+=2)s+=L[i];let r=Math.random()*s,k=L[0];for(let i=0;i<L.length;i+=2)if((r-=L[i+1])<0){k=L[i];break}
  const q=v1.copy(F).transformDirection(this.inv(5)).x,se=Math.abs(q)>.12?(q>0?0:1):Math.random()<.5?0:1;return this.S[k][se]}
 welt(i,o=V()){return this.f.m.body.getVertexPosition(i,o)}
 clear(){this.pq=[];const R=this.R,o=R.getRenderTarget(),c=R.getClearColor(new T.Color()),a=R.getClearAlpha();R.setRenderTarget(this.rt);R.setClearColor(0,0);R.clear(true,false,false);R.setRenderTarget(o);R.setClearColor(c,a);
  this.hits=[];this.cuts=[];this.kopf=[];this.seg=[];this.reif=[];this.dg={};this.dp={};this.rips=0;this.nb=null;this.z=0;this.az=[0,0];this.f.zu=[0,0];this.u.uZeit.value=0;for(const s of this.sw)s.set(0,-9,0,0)}
 // Malen wird gesammelt und auf mehrere Bilder verteilt (sonst Ruckler beim Treffer)
 paint(k,o,one){const c={};for(const x in o)c[x]=o[x]&&o[x].clone?o[x].clone():o[x];c.e=c.e??Math.random()*60;c.z=this.z;this.pq.push([k,c,one])}
 malQ(n){const q=this.pq;for(let i=0;i<n&&q.length;i++){const[k,o,one]=q.shift();this.mal(k,o,one)}}
 // nur Dreiecke im Umkreis r um c malen
 teil(c,r){const id=++this.tn,ts=this.ts,I=this.ib.array,t=this.tri,P=this.P,r2=r*r;let n=0;this.um(c,r,v=>{const x=P[v*3]-c.x,y=P[v*3+1]-c.y,z=P[v*3+2]-c.z;if(x*x+y*y+z*z>r2)return;for(let j=this.vo[v];j<this.vo[v+1];j++){const q=this.vt[j];if(ts[q]==id)continue;ts[q]=id;I[n++]=t[q*3];I[n++]=t[q*3+1];I[n++]=t[q*3+2]}});return n}
 mal(k,o,one){const u=this.pu;u.uK.value=k;u.uZ.value=clamp(o.z/ZMAX+.002);u.uX.value.set(0,0,1);let c=o.c,rr;
  if(k==2){const S=o.s;u.uM.value=S.length;c=V();for(const s of S)c.add(s.a);c.multiplyScalar(1/S.length);rr=0;S.forEach((s,i)=>{u.uA.value[i].set(s.a.x,s.a.y,s.a.z,s.wa);u.uB.value[i].set(s.b.x,s.b.y,s.b.z,s.wb);rr=Math.max(rr,s.a.distanceTo(c)+s.wa,s.b.distanceTo(c)+s.wb)});u.uS.value=1;u.uX.value.x=o.so||0}
  else{u.uC.value.copy(o.c);u.uN.value.copy(o.n);if(o.d)u.uD.value.copy(o.d);else u.uD.value.set(1,0,0);u.uR.value=o.r;u.uS.value=o.s??1;u.uL.value=o.l||0;if(o.x)u.uX.value.copy(o.x);rr=(k==0?o.r*1.7:k==1?.022:k==3?o.r*1.7:o.r*1.2)+(o.l||0)*1.2}
  u.uE.value=o.e||0;const nI=this.teil(c,rr+.024);if(!nI)return;this.ib.clearUpdateRanges();this.ib.addUpdateRange(0,nI);this.ib.needsUpdate=true;this.pm.geometry.setDrawRange(0,nI);
  const R=this.R,old=R.getRenderTarget(),ac=R.autoClear,px=2/RES;R.autoClear=false;R.setRenderTarget(this.rt);
  for(const[x,y]of one?[[0,0]]:[[px,px],[-px,px],[px,-px],[-px,-px],[0,0]]){u.uOff.value.set(x,y);u.uRa.value=x||y?1:0;R.render(this.ps,this.pc)} // Ränder etwas breiter malen gegen Nähte
  R.setRenderTarget(old);R.autoClear=ac}
 // Wo trifft der Stoß die Haut? Strahl in Stoßrichtung, erster Punkt der Haut
 pick(zone,pt,F,j,off){const L=this.Z[zone],m=this.f.m.body,d=V().copy(F);if(zone=='torso')d.y*=.3;d.normalize();const side=V().crossVectors(d,UP).normalize(),o=V().copy(pt).addScaledVector(d,-.35).addScaledVector(side,rnd(-j,j)*.7+(off?off[0]*(Math.random()<.5?-1:1):0)).add(V(0,rnd(-j,j)+(off?off[1]:0),0));
  const v=V(),r2=(zone=='head'?.016:.035)**2;let best=-1,bt=1e9,cb=-1,cd=1e9;
  for(const i of L){m.getVertexPosition(i,v);v.sub(o);const t=v.dot(d),p2=v.lengthSq()-t*t;if(t>0&&p2<r2&&t<bt){bt=t;best=i}if(p2+t*t*.02<cd){cd=p2+t*t*.02;cb=i}}
  return best>=0?best:cb}
 // Punkt auf die Haut legen (gemittelt aus den nächsten Punkten); np = bisherige Richtung, damit nichts durch Lippen oder Ohren springt
 auf(p,np){let b=[],r=1;const f=i=>{const nx=this.Na[i*3],ny=this.Na[i*3+1],nz=this.Na[i*3+2];if(np&&nx*np.x+ny*np.y+nz*np.z<.15)return;const d=(this.P[i*3]-p.x)**2+(this.P[i*3+1]-p.y)**2+(this.P[i*3+2]-p.z)**2;if(b.length<4||d<b[b.length-1][0]){b.push([d,i]);b.sort((x,y)=>x[0]-y[0]);if(b.length>4)b.length=4}};
  for(;r<4&&b.length<4;r++){b=[];this.um(p,CELL*r-1e-6,f)}if(!b.length||b[0][0]>.0025)return null;let w=0,h=0;const n=V();for(const[d,i]of b){const k=1/(d+4e-6),nx=this.Na[i*3],ny=this.Na[i*3+1],nz=this.Na[i*3+2];w+=k;n.x+=nx*k;n.y+=ny*k;n.z+=nz*k;h+=k*((p.x-this.P[i*3])*nx+(p.y-this.P[i*3+1])*ny+(p.z-this.P[i*3+2])*nz)}
  n.normalize();return{p:V().copy(p).addScaledVector(n,-h/w),n,i:b[0][1]}}
 near(c,r){let s=0;for(const h of this.hits)s+=h.v*Math.exp(-c.distanceToSquared(h.p)/(r*r));return s}
 // Bluterguss: sofort rot, einige Sekunden später zieht Blauviolett nach
 fleck(c,n,r,s,o={}){const x=V(o.tram||0,0,1);this.paint(0,{c,n,d:o.d,r,l:o.l||0,s,x});if(this.reif.length>40)this.reif.shift();this.reif.push({t:this.z+rnd(3,7),a:{c,n,d:o.d,r:r*.86,l:o.l||0,s:s*.8,x:V(o.tram||0,clamp(s*(o.blau??.85)),.8)}})}
 // Schwellung wird mit jedem Treffer an der gleichen Stelle dicker
 beule(c,n,dm,k=1){let sw=null,sd=1e9;for(const s of this.sw){const e=c.distanceTo(v3.set(s.x,s.y,s.z));if(e<sd){sd=e;sw=s}}if(sd>.022){const fr=this.sw.find(s=>s.w==0);if(fr){sw=fr;sw.set(c.x-n.x*.004,c.y,c.z-n.z*.004,0);sw.ziel=0}}sw.ziel=Math.min(.0085,(sw.ziel||sw.w)+dm*.0003*k)}
 // Blutquelle: rate = wie stark sie blutet
 quelle(c,n,d,l,rate,o={}){const k={c,n,d,l,rate,v:.012,zone:o.zone||'head',nh:0,...o};if(this.cuts.length>=16){let b=0;this.cuts.forEach((q,i)=>{if(q!==this.nb&&q.rate<this.cuts[b].rate)b=i});this.cuts.splice(b,1)}this.cuts.push(k);return k}
 // Treffer. w = Angaben zum Schlag: i Hautpunkt (vorher gewählt), k Technik, ft Fuß, stumpf Waffe (Form), quer Richtung der Waffe
 // gibt zurück, ob Blut spritzt (0 nein, 1 etwas, 2 viel)
 hit(zone,pt,F,dm,blocked,w={}){const bf=BLUT();if(!bf)return 0;dm*=bf;if(blocked)zone='arm';
  let i=zone=='head'&&w.i!=null?w.i:-1;if(i>=0){let b=i,bd=1e9;const c=this.bp(i).add(v1.set(rnd(-.008,.008),rnd(-.007,.007),0)),ni=this.N(i);this.um(c,.02,j=>{if(!this.nackt[j]||this.N(j).dot(ni)<.3)return;const e=(this.P[j*3]-c.x)**2+(this.P[j*3+1]-c.y)**2+(this.P[j*3+2]-c.z)**2;if(e<bd){bd=e;b=j}});i=b}
  if(i<0)i=this.pick(zone,pt,F,zone=='head'?.03:zone=='arm'?.03:(KZIEL[w.k]||[0,0,.06])[2],zone=='torso'?KZIEL[w.k]:null);if(i<0)return 0;
  const c=this.bp(i),n=this.N(i),Fr=V().copy(F).transformDirection(this.inv(this.B[i])),tg=V().copy(Fr).addScaledVector(n,-Fr.dot(n));if(tg.lengthSq()<.02)tg.crossVectors(UP,n).applyAxisAngle(n,rnd(-1,1));tg.normalize();
  const old=this.near(c,zone=='head'?.025:.05),v=dm*(blocked?.3:1),now=old+v;this.hits.push({p:c,v});if(this.hits.length>90)this.hits.shift();
  const R={head:.017,torso:.036,leg:.036,arm:.024}[zone],s=clamp((blocked?.14:.26)+now/(zone=='head'?38:40));
  if(w.stumpf){ // Stock, Rohr, Schläger: länglicher Abdruck in Waffenrichtung, bei schmalen Waffen mit hellem Streifen in der Mitte
   const d=V().copy(w.quer||UP).transformDirection(this.inv(this.B[i]));d.addScaledVector(n,-d.dot(n));if(d.lengthSq()<.02)d.copy(tg);d.normalize();const r=(w.breit||.016)*(zone=='head'?.9:1.25);this.fleck(c,n,r,clamp(s+.2),{d,l:zone=='head'?.024:.07,tram:w.breit>.02?0:zone=='head'?.35:.75,blau:1})}
  else if(w.ft)this.fleck(c,n,R*1.35*clamp(.8+now/50,.8,1.35),s,{d:tg,l:zone=='head'?.012:.035});
  else{this.fleck(c,n,R*(blocked?.8:clamp(.8+now/45,.8,1.4)),s,{blau:zone=='head'&&this.stelle(c)=='auge'?1.1:.85});if(zone!='head'||now>14)for(let q=0;q<2;q++){const e=V().copy(c).add(v1.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(R*.9));this.paint(0,{c:e,n,r:R*rnd(.35,.6),s:s*.8,x:V(0,s*.3,1)})}} // Abdrücke der Knöchel
  // Schürfung: Tritt (Sohle, Schienbein), Waffe oder viele Treffer
  if(!blocked&&(w.ft&&dm>5&&Math.random()<.75||w.stumpf&&Math.random()<.6||now>22&&Math.random()<.45)){const g=zone=='head'?.013:.03;this.paint(5,{c,n,d:tg,r:g*rnd(.7,1),l:g*rnd(1.1,1.7),s:clamp(.35+now/60)})}
  // Stoff reißt bei schweren Treffern
  if(zone!='head'&&!this.nackt[i]&&now>26&&dm>8&&this.rips<6&&Math.random()<.35){this.rips++;this.paint(1,{c,n,d:tg,r:rnd(.002,.0035),l:rnd(.012,.025),s:.15,x:V(1,0,0)})}
  // war dort schon Blut: verwischen
  if(!blocked&&zone=='head'&&this.cuts.some(k=>k.c.distanceTo(c)<.045))this.paint(6,{c:V().copy(c).addScaledVector(tg,.012),n,d:tg,r:.016,l:.03,s:.8});
  if(zone!='head')return w.stumpf&&!blocked&&now>24&&this.nackt[i]&&this.platz(c,n,tg,dm,now,zone,1.2)?1:0;
  const st=this.stelle(c);let blood=0;this.beule(c,n,dm,(st=='auge'?1.5:st=='jochbein'||st=='braue'||st=='lippe'?1.2:.9)*(w.stumpf?1.4:1));
  // getroffenes Auge schwillt langsam zu
  if(st=='auge'||st=='braue'||st=='jochbein'){const e=c.x>0?0:1;this.az[e]=Math.min(.86,this.az[e]+dm*(st=='auge'?.017:.0075)*(w.stumpf?1.3:1))}
  const cut=this.cuts.find(k=>k!==this.nb&&k.c.distanceTo(c)<.022);
  if(cut){cut.rate=Math.min(.045,cut.rate+dm*.0006);blood=1;if(!cut.auf&&dm>8){cut.auf=1;this.paint(1,{c:cut.c,n:cut.n,d:V().copy(cut.d).applyAxisAngle(cut.n,rnd(.6,1.2)),r:rnd(.0012,.002),l:cut.l*.6,s:1,x:V(1,0,0)})}}
  else if(this.platz(c,n,tg,dm,now,zone,(PLATZ[st]||1)*(w.stumpf?1.7:w.ring?1.5:w.ft?1.15:1),st))blood=2;
  // Nase: blutet aus den Nasenlöchern
  if((st=='nase'||c.distanceTo(this.nose)<.028)&&dm>4.5&&(this.nb||Math.random()<.4+dm*.03)){this.nase(dm);blood=Math.max(blood,1)}
  return blood}
 // Platzwunde, wenn die Stelle genug abbekommen hat
 platz(c,n,tg,dm,now,zone,k,st){const x=now*k;if(!(x>25||dm*k>11&&Math.random()<.4)||this.cuts.length>=14)return false;
  // Braue und Lippe reißen quer bzw. hoch, sonst senkrecht zur Schlagrichtung
  const q=V().crossVectors(UP,n).normalize(),d=st=='braue'?q.applyAxisAngle(n,rnd(-.35,.35)):st=='lippe'?q.applyAxisAngle(n,1.57+rnd(-.3,.3)):V().crossVectors(n,tg).normalize().applyAxisAngle(n,rnd(-.6,.6)),l=st=='lippe'?rnd(.004,.006):rnd(.006,.011)*clamp(.7+dm/25,.8,1.5);
  this.paint(1,{c,n,d,r:rnd(.0013,.002),l,s:1,x:V(1,0,0)});this.quelle(c,n,d,l,(.008+dm*.0005)*(st=='braue'||st=='stirn'?1.35:st=='jochbein'?.9:1),{zone});return true}
 nase(dm){if(this.nb){this.nb.rate=Math.min(.035,this.nb.rate+dm*.0006);return}const N=this.nose,o=[-1,1].map(s=>this.auf(V(N.x+s*.007,N.y-.012,N.z-.012))).filter(Boolean);if(!o.length)return;const n=V(0,-.5,.86);this.nb=this.quelle(o[0].p,n,V(1,0,0),.004,0.01+dm*.0005,{zone:'head',ab:o.map(e=>e.p)});for(const e of o)this.seg.push({a:e.p,b:e.p,wa:.0032,wb:.0032})}
 // Messer, Machete: Schnitt in Klingenrichtung oder Stich (kurz, tief, blutet stärker)
 schnitt(zone,pt,F,dm,stich,w={}){const bf=BLUT();if(!bf||bf<1&&Math.random()>bf)return 0;dm*=bf;const i=zone=='head'&&w.i!=null?w.i:this.pick(zone,pt,F,zone=='head'||zone=='arm'?.03:.06);if(i<0)return 0;
  const c=this.bp(i),n=this.N(i),Fr=V().copy(F).transformDirection(this.inv(this.B[i])),tg=Fr.addScaledVector(n,-Fr.dot(n));if(stich||tg.lengthSq()<.03)tg.crossVectors(UP,n).applyAxisAngle(n,stich?rnd(1.1,2):rnd(-.9,.9));else tg.applyAxisAngle(n,rnd(-.3,.3));tg.normalize();
  const l=stich?rnd(.006,.009):rnd(.016,zone=='head'?.028:.045)*(w.gross||1),r=stich?rnd(.0022,.003):rnd(.0012,.002)*(w.gross||1);
  // langer Schnitt folgt der Rundung: in Stücken auf die Haut legen
  const m=l>.02?3:1;for(let q=0;q<m;q++){const u=m==1?0:(q-1)*l*.62,e=m==1?{p:c,n}:this.auf(V().copy(c).addScaledVector(tg,u),n)||{p:c,n},d=V().copy(tg).addScaledVector(e.n,-tg.dot(e.n)).normalize();this.paint(1,{c:e.p,n:e.n,d,r:r*(q==1||m==1?1:.7),l:m==1?l:l*.48,s:1,x:V(stich?.12:0,0,0)})}
  if(stich)this.fleck(c,n,.014,.4,{blau:.5});this.hits.push({p:c,v:dm*.4});
  this.quelle(c,n,tg,l,(.013+dm*.0008)*(stich?1.6:1),{zone});return 2}
 // Blut auf Faust, Fuß oder den Körper: Abdruck plus Spritzer
 smear(zone,pt){if(!BLUT())return;const m=this.f.m.body,v=V();let b=-1,bd=1e9;for(const i of this.Z[zone]){m.getVertexPosition(i,v);const e=v.distanceToSquared(pt);if(e<bd){bd=e;b=i}}
  if(b<0)return;const c=this.bp(b),n=this.N(b),d=V().crossVectors(n,UP);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize().applyAxisAngle(n,rnd(0,3));this.paint(6,{c,n,d,r:rnd(.01,.016),l:rnd(.014,.024),s:rnd(.7,1)});this.paint(3,{c,n,d,r:.03,s:.8})}
 // feine Spritzer: dir = Flugrichtung in der Welt, k = Menge 0..1
 spritzer(zone,dir,k){if(!BLUT()||this.pq.length>30)return;const L=this.Z[zone],b=zone=='head'?5:3,d=V().copy(dir).transformDirection(this.inv(b)).normalize();let i=-1;for(let q=0;q<24;q++){const j=L[Math.random()*L.length|0];if(this.N(j).dot(d)<-.45&&(zone!='torso'||this.P[j*3+1]>this.nose.y-.55)){i=j;break}}if(i<0)return;const c=this.bp(i),n=this.N(i),t=V().copy(d).addScaledVector(n,-d.dot(n));if(t.lengthSq()<.01)t.set(0,1,0);this.paint(3,{c,n,d:t.normalize(),r:zone=='head'?rnd(.04,.06):rnd(.07,.12),s:clamp(.3+k*.7)})}
 // Schmutz: was am Boden liegt, wird dreckig
 dirt(dt){const f=this.f;if(!f.ix)return;this.dacc=(this.dacc||0)+dt;if(this.dacc<.1)return;const h=this.dacc;this.dacc=0;
  for(const[nm,r,mx]of DIRT){const b=f.ix[nm];if(b===undefined)continue;const bo=f.bones[b];bo.getWorldPosition(tw);if(tw.y>r+.05)continue;
   this.inv(b);const c=V(tw.x,Math.max(0,tw.y-r*1.2),tw.z).applyMatrix4(tm),n=V(0,-1,0).transformDirection(tm);
   const l=this.dg[nm]=Math.min(mx,(this.dg[nm]||0)+h*(mx<.6?.04:.9)),o=this.dp[nm]; // nur neu malen, wenn es dreckiger wird oder woanders aufliegt
   if(o&&l-o.l<.08&&o.c.distanceTo(c)<.03)continue;this.dp[nm]={l,c};this.paint(4,{c,n,r:r*1.6,s:l},1)}}
 // Tropfenkopf startet an p; len = wie weit das Blut reicht (m), w halbe Breite
 lauf(p,n,len,w,q){const e=this.auf(p,n);if(!e)return null;const h={...e,len,w0:w,w,v:rnd(.02,.05),t:0,acc:0,q,se:rnd(0,99),stoff:this.nackt[e.i]?0:1,ps:rnd(.2,1.2)};this.kopf.push(h);return h}
 schritt(h,dt,drop){h.t+=dt;h.ps-=dt;if(h.ps<0){h.halt=!h.halt&&Math.random()<.6;h.ps=h.halt?rnd(.1,.7):rnd(.3,1.4)}if(h.halt)return true;
  const g=v1.set(0,-1,0).transformDirection(this.inv(this.B[h.i])),gn=g.dot(h.n),gt=v2.copy(g).addScaledVector(h.n,-gn),st=gt.length(); // st: wie steil die Haut hier ist
  // Unterkante (Kinn, Nase, Ellbogen): Tropfen sammelt sich und fällt
  if(gn>.8||h.weg&&gn>.55){h.fall=(h.fall||0)+dt;if(h.fall>.35){if(drop)drop(this.welt(h.i));if(h.q&&(h.q.tr=(h.q.tr||0)+1)>1&&h.q.zone=='head'&&!h.q.brust)this.brust(h);return false}return true}
  h.acc+=dt*h.v*(h.stoff?.35:1)*clamp(st*1.3,.05,1);const sl=h.stoff?.006:.0032;if(h.acc<sl)return true;h.acc=0;gt.normalize();
  const s=v3.crossVectors(h.n,gt),a=Math.sin(h.t*1.3+h.se)*.22+Math.sin(h.p.y*110+h.se*3)*.24+rnd(-.3,.3);const np=V().copy(h.p).addScaledVector(gt,sl).addScaledVector(s,sl*a),e=this.auf(np,h.n);if(!e||e.p.distanceTo(h.p)>sl*2.6||e.p.distanceTo(h.p)<sl*.15){h.weg=1;h.len-=.01;return h.len>0}
  const zu=clamp(h.len/.025,.45,1),wb=h.w0*zu*(1+.45*Math.sin(h.p.y*260+h.se)*Math.sin(h.p.y*97+h.se*2))*rnd(.8,1.15)*(h.stoff?rnd(3.2,4.6):1);this.seg.push({a:h.p,b:e.p,wa:h.w,wb,so:h.stoff});h.len-=sl*(h.stoff?1.6:1);h.p=e.p;h.n=e.n;h.i=e.i;h.w=wb;h.stoff=this.nackt[e.i]?0:1;
  if(h.len<=0){if(!h.stoff)this.seg.push({a:e.p,b:e.p,wa:h.w0*1.45,wb:h.w0*1.45});return false}return true}
 // Tropfen vom Kinn landen auf der Brust
 brust(h){h.q.brust=1;const x=h.p.x;let b=-1,by=1e9;for(const i of this.Z.torso){const X=this.P[i*3],Y=this.P[i*3+1],e=Math.abs(X-x*1.5)+Math.abs(Y-(this.nose.y-.24))*.6;if(this.Na[i*3+2]>.55&&e<by){by=e;b=i}}if(b<0)return;const c=this.bp(b),n=this.N(b);this.paint(3,{c,n,d:V(0,1,0),r:.035,s:.7});this.quelle(c,n,V(1,0,0),.008,h.q.rate*.55,{zone:'torso'})}
 tick(dt,drop){this.z+=dt;const u=this.u;u.uZeit.value=this.z;this.malQ(3);this.dirt(dt);
  // Schwellungen wachsen weich, Bluterguss reift
  for(const s of this.sw)if(s.ziel&&s.w<s.ziel)s.w=Math.min(s.ziel,s.w+(s.ziel*.12+.0006)*dt*3);
  {const z=this.f.zu;if(z)for(let e=0;e<2;e++)if(z[e]<this.az[e]*1)z[e]=Math.min(this.az[e],z[e]+dt*.09)}
  if(this.reif.length&&this.pq.length<6){const i=this.reif.findIndex(r=>r.t<this.z);if(i>=0)this.paint(0,this.reif.splice(i,1)[0].a)}
  for(const k of this.cuts){k.rate*=Math.exp(-dt/24);if(k.rate<.0035)continue;k.v+=k.rate*dt*1.5;const th=k.zone=='head'?.02:.024;if(k.v<th)continue;k.v-=th;
   // vorhandene Spur speist weiter oder eine neue beginnt
   const L=this.kopf.filter(h=>h.q===k);if(L.length&&(Math.random()<.6||L.length>2)){const h=L[Math.random()*L.length|0];h.len=Math.min(.22,h.len+.025);h.w0=Math.min(.003,h.w0*1.06);continue}
   if(this.kopf.length>13)continue;const p=k.ab?k.ab[Math.random()*k.ab.length|0]:V().copy(k.c).addScaledVector(k.d,rnd(-.75,.75)*k.l);this.lauf(p,k.ab?null:k.n,rnd(.03,.075)*(1+k.rate*22),rnd(.0011,.0021)*(1+k.rate*9),k)}
  this.kopf=this.kopf.filter(h=>this.schritt(h,dt,drop));
  // Spuren gebündelt malen
  this.sT=(this.sT||0)-dt;if(this.seg.length&&(this.sT<0||this.seg.length>=NS)){this.sT=.14;const so=this.seg[0].so||0,a=[],r=[];for(const s of this.seg)(a.length<NS&&(s.so||0)==so&&s.a.distanceTo(this.seg[0].a)<.12?a:r).push(s);this.seg=r;const z=this.z;this.pq.push([2,{s:a,so,z,e:0}])}}
 dispose(){this.rt.dispose();this.ma.dispose();this.pm.geometry.dispose();this.pm.material.dispose()}
 get bleeding(){return this.cuts.some(k=>k.rate>.004)}}
