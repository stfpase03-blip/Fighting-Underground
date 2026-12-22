// Bart: gepflegte Form (Wangenlinie, Schnurrbart, Kinn) aus einzelnen Haaren; darunter Schatten in der Haut. Kurze Kopfhaare als Fell. Eigener Code
import * as T from '../lib/three.module.js';
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
// Lippen im Körper-UV (Ellipse): dort wächst nichts; a = Abstand in Lippen-Radien
const lippe=(u,v)=>Math.hypot((u-.91)/.0156,(v-.4831)/.023),LIPPE=uv=>`smoothstep(.9,1.2,length((${uv}-vec2(.91,.4831))/vec2(.0156,.023)))`;
const RAUSCH=`float bH(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bW(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// in den Haut-Shader: braucht Attribut bartg
export const HAUT={vKopf:'attribute float bartg;varying float vBg;varying vec3 vBr;\n',vMain:'\nvBg=bartg;vBr=position;',
 fKopf:`uniform vec3 uBartC;varying float vBg;varying vec3 vBr;${RAUSCH}\n`,
 // nach dem Hautton
 fMain:`if(uBartK.x+uBartK.y>0.&&vBg>.001){float bm=vBg*${LIPPE('vMapUv')};
  float nah=clamp(1.5-length(fwidth(vBr))*1100.,0.,1.),h=bW(vBr*vec3(1050.,750.,1050.)),pkt=mix(.32,smoothstep(.46,.82,h),nah*.6);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.66,.69),bm*uBartK.x*.75);
  float fl=bW(vBr*420.);diffuseColor.rgb=mix(diffuseColor.rgb,uBartC*(.6+.5*h),bm*bm*(uBartK.x*pkt*.55+uBartK.y*(.12+.5*pkt+.3*fl)));}`};
// Messpunkte im Gesicht (Ruhe-Koerper): Ohr, Mund, Kinn
function masse(P,J,ix){const p=P.p,uv=P.uv,n=p.length/3,hy=J[ix.head].y,hz=J[ix.head].z;let xm=0;
 const kopf=i=>p[i*3+1]>hy-.06&&p[i*3+1]<hy+.2&&Math.abs(p[i*3])<.14&&Math.abs(p[i*3+2]-hz)<.16;
 for(let i=0;i<n;i++)if(kopf(i))xm=Math.max(xm,Math.abs(p[i*3]));
 let ye=0,ze=0,c=0;for(let i=0;i<n;i++)if(kopf(i)&&Math.abs(p[i*3])>xm-.01){ye+=p[i*3+1];ze+=p[i*3+2];c++}ye/=c||1;ze/=c||1;
 let mw=0,oben=-1e9,unten=1e9,mz=-1e9;for(let i=0;i<n;i++){if(!kopf(i)||p[i*3+2]<ze+.03||lippe(uv[i*2],uv[i*2+1])>1.05)continue;const y=p[i*3+1];mw=Math.max(mw,Math.abs(p[i*3]));oben=Math.max(oben,y);unten=Math.min(unten,y);mz=Math.max(mz,p[i*3+2])}
 let kinn=1e9;for(let i=0;i<n;i++)if(kopf(i)&&Math.abs(p[i*3])<.012&&p[i*3+2]>mz-.03&&p[i*3+1]<unten)kinn=Math.min(kinn,p[i*3+1]);
 if(!(kinn<unten))kinn=unten-.045;
 return{xm,ye,ze,mw:Math.max(.02,mw),oben,unten,mz,kinn,mitte:(oben+unten)/2}}
// Bartformen (Nummer = d.bart): l Haarlänge, n Anzahl Haare; 1 und 9 sind Stoppeln
export const STILE={1:{l:0,n:3800},2:{l:1,n:24000},3:{l:.55,n:22000},4:{l:2.3,n:26000},5:{l:.8,n:12000,form:'rund'},6:{l:1.1,n:8000,form:'kinn'},7:{l:1,n:4500,form:'schnurr'},8:{l:.8,n:11000,form:'kote'},9:{l:0,n:11000}};
export const stoppel=nr=>nr==1||nr==9;
// Dichte (0..1) an einem Hautpunkt, je nach Form
function dichte(M,x,y,z){const ax=Math.abs(x),{ye,ze,mw,oben,unten,mz,kinn,mitte}=M;if(y>ye+.05||y<kinn-.04||z<ze+.004||ax>M.xm-.004)return 0;
 const vorn=sm(mz-.055,mz-.02,z),form=M.form;
 // Schnurrbart: zwischen Oberlippe und Nase, Enden laufen an den Mundwinkeln nach unten
 const olip=mix(oben,mitte,sm(mw*.45,mw*1.1,ax)),schnurr=(1-sm(mw*1.05,mw*1.4,ax))*sm(olip-.004,olip+.001,y)*(1-sm(.0095,.0145,y-olip))*vorn*(.55+.45*sm(.001,.006,ax));
 // Wangenlinie: vom Koteletten-Ansatz schräg zum Schnurrbart, leicht durchhängend
 const t=Math.min(1,Math.max(0,(z-(ze+.022))/Math.max(.02,mz-.012-(ze+.022)))),linie=mix(ye-.014,mitte+.004,t)-.011*Math.sin(Math.PI*t);
 let v=1-sm(linie-.009,linie+.006,y);
 // unter dem Ohr erst ab dem Kieferwinkel
 const hinten=z+(y-(ye-.04))*.35+Math.sin(y*520)*.0022;v*=1-(1-sm(ze+.01,ze+.062,hinten))*sm(ye-.055,ye-.03,y)*(1-sm(ye-.012,ye,y));
 // Koteletten: durchgehender Streifen vom Kopfhaar bis in den Wangenbart, ohne Lücke
 // nach oben schmaler und lichter, kein Balken neben dem Ohr
 const hoch=sm(ye-.045,ye+.025,y),kote=sm(ze+.008,ze+.019,z)*(1-sm(ze+.032-.008*hoch,ze+.049-.014*hoch,z))*(1-(M.kahl?sm(ye-.012,ye+.03,y):sm(ye+.02,ye+.048,y)))*sm(ye-.075,ye-.052,y)*(1-.3*hoch);
 v=Math.max(v,kote);
 // Halslinie über dem Kehlkopf
 v*=sm(kinn-.03,kinn-.012,y+Math.max(0,mz-.05-z)*-.35);
 // seitlich unter der Unterlippe lichter, in der Mitte der Kinnfleck
 const lu=unten-y;if(lu>-.004&&lu<.016&&vorn>0)v*=1-.75*sm(.006,.012,ax)*(1-sm(mw*.85,mw*1.15,ax))*(1-sm(.01,.016,lu))*vorn;
 if(form=='schnurr')return schnurr;
 // Kinnbart: nur vorne um das Kinn
 const kinnfl=v*(1-sm(mw*.85,mw*1.3,ax))*sm(mz-.075,mz-.045,z);
 if(form=='kinn')return kinnfl;
 if(form=='rund'){const winkel=sm(mw*.85,mw*1.02,ax)*(1-sm(mw*1.25,mw*1.5,ax))*sm(unten-.012,unten,y)*(1-sm(mitte,mitte+.01,y))*vorn;return Math.max(kinnfl,schnurr,winkel)}
 // Koteletten: breit auf der Wange, Kinn und Lippen frei
 if(form=='kote')return Math.max(kote,v*sm(mw*1.25,mw*1.75,ax));
 return Math.max(v,schnurr)}
// Gewicht je Hautpunkt, für den Schatten in der Haut
export function bartGrenze(P,J,ix,kahl,stil=2){const M=masse(P,J,ix);M.kahl=kahl;M.form=STILE[stil]?.form;const p=P.p,w=new Float32Array(p.length/3);for(let i=0;i<w.length;i++)w[i]=dichte(M,p[i*3],p[i*3+1],p[i*3+2]);return w}
// einzelne Barthaare: kurze, spitz zulaufende Bänder, aus der Haut gewachsen; voll = Vollbart, sonst Stoppeln
export function bartHaare(P,nr,J,ix,stil,kahl,spar){const M=masse(P,J,ix),ST=STILE[stil]||STILE[2],voll=!stoppel(stil),lang=ST.l;M.kahl=kahl;M.form=ST.form;const p=P.p,uv=P.uv,t=P.t,anzahl=spar?ST.n*.22|0:ST.n;// Gruppen: ein Fünftel der Haare, dafür breiter
 let s=4711;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 // Dreiecke im Bartbereich, gewichtet nach Fläche
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),tri=[],sum=[];let ges=0;
 for(let i=0;i<t.length;i+=3){const a=t[i],b=t[i+1],c=t[i+2],yy=p[a*3+1];if(yy<M.kinn-.05||yy>M.ye+.05||p[a*3+2]<M.ze-.01)continue;
  A.fromArray(p,a*3);B.fromArray(p,b*3);C.fromArray(p,c*3);
  const probe=[[A.x,A.y,A.z],[B.x,B.y,B.z],[C.x,C.y,C.z],[(A.x+B.x+C.x)/3,(A.y+B.y+C.y)/3,(A.z+B.z+C.z)/3],[(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2],[(B.x+C.x)/2,(B.y+C.y)/2,(B.z+C.z)/2],[(A.x+C.x)/2,(A.y+C.y)/2,(A.z+C.z)/2]];
  if(!probe.some(q=>dichte(M,...q)>.05))continue;ges+=B.sub(A).cross(C.sub(A)).length();tri.push(i);sum.push(ges)}
 const pos=[],nor=[],col=[],tan=[],u=[],ji=[],jw=[],idx=[];let V=0;
 const n=new T.Vector3(),d=new T.Vector3(),q=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),na=new T.Vector3(),nb=new T.Vector3(),nc=new T.Vector3(),nf=new T.Vector3(),kr=new T.Vector3();
 // Büschel: Haare aus derselben kleinen Zelle wachsen ähnlich und laufen zusammen (nicht wie mit dem Kamm)
 const zelle=(x,y,z,k)=>{const h=Math.sin(Math.floor(x*230)*127.1+Math.floor(y*230)*311.7+Math.floor(z*230)*74.7+k*53.3)*43758.5453;return h-Math.floor(h)-.5};
 const punkt=(v,dir,hell,uu,vv,k,al,warm)=>{pos.push(v.x,v.y,v.z);nor.push(nf.x,nf.y,nf.z);col.push(hell*(1+warm),hell,hell*(1-warm),al);tan.push(dir.x,dir.y,dir.z);u.push(uu,vv);for(let c=0;c<4;c++){ji.push(P.ji[k*4+c]);jw.push(P.jw[k*4+c])}return V++};
 for(let h=0,versuch=0;h<anzahl&&versuch<anzahl*4&&ges>0;versuch++){const r=R()*ges;let lo=0,hi=sum.length-1;while(lo<hi){const m=(lo+hi)>>1;sum[m]<r?lo=m+1:hi=m}
  const i=tri[lo],a=t[i],b=t[i+1],c=t[i+2];let e=R(),f=R();if(e+f>1){e=1-e;f=1-f}const g=1-e-f;
  o.set(p[a*3]*g+p[b*3]*e+p[c*3]*f,p[a*3+1]*g+p[b*3+1]*e+p[c*3+1]*f,p[a*3+2]*g+p[b*3+2]*e+p[c*3+2]*f);
  const dd=dichte(M,o.x,o.y,o.z),uu=uv[a*2]*g+uv[b*2]*e+uv[c*2]*f,vv=uv[a*2+1]*g+uv[b*2+1]*e+uv[c*2+1]*f,ll=lippe(uu,vv);
  const oben=o.y>M.mitte&&Math.abs(o.x)<M.mw*1.2&&o.z>M.mz-.05;if((!oben&&R()>dd*dd*.6+dd*.4)||(oben&&R()>dd*1.6)||ll<1.08)continue;h++;
  na.fromBufferAttribute(nr,a);nb.fromBufferAttribute(nr,b);nc.fromBufferAttribute(nr,c);n.set(0,0,0).addScaledVector(na,g).addScaledVector(nb,e).addScaledVector(nc,f).normalize();
  // Wuchsrichtung: Wangen nach unten und vorne, Schnurrbart zur Seite
  const schnurr=o.y>M.mitte-.002&&Math.abs(o.x)<M.mw*1.35&&o.z>M.mz-.05,sg=Math.sign(o.x)||1;
  if(schnurr)d.set(sg*.9,-.55,0);else d.set(-o.x*1.2,-1,.3);
  const cx=zelle(o.x,o.y,o.z,1),cy=zelle(o.x,o.y,o.z,2),cz=zelle(o.x,o.y,o.z,3);
  d.x+=(R()-.5)*.45+cx*.55;d.y+=(R()-.5)*.3+cy*.35;d.z+=(R()-.5)*.45+cz*.55;d.addScaledVector(n,-d.dot(n)).normalize();
  const unterKinn=sm(M.unten-.012,M.kinn,o.y),kurz=(.35+.65*sm(.1,.85,dd))*(.4+.6*sm(1.1,2.3,ll)),aussen=voll&&R()<.3*sm(.5,.9,dd);
  const L=voll?(schnurr?.0105*(.55+.45*Math.min(1.3,lang))*(M.form=='schnurr'?1.25:1):mix(.0092*Math.min(1.25,lang),.0155*lang,unterKinn))*kurz*(.65+R()*.7)*(aussen?1.2:1):(stil==9?.0028:.0019)*(.6+R()*.8),steh=voll?(aussen?.45+R()*.45:.18+R()*.35):.55+R()*.35;
  d.multiplyScalar(Math.cos(steh)).addScaledVector(n,Math.sin(steh));
  o.addScaledVector(n,R()*(voll?(aussen?.003:.0014)*kurz:.0001));
  // Randhaare durchscheinender: kein harter Rand
  const deck=.3+.7*sm(.2,.95,dd),b0=(spar?3:1)*(voll?(schnurr?.00027:.00027):.0002)*(.75+R()*.6)*(.55+.45*sm(.2,.9,dd)),hell=.45+R()*R()*1.35,warm=(R()-.45)*.3,k=g>e?(g>f?a:c):(e>f?b:c);
  nf.set(R()-.5,R()-.5,R()-.5).multiplyScalar(.5).add(n).normalize();
  q.crossVectors(d,n).normalize();
  // gekräuselt: Mitte und Spitze weichen verschieden aus
  kr.set(R()-.5,R()-.5,R()-.5).multiplyScalar(L*(voll?.34:.15));
  const m=new T.Vector3().copy(o).addScaledVector(d,L*.5).add(kr),sp=new T.Vector3().copy(o).addScaledVector(d,L).addScaledVector(kr,-.35).addScaledVector(n,-L*.1);sp.y-=L*(voll?.2+.25*Math.max(0,lang-1)*unterKinn:0);
  const p0=punkt(w.copy(o).addScaledVector(q,b0),d,hell*.45,uu,vv,k,deck,warm),p1=punkt(w.copy(o).addScaledVector(q,-b0),d,hell*.45,uu,vv,k,deck,warm),
   p2=punkt(w.copy(m).addScaledVector(q,b0*.8),d,hell,uu,vv,k,deck*.92,warm),p3=punkt(w.copy(m).addScaledVector(q,-b0*.8),d,hell,uu,vv,k,deck*.92,warm),p4=punkt(sp,d,hell*1.35,uu,vv,k,voll?.12:.5,warm);
  idx.push(p0,p1,p2,p1,p3,p2,p2,p3,p4)}
 const g=new T.BufferGeometry(),set=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(a,k));
 set('position',new Float32Array(pos),3);set('normal',new Float32Array(nor),3);set('color',new Float32Array(col),4);set('htan',new Float32Array(tan),3);set('uv',new Float32Array(u),2);
 set('skinIndex',new Uint16Array(ji),4);
 const gw=new P.jw.constructor(jw);g.setAttribute('skinWeight',new T.BufferAttribute(gw,4,!(gw instanceof Float32Array)));g.setIndex(idx);return g}
// Material der Barthaare: Licht wie die Haut darunter, Glanz entlang jedes Haars
export function haarMat(m,u){const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(old)old(s,r);s.uniforms.uDmg=u.uDmg;
 s.vertexShader='attribute vec3 htan;varying vec3 vHT;varying vec2 vBu;\n'+s.vertexShader.replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
 {vec3 ht=htan;
 #ifdef USE_SKINNING
 ht=(skinMatrix*vec4(ht,0.)).xyz;
 #endif
 vHT=normalMatrix*ht;vBu=uv;}`);
 s.fragmentShader='uniform sampler2D uDmg;varying vec3 vHT;varying vec2 vBu;\n'+s.fragmentShader
 .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal*=faceDirection;nonPerturbedNormal=normal;\n#endif')
 .replace('#include <color_fragment>',`#include <color_fragment>
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.004,.003),smoothstep(.15,.7,texture(uDmg,vBu).a)*.8);`)
 .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 #if NUM_DIR_LIGHTS>0
 {vec3 V=normalize(vViewPosition),T1=normalize(vHT+normal*.15);for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 L=directionalLights[i].direction;float a=dot(T1,normalize(L+V)),li=clamp(dot(normal,L)*.7+.3,0.,1.);
  reflectedLight.directSpecular+=directionalLights[i].color*li*pow(max(0.,1.-a*a),24.)*(diffuse*.22+.006)*vColor.r;}}
 #endif`)};m.alphaToCoverage=true;m.customProgramCacheKey=()=>'barthaar'}
// Fell: Netz aus Schichten über der Haut (Vollbart und kurze Kopfhaare); m = Dichte je Hautpunkt, laenge(q), hang = wie stark es nach unten liegt
export function fellNetz(P,nr,m,laenge,hang=()=>0,kante){const N=9,p=P.p,uv=P.uv,t=P.t;
 const tri=[];for(let i=0;i<t.length;i+=3)if(Math.max(m[t[i]],m[t[i+1]],m[t[i+2]])>.12)tri.push(t[i],t[i+1],t[i+2]);
 const ids=[...new Set(tri)],neu=new Map(ids.map((q,i)=>[q,i])),V=ids.length;
 const pos=new Float32Array(V*N*3),nrm=new Float32Array(V*N*3),u2=new Float32Array(V*N*2),br=new Float32Array(V*N*3),bl=new Float32Array(V*N*3),ji=new P.ji.constructor(V*N*4),jw=new P.jw.constructor(V*N*4),idx=[];
 const nn=new T.Vector3();
 for(let s=0;s<N;s++){const f=(s+1)/N;ids.forEach((q,i)=>{const k=s*V+i;nn.fromBufferAttribute(nr,q);const L=laenge(q);
  pos[k*3]=p[q*3]+nn.x*L*f;pos[k*3+1]=p[q*3+1]+nn.y*L*f-L*f*f*hang(q);pos[k*3+2]=p[q*3+2]+nn.z*L*f;
  nn.toArray(nrm,k*3);u2[k*2]=uv[q*2];u2[k*2+1]=uv[q*2+1];for(let c=0;c<3;c++)br[k*3+c]=p[q*3+c];bl[k*3]=f;bl[k*3+1]=m[q];bl[k*3+2]=kante?kante[q]:0;
  for(let c=0;c<4;c++){ji[k*4+c]=P.ji[q*4+c];jw[k*4+c]=P.jw[q*4+c]}});
  for(let i=0;i<tri.length;i++)idx.push(s*V+neu.get(tri[i]))}
 return{p:pos,n:nrm,uv:u2,br,bl,ji,jw,t:new Uint32Array(idx)}}
// Material der Barthaare; u = Uniforms der Haut (Farbe, Maske, Wunden)
// Material der kurzen Kopfhaare (Fell)
export function fellLook(m,u,farbe=u.uHairC){const old=m.onBeforeCompile;m.alphaToCoverage=true;m.onBeforeCompile=(s,r)=>{if(old)old(s,r);Object.assign(s.uniforms,{uBartC:farbe,uDmg:u.uDmg});
 s.vertexShader='attribute vec3 br,bl;varying vec3 vBr,vBl;varying vec2 vBu;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBr=br;vBl=bl;vBu=uv;');
 s.fragmentShader=`uniform vec3 uBartC;uniform sampler2D uDmg;varying vec3 vBr,vBl;varying vec2 vBu;${RAUSCH}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float bm=min(1.,vBl.y*1.15),f=vBl.x;
  // Haare: kleine Zellen, nach unten gestreckt und leicht gewellt
  vec3 q=vBr*vec3(1250.,420.,1250.);q.x+=sin(vBr.y*520.+vBr.z*300.)*1.1;q.z+=sin(vBr.y*430.+vBr.x*350.)*1.1;
  float h=bH(floor(q)),lang=bH(floor(q)+17.),nah=clamp(1.6-length(fwidth(q))*.55,0.,1.);
  float da=step(1.-bm*.78,h)*step(f,.35+.65*lang),fern=bm*(1.-f)*.8;
  diffuseColor.a=mix(fern,da,nah)*(1.-smoothstep(0.,.0015,vBl.z))${farbe===u.uHairC?'':'*smoothstep(.2,.68,vBl.y)'};if(diffuseColor.a<.06)discard;
  float ton=clamp(.25+.6*f+(bH(floor(q)+5.)-.5)*.55,0.,1.);diffuseColor.rgb*=mix(.45,1.95,ton)*(1.+.5*pow(max(0.,1.-abs(f-.65)*3.),2.)*step(.6,bH(floor(q)+9.)));
  float blut=smoothstep(.15,.7,texture(uDmg,vBu).a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.004,.003),blut*.8);}`)};m.customProgramCacheKey=()=>'fell'+(farbe===u.uHairC)}
