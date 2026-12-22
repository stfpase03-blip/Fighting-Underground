// Schneider: baut Kleidung direkt aus der (geglätteten) Körperform statt aus fertigen Schnittmustern.
//  1. Schnitt: jede Kante (Hals, Ärmel, Saum) ist eine glatte Formel (Abstand in m, >0 = bedeckt). Das Netz wird genau dort geschnitten.
//  2. Weite: Rumpf, Arme und Beine sind Röhren mit Tabelle Radius(Winkel, Höhe). Stoff fällt von Brust, Rücken und Po gerade herunter
//     und spannt sich über Mulden. Dazu weiche Falten in der Form.
//  3. Nähen: Saum mit Stoffdicke innen umgeschlagen, aux = Abstand zu Hals- und Saumkante (Bündchen, Nähte im Stoff-Shader).
// Haut unter dem Stoff wird nur dort weggelassen, wo sie sicher bedeckt ist: keine Löcher, nichts sticht durch.
import{schritt,glattGew,abstand}from'./kante.js';
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
// Zufall mit fester Folge: Falten sehen bei jedem Aufbau gleich aus
const rausch=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
const weich=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(rausch(i,j),rausch(i+1,j),a),mix(rausch(i,j+1),rausch(i+1,j+1),a),b)*2-1};

// Teile: ob Oberteil. saum = Höhe der Unterkante (relativ zum Becken), arm = Ärmellänge (Anteil Arm, 0 = ohne),
// e0 Luft an Schulter, e1 Luft am Rumpf, g wie schnell der Stoff nach innen darf (klein = fällt gerade), hu wie weit er Mulden überspannt,
// ea/ga Luft und Weite am Ärmel, fa Falten (m), hals Form der Halskante
export const SCHNITT={
 tank:{ob:1,saum:-.045,arm:0,e0:.0035,e1:.012,g:.13,hu:4,fa:.0055,hals:'rund',tief:.115,innen:.082,aussen:.128,ax:-.02,stoff:'jersey',look:'tank'},
 stringer:{ob:1,saum:-.06,arm:0,e0:.003,e1:.015,g:.09,hu:5,fa:.006,hals:'rund',tief:.165,innen:.088,aussen:.118,ax:-.15,stoff:'jersey',look:'tank'},
 shirt:{ob:1,saum:-.07,arm:.33,e0:.0065,e1:.018,g:.09,hu:5,ea:.012,ga:1.15,fa:.0095,hals:'ring',h:0,stoff:'jersey',look:'shirt'},
 langarm:{ob:1,saum:-.05,arm:.955,e0:.0055,e1:.013,g:.14,hu:4,ea:.009,ga:1.09,fa:.0065,hals:'ring',h:0,stoff:'jersey',look:'langarm'},
 crop:{ob:1,saum:.125,arm:.3,e0:.004,e1:.017,g:.07,hu:6,ea:.011,ga:1.14,fa:.0025,hals:'ring',h:0,stoff:'jersey',look:'shirt'},
 bh:{ob:1,saum:null,arm:0,e0:.0022,e1:.0026,g:9,hu:3,fa:0,hals:'rund',tief:.125,innen:.07,aussen:.112,ax:-.03,stoff:'popeline',look:'bh'},
 hoodie:{ob:1,saum:-.075,arm:.965,e0:.01,e1:.024,g:.09,hu:6,ea:.016,ga:1.18,fa:.012,hals:'ring',h:.012,bund:1,stoff:'fleece',look:'hoodie'},
 tjacke:{ob:1,saum:-.065,arm:.955,e0:.007,e1:.019,g:.12,hu:5,ea:.013,ga:1.14,fa:.006,hals:'steh',h:.042,bund:1,stoff:'popeline',look:'tjacke'},
 tjacke_o:{ob:1,saum:-.065,arm:.955,e0:.007,e1:.022,g:.1,hu:5,ea:.013,ga:1.14,fa:.006,hals:'steh',h:.042,offen:1,bund:1,stoff:'popeline',look:'tjacke'},
 leder:{ob:1,saum:-.04,arm:.955,e0:.008,e1:.018,g:.14,hu:5,ea:.012,ga:1.1,fa:.0045,hals:'steh',h:.034,stoff:'leder',look:'leder'},
 weste:{ob:1,saum:-.035,arm:0,e0:.009,e1:.015,g:.13,hu:6,fa:.0025,hals:'steh',h:.02,innen:0,aussen:.165,ax:-.035,offen:1,stoff:'leder',look:'weste'},
 gijacke:{ob:1,saum:-.115,arm:.86,e0:.007,e1:.018,g:.2,hu:4,ea:.015,ga:1.28,fa:.005,hals:'v',vt:.13,gurt:1,stoff:'gi',look:'gi'},
 robe:{ob:1,saum:-.02,arm:.9,e0:.008,e1:.019,g:.2,hu:4,ea:.016,ga:1.3,fa:.006,hals:'v',vt:.13,gurt:1,rock:1,stoff:'satin',look:'robe'},
 // Hosen: bein = Länge (Anteil Schritt -> Knöchel), e1 Luft an Hüfte, eb Luft am Bein, fl zusätzliche Weite am Saum, g wie oben
 boxer:{gb:.5,bein:.23,e1:.007,eb:.012,fl:.009,g:.35,hu:3,fa:.005,stoff:'satin',look:'boxer'},
 mma:{gb:.55,bein:.29,e1:.006,eb:.008,fl:.003,g:.35,hu:3,fa:.003,stoff:'twill',look:'mma'},
 muay:{gb:.45,bein:.16,e1:.008,eb:.015,fl:.018,g:.1,hu:5,fa:.007,stoff:'satin',look:'muay'},
 bball:{gb:.45,bein:.45,e1:.008,eb:.015,fl:.012,g:.2,hu:5,fa:.006,stoff:'popeline',look:'bball'},
 fshort:{bein:.09,e1:.0025,eb:.0025,fl:0,g:9,hu:1,fa:0,stoff:'popeline',look:'fshort'},
 leggings:{bein:1.0,e1:.0024,eb:.0024,fl:0,g:9,hu:1,fa:0,stoff:'popeline',look:'leggings'},
 jogger:{weit:1.1,bein:1.0,e1:.009,eb:.011,fl:-.004,g:.3,gb:.28,hu:3,fa:.008,bund:1,stau:1,stoff:'melange',look:'jogger'},
 cargo:{weit:1.2,bein:1.0,e1:.009,eb:.015,fl:.002,g:.3,gb:.33,hu:3,fa:.008,stau:1,stoff:'twill',look:'cargo'},
 jeans:{weit:1.07,bein:1.02,e1:.005,eb:.006,fl:.006,g:.4,gb:.36,hu:2,fa:.006,stau:1,stoff:'denim',look:'jeans'},
 gihose:{weit:1.27,bein:.93,e1:.011,eb:.016,fl:.022,g:.2,gb:.26,hu:4,fa:.009,stoff:'gi',look:'gihose'}};
export const neu=k=>!!SCHNITT[k];

// Röhre: Tabelle Radius(Winkel, t). ort(x,y,z) -> [t, Winkel, Radius, Richtung]
const NA=48;
class Rohr{
 constructor(ort,t0,t1,st=.01){this.ort=ort;this.t0=t0;this.n=Math.max(4,Math.ceil((t1-t0)/st)+1);this.st=(t1-t0)/(this.n-1);this.R=new Float32Array(this.n*NA)}
 // Dreieck dicht abtasten, größten Radius je Fach merken
 dreieck(a,b,c){const L=Math.max(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2]),Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])),n=Math.min(9,Math.max(1,Math.ceil(L/.006)));
  for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v;this.punkt(a[0]*u+b[0]*v+c[0]*w,a[1]*u+b[1]*v+c[1]*w,a[2]*u+b[2]*v+c[2]*w)}}
 punkt(x,y,z){const o=this.ort(x,y,z),j=Math.round((o[0]-this.t0)/this.st);if(j<0||j>=this.n)return;const a=((Math.round(o[1]/TAU*NA)%NA)+NA)%NA,k=j*NA+a;if(o[2]>this.R[k])this.R[k]=o[2]}
 fertig(o){const{R,n}=this,T=new Float32Array(R.length);
  // Lücken füllen
  for(let it=0;it<24;it++){let leer=0;T.set(R);for(let j=0;j<n;j++)for(let a=0;a<NA;a++){const k=j*NA+a;if(R[k]>0)continue;let s=0,c=0;for(const q of[j*NA+(a+1)%NA,j*NA+(a+NA-1)%NA,(j+1)*NA+a,(j-1)*NA+a])if(q>=0&&q<R.length&&R[q]>0){s+=R[q];c++}if(c)T[k]=s/c;else leer=1}R.set(T);if(!leer)break}
  this.roh=new Float32Array(R);const gl=(m,unten)=>{for(let it=0;it<m;it++){T.set(R);for(let j=0;j<n;j++)for(let a=0;a<NA;a++){const k=j*NA+a,u=Math.min(n-1,j+1)*NA+a,d=Math.max(0,j-1)*NA+a,s=(T[j*NA+(a+1)%NA]+T[j*NA+(a+NA-1)%NA]+T[u]+T[d])/4;R[k]=Math.max(unten?unten[k]:0,T[k]*.4+s*.6)}}};
  if(o.g<5)gl(6);else{gl(2);for(let k=0;k<R.length;k++)R[k]=Math.max(R[k],this.roh[k]-.002)}
  // untere Grenze: Körper ohne kleine Buckel (Brustwarzen, Muskelkanten)
  {const V=new Float32Array(R);gl(o.g<5?11:2);this.weich=new Float32Array(R);R.set(V)}
  // Mulden überspannen (Sehne zwischen Nachbarn)
  for(let r=0;r<2;r++)for(let h=1;h<=(o.hu||0);h++){const c=Math.cos(TAU/NA*h);T.set(R);for(let j=0;j<n;j++)for(let a=0;a<NA;a++){const p=T[j*NA+(a+h)%NA],q=T[j*NA+(a+NA-h)%NA],s=2*p*q*c/(p+q);if(s>R[j*NA+a])R[j*NA+a]=s}}
  // Fallen: von oben (großes t bei ab=1) nach unten höchstens g je Meter nach innen
  if(o.g<5){const ab=o.ab;for(let s=1;s<n;s++){const j=ab?n-1-s:s,v=ab?j+1:j-1;if(o.von!=null&&(ab?this.t0+j*this.st>o.von:this.t0+j*this.st<o.von))continue;for(let a=0;a<NA;a++){const nb=o.nb||.995,m=Math.max(R[v*NA+a],R[v*NA+(a+1)%NA]*nb,R[v*NA+(a+NA-1)%NA]*nb)-(o.g*(o.hinten&&a>NA*.25&&a<NA*.75?o.hinten:1))*this.st;if(m>R[j*NA+a])R[j*NA+a]=m}}}
  gl(o.g<5?14:3,this.weich)}
 r(t,w){const u=Math.min(this.n-1.001,Math.max(0,(t-this.t0)/this.st)),j=Math.floor(u),f=u-j,q=((w/TAU*NA)%NA+NA)%NA,a=Math.floor(q)%NA,e=q-Math.floor(q),b=(a+1)%NA,R=this.R;return mix(mix(R[j*NA+a],R[j*NA+b],e),mix(R[(j+1)*NA+a],R[(j+1)*NA+b],e),f)}
 mittel(t){let s=0;for(let a=0;a<NA;a++)s+=this.r(t,a/NA*TAU);return s/NA}}

// Körper einmal je Kämpfer vorbereiten. v Haut, S geglättete Haut (Index wie Baukasten), bt/vi Dreiecke, bw = Gewichte der Haut (ji,jw je Bildpunkt)
export function werkstatt({v,S,bt,vi,buv,bji,bjw,J,ix,jig,CR,frau}){const N0=13380,W1=bjw instanceof Uint8Array?255:1,aw=[new Float32Array(N0),new Float32Array(N0)],bw=[new Float32Array(N0),new Float32Array(N0)],hw=new Float32Array(N0),tw=new Float32Array(N0),seen=new Uint8Array(N0);
 const fing=/thumb|index|middle|ring|pinky/,nm=Object.keys(ix),art={};for(const n of nm){const s=/_l$/.test(n)?0:/_r$/.test(n)?1:-1;art[ix[n]]=[/upperarm|lowerarm|hand/.test(n)||fing.test(n)?1:/thigh|calf|foot|ball/.test(n)?2:n=='head'?3:4,s,/hand/.test(n)||fing.test(n)]}
 const ha=new Float32Array(N0);
 for(let i=0;i<vi.length;i++){const q=vi[i];if(q>=N0||seen[q])continue;seen[q]=1;for(let c=0;c<4;c++){const w=bjw[i*4+c]/W1;if(!w)continue;const[a,s,h]=art[bji[i*4+c]];if(a==1)aw[s][q]+=w;else if(a==2)bw[s][q]+=w;else if(a==3)hw[q]+=w;else tw[q]+=w;if(h)ha[q]+=w}}
 const P=n=>J[ix[n]];return{v,S,bt,vi,buv,bji,bjw,J,ix,jig,CR,frau,aw,bw,hw,tw,ha,P,N0,extra:[],PY:P('pelvis')[1]}}

export function naehen(W,k,farbe){const o={...SCHNITT[k]},{S,vi,bt,P,CR,PY,frau,aw,bw,hw,N0}=W,FY=P('foot_l')[1];
 if(frau){const eng=k=='bh',schmal=k=='tank'||k=='stringer',e=!o.ob?.6:eng?.55:schmal?.6:.68;for(const q of['e1','eb','ea'])if(o[q]>.004)o[q]=.003+(o[q]-.003)*e;if(o.g<5)o.g*=!o.ob?2:schmal?2.8:2.3;if(o.fa)o.fa*=.75;if(o.weit)o.weit=1+(o.weit-1)*.45;if(k=='stringer'){o.ax=-.07;o.tief=.13}if(o.aussen)o.aussen*=.88;if(o.innen)o.innen*=.84;if(o.tief)o.tief*=1.02}
 else{for(const q of['e1','eb','ea'])if(o[q]>.004)o[q]=.003+(o[q]-.003)*.6;if(o.e0>.004)o.e0=.004+(o.e0-.004)*.6;if(o.fl>0)o.fl*=.6;if(o.weit)o.weit=1+(o.weit-1)*.45;if(o.ga)o.ga=1+(o.ga-1)*.5}
 const Sch=[P('upperarm_l'),P('upperarm_r')],Ell=[P('lowerarm_l'),P('lowerarm_r')],Ha=[P('hand_l'),P('hand_r')],L1=Math.hypot(...Sch[0].map((x,i)=>x-Ell[0][i])),L2=Math.hypot(...Ell[0].map((x,i)=>x-Ha[0][i])),LA=L1+L2;
 const HN=P('neck_01'),BR=P('spine_03'),SX=Math.abs(Sch[0][0]),sx=SX/.168,yS=Sch[0][1];
 // Wirbelsäule: Mitte je Höhe
 const z0=(P('spine_01')[2]+P('spine_03')[2])/2,zm=()=>z0; // feste Mitte: sonst fällt der Stoff nicht gerade
 const rumpf=(x,y,z)=>{const c=zm(y),d=Math.hypot(x,z-c)||1e-6;return[y,Math.atan2(x,z-c),d,[x/d,0,(z-c)/d]]};
 // Arm: Strecke entlang Oberarm + Unterarm
 const armO=s=>{const A=Sch[s],E=Ell[s],H=Ha[s],n=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);return[d.map(x=>x/l),l]},[d1,l1]=n(A,E),[d2,l2]=n(E,H),fr=[0,0,1],ba=d=>{const t=d[2],u=[fr[0]-d[0]*t,fr[1]-d[1]*t,fr[2]-d[2]*t],l=Math.hypot(...u);u[0]/=l;u[1]/=l;u[2]/=l;return[u,[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]]]},B1=ba(d1),B2=ba(d2);
  // am Ellbogen weich zwischen beiden Achsen wechseln
  return(x,y,z)=>{const p=[x-E[0],y-E[1],z-E[2]],t1=p[0]*d1[0]+p[1]*d1[1]+p[2]*d1[2],t2=p[0]*d2[0]+p[1]*d2[1]+p[2]*d2[2],m=sm(-.05,.05,(t1+t2)/2),d=[0,1,2].map(i=>mix(d1[i],d2[i],m)),ld=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=ld;const t=mix(t1,t2,m),c=[0,1,2].map(i=>mix(d1[i]*t1,d2[i]*t2,m)),q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],e=q[0]*d[0]+q[1]*d[1]+q[2]*d[2];for(let i=0;i<3;i++)q[i]-=d[i]*e;const r=Math.hypot(...q)||1e-6,u=[0,1,2].map(i=>mix(B1[0][i],B2[0][i],m)),w=[0,1,2].map(i=>mix(B1[1][i],B2[1][i],m));
   return[l1+t,Math.atan2(q[0]*w[0]+q[1]*w[1]+q[2]*w[2],q[0]*u[0]+q[1]*u[1]+q[2]*u[2]),r,q.map(x=>x/r)]}};
 // Bein: Mitte je Höhe (Hüfte, Knie, Knöchel)
 const beinO=s=>{const g=s?'_r':'_l',A=P('thigh'+g),K=P('calf'+g),F=P('foot'+g),c=y=>{const a=[F,A],u=Math.min(1.1,(y-a[0][1])/(a[1][1]-a[0][1]));return[mix(a[0][0],a[1][0],u),mix(a[0][2],a[1][2],u)]};
  return(x,y,z)=>{const[cx,cz]=c(Math.max(F[1],y)),d=Math.hypot(x-cx,z-cz)||1e-6;return[y,Math.atan2(x-cx,z-cz),d,[(x-cx)/d,0,(z-cz)/d]]}};
 const oArm=[armO(0),armO(1)],oBein=[beinO(0),beinO(1)];
 // ---- Schnittkanten (Abstand in m, > 0 bedeckt): fo Hals/Bund, fe Saum und Ärmel ----
 const kapsel=(x,y,r,yf)=>(y>yf+r?Math.abs(x):Math.hypot(x,y-yf-r))-r;
 const nN=[0,.88,.475],hoch=(o.h||0)+(frau&&(o.hals=='ring'||o.hals=='v')?.016:0);// Halsebene: hinten höher als vorne
 const ring=(x,y,z)=>-((y-HN[1]+.012)*nN[1]+(z-HN[2])*nN[2])+hoch;
 const yT=HN[1]-.06-(o.tief||0),bundY=PY+(k=='leggings'?.125:k=='fshort'?.085:o.stoff=='denim'||k=='cargo'?.075:.095);
 const armloch=(x,y)=>{const a=Math.abs(x),X=o.aussen*sx,Y=yS-.085+(o.ax||0),r=.07,qx=a-X,qy=y-Y;return qx<r&&qy<r?(qx<0&&qy<0?Math.hypot(Math.min(0,qx),Math.min(0,qy)):Math.hypot(qx-r,qy-r)-r+0):Math.max(-qx,-qy)};
 const loch=(x,y)=>{const a=Math.abs(x),X=o.aussen*sx,Y=yS-.085+(o.ax||0),r=.07,qx=a-X,qy=y-Y;if(qx>=r||qy>=r)return Math.max(-qx,-qy);return Math.hypot(qx-r,qy-r)-r};
 const ySaum=o.ob?(o.saum==null?BR[1]-.035-(frau?.03:0):Math.max(PY+o.saum,CR+.045)):0,yBein=CR-(CR-FY-.012)*(o.bein||0),vU=PY+(o.vt||0),zv=.02;
 const f2=(x,y,z,a0,a1,h,hd)=>{let fo=9,fe=9;
  if(o.ob){fe=y-ySaum-(o.look=='shirt'||o.look=='tank'?.012*sm(.06,.15,Math.abs(x)):0);
   if(o.hals=='rund'){const vorn=sm(-.02,.03,z-zm(y)),yf=mix(HN[1]-.055-(k=='stringer'?.06:k=='bh'?.1:.02),yT,vorn);fo=kapsel(x,y,o.innen*sx,yf)}
   else if(o.hals=='ring'||o.hals=='steh')fo=ring(x,y,z);
   else if(o.hals=='v'){fo=ring(x,y,z)+.01;if(z>zm(y)+zv){const w=(y-vU)*.235;fo=Math.min(fo,(Math.abs(x)-Math.max(0,w))*.97+(w<0?-w*.23:0))}}
   if(o.offen&&z>zm(y)+zv)fo=Math.min(fo,Math.abs(x)-.03-.05*sm(PY,HN[1],y)*(k=='weste'?.6:.35)-(k=='weste'?.012:.004));
   const s=a0>a1?0:1,a=Math.max(a0,a1);
   if(!o.arm)fe=Math.min(fe,a>.55&&y<yS-.06+(o.ax||0)?-.05:loch(x,y));
   else if(a>.3){const t=oArm[s](x,y,z)[0];fe=Math.min(fe,mix(.2,LA*o.arm-t,sm(.3,.55,a)))}
   if(hd>.5)fo=Math.min(fo,-.02)}
  else{fo=bundY+(-.012*sm(.02,.1,z-zm(y))+.012*sm(.02,.1,zm(y)-z))-y;
   // Saum der kurzen Hosen: außen etwas höher (Muay Thai, Boxer)
   fe=y-yBein-(k=='muay'?.035:k=='fshort'?.03:0)*sm(0,.09,Math.abs(x)-Math.abs(P('thigh_l')[0]));if(a0+a1>.4)fe=-.05}
  return[fo,fe]};
 const f=q=>f2(S[q*3],S[q*3+1],S[q*3+2],aw[0][q],aw[1][q],0,hw[q]);
 const FO=new Float32Array(N0),FE=new Float32Array(N0),D=new Float32Array(N0).fill(-1);
 for(let q=0;q<N0;q++){[FO[q],FE[q]]=f(q);D[q]=Math.min(FO[q],FE[q])}
 // ---- Weite ----
 const pt3=q=>[S[q*3],S[q*3+1],S[q*3+2]],T={};
 const nT=bt.length/3;
 if(o.ob||1){const t0=Math.min(CR-.06,ySaum-.03||9),T1=HN[1]-.02,R=T.rumpf=new Rohr(rumpf,o.ob?t0:CR-.08,o.ob?T1:bundY+.03);
  for(let i=0;i<nT;i++){const a=vi[bt[i*3]],b=vi[bt[i*3+1]],c=vi[bt[i*3+2]];if(a>=N0||b>=N0||c>=N0)continue;if(aw[0][a]+aw[1][a]+aw[0][b]+aw[1][b]+aw[0][c]+aw[1][c]>.6)continue;const y=S[a*3+1];if(y<R.t0-.04||y>T1+.04)continue;R.dreieck(pt3(a),pt3(b),pt3(c))}
  if(o.ob)for(const e of W.extra)for(let i=0;i<e.length;i+=3)if(e[i+1]>ySaum-.02)R.punkt(e[i],e[i+1],e[i+2]);
  R.fertig({hu:o.hu,g:o.g,hinten:o.ob?(o.gurt?6:5.5):1,ab:1,von:o.ob?BR[1]+.09:PY+.02,nb:o.ob?.97:.995})}
 if(o.arm)T.arm=[0,1].map(s=>{const R=new Rohr(oArm[s],-.02,LA+.03);for(let i=0;i<nT;i++){const a=vi[bt[i*3]],b=vi[bt[i*3+1]],c=vi[bt[i*3+2]];if(a>=N0||b>=N0||c>=N0||aw[s][a]<.5||aw[s][b]<.5||aw[s][c]<.5||W.ha[a]>.9)continue;R.dreieck(pt3(a),pt3(b),pt3(c))}if(W.hand&&o.arm>.8)for(let i=0;i<W.hand.length;i+=3)if((W.hand[i]>0?0:1)==s)R.punkt(W.hand[i],W.hand[i+1],W.hand[i+2]);R.fertig({hu:3,g:9});return R});
 if(!o.ob)T.bein=[0,1].map(s=>{const R=new Rohr(oBein[s],Math.min(yBein-.03,CR-.1),CR+.05);for(let i=0;i<nT;i++){const a=vi[bt[i*3]],b=vi[bt[i*3+1]],c=vi[bt[i*3+2]];if(a>=N0||b>=N0||c>=N0)continue;const y=S[a*3+1];if(y>CR+.09||y<R.t0-.05||(S[a*3]+S[b*3]+S[c*3]>0?0:1)!=s||aw[0][a]+aw[1][a]>.3)continue;R.dreieck(pt3(a),pt3(b),pt3(c))}
  for(const e of W.extra)for(let i=0;i<e.length;i+=3)if((e[i]>0?0:1)==s&&e[i+1]<CR)R.punkt(e[i],e[i+1],e[i+2]);R.fertig({hu:Math.min(3,o.hu),g:o.gb||.4,ab:1});return R});
 // Rückenbahn der weiten Hosen: fällt vom Po gerade herunter statt in die Falte darunter. Tiefe (-z) je Breite und Höhe
 let bahn=null;if(!o.ob&&o.g<5){const NX=49,HX=.01,y1=bundY,y0=CR-.24,NY=Math.ceil((y1-y0)/.01)+1,D_=new Float32Array(NX*NY).fill(-9),U=new Float32Array(NX*NY),pu=(x,y,z)=>{const i=Math.round(x/HX)+24,j=Math.round((y-y0)/.01);if(i<0||i>=NX||j<0||j>=NY)return;if(-z>D_[j*NX+i])D_[j*NX+i]=-z};
  for(let i=0;i<nT;i++){const A=vi[bt[i*3]],B=vi[bt[i*3+1]],C=vi[bt[i*3+2]];if(A>=N0||B>=N0||C>=N0||S[A*3+1]<y0-.03||S[A*3+1]>y1+.03||S[A*3+2]>zm()+.03||aw[0][A]+aw[1][A]>.3)continue;const a=pt3(A),b=pt3(B),c=pt3(C);for(let u=0;u<=5;u++)for(let v=0;v<=5-u;v++){const p=u/5,q=v/5,r=1-p-q;pu(a[0]*p+b[0]*q+c[0]*r,a[1]*p+b[1]*q+c[1]*r,a[2]*p+b[2]*q+c[2]*r)}}
  const g=(o.gb||.4)*(o.stau?2.2:1)*.01;for(let j=NY-2;j>=0;j--)for(let i=0;i<NX;i++){let m=-9;for(let k_=-2;k_<=2;k_++){const q=i+k_;if(q>=0&&q<NX)m=Math.max(m,D_[(j+1)*NX+q]-Math.abs(k_)*.004)}if(m-g>D_[j*NX+i])D_[j*NX+i]=m-g}
  for(let it=0;it<10;it++){U.set(D_);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){let s=0,c=0;for(const[a,b]of[[0,0],[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b;if(p<0||q<0||p>=NX||q>=NY||U[q*NX+p]<-1)continue;s+=U[q*NX+p];c++}if(c)D_[j*NX+i]=s/c}}
  bahn=(x,y)=>{const u=Math.min(NX-1.001,Math.max(0,x/HX+24)),v=Math.min(NY-1.001,Math.max(0,(y-y0)/.01)),i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j;return mix(mix(D_[j*NX+i],D_[j*NX+i+1],f),mix(D_[(j+1)*NX+i],D_[(j+1)*NX+i+1],f),h)}}
 // Falten: weiche, unregelmäßige Wellen; stärker zum Saum hin
 const falte=(w,t,n,st)=>{const a=w/TAU*n;return st*(.6*Math.sin(w*n+2.2*weich(t*7,3.1)+weich(t*3,9.7)*2)+.5*Math.sin(w*(n-3)+1.7+3*weich(t*5,1.3)))*(.55+.45*weich(Math.cos(w)*2+5,Math.sin(w)*2+t*4))};
 // Ziel für einen Punkt der glatten Haut: Verschiebung in m
 const ziel=(x,y,z,n,a0,a1,l0,l1,fo,fe)=>{const d=[0,0,0],a=Math.max(a0,a1),s=a0>a1?0:1;let w=0;
  if(o.ob){
   const yo=yS-.05,wt=(1-sm(yo-.07,yo+.05,y))*(1-sm(.12,.5,a)),O=rumpf(x,y,z);
   if(wt>0){const taper=o.gurt?1:1;let R=T.rumpf.r(y,O[1])+o.e1*(1-.65*sm(BR[1]-.06,ySaum+.03,y))+falte(O[1],y,9,o.fa*sm(BR[1]+.03,ySaum+.05,y));
    // Bündchen am Saum zieht den Stoff zusammen, darüber bauscht er etwas
    if(o.bund){const b=fe<.2?fe:.2,e=1-sm(.045,.085,b);R=mix(R+.006*sm(.05,.09,b)*(1-sm(.1,.18,b)),T.rumpf.roh?Math.max(T.rumpf.mittelR(y,O[1])+.005,O[2]+.004):R,e*.85)}
    // Gürtel schnürt die Jacke
    if(o.gurt){const e=Math.exp(-(((y-PY-.095)/(y>PY+.095?.085:.035))**2));R=mix(R,T.rumpf.mittelR(y,O[1])+.0045,e)}
    const e=mix(Math.max(R-O[2],o.e0),R-O[2],o.g<5?(frau&&!o.arm&&n[2]>.15&&y<yS-.09?1:sm(.008,.03,Math.min(fo,fe))):0)*wt;for(let i=0;i<3;i++)d[i]+=O[3][i]*e;w+=wt}
   if(o.arm&&a>.02){const wa=sm(.25,.75,a)*(1-w);if(wa>0){const A=oArm[s](x,y,z),Tb=T.arm[s],u=A[0]/LA;let R=Tb.r(A[0],A[1]);const M=Tb.mittel(A[0]);if(!o.gurt)R=mix(R,Math.min(R,M*1.03),.85*(1-sm(.5,.7,u)));R=Math.max(R+o.ea*.3,mix(R,M,.3)*mix(1,o.ga,sm(.05,.2,u)*(1-(o.arm>.95&&!o.gurt?.75*sm(.75,.97,u):0)))+o.ea*.5);
     // Falten quer am Ellbogen und über dem Handgelenk
     const q=Math.exp(-(((A[0]-L1)/.055)**2))+(o.arm>.95?.8*sm(.8,.93,u):0);R+=o.fa*.55*(falte(A[1],A[0],5,1)+q*1.1*Math.sin(A[0]*135+A[1]*1.3+2*weich(A[1]*2,A[0]*20)));
     if(o.bund&&u>.8){const e=1-sm(.045,.075,fe);R=mix(R,Tb.r(A[0],A[1])+.0062,e)}
     const e=Math.max(R-A[2],.0025)*wa;for(let i=0;i<3;i++)d[i]+=A[3][i]*e;w+=wa}}
   const e=o.e0*(1-Math.min(1,w));for(let i=0;i<3;i++)d[i]+=n[i]*e;
   if(o.hals=='steh'){const e=.009*sm(.075,.03,fo)*(y>yS+.01?1:0);d[0]+=n[0]*e;d[2]+=n[2]*e}
   // Kragen und Bündchen tragen etwas auf
   if(o.hals=='ring'||o.hals=='v'){const e=.0016*sm(o.hals=='v'?.05:.02,o.hals=='v'?.042:.014,fo);for(let i=0;i<3;i++)d[i]+=n[i]*e}}
  else{const kb=sm(CR-.035,CR+.06,y),O=rumpf(x,y,z),unten=sm(.45,.85,-n[1])*Math.exp(-((x/.06)**2))*sm(CR-.05,CR-.01,y);
   if(kb>0){const e1=mix(o.e1,.0026,sm(.075,.02,fo));let R=mix(T.rumpf.r(y,O[1]),T.rumpf.mittelR(y,O[1]),sm(.08,.02,fo))+e1+falte(O[1],y,11,o.fa*.5*sm(.05,.16,fo))+(o.look=='jeans'||o.look=='cargo'?0:.0015*Math.sin(O[1]*46+weich(O[1]*5,1)*2)*sm(.05,.03,fo)*(o.fa?1:0));// Hüfte und Po: nur wenig abstehen, sonst Stufe unter dem Po und Fenster im Schritt
    const e=Math.min(Math.max(R-O[2],.0022),e1+.003+.04*sm(CR+.12,CR+.2,y))*kb*(1-unten);for(let i=0;i<3;i++)d[i]+=O[3][i]*e}
   if(kb<1){const s=x>0?0:1,B=oBein[s](x,y,z),Tb=T.bein[s],u=(CR-y)/(CR-FY),un=sm(CR,yBein,y);let R=Tb.r(y,B[1]);if(o.g<5)R=mix(R,Tb.mittel(y),.3*sm(CR-.05,CR-.2,y));R=Math.max(Tb.r(y,B[1])+o.eb*.6,R+o.eb+o.fl*un);
     // Schnitt: ab dem Oberschenkel fällt der Stoff gerade bis zum Saum (weit = Beinöffnung im Verhältnis zum Knie), nie enger als das Bein
     if(o.weit){const yT=CR-.07,K=P('calf_l')[1];if(y<yT){const u=Math.min(1,(yT-y)/(yT-yBein)),saum=Tb.mittel(K)*o.weit;R=Math.max(R,mix(Tb.r(yT,B[1])+o.eb*.5,saum,Math.min(1,u*1.25)))}}
     R+=falte(B[1],y,o.stau?6:7,o.fa*sm(CR+.02,mix(CR,yBein,.8),y)*(o.stau?.55:1));
     // Stoff staucht sich in der Kniekehle und über dem Schuh
     if(o.stau){const K=P('calf_l')[1],q=.8*Math.exp(-(((y-K)/.06)**2))*(.6-.4*Math.cos(B[1]))+1.15*sm(FY+.2,FY+.06,y)*sm(o.bund?.05:.0,o.bund?.09:.03,fe);R+=o.fa*.75*q*(1+Math.sin(y*105+B[1]*1.1+2.4*weich(B[1]*1.6,y*14)))}
     if(o.bund){const e=1-sm(.05,.085,fe);R=mix(R,Tb.r(y,B[1])+.004,e)}
     let e=Math.max(R-B[2],.0022);{const inn=Math.max(0,(s?1:-1)*B[3][0])*sm(CR-.16,CR-.02,y);e=mix(e,Math.min(e,.007),inn)}e*=(1-kb)*(1-.75*unten);for(let i=0;i<3;i++)d[i]+=B[3][i]*e;
     // Innenseite: nicht durch das andere Bein
     const nx=x+d[0];if(o.g<5&&y<CR-.03&&(s?nx>-.0035:nx<.0035))d[0]=(s?-.0035:.0035)-x}
   for(let i=0;i<3;i++)d[i]+=n[i]*unten*(o.g<5?.006:.0024);
   if(bahn&&z<zm()+.02){const w=sm(.15,-.3,n[2])*sm(CR+.19,CR+.1,y)*sm(CR-.21,CR-.07,y);if(w>0){const t=bahn(x,y);if(t>-1){const e=Math.max(.0035,t+z+mix(o.eb,o.e1,sm(CR-.05,CR+.1,y)));d[0]*=1-w;d[1]*=1-w;d[2]=mix(d[2],-e,w)}}}
   // Schritt hängt bei weiten Hosen tiefer
   if(o.g<5){const e=Math.exp(-((x/.05)**2)-(((y-CR)/.05)**2))*(.3*o.eb+.004);d[1]-=e}
   // Oberschenkel und Hüfte: Stoff bleibt nah am Körper (sonst plustert er sich auf), erst ab dem Knie darf er weiter fallen
   if(o.g<5){const K=P('calf_l')[1],l=Math.hypot(...d),cap=mix(Math.min(o.e1,o.eb)*.45+.0025+o.fl*.8*sm(CR-.04,yBein,y),o.weit?.028:.016,sm(CR-.07,K+.03,y));if(l>cap){const q=mix(cap,l,.12)/l;for(let i=0;i<3;i++)d[i]*=q}}}
  return d};
 for(const R of[T.rumpf,...(T.arm||[]),...(T.bein||[])])if(R)R.mittelR=function(t,w){let s=0,c=0;for(let i=-2;i<=2;i++){const g=1-Math.abs(i)/3,u=Math.min(this.n-1,Math.max(0,Math.round((t-this.t0)/this.st))),a=((Math.round(w/TAU*NA)+i)%NA+NA)%NA;s+=this.roh[u*NA+a]*g;c+=g}return Math.min(s/c+.002,this.r(t,w))};
 // ---- Netz: Dreiecke in der Nähe der bedeckten Fläche, lange Kanten teilen ----
 // Punkt = {q: Gruppe (gleiche Stelle), Werte}. Alles aus Körperpunkten gemischt
 const L={p:[],g:[],uv:[],nr:[],w:[],fo:[],fe:[],a0:[],a1:[],l0:[],l1:[],jg:W.jig.map(()=>[])},GM=new Map,VM=new Map;let ng=0;
 const NS=W.NS,wj=i=>{const m=new Map;for(let c=0;c<4;c++){const x=W.bjw[i*4+c];if(x)m.set(W.bji[i*4+c],(m.get(W.bji[i*4+c])||0)+x)}return m};
 const basis=i=>{let r=VM.get(i);if(r!==undefined)return r;const q=vi[i];let g=GM.get(q);if(g===undefined)GM.set(q,g=ng++);r=L.g.length;VM.set(i,r);L.g.push(g);L.p.push(S[q*3],S[q*3+1],S[q*3+2]);L.nr.push(NS[q*3],NS[q*3+1],NS[q*3+2]);L.uv.push(W.buv[i*2],W.buv[i*2+1]);L.w.push(wj(i));L.fo.push(FO[q]);L.fe.push(FE[q]);L.a0.push(aw[0][q]);L.a1.push(aw[1][q]);L.l0.push(bw[0][q]);L.l1.push(bw[1][q]);W.jig.forEach((w,j)=>L.jg[j].push(w[q]||0));return r};
 let tr=[];for(let i=0;i<nT;i++){const a=vi[bt[i*3]],b=vi[bt[i*3+1]],c=vi[bt[i*3+2]];if(a>=N0||b>=N0||c>=N0)continue;if(Math.max(D[a],D[b],D[c])<-.012&&!(Math.max(D[a],D[b],D[c])>-.035))continue;tr.push(basis(bt[i*3]),basis(bt[i*3+1]),basis(bt[i*3+2]))}
 const MG=new Map,MV=new Map;
 const zw=(a,b,s=.5,cut=false)=>{const lo=Math.min(a,b),hi=Math.max(a,b),kv=lo*4194304+hi;let r=(cut?MV.c||(MV.c=new Map):MV).get(kv);if(r!==undefined)return r;if(a!=lo)s=1-s;a=lo;b=hi;const ga=L.g[a],gb=L.g[b],kg=Math.min(ga,gb)*4194304+Math.max(ga,gb),M=cut?MG.c||(MG.c=new Map):MG;let g=M.get(kg);if(g===undefined)M.set(kg,g=ng++);
  r=L.g.length;(cut?MV.c:MV).set(kv,r);L.g.push(g);for(let c=0;c<3;c++)L.p.push(mix(L.p[a*3+c],L.p[b*3+c],s));const n=[0,1,2].map(c=>mix(L.nr[a*3+c],L.nr[b*3+c],s)),l=Math.hypot(...n)||1;L.nr.push(n[0]/l,n[1]/l,n[2]/l);
  // weiche Rundung statt flacher Sehne: Mitte entlang der Normalen anheben
  if(!cut){const e=[0,1,2].map(c=>L.p[b*3+c]-L.p[a*3+c]),h=(-(e[0]*L.nr[b*3]+e[1]*L.nr[b*3+1]+e[2]*L.nr[b*3+2])*-1*0+((e[0]*L.nr[b*3]+e[1]*L.nr[b*3+1]+e[2]*L.nr[b*3+2])-(e[0]*L.nr[a*3]+e[1]*L.nr[a*3+1]+e[2]*L.nr[a*3+2])))*.125,hh=Math.max(-.004,Math.min(.004,h));for(let c=0;c<3;c++)L.p[r*3+c]+=n[c]/l*hh}
  for(let c=0;c<2;c++)L.uv.push(mix(L.uv[a*2+c],L.uv[b*2+c],s));const m=new Map;for(const[k_,x]of L.w[a])m.set(k_,x*(1-s));for(const[k_,x]of L.w[b])m.set(k_,(m.get(k_)||0)+x*s);L.w.push(m);for(const f of['fo','fe','a0','a1','l0','l1'])L[f].push(mix(L[f][a],L[f][b],s));for(const j of L.jg)j.push(mix(j[a],j[b],s));
  if(!cut){[L.fo[r],L.fe[r]]=f2(L.p[r*3],L.p[r*3+1],L.p[r*3+2],L.a0[r],L.a1[r],0,0);if(L.fo[a]<-.015&&L.fo[b]<-.015)L.fo[r]=Math.min(L.fo[r],-.01)}
  return r};
 const lang=(a,b,m)=>(L.p[a*3]-L.p[b*3])**2+(L.p[a*3+1]-L.p[b*3+1])**2+(L.p[a*3+2]-L.p[b*3+2])**2>m*m;
 for(const m of o.g<5?[.024,.017]:[.024]){const o2=[];for(let i=0;i<tr.length;i+=3){const v=[tr[i],tr[i+1],tr[i+2]],e=[lang(v[0],v[1],m),lang(v[1],v[2],m),lang(v[2],v[0],m)],c=e[0]+e[1]+e[2];if(!c){o2.push(...v);continue}
   if(c==3){const x=zw(v[0],v[1]),y=zw(v[1],v[2]),z=zw(v[2],v[0]);o2.push(v[0],x,z,x,v[1],y,z,y,v[2],x,y,z)}
   else if(c==1){const r=e.indexOf(true),a=v[r],b=v[(r+1)%3],d=v[(r+2)%3],x=zw(a,b);o2.push(a,x,d,x,b,d)}
   else{const r=e.indexOf(false),a=v[r],b=v[(r+1)%3],d=v[(r+2)%3],x=zw(b,d),y=zw(d,a);o2.push(a,b,x,a,x,y,y,x,d)}}tr=o2}
 // schneiden: erst Hals/Bund, dann Saum
 for(const F of['fo','fe']){const o2=[];MV.c=new Map;MG.c=new Map;const A=L[F],n0=A.length;for(let i=0;i<n0;i++)if(Math.abs(A[i])<.0008)A[i]=A[i]<0?-.0008:.0008;
  const cu=(a,b)=>{const x=A[a],y=A[b],r=zw(a,b,x/(x-y),true);A[r]=0;return r};
  for(let i=0;i<tr.length;i+=3){const v=[tr[i],tr[i+1],tr[i+2]],s=v.map(q=>A[q]>=0),c=s[0]+s[1]+s[2];if(c==3){o2.push(...v);continue}if(!c)continue;if(c==1){const r=s.indexOf(true),a=v[r],b=v[(r+1)%3],d=v[(r+2)%3];o2.push(a,cu(a,b),cu(a,d))}else{const r=s.indexOf(false),a=v[r],b=v[(r+1)%3],d=v[(r+2)%3],x=cu(b,a),y=cu(d,a);o2.push(b,d,y,b,y,x)}}tr=o2}
 // nur das zusammenhängende Hauptstück behalten
 {const p=new Int32Array(ng);for(let i=0;i<ng;i++)p[i]=i;const fi=x=>{while(p[x]!=x)x=p[x]=p[p[x]];return x};for(let i=0;i<tr.length;i+=3){const a=fi(L.g[tr[i]]);p[fi(L.g[tr[i+1]])]=a;p[fi(L.g[tr[i+2]])]=fi(a)}
  const c=new Map;for(let i=0;i<tr.length;i+=3){const r=fi(L.g[tr[i]]);c.set(r,(c.get(r)||0)+1)}let b=-1,bn=0;for(const[r,n]of c)if(n>bn){bn=n;b=r}tr=tr.filter((_,i)=>fi(L.g[tr[i-i%3]])==b)}
 // verdichten
 const id=new Map,gi=new Map,VL=[];for(let i=0;i<tr.length;i++){let r=id.get(tr[i]);if(r===undefined){r=VL.length;id.set(tr[i],r);VL.push(tr[i]);if(!gi.has(L.g[tr[i]]))gi.set(L.g[tr[i]],gi.size)}tr[i]=r}
 const nG=gi.size,G=VL.map(x=>gi.get(L.g[x])),n=VL.length,Q=new Float32Array(nG*3),NQ=new Float32Array(nG*3),fo=new Float32Array(nG),fe=new Float32Array(nG),rep=new Int32Array(nG);VL.forEach((x,i)=>{const g=G[i];rep[g]=i;for(let c=0;c<3;c++){Q[g*3+c]=L.p[x*3+c];NQ[g*3+c]=L.nr[x*3+c]}fo[g]=L.fo[x];fe[g]=L.fe[x]});
 // Nachbarn und Randkanten je Gruppe
 const NB=Array.from({length:nG},()=>new Set),E=new Map;for(let i=0;i<tr.length;i+=3)for(let c=0;c<3;c++){const a=G[tr[i+c]],b=G[tr[i+(c+1)%3]],d=G[tr[i+(c+2)%3]];NB[a].add(b);NB[b].add(a);const key=a<b?a*nG+b:b*nG+a,e=E.get(key);if(e)e[3]++;else E.set(key,[a,b,d,1,tr[i+c],tr[i+(c+1)%3]])}
 const RD=[...E.values()].filter(e=>e[3]==1),RN=new Map;for(const[a,b]of RD){(RN.get(a)||RN.set(a,[]).get(a)).push(b);(RN.get(b)||RN.set(b,[]).get(b)).push(a)}
 const Tm=new Float32Array(Q.length),glatt=(P,it,l,rand=true,wg=null)=>{for(let s=0;s<it;s++){Tm.set(P);for(let g=0;g<nG;g++){const R=RN.get(g);if(R&&!rand)continue;const M=R||NB[g];if(R&&R.length!=2)continue;let x=0,y=0,z=0,c=0;for(const b of M){x+=Tm[b*3];y+=Tm[b*3+1];z+=Tm[b*3+2];c++}if(!c)continue;const k=l*(wg?wg(g):1);P[g*3]+=(x/c-Tm[g*3])*k;P[g*3+1]+=(y/c-Tm[g*3+1])*k;P[g*3+2]+=(z/c-Tm[g*3+2])*k}}};
 glatt(Q,2,.35);const Q0=new Float32Array(Q);
 // Weite geben, Übergänge (Achsel, Schritt) weich machen
 const val=(F,g)=>L[F][VL[rep[g]]],DV=new Float32Array(nG*3);for(let g=0;g<nG;g++){const d=ziel(Q[g*3],Q[g*3+1],Q[g*3+2],[NQ[g*3],NQ[g*3+1],NQ[g*3+2]],val('a0',g),val('a1',g),0,0,fo[g],fe[g]);DV.set(d,g*3)}
 glatt(DV,o.g<5?3:1,.4);for(let i=0;i<Q.length;i++)Q[i]+=DV[i];glatt(Q,o.g<5?3:2,.35);
 // nie enger als die echte Haut (nur nahe der Kanten sichtbar, dort genau)
 {const{v,NB:NV,GB}=W,tmp=[],mn=o.g>5?.0024:.0034;for(let r=0;r<2;r++)for(let g=0;g<nG;g++){if(Math.min(fo[g],fe[g])>.02&&o.g<5||frau&&o.ob&&!o.arm&&o.g<5&&NQ[g*3+2]>.15&&Q[g*3+1]<yS-.09)continue;const x=Q[g*3],y=Q[g*3+1],z=Q[g*3+2];GB.um(x,y,z,.045,tmp);let bd=1e9;for(const j of tmp){const e=(v[j*3]-x)**2+(v[j*3+1]-y)**2+(v[j*3+2]-z)**2;if(e<bd)bd=e}if(bd>1)continue;let w=0,h=0,nx=0,ny=0,nz=0;
   for(const j of tmp){const dx=x-v[j*3],dy=y-v[j*3+1],dz=z-v[j*3+2],e=dx*dx+dy*dy+dz*dz;if(e>bd+.0006||NV[j*3]*NQ[g*3]+NV[j*3+1]*NQ[g*3+1]+NV[j*3+2]*NQ[g*3+2]<.1)continue;const k_=Math.exp(-(e-bd)*5000);w+=k_;h+=k_*(dx*NV[j*3]+dy*NV[j*3+1]+dz*NV[j*3+2]);nx+=k_*NV[j*3];ny+=k_*NV[j*3+1];nz+=k_*NV[j*3+2]}
   if(!w)continue;const e=mn-h/w;if(e<=0)continue;const l=Math.hypot(nx,ny,nz)||1;Q[g*3]+=nx/l*e;Q[g*3+1]+=ny/l*e;Q[g*3+2]+=nz/l*e}
  glatt(Q,1,.25)}
  // über der Hose bzw. dem Teil darunter bleiben
  if(o.ob&&W.extra.length){const M=96,H=.008,yb=ySaum-.03,Z=Math.ceil((yS-.03-yb)/.008),X=new Float32Array(M*Z);for(const e of W.extra)for(let i=0;i<e.length;i+=3){const j=Math.floor((e[i+1]-yb)/H);if(j<0||j>=Z)continue;const c=rumpf(e[i],e[i+1],e[i+2]),a=((Math.round(c[1]/TAU*M)%M)+M)%M;if(c[2]>X[j*M+a])X[j*M+a]=c[2]}
   {const Y=new Float32Array(X.length);for(let it=0;it<9;it++){Y.set(X);for(let j=0;j<Z;j++)for(let a=0;a<M;a++){let s=0;const u=Y[Math.min(Z-1,j+1)*M+a],d=Y[Math.max(0,j-1)*M+a],l=Y[j*M+(a+1)%M],r=Y[j*M+(a+M-1)%M],q=Y[j*M+a];X[j*M+a]=it<3?Math.max(q,l,r,it<2?Math.max(u,d):0):(q*2+u+d+l+r)/6}}
    for(let h=1;h<=14;h++){const c=Math.cos(TAU/M*h);Y.set(X);for(let j=0;j<Z;j++)for(let a=0;a<M;a++){const p=Y[j*M+(a+h)%M],q=Y[j*M+(a+M-h)%M],s=2*p*q*c/(p+q||1);if(s>X[j*M+a])X[j*M+a]=s}}}
   for(let g=0;g<nG;g++){const y=Q[g*3+1],j=Math.floor((y-yb)/H);if(j<0||j>=Z||Math.max(val('a0',g),val('a1',g))>.35)continue;const c=rumpf(Q[g*3],y,Q[g*3+2]),a=((Math.round(c[1]/TAU*M)%M)+M)%M;const u_=(c[1]/TAU*M%M+M)%M,a0_=Math.floor(u_)%M,f_=u_-Math.floor(u_),jf=(y-yb)/H-j,at=k=>mix(X[k*M+a0_],X[k*M+(a0_+1)%M],f_),e=mix(at(j),at(Math.min(Z-1,j+1)),jf)+.0035-c[2];if(e>0&&e<.05){const e2=e*mix(1,sm(.0,.05,Math.min(fo[g],fe[g])),sm(yS-.22,yS-.14,y));Q[g*3]+=c[3][0]*e2;Q[g*3+2]+=c[3][2]*e2}}
   glatt(Q,1,.2)}
 // ---- Nähen: Bildpunkte, Saum innen umschlagen ----
 const p=[],uv=[],aux=[],bu=[],jg=W.jig.map(()=>[]),ws=[],t=tr.slice(),grp=[...G];
 const wUV=(x,y,z,a0,a1)=>{const a=Math.max(a0,a1),s=a0>a1?0:1;if(o.ob&&a>.5&&o.arm)return oArm[s](x,y,z)[1];if(!o.ob){const k_=sm(CR+.07,CR-.07,y),k2=mix(y<CR?1:0,k_,sm(.05,.09,Math.abs(x))),A=rumpf(x,y,z)[3],B=oBein[x>0?0:1](x,y,z)[3];return Math.atan2(mix(A[0],B[0],k2),mix(A[2],B[2],k2))}return rumpf(x,y,z)[1]};
 for(let i=0;i<n;i++){const x=VL[i],g=G[i];p.push(Q[g*3],Q[g*3+1],Q[g*3+2]);uv.push(wUV(Q0[g*3],Q0[g*3+1],Q0[g*3+2],L.a0[x],L.a1[x])/TAU,o.ob?Math.max(L.a0[x],L.a1[x]):Q0[g*3+1]<CR?1:0);aux.push(Math.max(0,fo[g]),Math.max(0,fe[g]));bu.push(L.uv[x*2],L.uv[x*2+1]);ws.push(L.w[x]);jg.forEach((a,j)=>a.push(L.jg[j][x]))}
 // echter Abstand zur genähten Kante (Bündchen und Nähte laufen genau daneben)
 {const top=new Uint8Array(nG),bot=new Uint8Array(nG);for(const[a,b]of RD)for(const g of[a,b]){if(fo[g]<=fe[g])top[g]=1;else bot[g]=1}const dT=abstand(Q,RD,nG,e=>top[e[0]]&&top[e[1]]),dB=abstand(Q,RD,nG,e=>bot[e[0]]&&bot[e[1]]);for(let i=0;i<n;i++){const g=G[i];aux[i*2]=dT[g]>.11?Math.max(.11,aux[i*2]):dT[g];aux[i*2+1]=dB[g]>.11?Math.max(.11,aux[i*2+1]):dB[g]}}
 // Richtung aus dem Stoff hinaus und Flächennormale je Randpunkt
 {const ou=new Map,add=(m,g,v)=>{const a=m.get(g)||m.set(g,[0,0,0]).get(g);for(let c=0;c<3;c++)a[c]+=v[c]},nm=new Map;
  for(const[a,b,d]of RD){const A=[Q[a*3],Q[a*3+1],Q[a*3+2]],B=[Q[b*3],Q[b*3+1],Q[b*3+2]],C=[Q[d*3],Q[d*3+1],Q[d*3+2]],e=B.map((x,c)=>x-A[c]),le=Math.hypot(...e)||1;for(let c=0;c<3;c++)e[c]/=le;const h=C.map((x,c)=>x-A[c]),k_=h[0]*e[0]+h[1]*e[1]+h[2]*e[2],out=h.map((x,c)=>-(x-e[c]*k_)),l=Math.hypot(...out)||1;for(let c=0;c<3;c++)out[c]/=l;const N=[e[1]*-out[2]+e[2]*out[1],e[2]*-out[0]+e[0]*out[2],e[0]*-out[1]+e[1]*out[0]];for(const g of[a,b]){add(ou,g,out);add(nm,g,N)}}
  const dick=o.look=='leder'||o.look=='weste'||o.look=='hoodie'||o.look=='gi'?.0034:o.g>5?.0012:.0022,um=o.g>5?.005:.009,ring=new Map;let gz=nG;
  for(const e of RD)for(const i of[e[4],e[5]]){if(ring.has(i))continue;const g=G[i],O=ou.get(g),lo=Math.hypot(...O)||1,N=nm.get(g),ln=Math.hypot(...N)||1,ids=[];
   for(const[u,w]of[[dick*.45,-dick*.5],[-.002,-dick],[-um,-dick*1.35]]){const j=p.length/3;for(let c=0;c<3;c++)p.push(Q[g*3+c]+O[c]/lo*u+N[c]/ln*w);uv.push(uv[i*2],uv[i*2+1]);aux.push(aux[i*2]-(u<-.001?1e-4:0),aux[i*2+1]);bu.push(bu[i*2],bu[i*2+1]);ws.push(ws[i]);jg.forEach(a=>a.push(a[i]));grp.push(nG+g*3+ids.length);ids.push(j)}ring.set(i,ids)}
  for(const e of RD){let a=[e[4],...ring.get(e[4])],b=[e[5],...ring.get(e[5])];for(let s=0;s<3;s++)t.push(b[s],a[s],a[s+1],b[s],a[s+1],b[s+1])}}
 const N=p.length/3,ji=new Uint8Array(N*4),jw=new Uint8Array(N*4),fuss={};if(!o.ob)for(const s of['_l','_r'])fuss[W.ix['foot'+s]]=fuss[W.ix['ball'+s]]=W.ix['calf'+s];
 for(let i=0;i<N;i++){const m=new Map;for(const[b,x]of ws[i]){const c=fuss[b]??b;m.set(c,(m.get(c)||0)+x)}const l=[...m].sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((a,b)=>a+b[1],0),q=l.map(e=>Math.floor(e[1]/s*255));q[0]+=255-q.reduce((a,b)=>a+b,0);l.forEach(([b],c)=>{ji[i*4+c]=b;jw[i*4+c]=q[c]})}
 let pt={p:new Float32Array(p),uv:new Float32Array(uv),aux:new Float32Array(aux),buv:new Float32Array(bu),jg:jg.map(a=>new Float32Array(a)),ji,jw,t:new Uint32Array(t)};
 // Gelenke: Achsel und Schritt weich, damit nichts reißt
 pt=schritt(pt,CR,W.ix.thigh_l,W.ix.thigh_r,o.ob?.2:.15,o.ob?.05:.09,14,.6);
 if(o.ob&&o.g<5){const AX=Sch.map(q=>[q[0]*.85,q[1]-.06,q[2]]),PP=pt.p;pt=glattGew(pt,i=>{let m=0;for(const q of AX){const d=Math.hypot(PP[i*3]-q[0],PP[i*3+1]-q[1],PP[i*3+2]-q[2]);m=Math.max(m,1-sm(.05,.12,d))}return m*.6},6)}
 // Weite Hosen: unter dem Po und an der Hüfte weich mitgehen (sonst harte Kante, wenn das Bein nach vorn geht)
 if(!o.ob&&o.g<5){const PP=pt.p;pt=glattGew(pt,i=>i<n?.75*sm(CR-.15,CR-.07,PP[i*3+1])*sm(CR+.12,CR+.04,PP[i*3+1])*sm(.02,.05,Math.min(aux[i*2],aux[i*2+1]))*sm(.03,.07,Math.abs(PP[i*3])):0,16)}
 pt.grp=grp;W.extra.push(pt.p.subarray(0,n*3));
 // Bedeckte Haut: sicher unter dem Stoff
 const rand=o.g>5?.014:.04,deck=new Uint8Array(N0);for(let q=0;q<N0;q++)deck[q]=FO[q]>(o.offen||o.hals=='v'?.03:o.hals=='rund'?.036:rand*.7)&&FE[q]>rand&&(o.arm||!o.ob||Math.max(aw[0][q],aw[1][q])<.6)?1:0;
 const tief=new Float32Array(N0);for(let q=0;q<N0;q++)tief[q]=(o.g<5?.009:.004)*sm(.003,.028,Math.min(FO[q],FE[q]));
 return{pt,deck,tief,o,rumpf,T,PY,CR,ySaum,innen:(x,y,z)=>Math.min(...f2(x,y,z,0,0,0,0))}}

// glatte Normalen über Gruppen gleicher Stelle
export function normalen(P,t,grp){let m=0;for(const g of grp)if(g>m)m=g;const A=new Float32Array((m+1)*3),n=P.length/3;for(let k=0;k<t.length;k+=3){const a=t[k]*3,b=t[k+1]*3,c=t[k+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2],x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;for(const i of[t[k],t[k+1],t[k+2]]){const g=grp[i]*3;A[g]+=x;A[g+1]+=y;A[g+2]+=z}}
 const N=new Float32Array(n*3);for(let i=0;i<n;i++){const g=grp[i]*3,l=Math.hypot(A[g],A[g+1],A[g+2])||1;N[i*3]=A[g]/l;N[i*3+1]=A[g+1]/l;N[i*3+2]=A[g+2]/l}return N}

// Rohr-Netz um den Körper (Gürtel, Rock der Robe): z Zeilen [y, Radius-Funktion(w), aux], Gewichte-Funktion
function band(W,NW,zeilen,gew,zu=true,w0=0,w1=TAU){const p=[],uv=[],aux=[],ji=[],jw=[],t=[],grp=[],zm=W.zm,M=NW+1;zeilen.forEach(([y,rf,ax],r)=>{for(let i=0;i<=NW;i++){const w=w0+(w1-w0)*i/NW,R=typeof rf=='function'?rf(w):rf,x=Math.sin(w)*R,z=zm(typeof y=='function'?y(w):y)+Math.cos(w)*R,Y=typeof y=='function'?y(w):y;p.push(x,Y,z);uv.push(w/TAU,Y*3);aux.push(ax[0],ax[1]);const g=gew(x,Y,z,w);for(let c=0;c<4;c++){ji.push(g[c]?g[c][0]:0);jw.push(g[c]?g[c][1]:0)}grp.push(zu&&i==NW?r*M:r*M+i)}});
 for(let r=0;r<zeilen.length-1;r++)for(let i=0;i<NW;i++){const a=r*M+i,b=a+1,c=a+M,d=c+1;t.push(a,c,b,b,c,d)}
 return{p:new Float32Array(p),uv:new Float32Array(uv),aux:new Float32Array(aux),ji:new Uint8Array(ji),jw:new Uint8Array(jw),t:new Uint32Array(t),grp}}
const pak=L=>{L=L.filter(e=>e[1]>.002).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=L.reduce((a,b)=>a+b[1],0),q=L.map(e=>Math.floor(e[1]/s*255));q[0]+=255-q.reduce((a,b)=>a+b,0);return L.map((e,i)=>[e[0],q[i]])};
// Hülle eines fertigen Teils um die Körpermitte: Radius(Winkel) in einem Höhenbereich
function huelle(P,zm,y0,y1,N=96){const R=new Float32Array(N);for(let i=0;i<P.length;i+=3){const y=P[i+1];if(y<y0||y>y1)continue;const x=P[i],z=P[i+2]-zm(y),a=((Math.round(Math.atan2(x,z)/TAU*N)%N)+N)%N,r=Math.hypot(x,z);if(r<.3&&r>R[a])R[a]=r}
 for(let it=0;it<12;it++)for(let a=0;a<N;a++)if(!R[a])R[a]=Math.max(R[(a+1)%N],R[(a+N-1)%N]);const T=new Float32Array(N);for(let it=0;it<5;it++){T.set(R);for(let a=0;a<N;a++)R[a]=Math.max(R[a]*.999,(T[(a+1)%N]+T[a]*2+T[(a+N-1)%N])/4)}
 return w=>{const u=((w/TAU*N)%N+N)%N,a=Math.floor(u)%N,f=u-Math.floor(u);return R[a]*(1-f)+R[(a+1)%N]*f}}
const mitte=W=>{const z=(W.P('spine_01')[2]+W.P('spine_03')[2])/2;W.zm=()=>z};
// Gürtel: flaches Band, liegt auf der Jacke
export function guertel(W,P,y,h=.021){mitte(W);const R=huelle(P,W.zm,y-h-.006,y+h+.006),I=W.ix,g=(x,Y)=>pak([[I.pelvis,1-sm(W.PY+.02,W.P('spine_01')[1]+.05,Y)],[I.spine_01,sm(W.PY+.02,W.P('spine_01')[1]+.05,Y)]]),d=.0055,k=w=>.0025*sm(.5,.1,Math.abs(((w+Math.PI)%TAU)-Math.PI));
 const b=band(W,96,[[y+h,w=>R(w)+.0005,[.3,0]],[y+h,w=>R(w)+d+k(w),[.3,0]],[y+h*.6,w=>R(w)+d+.0012+k(w),[.3,h*.4]],[y,w=>R(w)+d+.0014+k(w),[.3,h]],[y-h*.6,w=>R(w)+d+.0012+k(w),[.3,h*.4]],[y-h,w=>R(w)+d+k(w),[.3,0]],[y-h,w=>R(w)+.0005,[.3,0]]],g);b.vorn=W.zm(y)+R(0)+d+.002;return b}
// Rock der Box-Robe: fällt vom Gürtel bis übers Knie, vorne überlappt
export function rock(W,P,y0,U){mitte(W);const{v,CR}=W,KN=W.P('calf_l')[1],y1=KN+.06,Z=26,NW=104,I=W.ix,all=[v.subarray(0,W.N0*3),...W.extra];
 // größter Umfang je Höhe (Beine, Hose), nach unten nie enger
 const H=[];for(let r=0;r<=Z;r++){const y=mix(y0,y1,r/Z),R=new Float32Array(96);for(const a of all)for(let i=0;i<a.length;i+=3){if(Math.abs(a[i+1]-y)>.016||Math.abs(a[i])>.27)continue;const x=a[i],z=a[i+2]-W.zm(y),d=Math.hypot(x,z),k=((Math.round(Math.atan2(x,z)/TAU*96)%96)+96)%96;if(y>CR+.05&&d>.24)continue;if(d>R[k])R[k]=d}
  for(let it=0;it<20;it++)for(let a=0;a<96;a++)if(!R[a])R[a]=Math.max(R[(a+1)%96],R[(a+95)%96]);for(let q=0;q<2;q++)for(let h=1;h<16;h++){const c=Math.cos(TAU/96*h),T=R.slice();for(let a=0;a<96;a++){const p=T[(a+h)%96],s=T[(a+96-h)%96],m=2*p*s*c/(p+s);if(m>R[a])R[a]=m}}
  if(r)for(let a=0;a<96;a++)R[a]=Math.max(R[a],H[r-1][a]-.0008);for(let it=0;it<8;it++){const T=R.slice();for(let a=0;a<96;a++)R[a]=(T[(a+1)%96]+T[a]*2+T[(a+95)%96])/4}H.push(R)}
 const ra=(r,w)=>{const u=((w/TAU*96)%96+96)%96,a=Math.floor(u)%96,f=u-Math.floor(u);return H[r][a]*(1-f)+H[r][(a+1)%96]*f};
 const ze=[];for(let r=0;r<=Z;r++){const u=r/Z,y=mix(y0,y1,u);ze.push([y,w=>{const a=w-TAU/2,lap=sm(.35,0,w-WA)*.008;return ra(r,w)+.012+.05*u+lap+falteR(w,u)},[.3,(1-u)*(y0-y1)]])}
 const falteR=(w,u)=>u*(.008*Math.sin(w*9+1.3*weich(u*2,2))+.006*Math.sin(w*14+2+weich(u*3,7)*2)),WA=-.32;
 // Saum umschlagen
 const le=ze[Z];ze.push([y1-.001,w=>le[1](w)-.003,[.3,0]],[y1+.014,w=>le[1](w)-.004,[.3,0]]);
 const g=(x,Y,Z_)=>{const d=sm(y0-.02,CR-.1,Y)*.96,l=sm(-.09,.09,x),k=sm(W.PY+.02,W.P('spine_01')[1]+.05,Y),u=U?sm(CR-.13,CR+.02,Y):0;if(u>0){// an der Hüfte wie die Hose darunter, sonst sticht sie beim Tritt durch
   let b=0,bd=1e9;for(let i=0;i<U.p.length;i+=3){const e=(U.p[i]-x)**2+(U.p[i+1]-Y)**2+(U.p[i+2]-Z_)**2;if(e<bd){bd=e;b=i/3}}const m=new Map([[I.spine_01,(1-d)*k*(1-u)],[I.pelvis,(1-d)*(1-k)*(1-u)],[I.thigh_l,d*l*(1-u)],[I.thigh_r,d*(1-l)*(1-u)]]);for(let c=0;c<4;c++){const w=U.jw[b*4+c]/255*u;if(w)m.set(U.ji[b*4+c],(m.get(U.ji[b*4+c])||0)+w)}return pak([...m])}
  return pak([[I.spine_01,(1-d)*k],[I.pelvis,(1-d)*(1-k)],[I.thigh_l,d*l],[I.thigh_r,d*(1-l)]])};
 const b=band(W,NW,ze,g,false,WA,TAU+.32);return b}
