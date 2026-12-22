// Haar-Aussehen: Strähnen mit Tiefe, wandernder Haarglanz (Kajiya-Kay / Scheuermann, 2 Glanzstreifen), eigener Code
import * as T from '../lib/three.module.js';
// Wuchsrichtung je Punkt: vom Wirbel am Hinterkopf weg nach unten, flach auf der Oberfläche
export function haarRichtung(g,kopf){const P=g.attributes.position,N=g.attributes.normal,a=new Float32Array(P.count*3),d=new T.Vector3(),n=new T.Vector3(),C=kopf.clone().add(new T.Vector3(0,.19,-.045));
 for(let i=0;i<P.count;i++){d.fromBufferAttribute(P,i).sub(C);d.y-=.04;n.fromBufferAttribute(N,i);d.addScaledVector(n,-d.dot(n));if(d.lengthSq()<1e-8)d.set(0,-1,0);d.normalize().toArray(a,i*3)}
 g.setAttribute('htan',new T.BufferAttribute(a,3))}
// Abstand jedes Punkts zum nächsten freien Rand (Meter): dort fransen die Haare in einzelne Spitzen aus
export function haarRand(g){const P=g.attributes.position,I=g.index.array,n=P.count,id=new Int32Array(n),M=new Map,Q=[];
 for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*2e3)+','+Math.round(P.getY(i)*2e3)+','+Math.round(P.getZ(i)*2e3);let j=M.get(k);if(j==null){j=Q.length;M.set(k,j);Q.push([P.getX(i),P.getY(i),P.getZ(i)])}id[i]=j}
 const E=new Map;for(let i=0;i<I.length;i+=3)for(let e=0;e<3;e++){const a=id[I[i+e]],b=id[I[i+(e+1)%3]],k=a<b?a*65536+b:b*65536+a;E.set(k,(E.get(k)||0)+1)}
 const R=[];for(const[k,c]of E)if(c==1){const a=Q[Math.floor(k/65536)],b=Q[k%65536];R.push([a,[b[0]-a[0],b[1]-a[1],b[2]-a[2]]])}
 const d=Q.map(p=>{let m=.01;for(const[a,u]of R){const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2];if(Math.abs(x)>.16||Math.abs(y)>.16||Math.abs(z)>.16)continue;const t=Math.max(0,Math.min(1,(x*u[0]+y*u[1]+z*u[2])/(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]||1))),q=(x-u[0]*t)**2+(y-u[1]*t)**2+(z-u[2]*t)**2;if(q<m)m=q}return Math.sqrt(m)});
 g.setAttribute('hrand',new T.BufferAttribute(Float32Array.from(id,j=>d[j]),1))}
// vor federMat aufrufen (die hängt sich hinten an)
export function haarLook(m,kopf,fransen){const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(old)old(s,r);
 s.uniforms.uHK={value:new T.Vector3(kopf.x,kopf.z,fransen?1:0)};
 s.vertexShader='attribute vec3 htan;attribute float hrand;varying vec3 vHT,vHR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHR=vec3(position.x,position.z,hrand);').replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
 {vec3 ht=htan;
 #ifdef USE_SKINNING
 ht=(skinMatrix*vec4(ht,0.)).xyz;
 #endif
 vHT=normalMatrix*ht;}`);
 s.fragmentShader=`uniform vec3 uHK;varying vec3 vHT,vHR;float hStr=.5;
 // feine Strähnen rund um den Kopf (n ganze Zahl je Umlauf: keine Naht)
 float hN(float a,float n){float x=a*n,i=floor(x),f=fract(x),h=fract(sin(mod(i,n)*127.1+n)*43758.5),k=fract(sin(mod(i+1.,n)*127.1+n)*43758.5);return mix(h,k,f*f*(3.-2.*f));}\n`+s.fragmentShader
 // Strähnen aus dem Bild deutlicher: dunkle Tiefen, helle einzelne Haare
 .replace('#include <map_fragment>',`{vec4 tx=texture2D(map,vMapUv);hStr=sqrt(dot(tx.rgb,vec3(.333)));float an=atan(vHR.x-uHK.x,vHR.y-uHK.y)/6.2831853,f1=hN(an,190.),f2=hN(an,430.),fs=f1*.6+f2*.4;hStr=clamp(hStr+(fs-.5)*.35,0.,1.);
 diffuseColor.rgb*=mix(.22,1.3,smoothstep(.08,.95,hStr));diffuseColor.a*=tx.a;
 diffuseColor.a*=1.-uHK.z*(1.-smoothstep(0.,.0065,vHR.z))*smoothstep(.48,.72,hN(an,330.)*.65+f2*.35)*.65;}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 #ifdef USE_COLOR_ALPHA
 if(vColor.a<.99){float an=atan(vHR.x-uHK.x,vHR.y-uHK.y)/6.2831853;diffuseColor.a=step(.03+.94*(hN(an,240.)*.6+hN(an,520.)*.4),vColor.a)*step(.3,diffuseColor.a/max(vColor.a,.01));}
 #endif`)
 .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 #if NUM_DIR_LIGHTS>0
 {vec3 V=normalize(vViewPosition),Tg=normalize(vHT-normal*dot(vHT,normal)+vec3(1e-4));float ru=hStr-.55;
  vec3 T1=normalize(Tg+normal*(.08+ru*.55)),T2=normalize(Tg+normal*(-.18+ru*.8));vec3 ton=diffuse*.9+.025;
  for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 L=directionalLights[i].direction,Hv=normalize(L+V);float a=dot(T1,Hv),b=dot(T2,Hv),li=clamp(dot(normal,L)*.7+.3,0.,1.);
   float s1=pow(max(0.,1.-a*a),60.),s2=pow(max(0.,1.-b*b),14.);
   reflectedLight.directSpecular+=directionalLights[i].color*li*(.2+.8*hStr*hStr)*(s1*.035+s2*ton*.16);}}
 #endif`)}}
