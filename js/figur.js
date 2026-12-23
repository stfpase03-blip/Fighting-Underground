import{adern}from'./adern.js';
// Figuren: laedt Koerper, Haut, Haare und Kleidung und bewegt das Skelett
import * as T from '../lib/three.module.js';
import{Feder,federMat,kugeln,haarFedern,stoffFedern}from'./feder.js';import{frisurTex}from'./frisur.js';import{HAUT,bartGrenze,bartHaare,haarMat,fellNetz,fellLook}from'./bart.js';import{haarLook,haarRichtung,haarRand}from'./haarlook.js';import{stoffMat,stoffBild}from'./stoffe.js';
const tl=new T.TextureLoader();
export const tex=(u,srgb=true,rep=false)=>new Promise((ok,no)=>tl.load(u,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;ok(t)},undefined,()=>no(Error(u))));
// Datei mit Beschreibung und Messdaten (Base64)
export const pack=async n=>{const r=await fetch(`a/${n}.daten.json`);if(!r.ok)throw Error(n);const j=await r.json(),s=atob(j.daten),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return[j.info,b.buffer]};
const ARR={float32:Float32Array,int8:Int8Array,uint8:Uint8Array,uint16:Uint16Array};

// Schwellung: die Haut woelbt sich an den Trefferstellen nach aussen (gilt auch fuer Brauen und Wimpern)
const SWV=n=>`uniform vec4 uSw[${n}];varying float vSw;\n`;
const swVert=(s,n)=>{s.vertexShader=SWV(n)+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 float swS=0.;vec3 swG=vec3(0.);for(int i=0;i<${n};i++){vec3 d=position-uSw[i].xyz;float e=uSw[i].w*exp(-dot(d,d)*1600.);swS+=e;swG-=e*3200.*d;}
 float swK=exp(-swS/.009);swS=.009*(1.-swK);swG*=swK;
 vec3 swN=objectNormal;objectNormal=normalize(objectNormal-(swG-objectNormal*dot(objectNormal,swG)));vSw=swS;`).replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=swN*swS;')};
export function swell(m,u){m.onBeforeCompile=s=>{s.uniforms.uSw=u.uSw;swVert(s,u.uSw.value.length);s.fragmentShader='varying float vSw;\n'+s.fragmentShader}}
export const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;
// Kopfhaut unter den Haaren in Haarfarbe (keine hellen Löcher zwischen den Strähnen): Maske im Körper-UV
function kopfhaut(f,b,hc){f.skin.userData.u.uHairC.value.set(hc)}
// Haut: Licht dringt ein wenig ein und faerbt die Schattengrenze rot. Dazu Flecken, Wunden und Blut aus der Wundenschicht
export function skinMat(o){
 const m=new T.MeshStandardMaterial(o);m.userData.u={uSweat:{value:.25},uVene:{value:0},uMk:{value:0},uFl:{value:0},uDmg:{value:blank},uDm2:{value:blank},uZeit:{value:0},uTone:{value:new T.Vector3(1,1,1)},uTat:{value:blank},uBartK:{value:new T.Vector2()},uBartC:{value:new T.Color('#3d271c')},uHairC:{value:new T.Color()},uSw:{value:Array.from({length:8},()=>new T.Vector4(0,-9,0,0))}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u);swVert(s,8);s.vertexShader='attribute float scalp,kante;varying float vSc,vKn;attribute vec4 vene;varying vec4 vAd;attribute vec3 mk;varying vec3 vMk;\n'+HAUT.vKopf+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSc=scalp;vKn=kante;vAd=vene;vMk=mk;'+HAUT.vMain);
  s.fragmentShader=`uniform float uSweat,uFl,uZeit,uVene,uMk;varying vec3 vMk;float gLp=0.;varying vec4 vAd;
// Adern: ein paar geschlängelte Längsadern je Körperteil, mit Nebenästen; a = 0..1 (Querschnitt der Ader)
float ader(){float r=length(vAd.xy);if(uVene<=0.||vAd.w<=0.||r<.008)return 0.;float a=atan(vAd.y,vAd.x),t=vAd.z,h=0.,px=length(fwidth(vAd.xy))+fwidth(vAd.z);
 for(int i=0;i<8;i++){float k=float(i),ast=step(3.5,k),m=a-(k*1.5708+ast*.8)-(.45+.3*ast)*sin(t*(19.+9.*ast)+k*2.1)-.2*sin(t*61.+k*4.7)-.08*sin(t*157.+k);
  m=abs(mod(m+3.14159,6.28318)-3.14159)*r;float da=smoothstep(-.6+1.05*ast,.35+.55*ast,sin(t*(13.+8.*ast)+k*5.3)),w=(.0042-.0018*ast)*(.6+.4*da);
  h=max(h,exp(-m*m/(w*w))*da*(1.-.35*ast));}
 return h*vAd.w*uVene*clamp(2.2-px/.0035,0.,1.);}
uniform sampler2D uDmg,uDm2,uTat;float wH(vec2 p){vec4 t=texture(uDmg,p);return smoothstep(.12,.7,t.a)*.00032-smoothstep(.5,1.,t.b)*.0006+smoothstep(.1,.45,t.b)*(1.-smoothstep(.5,.8,t.b))*.00022;}
${HAUT.fKopf}float wn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.23)),dot(i+vec2(1,0),vec2(12.99,78.23)),dot(i+vec2(0,1),vec2(12.99,78.23)),dot(i+vec2(1,1),vec2(12.99,78.23))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
uniform vec3 uTone,uHairC;varying float vSc,vKn;float gSc=0.;uniform vec2 uBartK;varying float vSw;vec3 tonF(vec3 c,vec3 t){float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(1.06,.98,.93),clamp(1.-t.g,0.,1.)*.75);return c*pow(t,vec3(2.2));}
vec3 pnA(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=normalize(dFdx(sp)),sy=normalize(dFdy(sp)),r1=cross(sy,sn),r2=cross(sn,sx);float de=dot(sx,r1)*fd;vec3 v_=abs(de)*sn-sign(de)*(dH.x*r1+dH.y*r2);return dot(v_,v_)>1e-20?normalize(v_):sn;}
vec3 pnB(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,sn),r2=cross(sn,sx);float de=dot(sx,r1)*fd;vec3 v_=abs(de)*sn-sign(de)*(dH.x*r1+dH.y*r2);return dot(v_,v_)>1e-20?normalize(v_):sn;}
`+s.fragmentShader
   .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
    'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n float rawL=dot(geometryNormal,directLight.direction);reflectedLight.directDiffuse += directLight.color*vec3(.42,.13,.07)*max(0.,clamp((rawL+.45)/1.45,0.,1.)-max(rawL,0.))*BRDF_Lambert(material.diffuseColor)*(1.-gSc);'))
   .replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor.rgb=tonF(diffuseColor.rgb,uTone);float gAd=ader();diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.83,.94),gAd*.85);
 if(uMk>0.){gLp=clamp(vMk.z*4.-3.,0.,1.)*(1.-smoothstep(.85,1.15,length((vMapUv-vec2(.91,.4831))/vec2(.0156,.023))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.1,.1)*uTone*uTone+dot(diffuseColor.rgb,vec3(.3,.5,.2))*vec3(.55,.3,.3),gLp*.8);diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.54,.52),min(1.,vMk.x)*.75);diffuseColor.rgb*=mix(vec3(1.),vec3(1.03,.82,.82),min(1.,vMk.y)*.6);}${HAUT.fMain}{float sc=clamp(vSc,0.,1.)*(1.-smoothstep(0.,.002,vKn));gSc=sc;if(sc>.01){float hs=fract(sin(dot(floor(vMapUv*vec2(2600.,900.)),vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb=mix(diffuseColor.rgb,uHairC*(.4+.45*hs),min(1.,sc*1.08));}}diffuseColor.rgb*=1.-texture(uTat,vMapUv).rgb*.94;vec4 dm=texture(uDmg,vMapUv);vec4 d2=texture(uDm2,vMapUv);float swl=clamp(vSw*90.,0.,1.),br=dm.r,cu=dm.b,th=smoothstep(.1,.95,dm.a),bd=smoothstep(.1,.3,dm.a),cc=smoothstep(.6,.85,cu),dry=(1.-exp(-max(uZeit-d2.r*1000.-4.,0.)/38.))*step(.0015,d2.r)*(1.-.45*th),wn=wn2(vMapUv*1500.);
 diffuseColor.rgb*=mix(vec3(1.),vec3(1.04,.8,.78),swl*.4);
 // Bluterguss: erst rot, dann blauviolett; Schürfung nässt rot; Wunde: tiefes Fleisch mit hellerem Rand; Blut: dünn durchscheinend, dick dunkel, trocken braun
 float dkl=clamp(1.-uTone.g,0.,1.);diffuseColor.rgb*=mix(vec3(1.),vec3(.94,.55,.52),smoothstep(0.,.8,br));diffuseColor.rgb+=dkl*smoothstep(0.,.8,br)*vec3(.11,.004,.01);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.33,.52),smoothstep(.05,.9,d2.b)*.95);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.02,.05),dkl*smoothstep(.1,.85,d2.b)*.62);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.95,.3,.24)+vec3(.02,.0,.0),smoothstep(.08,.8,d2.g)*.85);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.95,.45,.42),smoothstep(.04,.5,cu));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.2,.02,.016),vec3(.075,.004,.003),smoothstep(.75,1.,cu))*(.7+.6*wn),cc);
 {vec3 dn=diffuseColor.rgb*mix(vec3(.5,.05,.035),vec3(.36,.12,.075),dry),dk=mix(vec3(.062,.0016,.0014)+dkl*vec3(.05,.0012,.001),vec3(.034,.007,.005),dry);dn+=dkl*(1.-dry)*vec3(.075,.002,.002);diffuseColor.rgb=mix(diffuseColor.rgb,mix(dn,dk,clamp(th*1.25+(dry*wn-.3)*.25,0.,1.)),bd);}
 float drt=smoothstep(.04,.5,dm.g);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.3+vec3(.035,.026,.018),drt*.85);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(mix(roughnessFactor,roughnessFactor*.68,uSweat),.34,1.);roughnessFactor=mix(roughnessFactor,.8,gSc*.9);roughnessFactor=mix(roughnessFactor,.34,gLp*.8);roughnessFactor=mix(roughnessFactor,roughnessFactor*.85,swl);roughnessFactor=mix(roughnessFactor,mix(mix(.2,.68,dry),.42,cc),max(bd,cc));roughnessFactor=mix(roughnessFactor,.42,smoothstep(.1,.7,d2.g)*(1.-bd));roughnessFactor=mix(roughnessFactor,1.,texture(uDmg,vMapUv).g*.6);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(uVene>0.){float ha=gAd*.0024;normal=pnB(-vViewPosition,normal,vec2(dFdx(ha),dFdy(ha)),faceDirection);}\n if(max(dm.a,cu)>.03){vec2 gx=dFdx(vMapUv),gy=dFdy(vMapUv);float h0=wH(vMapUv),mm=max(length(gx),length(gy))*1024.,fk=clamp(1.6-mm*.35,0.,1.);if(fk>0.){vec2 kx=gx*max(1.,1./max(length(gx)*1024.,1e-3)),ky=gy*max(1.,1./max(length(gy)*1024.,1e-3));float sx=length(gx)/max(length(kx),1e-7),sy=length(gy)/max(length(ky),1e-7);normal=pnB(-vViewPosition,normal,vec2((wH(vMapUv+kx)-h0)*sx,(wH(vMapUv+ky)-h0)*sy)*fk,faceDirection);}}\n {vec3 nw_=fwidth(normal);roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+min(.3,dot(nw_,nw_)*.6)));}')};
 return m}

const FI=['thumb','index','middle','ring','pinky'];
const TX={};const ctex=(u,srgb=true,rep=false)=>TX[u]||(TX[u]=tex(u,srgb,rep));
// Stoffe: je Kleidungsstueck eigenes Muster, Bund, Saum, Naehte (aux = Abstand zum oberen / unteren Rand in Metern)
export const KM={boxer:0,mma:1,jogger:2,leggings:2,fshort:0,jeans:3,gihose:4,gijacke:4,bh:5,tank:5,shirt:5,hoodie:6,kapuze:6,leder:7,kragen:7,schuhe:8,bandage:9,handschuh:10,guertel:11,gende:11,tjacke:14,bikini:5,bband:5,bhband:5,slip:5,tanga:5};
// Falten: wie stark (enge Teile fast keine), am Saum, an Knie/Ellbogen und am Bund mehr
const FAL={leggings:.1,fshort:.1,bh:.15,bikini:.1,slip:.1,tanga:.1,bband:0,bhband:0,tank:.35,mma:.45,boxer:.8,shirt:.9,jeans:.8,jogger:1.1,gihose:1.2,gijacke:1.1,hoodie:1.1,leder:.8,kapuze:.12,kragen:.3,schuhe:.5,handschuh:.4,bandage:0,guertel:0,gende:0};
const RO=[.72,.92,.97,.96,.98,.97,.98,.76,.82,.98,.76,.94,.22,.3,.97];
// Stoff-Glanz (Sheen): weicher Schimmer an den Kanten wie bei echten Fasern; Leder, Schuhe, Handschuhe ohne
const SHEEN=[.08,.025,.035,.025,.035,.025,.04,0,0,.025,0,.025,0,0,.035];
// Blut, Schmutz und Risse im Stoff (auch in stoffe.js)
export const BLUT_ST=` {const float e=.006;vec4 d0=texture(uDmg,vBu),d1=texture(uDmg,vBu+vec2(e,0.)),d2=texture(uDmg,vBu-vec2(e,0.)),d3=texture(uDmg,vBu+vec2(0.,e)),d4=texture(uDmg,vBu-vec2(0.,e));vec4 dx=max(max(d1,d2),max(d3,d4));
  float gn=n3(vB*420.),tn=n3(vB*140.)*.7+n3(vB*400.)*.3;
  float ba=(d0.a*2.+d1.a+d2.a+d3.a+d4.a)/6.,zt=max(texture(uDm2,vBu).r,max(texture(uDm2,vBu+vec2(e,0.)).r,texture(uDm2,vBu-vec2(e,0.)).r)),soak=smoothstep(.05,.42,ba*(.7+.6*gn)),dry=(1.-exp(-max(uZeit-zt*1000.-3.,0.)/40.))*step(.0015,zt),rd=soak*(1.-smoothstep(.5,.95,soak));
  col=mix(col,mix(col*vec3(.24,.018,.014)+vec3(.05,.002,.0015),col*vec3(.17,.045,.03)+vec3(.03,.006,.004),dry)*(1.-.3*rd),soak*.97);
  float dr=smoothstep(.04,.45,max(d0.g,.6*dx.g)*(.6+.7*gn));col=mix(col,col*.12+vec3(.045,.034,.024),dr*.92);rM*=mix(1.,mix(.42,.95,dry),soak*(1.-dr))*mix(1.,1.35,dr);
  float tr=(max(d0.b,.85*dx.b)*1.2+pow(d0.r,3.)*.35)*(.5+tn),hole=smoothstep(.6,.64,tr),fray=smoothstep(.45,.6,tr)-hole;
  col=mix(col,col*1.3+.06,fray*.7);hh+=fray*.5*sin(vB.x*3000.+vB.y*2000.);
  if(hole>.5){if(!gl_FrontFacing)discard;vec3 sk=tonF(texture(uSkin,vBu).rgb,uTone)*(1.-texture(uTat,vBu).rgb*.9);sk=mix(sk,sk*vec3(.55,.06,.05),smoothstep(.1,.5,d0.a));sk=mix(sk,vec3(.07,.003,.003),smoothstep(.55,.85,d0.b));col=sk;rM=.55;hh=0.;}}`;
export function kleidMat(key,c,c2,fab,fal,su){
 const k=KM[key],sh=SHEEN[k],m=new(sh?T.MeshPhysicalMaterial:T.MeshStandardMaterial)({color:c,normalMap:fal,normalScale:new T.Vector2(.55,.55),roughnessMap:fab,roughness:RO[k],envMapIntensity:k==12?.8:.32,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});if(sh){m.sheen=sh;m.sheenRoughness=.95;m.sheenColor=new T.Color(c).lerp(new T.Color(1,1,1),.1)}m.defines={USE_UV:''};if(k==12)m.metalness=.85;
 const u={uC2:{value:new T.Color(c2)},uK:{value:k},uFa:{value:FAL[key]??1},uKn:{value:[0,1,2,3,4].includes(k)&&key!='gijacke'?.44:.29},uDmg:su?su.uDmg:{value:blank},uDm2:su?su.uDm2:{value:blank},uZeit:su?su.uZeit:{value:0},uTat:su?su.uTat:{value:blank},uTone:su?su.uTone:{value:new T.Vector3(1,1,1)},uSkin:{value:su?su.map:blank}};m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec2 aux,buv;varying vec2 vU,vA,vBu,vCS;varying vec3 vB;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvU=uv;vA=aux;vB=position;vBu=buv;vCS=vec2(cos(uv.x*6.2832),sin(uv.x*6.2832));');
  s.fragmentShader=`uniform vec3 uC2,uTone;uniform int uK;uniform float uFa,uKn,uZeit;uniform sampler2D uDm2,uDmg,uTat,uSkin;varying vec2 vU,vA,vBu,vCS;varying vec3 vB;vec3 tonF(vec3 c,vec3 t){float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(1.06,.98,.93),clamp(1.-t.g,0.,1.)*.75);return c*pow(t,vec3(2.2));}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 pnA(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=normalize(dFdx(sp)),sy=normalize(dFdy(sp)),r1=cross(sy,sn),r2=cross(sn,sx);float de=dot(sx,r1)*fd;vec3 v_=abs(de)*sn-sign(de)*(dH.x*r1+dH.y*r2);return dot(v_,v_)>1e-20?normalize(v_):sn;}
float bnd(float d,float w){float f=fwidth(d)+1e-4;return smoothstep(w+f,w-f,d);}
float lin(float d,float w){float f=fwidth(d)+1e-4;return smoothstep(w+f,w-f*.5,abs(d));}
float rib(float x,float k){float f=fwidth(x*k)+1e-3;return sin(x*k)*clamp(1.-f*.6,0.,1.);}
`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float rM=1.,hh=0.;vec3 col=diffuseColor.rgb;float top=vA.x,end=vA.y,FA=uFa*(.3+.9*(1.-smoothstep(0.,.14,end))+.9*exp(-pow((vU.y+uKn)/.1,2.))+.4*(1.-smoothstep(0.,.1,top))),out_=normalize(vCS+1e-5).x*sign(-vB.x)*smoothstep(.75,.95,length(vCS)),front=1.-smoothstep(.0,.12,acos(clamp(normalize(vCS+1e-5).y,-1.,1.))/6.2832);
 if(uK==0){float wb=bnd(top,.075),hm=bnd(end,.022),st=smoothstep(.915,.945,out_)*(1.-wb)*smoothstep(.09,.11,abs(vB.x));col=mix(col,uC2,max(max(wb,hm),st));hh=wb*rib(top,700.)*.4+lin(end-.022,.0015)*.5;rM=mix(1.,1.6,wb);}
 else if(uK==1){float wb=bnd(top,.05),pn=smoothstep(.7,.74,out_)*smoothstep(.07,.1,abs(vB.x));col=mix(col,uC2,max(pn,wb));hh=lin(out_-.72,.006)*.6*smoothstep(.07,.1,abs(vB.x))+lin(end-.015,.0012)*.5+wb*rib(top,600.)*.3;}
 else if(uK==2){float cf=bnd(end,.07),wb=bnd(top,.05),st=smoothstep(.965,.975,out_)*smoothstep(.09,.11,abs(vB.x));col=mix(col,uC2,st);col*=mix(1.,.93,max(cf,wb));hh=max(cf,wb)*rib(vU.x,700.)*.5;}
 else if(uK==3){float tw=fract(vU.x*180.+vU.y*320.);float th=smoothstep(.35,.5,tw)*smoothstep(.9,.75,tw);float fl=clamp(1.-max(fwidth(vU.y*320.),fwidth(vU.x*180.))*3.,0.,1.);col*=mix(1.,.78+.35*th,fl);col=mix(col,vec3(.75,.47,.18),max(max(lin(out_-.985,.0025)*step(.0,vU.y-1.),lin(end-.013,.0012)),max(lin(top-.006,.001),lin(top-.036,.001))));hh=th*fl*.25+bnd(top,.042)*.4;}
 else if(uK==4){float wv=sin(vU.x*1400.)*sin(vU.y*900.);col*=1.+wv*.04*clamp(1.-fwidth(vU.y*900.)*.5,0.,1.);float lp=bnd(top,.075);hh=lp*.7+lin(end-.012,.001)*.5+lin(end-.024,.001)*.5+lin(top-.075,.002)*.6;col*=mix(1.,.95,lp);}
 else if(uK==5){float cl=bnd(top,.016);col*=mix(1.,.9,cl);hh=cl*rib(vU.x,900.)*.4+lin(end-.016,.001)*.6;}
 else if(uK==6){float cf=bnd(end,.065);float pk=step(abs(vB.x),.13)*step(.075,end)*step(end,.24)*front;col*=mix(1.,.9,cf);hh=cf*rib(vU.x,800.)*.6+lin(end-.24,.002)*pk*.6+pk*.15;col*=1.-pk*.04;}
 else if(uK==7){float z=lin(fract(vU.x)-.25,.0035)*step(abs(vB.x),.08);col=mix(col,vec3(.55,.53,.5),z);rM=mix(1.,.6,z);float cr=sin(vU.y*140.+sin(vU.x*40.)*2.)*.5+.5;hh=cr*.15+lin(end-.04,.0012)*.5+z*.6;}
 else if(uK==8){float so=smoothstep(.034,.03,vB.y);col=mix(col,uC2,so);rM=mix(1.,1.4,so);hh=lin(vB.y-.034,.0015)*.8+so*rib(vB.x+vB.z,1500.)*.2;}
 else if(uK==9){float w=fract(vU.y*36.+vU.x*1.6),wf=clamp(1.3-fwidth(vU.y*36.+vU.x*1.6)*4.,0.,1.);hh=smoothstep(0.,.15,w)*smoothstep(1.,.85,w);col*=mix(.95,.84+.16*hh,wf);hh*=wf*.6;}
 else if(uK==10){float sp=bnd(end,.04);col=mix(col,uC2,sp);hh=sp*.4+lin(end-.04,.002)*.5;}
 else if(uK==11){hh=lin(fract(vU.x*4.)-.5,.03)*.5;col*=.95+.05*hh;}
 else if(uK==14){float cf=bnd(end,.07),wb=bnd(top,.05),st=smoothstep(.965,.975,out_);col=mix(col,uC2,st);col*=mix(1.,.93,max(cf,wb));hh=max(cf,wb)*rib(vU.x,700.)*.5;float zp=(1.-smoothstep(.0035,.0055,abs(vB.x)))*step(0.,vB.z);col=mix(col,vec3(.6,.58,.55)*(.75+.25*step(.5,fract(vB.y*420.))),zp);rM=mix(rM,.45,zp);hh+=zp*.4;}
 // Reißverschluss (aux -1) und Kordel (aux -2) an Krägen und Kanten
 if(vA.x<-.5){if(vA.x<-1.5){col=uC2*.95;rM=1.1;hh=sin(vB.y*900.+vB.x*700.)*.3;}else{float tz=step(.5,fract((vB.y+vB.x*.3)*420.));col=mix(col*.85,vec3(.62,.6,.56),.75*tz+.15);rM=.45;hh=tz*.5;}}
 // Blut zieht ein, Schmutz, Risse (zeigen die Haut darunter)
${BLUT_ST}
 if(uK!=7&&uK!=8&&uK!=10&&uK!=12){float weave=rib(vU.x,1100.)*rib(vU.y,950.);col*=1.+weave*.035;hh+=weave*.035;}\n if(!gl_FrontFacing){col*=.55;rM*=1.8;}diffuseColor.rgb=col;`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor*rM,uK==12?.12:((uK==7||uK==8||uK==10)?.64:(uK==0?.66:.83)),1.);')
   .replace('#include <normal_fragment_maps>','vec3 nG=normal;\n#include <normal_fragment_maps>\n normal=normalize(mix(nG,normal,clamp(FA,0.,1.)));normal=pnA(-vViewPosition,normal,vec2(dFdx(hh),dFdy(hh))*.9,faceDirection);if(!gl_FrontFacing)normal=normalize(normal+vec3(0.,0.,1.2));')};
 return m}
export class Figur{
 // alte fertige Kaempfer (Datei mit Koerper, Augen, Haar, Hose)
 static async load(k,o){
  const[c,b]=await pack(k),A=n=>{const[a,l,d]=c.a[n];return new ARR[d](b,a,l)},parts={};
  for(const key of['body','eyes','brows','lash','hair','shorts'])if(c.a[key+'.p']){const P={p:A(key+'.p'),n:A(key+'.n'),uv:A(key+'.uv'),ji:A(key+'.ji'),jw:A(key+'.jw'),t:A(key+'.t')};
   if(c.a[key+'.m.'+c.morphs[0]+'.i'])P.mo=c.morphs.map(n=>{const a=new Float32Array(P.p.length),i=A(`${key}.m.${n}.i`),d=A(`${key}.m.${n}.d`);i.forEach((v,q)=>{a[v*3]=d[q*3];a[v*3+1]=d[q*3+1];a[v*3+2]=d[q*3+2]});return a});
   if(key=='shorts'){const n=P.p.length/3,ax=new Float32Array(n*2);for(let i=0;i<n;i++){ax[i*2]=P.uv[i*2+1]*.45;ax[i*2+1]=(1-P.uv[i*2+1])*.45}P.aux=ax;P.kind='boxer';P.c=o.shorts;P.c2=o.shorts2}
   parts[key]=P}
  return Figur.make(c,parts,{...o,skin:k})}
 // Figur aus Teilen: c = Skelett (bones, par, J, T, morphs), parts = Netze
 static async make(c,parts,o){
  const f=new Figur();f.c=c;f.BN=c.bones;f.ix=Object.fromEntries(c.bones.map((n,i)=>[n,i]));f.J=c.J.map(p=>new T.Vector3(...p));
  f.root=new T.Group();f.bones=c.bones.map((n,i)=>{const q=new T.Bone();q.name=n;const p=c.par[i];q.position.copy(f.J[i]);if(p>=0)q.position.sub(f.J[p]);return q});
  c.par.forEach((p,i)=>(p<0?f.root:f.bones[p]).add(f.bones[i]));
  f.leg=f.J[f.ix.calf_l].distanceTo(f.J[f.ix.thigh_l])+f.J[f.ix.foot_l].distanceTo(f.J[f.ix.calf_l]);
  f.hipOff=f.J[f.ix.pelvis].clone().sub(f.J[f.ix.thigh_l].clone().add(f.J[f.ix.thigh_r]).multiplyScalar(.5));
  f.root.updateMatrixWorld(true);f.skel=new T.Skeleton(f.bones);f.m={};
  const mesh=(key,mat,sh=true,P=parts[key])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P.p,3));g.setAttribute('normal',new T.BufferAttribute(P.n,3,P.n instanceof Int8Array));g.setAttribute('uv',new T.BufferAttribute(P.uv,2));if(P.scalp)g.setAttribute('scalp',new T.BufferAttribute(P.scalp,1));if(P.kante)g.setAttribute('kante',new T.BufferAttribute(P.kante,1));if(P.a){const c=new Float32Array(P.a.length*4);for(let i=0;i<P.a.length;i++){c[i*4]=c[i*4+1]=c[i*4+2]=1;c[i*4+3]=P.a[i]}g.setAttribute('color',new T.BufferAttribute(c,4))}g.setAttribute('skinIndex',new T.BufferAttribute(P.ji,4));g.setAttribute('skinWeight',new T.BufferAttribute(P.jw,4,true));g.setIndex(new T.BufferAttribute(P.t,1));
   if(P.aux)g.setAttribute('aux',new T.BufferAttribute(P.aux,2));if(P.buv)g.setAttribute('buv',new T.BufferAttribute(P.buv,2));
   if(P.mo){g.morphTargetsRelative=true;g.morphAttributes.position=P.mo.map(a=>new T.BufferAttribute(a,3))}
   const m=new T.SkinnedMesh(g,mat);m.frustumCulled=false;m.castShadow=sh;m.receiveShadow=true;m.bind(f.skel,new T.Matrix4());m.name=key;f.root.add(m);f.m[key]=m;return m};
  const sk=o.skin||'ben',hs=/^mann[12]$/.test(sk)?'mann0':sk,[d,n,r,eye,brow,lash,hair,fab,fal]=await Promise.all([ctex(`a/${hs}_d.jpg`),ctex(`a/${hs}_n.jpg`,false),ctex(`a/${hs}_r.jpg`,false),ctex(`a/${o.eye}.png`),ctex(`a/${o.brow}.png`),ctex('a/lash.png'),o.hair&&parts.hair?(o.hairTex=='proc'?frisurTex():ctex(`a/${o.hairTex||'hair'}.png`)):null,ctex('a/stoff.png',false,true),ctex('a/falten.jpg',false,true)]);
  fab.repeat.set(12,6);fal.repeat.set(2.5,2);fal.rotation=Math.PI/2;
  f.tAll=parts.body.tAll;f.skin=skinMat({map:d,normalMap:n,roughnessMap:r,roughness:1,normalScale:new T.Vector2(o.relief??1,o.relief??1)});if(o.tone)f.skin.userData.u.uTone.value.set(...o.tone);if(/^mann[12]$/.test(sk)){const u=f.skin.userData.u;u.uBartK.value.set(sk=='mann1'?1:0,sk=='mann2'?1:0);bartFarbe(f,o.bartc??o.hairc)}mesh('body',f.skin);
  function fell(key,B,farbe,fc){const u=f.skin.userData.u,mt=new T.MeshStandardMaterial({roughness:.7,envMapIntensity:.4});mt.color=farbe;swell(mt,u);fellLook(mt,u,fc);const g=mesh(key,mt,false,B).geometry;g.setAttribute('br',new T.BufferAttribute(B.br,3));g.setAttribute('bl',new T.BufferAttribute(B.bl,3))}
  // Bart: Grenze am Kopf, beim Vollbart echte Haare darüber
  if(parts.body.mk){f.m.body.geometry.setAttribute('mk',new T.BufferAttribute(parts.body.mk,3));f.skin.userData.u.uMk.value=1}
  if(o.vene>.01&&f.ix.head!==undefined){f.m.body.geometry.setAttribute('vene',new T.BufferAttribute(adern(parts.body,f.J,f.ix),4));f.skin.userData.u.uVene.value=o.vene}
  const bs=o.bart??(sk=='mann2'?2:1);if(/^mann[12]$/.test(sk)&&f.ix.head!==undefined){const g=f.m.body.geometry,u=f.skin.userData.u;g.setAttribute('bartg',new T.BufferAttribute(bartGrenze(parts.body,f.J,f.ix,!parts.body.scalp,bs),1));
   // Vollbart oder Stoppeln: einzelne Haare
   const hg=bartHaare(parts.body,g.attributes.normal,f.J,f.ix,bs,!parts.body.scalp,o.sparsam),mt=new T.MeshStandardMaterial({roughness:.75,envMapIntensity:.35,vertexColors:true,side:T.DoubleSide});mt.color=u.uBartC.value;swell(mt,u);haarMat(mt,u);
   const bm2=new T.SkinnedMesh(hg,mt);bm2.frustumCulled=false;bm2.receiveShadow=true;bm2.bind(f.skel,new T.Matrix4());bm2.name='bart';f.root.add(bm2);f.m.bart=bm2}
  // kurze Kopfhaare (Buzz, Fade, Seiten) als Fell
  // Vollbart: weiche, dichte Unterschicht füllt die Lücken zwischen den Haaren
  if(sk=='mann2'&&f.m.bart&&bs!=7&&!o.sparsam){const g=f.m.body.geometry,w=g.attributes.bartg.array,uv=parts.body.uv,m=Float32Array.from(w,(v,i)=>.72*Math.min(1,Math.max(0,(v-.9)/.1))*Math.min(1,Math.max(0,(Math.hypot((uv[i*2]-.91)/.0156,(uv[i*2+1]-.4831)/.023)-1.15)/.5))),u=f.skin.userData.u;
   fell('flaum',fellNetz(parts.body,g.attributes.normal,m,i=>.0042*m[i],()=>.5),u.uBartC.value,u.uBartC)}
  if(o.fell&&parts.body.scalp&&parts.body.jw)fell('kurz',fellNetz(parts.body,f.m.body.geometry.attributes.normal,parts.body.scalp,()=>o.fell,()=>.5,parts.body.kante),f.skin.userData.u.uHairC.value);if(parts.body.scalp)kopfhaut(f,parts.body,o.hairc);
  mesh('eyes',new T.MeshStandardMaterial({map:eye,roughness:.12,envMapIntensity:1.3}),false);
  const bm=mesh('brows',new T.MeshStandardMaterial({map:brow,color:o.hairc,transparent:true,opacity:1.35,vertexColors:o.hairTex=='proc',depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}),false);swell(bm.material,f.skin.userData.u);
  swell(mesh('lash',new T.MeshStandardMaterial({map:lash,color:0x0a0706,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide}),false).material,f.skin.userData.u);
  if(hair){const hm=mesh('hair',new T.MeshStandardMaterial({map:hair,bumpMap:hair,bumpScale:3,color:o.hairc,alphaTest:.42,alphaToCoverage:true,opacity:1.25,vertexColors:o.hairTex=='proc',roughness:.8,envMapIntensity:.35,side:T.DoubleSide})),h2=new T.SkinnedMesh(hm.geometry,new T.MeshStandardMaterial({map:hair,color:o.hairc,transparent:true,depthWrite:false,roughness:.8,envMapIntensity:.3,side:T.DoubleSide}));swell(hm.material,f.skin.userData.u);swell(h2.material,f.skin.userData.u);{const kp=f.J[f.ix.head],fr=o.hairTex!='proc';haarRichtung(hm.geometry,kp);if(fr)haarRand(hm.geometry);haarLook(hm.material,kp,fr);haarLook(h2.material,kp,fr)}f.h2=h2;h2.frustumCulled=false;h2.bind(f.skel,new T.Matrix4());h2.renderOrder=2;h2.visible=!o.sparsam;f.root.add(h2)}
  // Kleidung
  for(const key in parts){const P=parts[key];if(!P.kind)continue;const su={...f.skin.userData.u,map:d},mt=P.stoff?stoffMat(P,await ctex(`a/stoff_${stoffBild(P.stoff)}.jpg`,false,true),su):kleidMat(P.kind,P.c,P.c2||P.c,fab,fal,su);mesh(key,mt);if((o.sparsam||matchMedia('(pointer:coarse)').matches)&&mt.sheen)mt.sheen=0;// Gegnergruppen und Handy: ohne Samtglanz (rechnet jede Lampe doppelt, sieht man nicht)
   if(!f.cloth)f.cloth=mt}
  // Gegnergruppen: Haare und Schuhe werfen keinen eigenen Schatten (spart einen ganzen Zeichen-Durchgang)
  if(o.sparsam)for(const k of['hair','kurz','flaum','schuhe'])if(f.m[k])f.m[k].castShadow=false;
  for(const k of['eyes','brows','lash','bart','flaum'])if(f.m[k])f.m[k].castShadow=false// Bart-Schatten sieht man nicht;// winzig, im Kopf: kein Schatten-Durchgang nötig
  // Federn: lange Haare und lockerer Stoff schwingen nach
  if(parts.body.jw&&f.ix.head!==undefined&&!o.alt){const S=(c.jig||[]).map(s=>({...s})),nj=S.length,fe={};
   // je Teil: Liste [Feder, Gewichte je Punkt, Stoff?]
   const put=(key,r,st)=>{if(!r)return;const n=r.fw.length/4;for(let k=0;k<4;k++)if(r.ix[k]>=0){const w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=r.fw[i*4+k];(fe[key]||(fe[key]=[])).push([r.ix[k],w,st])}};
   for(const key in parts){const P=parts[key];if(P.jg)P.jg.forEach((w,j)=>(fe[key]||(fe[key]=[])).push([j,w,0]))}
   if(f.m.hair)put('hair',haarFedern(parts.hair.p,f.J,f.ix,S,parts.hair.lo),0);
   for(const key in parts){const P=parts[key];if(!P.kind||!P.aux)continue;put(key,stoffFedern(key,P.p,P.aux,P.uv,f.J,f.ix,S),key=='gende'||key=='kapuze'?0:1)}
   f.feder=new Feder(f,S,S.some(s=>s.hit)?kugeln(parts.body.p,parts.body.ji,parts.body.jw,f.J,f.ix,c.par):[]);
   for(const key in fe){const L=fe[key].map(e=>[...e,e[1].reduce((a,b)=>a+b,0)]).filter(e=>e[3]>.5).sort((a,b)=>b[3]-a[3]).slice(0,4);if(!L.length||!f.m[key])continue;
    const n=L[0][1].length,fw=new Float32Array(n*4),ix=[-1,-1,-1,-1],fl=[0,0,0,0];L.forEach(([j,w,st],k)=>{ix[k]=j;fl[k]=st;for(let i=0;i<n;i++)fw[i*4+k]=w[i]});
    f.m[key].geometry.setAttribute('fw',new T.BufferAttribute(fw,4));const u=f.feder.use(f.m[key].material,ix,fl);if(key=='hair'&&f.h2)federMat(f.h2.material,u)}
   if(f.m.hair)f.feder.kollision([f.m.hair.material,f.h2&&f.h2.material].filter(Boolean),parts.hair.p)}
  // Faust: Finger einrollen
  for(const s of['_l','_r']){const P=n=>f.J[f.ix[n+s]],pn=new T.Vector3().crossVectors(P('index_01').clone().sub(P('hand')),P('pinky_01').clone().sub(P('hand'))).normalize();if(s=='_l')pn.negate();
   for(const n of FI){const a=P(n+'_01'),b=P(n+'_02');const d1=b.clone().sub(a).normalize();let ax=new T.Vector3().crossVectors(d1,pn).normalize();
    const A_=n=='thumb'?[24,38,62]:[78,94,58];if(n=='thumb'){ax=new T.Vector3().crossVectors(d1,P('ring_01').clone().sub(a)).normalize()}
    [1,2,3].forEach(i=>f.bones[f.ix[n+'_0'+i+s]].quaternion.setFromAxisAngle(ax,A_[i-1]*Math.PI/180))}}
  f.q=Array.from({length:22},()=>new T.Quaternion());f.p=new T.Vector3(0,1,0);f.mo=Object.fromEntries(c.morphs.map(m=>[m,0]));f.mo.blink=0;f.zu=[0,0];f.o=o;return f}
 dispose(){this.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();if(o.skeleton)o.skeleton.dispose()}});if(this.tatRT)this.tatRT.dispose();this.root.removeFromParent()}
 apply(){for(let i=0;i<22;i++)this.bones[i].quaternion.copy(this.q[i]);
  this.bones[0].position.copy(this.hipOff).applyQuaternion(this.q[0]).add(this.p);
  for(const k of['body','brows','lash'])this.c.morphs.forEach((m,i)=>{this.m[k].morphTargetInfluences[i]=this.mo[m]})}
}
// Bewegungen: Drehungen je Knochen, 60 Bilder je Sekunde
const qa=new T.Quaternion(),qb=new T.Quaternion();
export async function loadClips(n='clips'){const[j,b]=await pack(n),C={};
 for(const c of j){C[c.name]={...c,T:(c.n-1)/60,Q:new Int16Array(b,c.o,c.n*88),P:new Float32Array(b,c.po,c.n*3)}}return C}
export function sample(c,t,q,p,loop){let x=t*60;if(loop)x=((x%c.n)+c.n)%c.n;else x=Math.max(0,Math.min(c.n-1.0001,x));const i=Math.floor(x),j=loop?(i+1)%c.n:Math.min(c.n-1,i+1),w=x-i,Q=c.Q;
 for(let k=0;k<22;k++){const a=i*88+k*4,b=j*88+k*4;qa.set(Q[a]/32767,Q[a+1]/32767,Q[a+2]/32767,Q[a+3]/32767);qb.set(Q[b]/32767,Q[b+1]/32767,Q[b+2]/32767,Q[b+3]/32767);q[k].copy(qa).slerp(qb,w).normalize()}
 const a=i*3,b=j*3,P=c.P;if(loop&&j<i)p.set(P[a],P[a+1],P[a+2]);else p.set(P[a]+(P[b]-P[a])*w,P[a+1]+(P[b+1]-P[a+1])*w,P[a+2]+(P[b+2]-P[a+2])*w);return p}

// Bartfarbe (null = wie die Kopfhaare)
export function bartFarbe(f,c){const u=f.skin&&f.skin.userData.u;if(u&&u.uBartC)u.uBartC.value.set(c??'#3d271c')}
