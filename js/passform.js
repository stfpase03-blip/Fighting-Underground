// Passform: Kleidung und Haare liegen auf dem Koerper, egal wie er gebaut ist.
// Stoff spannt sich ueber Mulden (zwischen Brust, Bauchmuskeln, Wirbelsaeule) statt wie Farbe anzuliegen,
// bleibt immer ueber der Haut und ueber den inneren Schichten, und bewegt sich mit den Gewichten des Koerpers darunter.

// Normalen des Koerpers je Punkt (Index wie Baukasten)
export function koerperNormalen(v,bt,vi,n0){const N=new Float32Array(n0*3);
 for(let k=0;k<bt.length;k+=3){const a=vi[bt[k]],b=vi[bt[k+1]],c=vi[bt[k+2]];if(a>=n0||b>=n0||c>=n0)continue;
  const ux=v[b*3]-v[a*3],uy=v[b*3+1]-v[a*3+1],uz=v[b*3+2]-v[a*3+2],wx=v[c*3]-v[a*3],wy=v[c*3+1]-v[a*3+1],wz=v[c*3+2]-v[a*3+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;
  for(const i of[a,b,c]){N[i*3]+=nx;N[i*3+1]+=ny;N[i*3+2]+=nz}}
 for(let i=0;i<n0;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l}return N}

// geglaetteter Koerper (ohne Bauchmuskeln, Brustwarzen, Rippen): darauf liegt Stoff. Taubin: glaettet ohne zu schrumpfen
export function glatt(v,bt,vi,n0,it=40){const S=Array.from({length:n0},()=>new Set);for(let k=0;k<bt.length;k+=3){const a=vi[bt[k]],b=vi[bt[k+1]],c=vi[bt[k+2]];if(a>=n0||b>=n0||c>=n0)continue;S[a].add(b).add(c);S[b].add(a).add(c);S[c].add(a).add(b)}
 const A=S.map(x=>Int32Array.from(x)),P=new Float32Array(v.subarray(0,n0*3)),T=new Float32Array(n0*3);
 for(let i=0;i<it*2;i++){const l=i&1?-.53:.5;for(let j=0;j<n0;j++){const a=A[j];if(!a.length){T[j*3]=P[j*3];T[j*3+1]=P[j*3+1];T[j*3+2]=P[j*3+2];continue}let x=0,y=0,z=0;for(const b of a){x+=P[b*3];y+=P[b*3+1];z+=P[b*3+2]}const k=1/a.length;
  T[j*3]=P[j*3]+(x*k-P[j*3])*l;T[j*3+1]=P[j*3+1]+(y*k-P[j*3+1])*l;T[j*3+2]=P[j*3+2]+(z*k-P[j*3+2])*l}P.set(T)}
 return P}
// Gitter fuer schnelle Suche nach Koerperpunkten
export class Gitter{
 constructor(v,n0,h=.025){this.v=v;this.h=h;const M=new Map;for(let i=0;i<n0;i++){const k=this.key(v[i*3],v[i*3+1],v[i*3+2]);let a=M.get(k);if(!a)M.set(k,a=[]);a.push(i)}this.M=M}
 key(x,y,z){const h=this.h;return((Math.floor(x/h)+512)*1024+(Math.floor(y/h)+512))*1024+(Math.floor(z/h)+512)}
 // alle Punkte im Abstand r (in out schreiben)
 um(x,y,z,r,out){out.length=0;const h=this.h,v=this.v,n=Math.ceil(r/h),cx=Math.floor(x/h),cy=Math.floor(y/h),cz=Math.floor(z/h),r2=r*r;
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(let k=-n;k<=n;k++){const a=this.M.get(((cx+i+512)*1024+(cy+j+512))*1024+(cz+k+512));if(!a)continue;
   for(const b of a){const dx=v[b*3]-x,dy=v[b*3+1]-y,dz=v[b*3+2]-z;if(dx*dx+dy*dy+dz*dz<r2)out.push(b)}}return out}}

// Kandidaten je Punkt einmal sammeln (flach: off/idx)
// NN/NB: nur Koerperpunkte, deren Richtung zur Richtung des Stoffs passt (nicht das Kinn ueber dem Kragen)
function kand(G,P,r,NN,NB){const n=P.length/3,off=new Int32Array(n+1),L=[],tmp=[];for(let i=0;i<n;i++){off[i]=L.length;G.um(P[i*3],P[i*3+1],P[i*3+2],r,tmp);
 for(const b of tmp){if(NN&&NN[i*3]*NB[b*3]+NN[i*3+1]*NB[b*3+1]+NN[i*3+2]*NB[b*3+2]<.15)continue;L.push(b)}}off[n]=L.length;return{off,idx:Int32Array.from(L)}}
function naechster(v,P,i,C){let best=-1,bd=1e9;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];for(let q=C.off[i];q<C.off[i+1];q++){const b=C.idx[q],dx=v[b*3]-x,dy=v[b*3+1]-y,dz=v[b*3+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;best=b}}return best}
// Punkt i ueber die Haut (und die Schichten darunter) heben; gibt Hoehe ueber dem naechsten Koerperpunkt
// K = {v,N (echte Haut), vs,NS (geglaettet)}; rand: nah am Saum, dort ist die echte Haut sichtbar
function heben(K,shell,P,i,C,g,rand){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],vs=K.vs,NS=K.NS;let W=0,h=0,nx=0,ny=0,nz=0,sh=0,bd=1e9,bn=-1;
 // weiche Flaeche: Mittel der Ebenen der nahen Koerperpunkte (keine Kanten, keine Stufen)
 for(let q=C.off[i];q<C.off[i+1];q++){const b=C.idx[q],dx=x-vs[b*3],dy=y-vs[b*3+1],dz=z-vs[b*3+2],d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;bn=b}const w=Math.exp(-d*3500);if(w<1e-4)continue;
  W+=w;h+=w*(dx*NS[b*3]+dy*NS[b*3+1]+dz*NS[b*3+2]);nx+=w*NS[b*3];ny+=w*NS[b*3+1];nz+=w*NS[b*3+2];sh=Math.max(sh,shell[b]*Math.min(1,w*4))}
 if(bn<0)return 0;if(W<1e-6){W=1;const b=bn;h=(x-vs[b*3])*NS[b*3]+(y-vs[b*3+1])*NS[b*3+1]+(z-vs[b*3+2])*NS[b*3+2];nx=NS[b*3];ny=NS[b*3+1];nz=NS[b*3+2];sh=shell[b]}
 h/=W;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const need=Math.max(g,sh>0?sh+.003:0);
 if(h<need){const d=Math.min(need-h,.03);P[i*3]+=nx*d;P[i*3+1]+=ny*d;P[i*3+2]+=nz*d;h+=d}
 if(rand){const v=K.v,N=K.N,b=naechster(v,P,i,C),e=(P[i*3]-v[b*3])*N[b*3]+(P[i*3+1]-v[b*3+1])*N[b*3+1]+(P[i*3+2]-v[b*3+2])*N[b*3+2];if(e<g){const d=g-e;P[i*3]+=N[b*3]*d;P[i*3+1]+=N[b*3+1]*d;P[i*3+2]+=N[b*3+2]*d}}
 return h}
function nachbarn(t,n){const S=Array.from({length:n},()=>new Set);for(let k=0;k<t.length;k+=3){const a=t[k],b=t[k+1],c=t[k+2];S[a].add(b).add(c);S[b].add(a).add(c);S[c].add(a).add(b)}
 const off=new Int32Array(n+1),L=[];for(let i=0;i<n;i++){off[i]=L.length;for(const j of S[i])L.push(j)}off[n]=L.length;return{off,idx:Int32Array.from(L)}}

// Stoff anpassen. I3/W3: Dreieck des Koerpers und Gewichte, O: gespeicherter Abstand, aux: Abstand zu den Raendern
// o.s: wie weit (Anteil des gespeicherten Abstands), o.min: kleinster Abstand, o.it: wie oft glaetten (0 = starr, z.B. Schuhe)
export function anpassen(K,G,shell,I3,W3,O,t,aux,o){const n=I3.length/3,P=new Float32Array(n*3),g=new Float32Array(n),NN=new Float32Array(n*3);
 for(let i=0;i<n;i++){const q=i*3;let nx=0,ny=0,nz=0;for(let c=0;c<3;c++){const w=W3[q+c],j=I3[q+c]*3,Nn=o.it?K.NS:K.N,Vv=o.it?K.vs:K.v;nx+=w*Nn[j];ny+=w*Nn[j+1];nz+=w*Nn[j+2];for(let e=0;e<3;e++)P[q+e]+=w*Vv[j+e]}
  const m=Math.hypot(O[q],O[q+1],O[q+2]),l=Math.hypot(nx,ny,nz)||1;NN[q]=nx/l;NN[q+1]=ny/l;NN[q+2]=nz/l;if(o.it){g[i]=Math.max(o.min,m*o.s)}else{g[i]=o.min;for(let e=0;e<3;e++)P[q+e]+=O[q+e]}}
 let C=kand(G,P,.04,NN,K.NS);
 if(o.it){const A=nachbarn(t,n),lam=new Float32Array(n),T=new Float32Array(n*3),R=new Uint8Array(n);
  for(let i=0;i<n;i++){const e=aux?Math.min(aux[i*2],aux[i*2+1]):9;lam[i]=.55*Math.max(.2,Math.min(1,Math.max(0,(e-.004)/.02)));R[i]=e<.035}
  // Abstand selbst glaetten: grosse Form (weite Beine, Buendchen) bleibt, kleine Wellen verschwinden
  const g2=new Float32Array(n);for(let it=0;it<16;it++){for(let i=0;i<n;i++){const a=A.off[i],b=A.off[i+1];if(b==a||!lam[i]){g2[i]=g[i];continue}let m=0;for(let q=a;q<b;q++)m+=g[A.idx[q]];g2[i]=g[i]*.4+.6*m/(b-a)}g.set(g2)}
  for(let i=0;i<n;i++){g[i]=Math.max(o.min,g[i]);for(let e=0;e<3;e++)P[i*3+e]+=NN[i*3+e]*g[i]}
  C=kand(G,P,.04,NN,K.NS);
  for(let it=0;it<o.it;it++){
   // wie ein gespanntes Tuch: jeder Punkt zieht zur Mitte seiner Nachbarn, dann zurueck ueber die Haut
   // straff (taut): zieht sich zusammen wie ein Gummi; locker: Taubin, glaettet nur Falten und Kanten weg, behaelt die Weite
   const f=o.taut||!(it&1)?1:-1.06;
   for(let i=0;i<n;i++){const a=A.off[i],b=A.off[i+1];if(b==a||!lam[i]){T[i*3]=P[i*3];T[i*3+1]=P[i*3+1];T[i*3+2]=P[i*3+2];continue}let x=0,y=0,z=0;for(let q=a;q<b;q++){const j=A.idx[q]*3;x+=P[j];y+=P[j+1];z+=P[j+2]}const k=1/(b-a);
    T[i*3]=P[i*3]+(x*k-P[i*3])*lam[i]*f;T[i*3+1]=P[i*3+1]+(y*k-P[i*3+1])*lam[i]*f;T[i*3+2]=P[i*3+2]+(z*k-P[i*3+2])*lam[i]*f}
   P.set(T);for(let i=0;i<n;i++)heben(K,shell,P,i,C,g[i],R[i])}
  if(o.drape){const P0=new Float32Array(P);vorhang(P,NN,t,aux,o.drape);
   // Uebergaenge weich machen (nur wo der Vorhang etwas verschoben hat)
   const mv=new Float32Array(n);for(let i=0;i<n;i++)mv[i]=Math.min(1,Math.abs(P[i*3+2]-P0[i*3+2])*200);
   for(let it=0;it<6;it++){for(let i=0;i<n;i++){const a=A.off[i],b=A.off[i+1];let m=mv[i];for(let q=a;q<b;q++)m=Math.max(m,mv[A.idx[q]]);if(b==a||!m||!lam[i]){T.set(P.subarray(i*3,i*3+3),i*3);continue}let x=0,y=0,z=0;for(let q=a;q<b;q++){const j=A.idx[q]*3;x+=P[j];y+=P[j+1];z+=P[j+2]}const k=1/(b-a),l=.5*m;
     T[i*3]=P[i*3]+(x*k-P[i*3])*l;T[i*3+1]=P[i*3+1]+(y*k-P[i*3+1])*l;T[i*3+2]=P[i*3+2]+(z*k-P[i*3+2])*l}P.set(T);for(let i=0;i<n;i++)heben(K,shell,P,i,C,g[i],R[i])}}}
 else for(let i=0;i<n;i++)heben(K,shell,P,i,C,g[i],1);
 return{P,C}}
// Vorhang: vorne faellt der Stoff von der Brust (oder dem Bauch) gerade herunter statt sich darunter anzuschmiegen
function vorhang(P,NN,t,aux,k){const n=P.length/3,I=[];for(let i=0;i<n;i++)if(NN[i*3+2]>.05&&NN[i*3+1]<.6)I.push(i);I.sort((a,b)=>P[b*3+1]-P[a*3+1]);
 const B=new Map,h=.02;for(const i of I){const x=P[i*3],y=P[i*3+1],bx=Math.floor(x/h);let best=-1e9;for(let d=-1;d<=1;d++){const e=B.get(bx+d);if(e!==undefined&&e>best)best=e}
  const z=best+k*y,e=aux?aux[i*2]:9,w=Math.min(1,Math.max(0,(e-.004)/.015));if(z>P[i*3+2])P[i*3+2]+=(z-P[i*3+2])*w;const val=P[i*3+2]-k*y;if(val>(B.get(bx)??-1e9))B.set(bx,val)}}
// Schicht merken: wie hoch liegt der Stoff ueber jedem Koerperpunkt
export function schicht(K,G,shell,P){const v=K.vs,N=K.NS;const tmp=[];for(let i=0;i<P.length/3;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];G.um(x,y,z,.03,tmp);
 for(const b of tmp){const h=(x-v[b*3])*N[b*3]+(y-v[b*3+1])*N[b*3+1]+(z-v[b*3+2])*N[b*3+2];if(h>shell[b]&&h<.12){const lx=x-v[b*3]-N[b*3]*h,ly=y-v[b*3+1]-N[b*3+1]*h,lz=z-v[b*3+2]-N[b*3+2]*h;if(lx*lx+ly*ly+lz*lz<.018*.018)shell[b]=h}}}}

// bis 4 Knochen je Punkt, Summe genau 255
function pack4(E,ji,jw,i){const L=E.filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,e)=>a+e[1],0)||1,q=L.map(e=>Math.floor(e[1]/s*255));q[0]+=255-q.reduce((a,b)=>a+b,0);L.forEach(([b],k)=>{ji[i*4+k]=b;jw[i*4+k]=q[k]})}
// Haut-Gewichte des Koerpers auf den Stoff uebertragen: Stoff bewegt sich genau wie die Haut darunter
export function koerperGewichte(I3,W3,pm,bji,bjw){const n=I3.length/3,ji=new Uint8Array(n*4),jw=new Uint8Array(n*4),acc=new Map;
 for(let i=0;i<n;i++){acc.clear();for(let c=0;c<3;c++){const m=pm[I3[i*3+c]],w=W3[i*3+c];if(m<0||w<=0)continue;for(let k=0;k<4;k++){const b=bji[m*4+k],x=bjw[m*4+k]*w;if(x>0)acc.set(b,(acc.get(b)||0)+x)}}
  pack4([...acc],ji,jw,i)}
 return{ji,jw}}

// Haare: lange Teile liegen auf Schultern, Ruecken und Brust (nicht im Koerper) und folgen unten dem Oberkoerper statt dem Kopf
export function haarAuflegen(K,G,shell,P,ji,jw,J,ix){const n=P.length/3,yN=J[ix.neck_01][1],hd=ix.head,sp=ix.spine_03,nk=ix.neck_01,C=kand(G,P,.05),ji2=new Uint8Array(ji),jw2=new Uint8Array(jw);
 for(let i=0;i<n;i++){const y=P[i*3+1];if(y>yN+.03)continue;
  // nur Teile, die nah am Hals oder tiefer liegen
  heben(K,shell,P,i,C,.005,1);
  const t=Math.min(1,Math.max(0,(yN+.03-y)/.16)),tt=t*t*(3-2*t);if(tt<=0)continue;
  // Gewicht vom Kopf auf Hals und Brustwirbel verschieben
  const W={};for(let k=0;k<4;k++)if(jw[i*4+k])W[ji[i*4+k]]=(W[ji[i*4+k]]||0)+jw[i*4+k];const h=W[hd]||0;if(!h)continue;
  W[hd]=h*(1-tt);W[nk]=(W[nk]||0)+h*tt*.35;W[sp]=(W[sp]||0)+h*tt*.65;
  for(let k=0;k<4;k++){ji2[i*4+k]=0;jw2[i*4+k]=0}pack4(Object.entries(W).map(([b,x])=>[+b,x]),ji2,jw2,i)}
 return{ji:ji2,jw:jw2}}
// Hosenbund: hinten sitzt der Bund aus dem Baukasten tief (halber Po frei). Obere Punkte hinten nach oben ziehen,
// bis der Bund hinten so hoch wie vorne sitzt, dann wieder in gleichem Abstand auf die (geglättete) Haut legen
// Abstand zur Haut an einer Stelle: gewichtete Ebene der nahen Körperpunkte (wie beim Anpassen)
const tmpF=[];
function flaeche(K,G,x,y,z){const vs=K.vs,NS=K.NS;G.um(x,y,z,.05,tmpF);let W=0,h=0,nx=0,ny=0,nz=0;for(const b of tmpF){const dx=x-vs[b*3],dy=y-vs[b*3+1],dz=z-vs[b*3+2],w=Math.exp(-(dx*dx+dy*dy+dz*dz)*3500);W+=w;h+=w*(dx*NS[b*3]+dy*NS[b*3+1]+dz*NS[b*3+2]);nx+=w*NS[b*3];ny+=w*NS[b*3+1];nz+=w*NS[b*3+2]}
 if(W<1e-6)return null;const l=Math.hypot(nx,ny,nz)||1;return[h/W,nx/l,ny/l,nz/l]}
// Punkt i nach (x,y,z) schieben und wieder mit dem alten Abstand g auf die Haut legen
// Liegt der Punkt weit weg von der Haut (z. B. nach dem Hochziehen über einem großen Po), zuerst auf gleicher Höhe zur nächsten Hautstelle holen
const tmpN=[];
function holen(K,G,x,y,z,g){const vs=K.vs,NS=K.NS;G.um(x,y,z,.18,tmpN);let b=-1,bd=1e9;for(const j of tmpN){const dx=x-vs[j*3],dy=(y-vs[j*3+1])*4,dz=z-vs[j*3+2],e=dx*dx+dy*dy+dz*dz;if(e<bd){bd=e;b=j}}
 return b<0?null:[vs[b*3]+NS[b*3]*g,y,vs[b*3+2]+NS[b*3+2]*g]}
function legen(K,G,P,i,x,y,z,g){let X=x,Y=y,Z=z;const f=flaeche(K,G,X,Y,Z);if(!f||Math.abs(f[0]-g)>.015){const h=holen(K,G,X,Y,Z,g);if(h)[X,Y,Z]=h}for(let k=0;k<5;k++){const f=flaeche(K,G,X,Y,Z);if(!f)break;const d=g-f[0];X+=f[1]*d;Y+=f[2]*d;Z+=f[3]*d}P[i*3]=X;P[i*3+1]=Y;P[i*3+2]=Z}
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// Hosenbund rundherum gleichmäßig: Oberkante je Winkel um die Hüfte (24 Fächer), Ziel steigt weich von vorne (vorn) nach hinten (Becken+13 cm),
// ohne Knick an der Seite. vorn = Höhe vorne (Leggings bis zum Bauchnabel), sonst bleibt vorne wie es ist
export function bundHoch(K,G,P,py,vorn,heben,enge,tri){const GW=new Map;const n=P.length/3,NB=24;let xc=0,zc=0,c=0;for(let i=0;i<n;i++)if(P[i*3+1]>py-.12){xc+=P[i*3];zc+=P[i*3+2];c++}if(!c)return;xc/=c;zc/=c;
 const win=i=>Math.atan2(P[i*3]-xc,P[i*3+2]-zc),fach=a=>((Math.round(a/(2*Math.PI)*NB)%NB)+NB)%NB,top=new Array(NB).fill(-9);
 for(let i=0;i<n;i++){const y=P[i*3+1];if(y<py-.12)continue;const b=fach(win(i));top[b]=Math.max(top[b],y)}
 for(let b=0;b<NB;b++)if(top[b]<-8)top[b]=Math.max(top[(b+1)%NB],top[(b+NB-1)%NB]);
 const T2=top.map((_,b)=>(top[(b+NB-1)%NB]+2*top[b]+top[(b+1)%NB])/4),yf=(T2[0]+T2[1]+T2[NB-1])/3,F=Math.max(yf,vorn??-9),H=Math.max(F+.01,py+.13);
 const obenA=a=>{const u=((a/(2*Math.PI)*NB)%NB+NB)%NB,b=Math.floor(u)%NB,w=u-Math.floor(u);return T2[b]*(1-w)+T2[(b+1)%NB]*w};
 // Bund liegt an: oben am Bund (und alles, was hochgezogen wird) darf höchstens gmax von der Haut abstehen, egal wie groß Po oder Bauch sind.
 // Der Stoff folgt dabei der Mulde über dem Po statt abzustehen (keine Hörner, kein abstehender Bund)
 const gmax=vorn!=null?.0022:enge??.006;
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],a=win(i),t=obenA(a),hb=(1-Math.cos(a))/2,ziel=F+(H-F)*hb*hb*(3-2*hb),dy=heben===false?0:Math.max(0,Math.min(vorn!=null?.2:.09,ziel-t)),
   w=dy>.003?sm(t-(vorn!=null?.22:.16),t,y):0,wb=sm(t-.14,t-.03,y),k=Math.max(w,wb);if(k<.01)continue;const f0=flaeche(K,G,x,y,z);if(!f0)continue;
  const g0=Math.max(.003,f0[0]),g=Math.min(g0,g0+(gmax-g0)*k);if(dy*w<.001&&g0-g<.0005)continue;legen(K,G,P,i,x,y+dy*w,z,g);GW.set(i,[k,g])}
 // Bundbereich glätten (Nachbarn mitteln, Nähte bleiben zu), dann wieder anlegen: keine Zacken, Wellen oder Hörner
 if(tri&&GW.size){const key=i=>Math.round(P[i*3]*4000)+','+Math.round(P[i*3+1]*4000)+','+Math.round(P[i*3+2]*4000),gid=new Int32Array(n),M=new Map;for(let i=0;i<n;i++){const q=key(i);let g=M.get(q);if(g===undefined){g=M.size;M.set(q,g)}gid[i]=g}
  const NBR=Array.from({length:M.size},()=>new Set);for(let j=0;j<tri.length;j+=3)for(let e=0;e<3;e++){const a=gid[tri[j+e]],b=gid[tri[j+(e+1)%3]];if(a!=b){NBR[a].add(b);NBR[b].add(a)}}
  const mem=Array.from({length:M.size},()=>[]);for(let i=0;i<n;i++)mem[gid[i]].push(i);const pos=new Float32Array(M.size*3);
  for(let it=0;it<4;it++){for(let g=0;g<M.size;g++){const i=mem[g][0];pos[g*3]=P[i*3];pos[g*3+1]=P[i*3+1];pos[g*3+2]=P[i*3+2]}
   for(const[i,[k]]of GW){const g=gid[i];if(mem[g][0]!==i||!NBR[g].size)continue;let x=0,y=0,z=0;for(const b of NBR[g]){x+=pos[b*3];y+=pos[b*3+1];z+=pos[b*3+2]}const c=NBR[g].size,m=.5*k;
    const X=P[i*3]+(x/c-P[i*3])*m,Y=P[i*3+1]+(y/c-P[i*3+1])*m,Z=P[i*3+2]+(z/c-P[i*3+2])*m;legen(K,G,P,i,X,Y,Z,GW.get(i)[1]);for(const j of mem[g])if(j!==i){P[j*3]=P[i*3];P[j*3+1]=P[i*3+1];P[j*3+2]=P[i*3+2]}}}}
 // neue Oberkante an einer Stelle (damit die Haut darunter verdeckt wird und nicht durchsticht)
 return(x,z)=>{const a=Math.atan2(x-xc,z-zc),t=obenA(a),hb=(1-Math.cos(a))/2,ziel=F+(H-F)*hb*hb*(3-2*hb);return heben===false?t:t+Math.max(0,Math.min(vorn!=null?.2:.09,ziel-t))}}
// Hosenbeine enden über dem Fuß: alles unter yc+4 cm wird weich auf einen kurzen Saum zusammengeschoben
export function saum(K,G,P,yc){const n=P.length/3,h=.04;for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(y>=yc+h)continue;const u=yc+h-y,y2=yc+h-h*(1-Math.exp(-u/h));const f0=flaeche(K,G,x,y,z);legen(K,G,P,i,x,y2,z,f0?Math.max(.0025,Math.min(.02,f0[0])):.004)}}
