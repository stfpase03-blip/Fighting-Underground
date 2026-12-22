// Bart: Stoppeln fein in die Haut gezeichnet; Vollbart als echte kurze Haare (Schichten über der Haut). Eigener Code
// Wo der Bart wächst: Maske a/bart.png (Mund, Lippen ausgespart) und eine Grenze am Kopf (Ohren und obere Wange bleiben frei)
import * as T from '../lib/three.module.js';
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// Gewicht je Hautpunkt (1 = darf Bart wachsen), aus der Lage zum Ohr
export function bartGrenze(P,J,ix){const p=P.p,n=p.length/3,w=new Float32Array(n),hy=J[ix.head].y,hz=J[ix.head].z;let xm=0;
 const kopf=i=>p[i*3+1]>hy-.04&&p[i*3+1]<hy+.2&&Math.abs(p[i*3])<.14&&Math.abs(p[i*3+2]-hz)<.16;
 for(let i=0;i<n;i++)if(kopf(i))xm=Math.max(xm,Math.abs(p[i*3]));
 let ye=0,ze=0,c=0;for(let i=0;i<n;i++)if(kopf(i)&&Math.abs(p[i*3])>xm-.01){ye+=p[i*3+1];ze+=p[i*3+2];c++}ye/=c||1;ze/=c||1;
 for(let i=0;i<n;i++){const x=Math.abs(p[i*3]),y=p[i*3+1],z=p[i*3+2];if(y<hy-.12||y>ye+.03||x>.12)continue;
  const grenze=ye-.004-.042*sm(ze+.022,ze+.07,z); // Koteletten -> Wange -> Oberlippe
  let v=1-sm(grenze-.017,grenze+.008,y);
  v*=1-(1-sm(ze+.006,ze+.028,z))*sm(ye-.06,ye-.035,y); // hinter dem Kiefer nur unterhalb vom Ohr
  v*=sm(.03,.042,Math.hypot(y-ye,z-ze)+(x<xm-.035?1:0));
  w[i]=v*sm(ze-.03,ze,z)}
 return w}
// Lippen im Körper-UV (Ellipse): dort wächst nichts; a = Abstand in Lippen-Radien
const lippe=(u,v)=>Math.hypot((u-.91)/.0156,(v-.4831)/.023),LIPPE=uv=>`smoothstep(.9,1.2,length((${uv}-vec2(.91,.4831))/vec2(.0156,.023)))`;
const RAUSCH=`float bH(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bW(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// in den Haut-Shader: braucht Attribut bartg
export const HAUT={vKopf:'attribute float bartg;varying float vBg;varying vec3 vBr;\n',vMain:'\nvBg=bartg;vBr=position;',
 fKopf:`uniform vec3 uBartC;varying float vBg;varying vec3 vBr;${RAUSCH}\n`,
 // nach dem Hautton
 fMain:`if(uBartK.x+uBartK.y>0.&&vBg>.001){float bm=smoothstep(.05,.7,texture(uBartM,vMapUv,3.).g)*vBg*${LIPPE('vMapUv')};
  float nah=clamp(1.5-length(fwidth(vBr))*1100.,0.,1.),h=bW(vBr*vec3(1050.,750.,1050.)),pkt=mix(.32,smoothstep(.52,.74,h),nah);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.66,.69),bm*uBartK.x*.75);
  diffuseColor.rgb=mix(diffuseColor.rgb,uBartC*(.6+.5*h),bm*(uBartK.x*pkt*.8+uBartK.y*(.55+.3*pkt)));}`};
// Fell: Netz aus Schichten über der Haut (Vollbart und kurze Kopfhaare); m = Dichte je Hautpunkt, laenge(q), hang = wie stark es nach unten liegt
export function fellNetz(P,nr,m,laenge,hang=()=>0){const N=9,p=P.p,uv=P.uv,t=P.t;
 const tri=[];for(let i=0;i<t.length;i+=3)if(Math.max(m[t[i]],m[t[i+1]],m[t[i+2]])>.12)tri.push(t[i],t[i+1],t[i+2]);
 const ids=[...new Set(tri)],neu=new Map(ids.map((q,i)=>[q,i])),V=ids.length;
 const pos=new Float32Array(V*N*3),nrm=new Float32Array(V*N*3),u2=new Float32Array(V*N*2),br=new Float32Array(V*N*3),bl=new Float32Array(V*N*2),ji=new P.ji.constructor(V*N*4),jw=new P.jw.constructor(V*N*4),idx=[];
 const nn=new T.Vector3();
 for(let s=0;s<N;s++){const f=(s+1)/N;ids.forEach((q,i)=>{const k=s*V+i;nn.fromBufferAttribute(nr,q);const L=laenge(q);
  pos[k*3]=p[q*3]+nn.x*L*f;pos[k*3+1]=p[q*3+1]+nn.y*L*f-L*f*f*hang(q);pos[k*3+2]=p[q*3+2]+nn.z*L*f;
  nn.toArray(nrm,k*3);u2[k*2]=uv[q*2];u2[k*2+1]=uv[q*2+1];for(let c=0;c<3;c++)br[k*3+c]=p[q*3+c];bl[k*2]=f;bl[k*2+1]=m[q];
  for(let c=0;c<4;c++){ji[k*4+c]=P.ji[q*4+c];jw[k*4+c]=P.jw[q*4+c]}});
  for(let i=0;i<tri.length;i++)idx.push(s*V+neu.get(tri[i]))}
 return{p:pos,n:nrm,uv:u2,br,bl,ji,jw,t:new Uint32Array(idx)}}
export function bartNetz(P,g,maske){const p=P.p,uv=P.uv,n=p.length/3;
 // Maske je Punkt (aus dem Bild), damit nur Dreiecke mit Bart gebaut werden
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(maske.image,0,0,256,256);const d=x.getImageData(0,0,256,256).data;
 const m=new Float32Array(n);let yo=-1e9,yu=1e9;for(let i=0;i<n;i++){if(!g.attributes.bartg.array[i])continue;const u=Math.min(255,Math.max(0,uv[i*2]*256|0)),v0=maske.flipY?1-uv[i*2+1]:uv[i*2+1],v=Math.min(255,Math.max(0,v0*256|0));m[i]=sm(.1,.6,d[(v*256+u)*4+1]/255)*g.attributes.bartg.array[i];if(m[i]>.3){yo=Math.max(yo,p[i*3+1]);yu=Math.min(yu,p[i*3+1])}}
 const L=q=>lippe(uv[q*2],uv[q*2+1]);
 // am Kinn länger als an den Wangen, am Mund kurz (nicht über die Lippen)
 return fellNetz(P,g.attributes.normal,m,q=>(.004+.0095*(1-sm(yu,yu+(yo-yu)*.6,p[q*3+1])))*sm(0,.9,m[q])*(.3+.7*sm(1.1,2.6,L(q))),q=>.75*sm(1.4,3,L(q)))}
// Material der Barthaare; u = Uniforms der Haut (Farbe, Maske, Wunden)
export function bartLook(m,u,bart=true){const old=m.onBeforeCompile;m.alphaToCoverage=true;m.onBeforeCompile=(s,r)=>{if(old)old(s,r);Object.assign(s.uniforms,{uBartC:bart?u.uBartC:u.uHairC,uBartM:u.uBartM,uDmg:u.uDmg});
 s.vertexShader='attribute vec3 br;attribute vec2 bl;varying vec3 vBr;varying vec2 vBl,vBu;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBr=br;vBl=bl;vBu=uv;');
 s.fragmentShader=`uniform vec3 uBartC;uniform sampler2D uBartM,uDmg;varying vec3 vBr;varying vec2 vBl,vBu;${RAUSCH}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float bm=${bart?`smoothstep(.04,.85,texture(uBartM,vBu,3.).g)*${LIPPE('vBu')}*`:''}min(1.,vBl.y*1.15),f=vBl.x;
  // Haare: kleine Zellen, nach unten gestreckt und leicht gewellt
  vec3 q=vBr*vec3(1250.,420.,1250.);q.x+=sin(vBr.y*520.+vBr.z*300.)*1.1;q.z+=sin(vBr.y*430.+vBr.x*350.)*1.1;
  float h=bH(floor(q)),lang=bH(floor(q)+17.),nah=clamp(1.6-length(fwidth(q))*.55,0.,1.);
  float da=step(1.-bm*.78,h)*step(f,.35+.65*lang),fern=bm*(1.-f)*.8;
  diffuseColor.a=mix(fern,da,nah);if(diffuseColor.a<.06)discard;
  float ton=clamp(.25+.6*f+(bH(floor(q)+5.)-.5)*.55,0.,1.);diffuseColor.rgb*=mix(.45,1.95,ton)*(1.+.5*pow(max(0.,1.-abs(f-.65)*3.),2.)*step(.6,bH(floor(q)+9.)));
  float blut=smoothstep(.15,.7,texture(uDmg,vBu).a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.004,.003),blut*.8);}`)};m.customProgramCacheKey=()=>'fell'+bart}
