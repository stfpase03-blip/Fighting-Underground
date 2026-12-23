// Stoffe: echte fotografierte Gewebe (Poly Haven, CC0; a/stoff_*.jpg: R,G = Struktur, B = Helligkeit) plus Nähte, Bündchen, Taschen je Teil.
// Die Struktur liegt in Metern auf dem Ruhe-Körper (drei Richtungen gemischt): überall gleich fein, keine verzerrten Muster.
import * as T from '../lib/three.module.js';import{BLUT_ST,blank}from'./figur.js';
// tl Kachel (m), ns Strukturstärke, al Helligkeit des Gewebes, ro Rauheit, sh weicher Schimmer
const STOFF={jersey:{tl:.2,ns:1.5,al:1,ro:.92,sh:.05},melange:{tl:.27,ns:1,al:.9,ro:.95,sh:.06},fleece:{tl:.2,ns:.9,al:.5,ro:.96,sh:.07},denim:{tl:.2,ns:2,al:1.25,ro:.95,sh:.02},leder:{tl:.3,ns:.8,al:.8,ro:.5,sh:0},glatt:{tl:.36,ns:.45,al:.35,ro:.4,sh:0,b:'leder'},wildleder:{tl:.3,ns:.55,al:.45,ro:.68,sh:0,b:'leder'},satin:{tl:.26,ns:1.2,al:.8,ro:.82,sh:.04},popeline:{tl:.2,ns:1.5,al:.95,ro:.93,sh:.03},gi:{tl:.14,ns:.75,al:1,ro:.93,sh:.03},twill:{tl:.18,ns:1.6,al:1.05,ro:.94,sh:.02}};
// h* Hals- bzw. Bund-Band: b Breite, r Rippen, c Anteil Zweitfarbe; e* dasselbe am Saum; n Steppnaht (Abstand zum Saum), s Streifen (halbe Breite, m), a Sonderteile
const LOOK={tank:{hb:.011,eb:.011,sn:.4},bh:{hb:.012,eb:.028,er:.35},shirt:{hb:.019,hr:1,n:.019,sn:.5},langarm:{hb:.017,hr:1,eb:.032,er:1,sn:.5},hoodie:{hb:.02,hr:.6,eb:.058,er:1,sn:.6,a:1},
 tjacke:{hb:.04,hr:.5,eb:.052,er:1,sn:.4,s:.011,a:2},leder:{hb:.028,n:.024,sn:1,a:3},weste:{hb:.02,n:.012,sn:1,a:3},gi:{hb:.042,n:.024,sn:.8,a:4},robe:{hb:.034,hc:1,eb:.042,ec:1,sn:.4},rock:{eb:.042,ec:1},
 boxer:{hb:.046,hr:.8,hc:1,eb:.014,ec:1,sn:.3,s:.012},mma:{hb:.05,n:.016,sn:1,a:5},muay:{hb:.075,hr:1,hc:1,eb:.02,ec:1,sn:.3,s:.014},bball:{hb:.042,hr:.8,n:.016,sn:.3,s:.017,a:11},fshort:{hb:.034,er:.3,n:.01},leggings:{hb:.05,n:.012,sn:.6},
 jogger:{hb:.045,hr:.9,eb:.056,er:1,sn:.6,a:6},cargo:{hb:.04,n:.016,sn:1,a:7},jeans:{hb:.036,n:.014,sn:1,a:8},gihose:{hb:.045,hr:.5,n:.022,sn:.7},kapuze:{n:.02,a:12},schuhe:{a:20},faust:{a:21},stulpe:{a:22},bandage:{a:23},guertel:{a:9}};
export const stoffName=P=>P.stoff;
// Zufallsmuster aus einem kleinen Bild statt je Bildpunkt ausgerechnet (8 Rechnungen -> 1 Bildzugriff; fürs Handy).
// Grün = Rot um (37,17) verschoben: so liegen zwei Schichten in einem Zugriff.
const RN=(()=>{const N=256,d=new Uint8Array(N*N*4),r=new Uint8Array(N*N);let s=1;for(let i=0;i<N*N;i++){s=(s*48271)%2147483647;r[i]=s>>>9&255}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;d[i*4]=r[i];d[i*4+1]=r[((y-17)&255)*N+((x-37)&255)];d[i*4+3]=255}
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const fz=v=>Number(v).toFixed(6);
export function stoffMat(P,tex,su){const F=STOFF[P.stoff],L=LOOK[P.look]||{},phys=F.sh>0,m=new(phys?T.MeshPhysicalMaterial:T.MeshStandardMaterial)({color:P.c,roughness:F.ro,envMapIntensity:['leder','glatt'].includes(P.stoff)?.7:P.ob?.34:.16,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 if(phys){m.sheen=F.sh*2;m.sheenRoughness=.8;m.sheenColor=new T.Color(P.c).lerp(new T.Color(1,1,1),.25)}
 // Werte je Kleidungsart fest im Programm: die Grafikkarte wirft alles weg, was dieses Teil nicht braucht
 const v4=(...a)=>'vec4('+a.map(fz).join(',')+')',fest=`const vec4 uF=${v4(F.tl,F.ns,F.al,L.s||0)},uH=${v4(L.hb||0,L.hr||0,L.hc||0,L.sn||0)},uE=${v4(L.eb||0,L.er||0,L.ec||0,L.n||0)};const int uA=${L.a||0};const float uFa=${fz(P.falten||0)};`;
 const M=P.mass||{},u={uSt:{value:tex},uRn:{value:RN},uM:{value:new T.Vector4(M.PY||1,M.CR||.9,M.bund||1,M.brust||1.3)},uC2:{value:new T.Color(P.c2)},uDmg:su.uDmg,uDm2:su.uDm2,uZeit:su.uZeit,uTat:su.uTat,uTone:su.uTone,uSkin:{value:su.map||blank}};m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec2 aux,buv;varying vec2 vA,vBu,vCS,vUv2;varying vec3 vB,vRn;varying float vArm;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvA=aux;vUv2=uv;vB=position;vBu=buv;vRn=normal;vArm=uv.y;vCS=vec2(cos(uv.x*6.28318),sin(uv.x*6.28318));').replace('#include <common>','#include <common>\n#ifndef USE_UV\n#endif');
  s.fragmentShader=`uniform vec3 uC2,uTone;uniform vec4 uM;${fest}uniform float uZeit;uniform sampler2D uSt,uRn,uDmg,uDm2,uTat,uSkin;varying vec2 vA,vBu,vCS,vUv2;varying vec3 vB,vRn;varying float vArm;vec3 gG;
vec3 tonF(vec3 c,vec3 t){float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(1.06,.98,.93),clamp(1.-t.g,0.,1.)*.75);return c*pow(t,vec3(2.2));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 r=textureLod(uRn,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).yx;return mix(r.x,r.y,f.z);}
vec3 pnB(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,sn),r2=cross(sn,sx);float de=dot(sx,r1)*fd;vec3 v_=abs(de)*sn-sign(de)*(dH.x*r1+dH.y*r2);return dot(v_,v_)>1e-20?normalize(v_):sn;}
float bnd(float d,float w){float f=fwidth(d)+1e-5;return smoothstep(w+f,w-f,d);}
float lin(float d,float w){float f=fwidth(d)+1e-5;return smoothstep(w+f,w-f*.3,abs(d))*min(1.,w*2.5/f);}
float rip(float n){float f=length(fwidth(vCS))*n;return sin(atan(vCS.y,vCS.x)*n)*clamp(1.4-f*.7,0.,1.);}
float strich(float d,float lang,float w){float f=fwidth(lang)*250.;return lin(d,w*1.4)*mix(smoothstep(.15,.3,abs(fract(lang*250.)-.5)),.6,clamp(f*1.5,0.,1.));}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float rM=1.,hh=0.,hw=0.;vec3 col=diffuseColor.rgb;vec3 rn=normalize(vRn),w3=pow(abs(rn),vec3(5.));w3/=w3.x+w3.y+w3.z;
 vec3 sx=texture(uSt,vB.zy/uF.x).rgb,sy=texture(uSt,vB.xz/uF.x).rgb,sz=texture(uSt,vB.xy/uF.x).rgb;vec2 nx=sx.rg*2.-1.,ny=sy.rg*2.-1.,nz=sz.rg*2.-1.;
 gG=-uF.y*(w3.x*vec3(0.,nx.y,nx.x)+w3.y*vec3(ny.x,0.,ny.y)+w3.z*vec3(nz.x,nz.y,0.));float hell=(sx.b*w3.x+sy.b*w3.y+sz.b*w3.z)*1.992;
 float top=vA.x,end=vA.y,arm=step(.5,vArm),fest=uFa>0.?smoothstep(.96,1.,abs(vArm*2.-1.)):1.,vo=step(0.,vB.z),naht=0.,faden=0.;vec2 cs=normalize(vCS+1e-6);
 float hbd=uH.x>0.?bnd(top,uH.x):0.,ebd=uE.x>0.?bnd(end,uE.x):0.,un=1.-hbd;
 // Streifen an der Seite (Ärmel außen, Hosenbein außen)
 if(uF.w>0.){float r=uA==2?.055:.1,d=abs(cs.x)*r,au=step(0.,cs.y*sign(vB.x))*step(uA==2?.045:.072,abs(vB.x));float ok=uA==2?arm:1.;if(uA==2){d=abs(cs.x)*.05;au=step(0.,cs.y*sign(vB.x));}float st=(uA==2?bnd(abs(d-.016),.0055):bnd(d,uF.w))*au*ok*(1.-ebd)*un*fest;col=mix(col,uC2,st);naht=max(naht,(lin(d-uF.w,.0008))*au*ok*un*.6*fest);}
 // Seitennähte
 float sd=cs.x*(arm>.5?.055:.13);naht=max(naht,lin(sd,.0011)*uH.w*un*(1.-ebd)*fest);hh-=lin(sd,.0022)*uH.w*.0005*un*fest;
 // Bündchen
 col=mix(col,uC2,max(hbd*uH.z,ebd*uE.z));
 float rh=uH.y>0.?rip(${P.ob?'124.':'230.'}):0.,re=uE.y>0.?rip(arm>.5?${P.ob?'54.':'66.'}:220.):0.;hh+=hbd*uH.y*rh*.00055+ebd*uE.y*re*.00055;col*=1.+(hbd*uH.y*rh+ebd*uE.y*re)*.09;
 if(uH.x>0.){naht=max(naht,lin(top-uH.x,.0009)*.8);hh-=lin(top-uH.x,.0022)*.0009;}
 if(uE.x>0.){naht=max(naht,lin(end-uE.x,.0009)*.8);hh-=lin(end-uE.x,.0022)*.0009;}
 // Steppnaht am Saum (doppelt)
 float lg=vB.x+vB.z+vB.y*.7;if(uE.w>0.){float d=end-uE.w,e=step(.03,top);faden=max(faden,max(strich(d,lg,.0007),strich(d-.005,lg,.0007))*e);hh-=lin(d-.0025,.004)*.0004*e;}
 // Hoodie: Bauchtasche
 if(uA==1&&arm<.5){vec2 p=vec2(abs(vB.x),vB.y-uM.x-.045);float d=max(box(p,vec2(.135,.085),.006),dot(p-vec2(.128,.0),normalize(vec2(1.,.75))));float k=vo;naht=max(naht,lin(d,.0011)*k);faden=max(faden,strich(d+.007,lg,.0007)*k);hh+=bnd(d,0.)*k*.0014;}
 // Reißverschluss (Trainingsjacke, Leder)
 if(uA==2||uA==3){float x=vo*(1.-arm),d=abs(vB.x),z=bnd(d,.0042)*x,tp=bnd(d,.013)*x;col=mix(col,col*.72,tp*(1.-z));float zz=step(.5,fract(vB.y*260.+step(0.,vB.x)*.5));zz=mix(zz,.5,clamp(fwidth(vB.y)*400.,0.,1.));col=mix(col,vec3(.5,.49,.47)*(.35+.9*zz),z);rM=mix(rM,uA==3?.7:.5,z);hh+=z*.0012+lin(d-.013,.002)*x*.0006;faden=max(faden,strich(d-.017,vB.y,.0006)*x*.7);}
 if(uA==3){ // Leder: Schulterpasse, schräge Taschen mit Reißverschluss, Teilungsnaht
  float r=1.-arm,y=vB.y-uM.w;float pa=lin(y-.035-.1*abs(vB.x)*vo,.0011)*r;naht=max(naht,pa);faden=max(faden,strich(y-.042-.1*abs(vB.x)*vo,vB.x,.0006)*r);hh+=smoothstep(-.001,.003,y-.035-.1*abs(vB.x)*vo)*r*.0012;
  vec2 q=vec2(abs(vB.x)-.105,vB.y-uM.x-.075);q=vec2(q.x*.85+q.y*.53,q.y*.85-q.x*.53);float d=box(q,vec2(.0045,.062),.002);float tz=bnd(d,0.)*vo*r;col=mix(col,vec3(.5,.49,.47)*(.5+.7*step(.5,fract(q.y*260.))),tz);rM=mix(rM,.7,tz);faden=max(faden,strich(d-.006,q.y,.0006)*vo*r);hh-=lin(d,.003)*vo*r*.001;
  float ry=vB.y,rx=abs(vB.x),sg=sign(vB.x)*4.,wa=n3(vB*13.)*1.6;
  float g1=1.-abs(n3(vec3((rx*.8+ry*.6)*9.+sg,(ry*.8-rx*.6)*48.+wa,vB.z*11.))*2.-1.),g2=1.-abs(n3(vec3((rx*.85-ry*.5)*8.+sg+7.,(ry*.85+rx*.5)*40.+wa,vB.z*10.))*2.-1.);
  float ac=exp(-pow((ry-uM.w+.08)/.08,2.))*smoothstep(.06,.14,rx),ta=exp(-pow((ry-uM.x-.07)/.07,2.)),am=arm*.6;
  float kn=pow(g1,5.)*clamp(ac+am,0.,1.)+pow(g2,5.)*clamp(ta+am*.6,0.,1.),fein=clamp(1.5-length(fwidth(vB))*260.,0.,1.);
  hh+=kn*.0016*(1.-ebd)*un*fein;col*=1.-.13*kn*fein;rM*=1.-.18*kn;
  col*=.96+.08*n3(vB*vec3(14.,9.,14.));rM*=.94+.12*n3(vB*30.);}
 // Kampfsportjacke: Revers mit Längsnähten, Schulterverstärkung
 if(uA==4){float k=hbd;faden=max(faden,(strich(top-.006,lg,.0006)+strich(top-.016,lg,.0006)+strich(top-.026,lg,.0006)+strich(top-.036,lg,.0006))*k);hh+=k*.0016;naht=max(naht,lin(vB.y-uM.w-.02,.0009)*(1.-arm)*un*.7);}
 // MMA-Shorts: Einsatz in Zweitfarbe an der Seite, Klettlasche vorn
 if(uA==5){float s=cs.y*sign(vB.x),d=.62+.22*sin(vB.y*9.)-s;float pn=smoothstep(.02,-.02,d)*un*smoothstep(.045,.05,abs(vB.x));col=mix(col,uC2,pn);naht=max(naht,lin(d*.1,.0009)*un);faden=max(faden,strich(d*.1-.004,vB.y,.0006)*un);float f=box(vec2(vB.x-.02,vB.y-uM.z+.03),vec2(.05,.022),.004);naht=max(naht,lin(f,.0009)*vo);faden=max(faden,strich(f+.005,lg,.0006)*vo);hh+=bnd(f,0.)*vo*.0012;}
 // Jogginghose: Kordel, Taschen
 if(uA==6||uA==7||uA==8){vec2 p=vec2(abs(vB.x),uM.z-vB.y);float hi=1.-vo,b0=uH.x;
  // schräge Eingrifftaschen vorn (Jeans: runder Bogen)
  float d=uA==8?length((p-vec2(.175,b0-.004))*vec2(1.,1.15))-.075:dot(p-vec2(.118,b0),normalize(vec2(1.,-.38)));float in_=vo*step(b0,p.y)*(uA==8?smoothstep(.115,.1,p.y):smoothstep(b0+.13,b0+.105,p.y))*step(p.x,.2);naht=max(naht,lin(d,.0024)*in_);col*=1.-.35*in_*smoothstep(.009,.0,uA==8?d:-d)*step(0.,uA==8?d:-d);faden=max(faden,(strich(d+(uA==8?-.006:.006),p.y+p.x,.0007)+(uA==8?strich(d-.011,p.y+p.x,.0007):0.))*in_);hh+=smoothstep(-.001,.002,uA==8?d:-d)*in_*.0012;
  if(uA==6){float k=0.;for(int i=0;i<2;i++){float sg=float(i)*2.-1.,x=vB.x-sg*(.014+.02*max(0.,p.y-.02)+.003*sin(p.y*60.+sg));k=max(k,bnd(abs(x),.0024)*step(.02,p.y)*step(p.y,.13+.012*sg));}k*=vo;col=mix(col,uC2*.9+.05,k);hh+=k*.002;}
  if(uA>6){ // Knopfleiste, Gesäßtaschen, Gürtelschlaufen
   float fl=strich(vB.x-.028+.024*smoothstep(.09,.135,p.y),vB.y,.0007)*step(p.y,.135)*step(b0,p.y)*vo;faden=max(faden,fl);naht=max(naht,lin(vB.x-.004,.0012)*vo*step(b0,p.y)*step(vB.y,2.)*step(uM.y-.02,vB.y));
   vec2 g=vec2(p.x-.082,p.y-.125);float gt=max(box(g,vec2(.058,.062),.006),dot(vec2(abs(g.x),g.y)-vec2(0.,.071),normalize(vec2(.3,1.))));naht=max(naht,lin(gt,.0024)*hi);col*=1.+.14*bnd(gt,0.)*hi;col*=1.-.3*hi*smoothstep(.01,.0,gt)*step(0.,gt);faden=max(faden,(strich(gt+.004,lg,.0007)+strich(gt+.009,lg,.0007))*hi);hh+=bnd(gt,0.)*hi*.0013;
   float pas=p.y-.052-.12*(.12-p.x)*1.;naht=max(naht,lin(pas,.0011)*hi*step(b0,p.y));faden=max(faden,(strich(pas-.004,p.x,.0007)+strich(pas-.009,p.x,.0007))*hi*step(b0,p.y));
   float an=atan(vCS.y,vCS.x)/6.28318*7.+.5,ls=abs(fract(an)-.5)*.14;float sl=bnd(ls,.006)*bnd(abs(p.y-b0*.5),b0*.62);hh+=sl*.002;naht=max(naht,lin(ls-.006,.0009)*bnd(abs(p.y-b0*.5),b0*.62));
   float kn=length(vec2(vB.x-.006,p.y-b0*.5))-.0085;col=mix(col,vec3(.42,.36,.27),bnd(kn,0.)*vo*step(7.5,float(uA)));rM=mix(rM,.45,bnd(kn,0.)*vo*step(7.5,float(uA)));hh+=bnd(kn,0.)*vo*.002;}
  if(uA==7){ // Cargo: aufgesetzte Seitentaschen mit Klappe
   float sg=cs.y*sign(vB.x);vec2 q=vec2(cs.x*.095,vB.y-uM.y+.2);float d2=box(q,vec2(.07,.08),.008),kl=box(q-vec2(0.,.062),vec2(.074,.026),.006),o2=step(0.,sg);naht=max(naht,max(lin(d2,.0024),lin(kl,.0024))*o2);col*=1.+.14*bnd(min(d2,kl),0.)*o2;col*=1.-.35*o2*(smoothstep(.012,.0,min(d2,kl))*step(0.,min(d2,kl))+bnd(abs(vB.y-uM.y+.2-.032),.005)*bnd(d2,0.));faden=max(faden,(strich(d2+.005,lg,.0007)+strich(kl+.005,lg,.0007))*o2);hh+=(bnd(d2,0.)*.0018+bnd(kl,0.)*.0014)*o2;hh+=lin(q.x,.004)*bnd(d2,0.)*o2*-.0008;}
  if(uA==8){ // Jeans: getragen, heller an Oberschenkel, Knie und Po, dunkler an den Nähten
   float ab=exp(-pow((vB.y-uM.y+.14)/.16,2.))*max(0.,rn.z)*.8+exp(-pow((vB.y-uM.y+.02)/.09,2.))*max(0.,-rn.z)*.55;float ff=n3(vB*vec3(30.,9.,30.))*.6+n3(vB*vec3(90.,30.,90.))*.4;col=mix(col,col*1.3+.012,clamp(ab*(.15+.9*ff),0.,.7));col*=.9+.2*ff;col=mix(col,col*.72,exp(-end*130.)*.5+exp(-abs(sd)*160.)*.35);
   // Köper: schräge Rippen und helle Schussfäden; Sitzfalten an der Hüfte, hellere Knie
   float dg=(vB.x+vB.z)*.8+vB.y,fw=clamp(1.5-fwidth(dg)*1400.,0.,1.),tw=sin(dg*2100.),fk=step(.72,n3(vB*vec3(900.,260.,900.)))*clamp(1.6-length(fwidth(vB))*900.,0.,1.);
   col*=1.+.13*tw*fw;col=mix(col,col*1.5+.03,fk*.45);hh+=tw*.00012*fw;
   float ht=uM.y-vB.y,hx=abs(vB.x),wk=exp(-pow((ht+.035)/.05,2.))*smoothstep(.02,.06,hx)*smoothstep(.17,.1,hx)*vo,wl=smoothstep(.55,1.,sin((vB.y-hx*.45)*260.+2.*n3(vB*25.)));col=mix(col,col*1.35+.02,wk*wl*.6);
   float kn_=exp(-pow((vB.y-uM.y*.53)/.07,2.))*max(0.,rn.z);col=mix(col,col*1.22+.012,kn_*ff*.8);}
 }
 // alle Hosen: Stoffmelierung, Doppelnähte außen und innen, Falten an Schritt, Knie und Saum
 ${P.ob?'':`if(uA<20&&uA!=9){float nk=smoothstep(uH.x,uH.x+.012,top);
  col*=.9+.2*(n3(vB*vec3(150.,45.,150.))*.5+n3(vB*vec3(45.,150.,45.))*.5);col*=.92+.16*n3(vB*vec3(17.,11.,17.));
  float q=abs(cs.x)*.075;nk*=step(uF.w,0.)*(uA==5?0.:1.)*smoothstep(.04,.075,abs(vB.x));naht=max(naht,lin(q,.0016)*nk*.9);faden=max(faden,(strich(q-.0055,vB.y,.0009)+strich(q+.0055,vB.y,.0009))*nk*step(abs(cs.x),.5));hh+=smoothstep(.009,.0,q)*.0007*nk-lin(q,.0022)*.0012*nk;
  float t=uM.y-vB.y,x=abs(vB.x),kn=uM.y*.44;
  float sr=exp(-pow(t/.06,2.))*smoothstep(.17,.03,x)*vo;hh+=sr*sin((t+x*.55)*150.+3.*n3(vB*14.))*.0016;
  float kk=exp(-pow((t-kn)/.055,2.))*smoothstep(.1,.18,end);hh+=kk*sin(t*135.+5.*n3(vB*vec3(22.,9.,22.)))*(vo>.5?.0009:.002);
  float sa=smoothstep(.17,.04,end)*smoothstep(.02,.04,end)*step(uM.y*.6,t);hh+=sa*sin(end*190.+4.*n3(vB*19.))*.0017;
  hh+=(n3(vB*vec3(21.,13.,21.))-.5)*.004*smoothstep(.02,.07,top);}`}
 // Kapuze: umgeschlagener Saum am Gesicht mit doppelter Naht
 if(uA==12){float g_=vo*(1.-smoothstep(.0225,.0245,end));hh+=(smoothstep(.0245,.019,end)*.0022+smoothstep(.006,.0,end)*.0006)*vo;col*=1.+.05*g_;naht=max(naht,lin(end-.0235,.0011)*vo);faden=max(faden,(strich(end-.019,lg,.0006)+strich(end-.014,lg,.0006))*vo);}
 // Basketball-Shorts: seitliche Eingrifftaschen mit Riegel
 if(uA==11){vec2 p=vec2(abs(vB.x),uM.z-vB.y);float d=dot(p-vec2(.11,uH.x),normalize(vec2(1.,-.36))),in_=vo*step(uH.x,p.y)*smoothstep(uH.x+.15,uH.x+.13,p.y)*step(p.x,.19);naht=max(naht,lin(d,.0024)*in_);faden=max(faden,(strich(d+.006,p.y,.001)+strich(d+.012,p.y,.001))*in_);hh+=smoothstep(-.001,.002,d)*in_*.0014;col*=1.-.35*in_*smoothstep(.009,.0,d)*step(0.,d);}
 // Hoodie: Kordeln
 if(uA==1||uA==12){float dy=uM.z-vB.y,cx=abs(vB.x)-.03-.05*max(0.,dy)*.25-.002*sin(dy*50.),k=bnd(abs(cx),.0026)*vo*step(0.,dy)*step(dy,.22+.02*step(0.,vB.x))*(uA==12?1.:1.-arm);col=mix(col,uC2*.92+.03,k);hh+=k*.0025;float en=bnd(abs(cx),.0036)*vo*step(.205+.02*step(0.,vB.x),dy)*step(dy,.22+.02*step(0.,vB.x))*(uA==12?1.:1.-arm);col=mix(col,vec3(.32,.31,.3),en);}
 // Boxstiefel: vA = (quer, Höhe), vArm = Strecke ab Knöchel nach vorn, uM = (Knöchelhöhe, Schafthöhe, Ballen, Spitze)
 if(uA==20){float l=vA.x,y=vA.y,s_=vArm,al=abs(l);float so=smoothstep(.0236,.0226,y);
  float t=y-s_,t0=.062-uM.z,fr=smoothstep(-.01,.012,s_+max(0.,y-uM.x)*.0+(y>uM.x?.02:0.))*step(t0,t)*(1.-so)*step(y,uM.y-.006)*step(.05,vCS.x);
  float zu=bnd(al,.0165)*fr,oe=lin(al-.0265,.0009)*fr;col=mix(col,col*.62,zu);
  float q=t*62.,x1=abs(fract(q+l*17.)-.5),x2=abs(fract(q-l*17.)-.5),sn=max(smoothstep(.17,.11,x1),smoothstep(.17,.11,x2))*bnd(al,.0195)*fr*step(t,uM.y+.0-.004);col=mix(col,uC2*.95+.02,sn);hh+=sn*.0024;rM=mix(rM,1.5,sn);
  float os=length(vec2((al-.0205),(fract(q)-.5)/62.));float oz=bnd(os,.0021)*fr;col=mix(col,vec3(.35),oz);
  naht=max(naht,oe);faden=max(faden,(strich(al-.029,t,.0007)+strich(al-.0325,t,.0006))*fr);hh+=smoothstep(.0245,.0275,al)*.0014*fr;
  float ka=s_-uM.z-.018-l*l*7.;float un_=(1.-so)*step(y,.09);naht=max(naht,lin(ka,.001)*un_);faden=max(faden,strich(ka-.004,l,.0007)*un_);hh+=smoothstep(-.001,.002,ka)*.001*un_;
  float fe=s_+.018+(y-.07)*.35;naht=max(naht,lin(fe,.001)*(1.-so)*step(y,uM.x+.02));faden=max(faden,strich(fe+.004,y,.0007)*(1.-so)*step(y,uM.x+.02));
  float d=s_-.052+(y-.06)*.75;float bd_=(bnd(abs(d),.0048)+bnd(abs(d-.02),.0048))*smoothstep(.028,.034,al)*step(y,.115)*(1.-so)*step(al*0.+y,.115);col=mix(col,uC2,clamp(bd_,0.,1.));
  float kr_=uM.y-.017-y;naht=max(naht,lin(kr_,.001)*(1.-so));hh+=smoothstep(.0,.006,-kr_)*.0022;
  float ff=lin(y-.0275,.0008);faden=max(faden,strich(y-.029,s_+l,.0007));naht=max(naht,ff*.8);
  col=mix(col,uC2*.93,so);rM=mix(rM,1.5,so);naht*=1.-so;faden*=1.-so;float ri=lin(y-.0165,.0009)*so;naht=max(naht,ri*.7);hh-=lin(y-.0165,.0015)*so*.001;float pr=step(y,.0065)*so;col=mix(col,vec3(.05),pr);hh+=(n3(vB*vec3(24.,24.,24.))-.5)*.0016*(1.-so);}
 // Boxhandschuh: vArm entlang der Hand, vA = (quer, Handfläche)
 if(uA==21){float a_=vArm,b_=vA.x,c_=vA.y;float s1=c_-.034-.25*(a_-.1)*step(.0,a_-.1);naht=max(naht,lin(s1,.0011)*step(.03,a_));faden=max(faden,strich(s1-.004,b_+a_,.0007)*step(.03,a_));hh-=lin(s1,.003)*.0012;
  float r=lin(a_-.062,.003)*step(c_,.03);hh-=r*.0012;hh+=(n3(vB*vec3(30.))-.5)*.0028+(n3(vB*vec3(75.))-.5)*.0009;col*=.93+.14*n3(vB*22.);
  float lg_=box(vec2(b_,a_-.082),vec2(.028,.0135),.006);float em=(bnd(abs(lg_),.0016)+bnd(abs(a_-.082),.0036)*step(lg_,-.006))*step(c_,.0);col=mix(col,uC2,clamp(em,0.,1.)*.9);}
 if(uA==22){float y=vA.x;float k1=bnd(abs(y-.045),.021);col=mix(col,uC2,k1);naht=max(naht,max(lin(y-.024,.001),lin(y-.066,.001)));faden=max(faden,strich(y-.028,vCS.x*.045,.0007)+strich(y-.062,vCS.x*.045,.0007)+strich(y-.008,vCS.x*.045,.0007));hh+=k1*.0018;float la_=step(.9,vCS.x)*k1;hh+=lin(vCS.x-.9,.02)*k1*.001;hh+=(n3(vB*40.)-.5)*.0014;}
 // Bandage: gewickelte Bahnen mit Gewebekante
 if(uA==23){float w=vUv2.y*36.+vUv2.x*1.6,f=fract(w),fw=clamp(1.4-fwidth(w)*5.,0.,1.);float kt=smoothstep(.0,.07,f)*smoothstep(1.,.97,f);hh+=kt*.0004*fw;col*=mix(.96,mix(.86,1.,smoothstep(0.,.12,f))*(1.-.12*smoothstep(.86,.9,f)*smoothstep(.96,.92,f)),fw);col*=.95+.1*n3(vB*vec3(60.));}
 // Zugfalten im weichen Stoff: schräg von Achsel und Hüfte, nur leicht
 if(uFa>0.){float ry=vB.y,rx=abs(vB.x),sg_=sign(vB.x)*5.;vec2 r1=vec2(rx*.82+ry*.57,ry*.82-rx*.57),r2=vec2(rx*.8-ry*.6,ry*.8+rx*.6);float a1=n3(vec3(r1.x*7.,r1.y*34.,vB.z*9.+3.+sg_)),a2=n3(vec3(r2.x*6.,r2.y*27.,vB.z*8.+9.+sg_));a1=smoothstep(.15,.85,a1);a2=smoothstep(.15,.85,a2);
  float ac=exp(-pow((ry-uM.w+.07)/.075,2.))*smoothstep(.07,.15,rx),hu=exp(-pow((ry-uM.x-.045)/.085,2.))*smoothstep(.05,.15,rx);float am=arm*.35;
  hh+=uFa*(a1*(ac+am*.6)+a2*(hu+am*.5))*(1.-hbd)*(1.-ebd)*smoothstep(0.,.03,end)*.0058;}
 if(uA==9){faden=max(faden,strich(end-.006,lg,.0006)+strich(end-.013,lg,.0006)+strich(end-.0195,lg,.0006));}
 col*=mix(1.,hell,uF.z);
 col=mix(col,col*.42,naht*.75);${P.look=='jeans'?'col=mix(col,vec3(.5,.27,.085),clamp(faden,0.,1.)*.85);':'col=mix(col,dot(col,vec3(.33))<.08?col*2.6+.035:col*.55,clamp(faden,0.,1.)*.75);'}hh+=clamp(faden,0.,1.)*.0003;
 ${BLUT_ST}
 if(!gl_FrontFacing){col*=uA==12?.3:.5;rM*=1.3;}
 // weiche Verschattung innen am Rand
 diffuseColor.rgb=col;`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor*rM,.12,1.);')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 bx=dFdx(vB),by=dFdy(vB);normal=pnB(-vViewPosition,normal,vec2(dot(gG,bx)+dFdx(hh),dot(gG,by)+dFdy(hh)),faceDirection);}
 {vec3 nw_=fwidth(normal);roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+min(.3,dot(nw_,nw_)*.6)));}`)};
 m.customProgramCacheKey=()=>'stoff_'+(P.ob?1:0)+(P.look=='jeans'?1:0)+fest;return m}

export const stoffBild=k=>(STOFF[k]&&STOFF[k].b)||k;
