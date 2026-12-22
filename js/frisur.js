// Eigene Frisuren (ohne fremde Dateien): Kopfhaut-Maske + Haar-Netze aus Schalen, Röhren und Karten, erzeugt aus dem Kopf der Figur.
// Alles grau (Farbe kommt im Spiel dazu). Atlas: 4 Kacheln nebeneinander (Strähnen, Zopf, Locken, Dreads), oben/unten wiederholt.
import * as T from '../lib/three.module.js';
export const NEUE=[['buzz','Buzz Cut'],['fade','Fade'],['undercut','Undercut'],['locken','Locken'],['cornrows','Cornrows'],['dreads','Dreads'],['dutt','Dutt'],['zoepfe','Zwei Zöpfe'],['hochzopf','Hoher Pferdeschwanz'],['irokese','Irokese']];
// diese alten Frisuren werden auch hier erzeugt (die Dateien sahen wie Plastik aus)
const AUCH=['messy','stufen','afro'];
export const istNeu=n=>AUCH.includes(n)||NEUE.some(e=>e[0]==n);
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
// Zufall mit festem Startwert: gleiche Frisur sieht immer gleich aus
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;

// ---------- Textur-Atlas ----------
let ATL=null;
export function frisurTex(){if(ATL)return ATL;const W=512,H=1024,c=document.createElement('canvas');c.width=W*4;c.height=H;const g=c.getContext('2d'),R=rng(7);
 g.clearRect(0,0,c.width,H);
 // 0: Strähnen (Alpha mit Lücken)
 for(let i=0;i<900;i++){const x=R()*W,w=.8+R()*1.6,l=R()*.85+.25,y0=R()*H,b=150+R()*105|0;g.strokeStyle=`rgba(${b},${b},${b},${.75+R()*.25})`;g.lineWidth=w;g.beginPath();g.moveTo(x,y0);g.bezierCurveTo(x+(R()-.5)*6,y0+H*l*.3,x+(R()-.5)*6,y0+H*l*.6,x+(R()-.5)*4,y0+H*l);g.stroke();
  if(y0+H*l>H){g.beginPath();g.moveTo(x,y0-H);g.lineTo(x,y0-H+H*l);g.stroke()}}
 // 1: Büschel: unten (v=0) dicht, nach oben (v=1) einzelne Spitzen
 {const x0=W;g.lineCap='round';for(let i=0;i<150;i++){const x=x0+W*(.08+.84*R()),l=H*(.5+R()*.5),b=95+R()*160|0,w=3+R()*7,dx=(R()-.5)*50,mx=(x0+W/2-x)*.25*R();
  for(let k=0;k<8;k++){const t=k/8,u=(k+1)/8,px=t=>x+mx*t*t+dx*t*(1-t);g.strokeStyle=`rgb(${b},${b},${b})`;g.lineWidth=w*(1-.8*t);g.beginPath();g.moveTo(px(t),H-l*t);g.lineTo(px(u),H-l*u);g.stroke()}}}
 // 2: Locken (Kringel mit Alpha)
 {const x0=W*2;for(let i=0;i<2600;i++){const x=x0+16+R()*(W-32),y=R()*H,r=5+R()*9,b=130+R()*125|0;g.strokeStyle=`rgba(${b},${b},${b},.95)`;g.lineWidth=2.5+R()*2.5;g.beginPath();g.arc(x,y,r,R()*6,R()*6+4.5);g.stroke()}}
 // 3: Dreads (verfilzt, deckend, Ringe)
 {const x0=W*3;g.fillStyle='rgb(125,125,125)';g.fillRect(x0,0,W,H);for(let i=0;i<4000;i++){const x=x0+R()*W,y=R()*H,b=60+R()*170|0;g.fillStyle=`rgba(${b},${b},${b},.5)`;g.fillRect(x,y,2+R()*5,1+R()*3)}
  for(let y=0;y<H;y+=36+R()*30){g.fillStyle='rgba(30,30,30,.35)';g.fillRect(x0,y,W,3)}}
 ATL=new T.CanvasTexture(c);ATL.wrapT=T.RepeatWrapping;ATL.colorSpace=T.SRGBColorSpace;ATL.anisotropy=4;return ATL}
const TU=k=>[k/4+.004,(k+1)/4-.004];

// ---------- Netz-Bauer ----------
class Netz{constructor(){this.p=[];this.uv=[];this.t=[];this.a=[]}
 pt(x,y,z,u,v,a=1){this.p.push(x,y,z);this.uv.push(u,v);this.a.push(a);return this.p.length/3-1}
 quad(a,b,c,d){this.t.push(a,b,c,a,c,d)}
 // Röhre entlang Punkten W mit Radien R; Kachel k; Ringe mit 8 Seiten; vk = Wiederholung der Textur je Meter
 rohr(W,R,k,vk=8,seg=8,deck=true){const[u0,u1]=TU(k);let L=0,prev=null,first=null;const n=W.length;
  for(let i=0;i<n;i++){const a=W[Math.max(0,i-1)],b=W[Math.min(n-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;d[0]/=l;d[1]/=l;d[2]/=l;
   if(i)L+=Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1],W[i][2]-W[i-1][2]);
   const up=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let e=[d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]];const le=Math.hypot(...e)||1;e=e.map(x=>x/le);const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];
   const cur=[];for(let s=0;s<=seg;s++){const an=s/seg*6.2832,c=Math.cos(an)*R[i],sn=Math.sin(an)*R[i];cur.push(this.pt(W[i][0]+e[0]*c+f[0]*sn,W[i][1]+e[1]*c+f[1]*sn,W[i][2]+e[2]*c+f[2]*sn,mix(u0,u1,s/seg),L*vk))}
   if(prev)for(let s=0;s<seg;s++)this.quad(prev[s],cur[s],cur[s+1],prev[s+1]);if(!first)first=cur;prev=cur}
  if(deck){for(const[r,w]of[[first,W[0]],[prev,W[n-1]]]){const c=this.pt(w[0],w[1],w[2],(u0+u1)/2,0);for(let s=0;s<seg;s++)this.t.push(c,r[s],r[s+1])}}}
 // Karte (flaches Band) entlang Punkten W, Breite b, Richtung q je Punkt
 karte(W,B,Q,k,vk=6){const[u0,u1]=TU(k);let L=0,prev=null;for(let i=0;i<W.length;i++){if(i)L+=Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1],W[i][2]-W[i-1][2]);const w=W[i],q=Q[i],b=B[i];
   const a=this.pt(w[0]-q[0]*b,w[1]-q[1]*b,w[2]-q[2]*b,u0,L*vk),c=this.pt(w[0]+q[0]*b,w[1]+q[1]*b,w[2]+q[2]*b,u1,L*vk);if(prev)this.quad(prev[0],a,c,prev[1]);prev=[a,c]}}
}

// ---------- Kopf vermessen ----------
function kopf(K){const{v,NB,vi,nb,J,ixb}=K,yN=J[ixb.neck_01][1],H=J[ixb.head];let top=-9,zf=-9,zb=9,xw=0;const idx=[];
 for(let q=0;q<13380;q++){const x=v[q*3],y=v[q*3+1],z=v[q*3+2];if(y<yN+.02||Math.abs(x)>.13||Math.abs(z-H[2])>.16)continue;idx.push(q);if(y>top)top=y;if(z>zf)zf=z;if(z<zb)zb=z;if(Math.abs(x)>xw)xw=Math.abs(x)}
 const hs=(top-yN)/.27,zc=(zb+zf)/2-.01*hs,C=[0,top-.1*hs,zc];
 const yF=top-.06*hs,yT=top-.098*hs,yNp=yN+.03*hs;
 // Haaransatz: vorne Stirn, über den Ohren Schläfe, hinten Nacken
 const zone=(x,y,z,w=.008)=>{const rz=(z-zc)/(zf-zc);let yh;if(rz>=.35)yh=yF;else if(rz>=.05)yh=mix(yT,yF,sm(.05,.35,rz));else if(rz>=-.25)yh=yT;else yh=mix(yT,yNp,sm(-.25,-.6,rz));
  yh+=Math.sin(x*310)*.0022+Math.sin(x*730+z*400+1.7)*.0016+Math.sin(z*520+x*90)*.0012+(rz>=.2?sm(.028,.058,Math.abs(x))*.007:0); // nicht wie mit dem Lineal, an den Schläfen zurück
  return sm(yh-.004,yh+w,y)};
 return{yN,H,top,zf,zb,zc,xw,hs,C,yT,yF,idx,zone}}
// Punkt auf der Kopfhaut in Richtung d (vom Kopfmittelpunkt): nächster Kopfpunkt mit größtem Skalarprodukt
function auf(Kd,K,d){const{v,NB}=K,C=Kd.C;let b=-1,bs=-9;const l=Math.hypot(...d);for(const q of Kd.idx){const x=v[q*3]-C[0],y=v[q*3+1]-C[1],z=v[q*3+2]-C[2],r=Math.hypot(x,y,z)||1,s=(x*d[0]+y*d[1]+z*d[2])/(r*l);if(s>bs){bs=s;b=q}}
 return{p:[v[b*3],v[b*3+1],v[b*3+2]],n:[NB[b*3],NB[b*3+1],NB[b*3+2]]}}
// Weg außen am Körper halten: jeder Punkt mindestens r+Luft über der Haut (nächste Hautstelle), Kleidung mit eingerechnet
function aussen(K,W,Rr,luft=.012){const{v,NB,J,ixb}=K,yN=J[ixb.neck_01][1];if(!K.UB){K.UB=[];for(let q=0;q<13380;q++)if(v[q*3+1]>yN-.45&&Math.abs(v[q*3])<.3)K.UB.push(q)}
 for(let it=0;it<2;it++)W.forEach((p,i)=>{let b=-1,bd=1e9;for(const q of K.UB){const e=(v[q*3]-p[0])**2+(v[q*3+1]-p[1])**2+(v[q*3+2]-p[2])**2;if(e<bd){bd=e;b=q}}
  const n=[NB[b*3],NB[b*3+1],NB[b*3+2]],d=(p[0]-v[b*3])*n[0]+(p[1]-v[b*3+1])*n[1]+(p[2]-v[b*3+2])*n[2],m=Rr[i]+(p[1]<yN+.02?luft:.002)-d;if(m>0)for(let c=0;c<3;c++)p[c]+=n[c]*m})
 // glätten
 for(let it=0;it<2;it++)for(let i=1;i<W.length-1;i++)for(let c=0;c<3;c++)W[i][c]=W[i][c]*.5+(W[i-1][c]+W[i+1][c])*.25}
const kugel=(th,ph)=>[Math.sin(th)*Math.sin(ph),Math.cos(th),Math.sin(th)*Math.cos(ph)]; // th von oben, ph um y (0 = vorne)

// Schale über der Kopfhaut: Dreiecke des Körpers, wo Haare sind, nach außen versetzt
function schale(N,K,Kd,off,maske,k,vk=7){const{v,NB,vi,bt}=K,[u0,u1]=TU(k),map=new Map,n=Math.round(vk);
 // Schalenpunkt aus Hautstelle (Position, Normale): nach außen versetzt, am Rand durchsichtig
 const mk=(x,y,z,nx,ny,nz)=>{const m=maske(x,y,z),zw=Math.min(1,Kd.zone(x,y,z,.04)/Math.max(Kd.zone(x,y,z),.001)),o=.0015+off*m*zw,l=Math.hypot(nx,ny,nz)||1;
  // Strähnen laufen von der Stirn über den Kopf nach hinten: u quer (x), v = Winkel um die Querachse (ganze Zahl Wiederholungen, keine Naht)
  const an=Math.atan2(z-Kd.zc,y-Kd.C[1])/6.2832;return N.pt(x+nx/l*o,y+ny/l*o,z+nz/l*o,mix(u0,u1,Math.min(1,Math.max(0,x/.3+.5))),an*n,sm(.2,.65,m)*Math.pow(zw,.6))};
 const P=r=>{const q=vi[r];return[v[q*3],v[q*3+1],v[q*3+2],NB[q*3],NB[q*3+1],NB[q*3+2]]};
 const id=r=>{let j=map.get(r);if(j==null){j=mk(...P(r));map.set(r,j)}return j};
 const mid=(a,b)=>{const key=a<b?a+'_'+b:b+'_'+a;let j=map.get(key);if(j==null){const A=P(a),B=P(b);j=mk(...A.map((x,c)=>(x+B[c])/2));map.set(key,j)}return j};
 const tri=(A,B,C)=>{const v0=N.uv[A*2+1];const fix=X=>{const d=N.uv[X*2+1]-v0;if(Math.abs(d)<n/2)return X;return N.pt(N.p[X*3],N.p[X*3+1],N.p[X*3+2],N.uv[X*2],N.uv[X*2+1]-Math.sign(d)*n,N.a[X])};
  // Winkel springt unten an der Seite um eine Runde: Ecken kopieren und v angleichen
  if(Math.max(N.a[A],N.a[B],N.a[C])<.05)return;N.t.push(A,fix(B),fix(C))};
 for(let i=0;i<bt.length;i+=3){const a=bt[i],b=bt[i+1],c=bt[i+2];let ok=0;for(const r of[a,b,c]){const q=vi[r];if(q>=13380){ok=-9;break}const x=v[q*3],y=v[q*3+1],z=v[q*3+2];if(y<Kd.yN||Math.abs(x)>.14)ok=-9;else if(maske(x,y,z)>.02)ok++}
  if(ok>0){// einmal unterteilen: weicher Haaransatz
   const A=id(a),B=id(b),C=id(c),ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);tri(A,ab,ca);tri(ab,B,bc);tri(ca,bc,C);tri(ab,bc,ca)}}}

// ---------- Frisuren ----------
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Kopfoberfläche in Richtung d, weich gemittelt (keine Sprünge zwischen den Netzpunkten)
function flaeche(Kd,K,d,hoch=0){const{v}=K,C=Kd.C,n=nrm(d);let S=0,W=0;for(const q of Kd.idx){const x=v[q*3]-C[0],y=v[q*3+1]-C[1],z=v[q*3+2]-C[2],r=Math.hypot(x,y,z)||1,c=(x*n[0]+y*n[1]+z*n[2])/r;if(c<.95)continue;const w=Math.exp((c-1)*350);S+=r*w;W+=w}
 const r=W?S/W:.1;return add(C,n,r+hoch)}
// ein Büschel: flaches Band entlang W mit auslaufenden Spitzen; nach = Richtung "außen", dreh = Verdrehung
function band(N,Kd,W,breit,dreh=0,k=1){const[u0,u1]=TU(k),n=W.length;let prev=null;for(let i=0;i<n;i++){const t=i/(n-1),d=nrm(sub(W[Math.min(n-1,i+1)],W[Math.max(0,i-1)])),o=nrm(sub(W[i],Kd.C));let q=nrm(kreuz(d,o));const q2=kreuz(d,q);q=add(q.map(x=>x*Math.cos(dreh)),q2,Math.sin(dreh));
   const b=breit*(1-.45*t*t),a=add(W[i],q,-b),c=add(W[i],q,b),A=N.pt(...a,u0,.015+.97*t),B=N.pt(...c,u1,.015+.97*t);if(prev)N.quad(prev[0],A,B,prev[1]);prev=[A,B]}}
// Haare, die auf dem Kopf liegen: Start in Richtung d, laufen Richtung ziel; hub = wie weit die Spitzen abstehen
function liegend(N,Kd,K,d,ziel,weit,o0,o1,breit,R,S=6){const W=[],z=nrm(ziel),a=nrm(d);for(let s=0;s<=S;s++){const t=s/S,dd=nrm(add(a,sub(z,a),t*weit));W.push(flaeche(Kd,K,dd,mix(o0,o1,t)))}band(N,Kd,W,breit,(R()-.5)*.5)}
// Zopf aus drei Strängen, die übereinander laufen; danach ein Büschel als Ende
function flechte(N,Kd,W,r,R,quaste=true){const L=[0];for(let i=1;i<W.length;i++)L.push(L[i-1]+Math.hypot(...sub(W[i],W[i-1])));const len=L[L.length-1],M=Math.max(10,Math.round(len/r*2.6));
 const bei=x=>{let i=1;while(i<W.length-1&&L[i]<x)i++;const t=(x-L[i-1])/((L[i]-L[i-1])||1);return[add(W[i-1],sub(W[i],W[i-1]),t),nrm(sub(W[i],W[i-1]))]};
 for(let j=0;j<3;j++){const P=[],Rr=[];for(let i=0;i<=M;i++){const t=i/M,[p,d]=bei(t*len),o=nrm(sub(p,Kd.C)),e=nrm(kreuz(d,o)),f=kreuz(e,d),an=t*len/r*1.35+j*2.0944,k=r*(1-.35*t);
    P.push(add(add(p,e,Math.sin(an)*k*.72),f,Math.sin(an*2)*k*.3));Rr.push(k*.55)}N.rohr(P,Rr,0,22,r<.008?4:6)}
 if(quaste){const[p,d]=bei(len);for(let i=0;i<9;i++){const q=[(R()-.5)*r*1.6,(R()-.5)*r*1.6,(R()-.5)*r*1.6];band(N,Kd,[add(p,d,-r),add(add(p,q,.6),d,r*1.6),add(add(p,q),d,r*4)],r*.55,R()*6)}}}
// Haargummi
const gummi=(N,p,d,r)=>N.rohr([add(p,d,-.006),add(p,d,.006)],[r,r],0,3,10,false);

// K: {v,NB,vi,nb,bt,J,ixb}; gibt {sc: Kopfhaut je Render-Punkt, hair: Netz oder null, fell: Länge kurzer Haare}
export function frisur(name,K){const Kd=kopf(K),{v,vi,nb}=K,{zone,hs,C,top,zc,yN,yT}=Kd,R=rng(name.length*977+13),N=new Netz;
 const sc=new Float32Array(nb);let f=(x,y,z)=>zone(x,y,z,.03),fell=0;
 const mitte=(x,y,z,b=.028)=>1-sm(b,b+.012,Math.abs(x)),weich=(x,y,z)=>zone(x,y,z,.022);
 // zufällige Richtung auf dem behaarten Kopf
 const platz=(ok=zone)=>{for(let i=0;i<60;i++){const d=kugel(Math.acos(1-R()*1.45),(R()-.5)*6.2832),p=flaeche(Kd,K,d);if(ok(...p)>.6)return{d,p}}return null};
 if(name=='buzz'){f=(x,y,z)=>zone(x,y,z,.02)*.95;fell=.0045}
 else if(name=='fade'){f=(x,y,z)=>zone(x,y,z,.02)*mix(.22,1,sm(yT-.03,yT+.04,y));fell=.005;
  const m=(x,y,z)=>weich(x,y,z)*sm(yT+.015,yT+.055,y);for(let i=0;i<300;i++){const q=platz(m);if(q)liegend(N,Kd,K,q.d,[q.d[0]*.6,q.d[1]+.15,q.d[2]+.9],.22,.003,.007+R()*.009,.006*hs,R,4)}}
 else if(name=='undercut'){f=(x,y,z)=>zone(x,y,z,.02)*mix(.45,1,sm(yT+.005,yT+.03,y));fell=.0035;const m=(x,y,z)=>zone(x,y,z)*sm(yT+.022,yT+.045,y);schale(N,K,Kd,.008*hs,m,0,6);
  // oben lang, von vorne nach hinten zur Seite gekämmt
  for(let i=0;i<420;i++){const q=platz(m);if(q)liegend(N,Kd,K,q.d,[q.d[0]*.5+.35,q.d[1]*.6+.2,q.d[2]-.8],.3+R()*.2,.008*hs,(.012+R()*.016)*hs,.0075*hs,R)}}
 else if(name=='messy'||name=='stufen'){f=(x,y,z)=>zone(x,y,z,.014);schale(N,K,Kd,.006*hs,weich,0,5);const M=name=='messy';
  for(let i=0;i<(M?520:600);i++){const q=platz();if(!q)continue;const d=q.d,oben=sm(yT,top-.04,q.p[1]);
   // Wuschelig: in alle Richtungen; Stufen: vom Wirbel nach vorne und zur Seite, in Lagen
   const ziel=M?[d[0]+(R()-.5)*1.6,d[1]+(R()-.6),d[2]+(R()-.3)*1.6]:[d[0]*1.3+.45*oben,d[1]-.5,d[2]+.8*oben-.25];
   liegend(N,Kd,K,d,ziel,M?.3+R()*.2:.42+R()*.18,(M?.006:.005)*hs,(M?.008+R()*.026*(.4+oben):.007+oben*.009+R()*.005)*hs,(.0062+R()*.003)*hs,R,6)}}
 else if(name=='afro'){f=(x,y,z)=>zone(x,y,z,.016);for(const o of[.006,.016,.027])schale(N,K,Kd,o*hs,(x,y,z)=>weich(x,y,z)*(o>.02?sm(yN+.04,yT+.02,y):1),2,4+o*60);
  for(let i=0;i<900;i++){const q=platz();if(!q)continue;const n=nrm(sub(q.p,C)),e=nrm(kreuz(n,[R()-.5,R()-.5,R()-.5])),g=kreuz(n,e),r=(.0045+R()*.004)*hs,h=(.008+R()*.042)*hs*sm(yN,yT+.04,q.p[1]),W=[];
   for(let s=0;s<=8;s++){const t=s/8,an=t*9;W.push(add(add(add(q.p,n,.004+h*t),e,Math.cos(an)*r),g,Math.sin(an)*r))}band(N,Kd,W,.004*hs,R()*6,0)}}
 else if(name=='locken'){f=(x,y,z)=>zone(x,y,z,.02);schale(N,K,Kd,.006*hs,weich,2,5);
  for(let i=0;i<520;i++){const q=platz();if(!q)continue;const n=nrm(sub(q.p,C)),e=nrm(kreuz(n,[R()-.5,R()-.5,R()-.5])),g=kreuz(n,e),r=(.006+R()*.006)*hs,h=(.014+R()*.026)*hs*sm(yN,yT+.02,q.p[1]),dr=1.3+R()*.9,W=[];
   for(let s=0;s<=14;s++){const t=s/14,an=t*dr*6.2832;W.push(add(add(add(q.p,n,.004+h*t),e,Math.cos(an)*r),g,Math.sin(an)*r))}band(N,Kd,W,.0055*hs,R()*6,1)}}
 else if(name=='cornrows'){f=(x,y,z)=>zone(x,y,z,.012)*.6;fell=.002;
  for(let i=-4;i<=4;i++){const ph=i*.185,W=[];for(let s=0;s<=30;s++){const an=mix(.4,3.9,s/30),p=flaeche(Kd,K,[ph*1.7*(1-.3*Math.sin(an*.5)),Math.sin(an),Math.cos(an)],.0042*hs);if(zone(...p)<.45&&s>3)break;W.push(p)}
   if(W.length>5)flechte(N,Kd,W,.0062*hs,R,false)}}
 else if(name=='dreads'){f=(x,y,z)=>zone(x,y,z,.012);schale(N,K,Kd,.005*hs,weich,3,6);
  for(let i=0;i<95;i++){const q=platz();if(!q)continue;const n=nrm(sub(q.p,C)),vorn=sm(.2,.8,n[2]),L=(.15+R()*.13)*hs,r=(.0048+R()*.0022)*hs,W=[],Rr=[];
   // fällt vom Ansatz nach unten und zur Seite (nicht ins Gesicht), bleibt außen am Kopf
   const r0=Math.hypot(...sub(q.p,C))+r*1.1+R()*.012;let p=add(q.p,n,r),d=nrm([n[0]*.7+Math.sign(n[0]||1)*vorn*1.4,n[1]*.3-.3,n[2]*.4-.25-vorn*1.1]);
   for(let s=0;s<=14;s++){const t=s/14;W.push(p.slice());Rr.push(r*(1-.3*t*t)*(.82+R()*.36)*(s==14?.45:1));d=nrm([d[0]*.78+(R()-.5)*.16,d[1]*.78-.22,d[2]*.78-.03+(R()-.5)*.16]);p=add(p,d,L/14);
    const u=sub(p,C),l=Math.hypot(...u);if(p[1]>yN&&l<r0)p=add(C,u,r0/l)}
   aussen(K,W,Rr);N.rohr(W,Rr,3,11,7);
   // abstehende Härchen
   for(let k=2;k<13;k+=2){const u=nrm([R()-.5,R()-.5,R()-.5]);band(N,Kd,[W[k],add(add(W[k],u,r*1.6),sub(W[k+1],W[k]),.4),add(add(W[k],u,r*2.4),sub(W[k+1],W[k]),1)],r*.5,R()*6)}}}
 else if(name=='dutt'||name=='hochzopf'||name=='zoepfe'){
  // eng anliegend: Grundschicht und darüber Strähnen, die zum Haargummi gezogen sind
  f=(x,y,z)=>zone(x,y,z,.014);schale(N,K,Kd,.0045*hs,weich,0,5);
  const ziele=name=='zoepfe'?[kugel(1.75,-2.3),kugel(1.75,2.3)]:[kugel(name=='dutt'?.95:.6,3.14159)];
  for(let i=0;i<460;i++){const q=platz((x,y,z)=>zone(x,y-.014,z));if(!q)continue;const z=ziele.length>1?ziele[q.p[0]<0?0:1]:ziele[0];liegend(N,Kd,K,q.d,z,.35+R()*.6,.0035*hs,(.006+R()*.004)*hs,.0065*hs,R)}
  if(name=='dutt'){const n=nrm(ziele[0]),c=flaeche(Kd,K,n,.026*hs),e=nrm(kreuz(n,[1,0,0])),g=kreuz(n,e);gummi(N,flaeche(Kd,K,n,.007),n,.024*hs);
   // Knoten: Büschel, die kreuz und quer um eine Kugel gewickelt sind
   for(let i=0;i<90;i++){const a=nrm([R()-.5,R()-.5,R()-.5]),b=nrm(kreuz(a,[R()-.5,R()-.5,R()-.5])),w=kreuz(a,b),r=(.021+R()*.012)*hs,st=R()*6,W=[];
    for(let s=0;s<=8;s++){const an=st+s/8*(2.2+R()*.2),u=add(b.map(x=>x*Math.cos(an)),w,Math.sin(an));W.push(add(add(c,u,r),n,-Math.max(0,-(u[0]*n[0]+u[1]*n[1]+u[2]*n[2]))*r*.45))}band(N,Kd,W,.0075*hs,(R()-.5),i%3?1:0)}}
  else if(name=='hochzopf'){const n=nrm(ziele[0]),start=flaeche(Kd,K,n,.012*hs),W=[],Rr=[];let p=start,d=nrm([0,.55,-.85]);
   for(let s=0;s<=14;s++){W.push(p.slice());Rr.push(.02*hs);d=nrm([d[0]*.72,d[1]*.72-.3,d[2]*.72-.01]);p=add(p,d,.027*hs)}aussen(K,W,Rr);gummi(N,add(W[0],sub(W[1],W[0]),.5),nrm(sub(W[1],W[0])),.017*hs);
   for(let i=0;i<150;i++){const u=R()*6.2832,a=Math.sqrt(R()),ende=8+Math.floor(R()*7),ph=R()*6,P=[];for(let s=0;s<=ende;s++){const t=s/14,dick=(.008+.032*Math.sin(Math.min(1,t*1.5)*2.2))*hs,x=Math.cos(u)*a*dick,y=Math.sin(u)*a*dick;
       P.push(add(W[s],[x+Math.sin(t*9+ph)*.003,y*.5,y*.7+Math.cos(t*8+ph)*.003]))}band(N,Kd,P,.0085*hs,R()*6)}}
  else{for(const sg of[-1,1]){const a=flaeche(Kd,K,kugel(1.75,sg*2.3),.013*hs),W=[],Rr=[];let p=a,d=nrm([sg*.4,-.5,-.55]);
     for(let s=0;s<=14;s++){W.push(p.slice());Rr.push(.014*hs);d=nrm([d[0]*.7,d[1]*.7-.3,d[2]*.7+.03]);p=add(p,d,.022*hs)}aussen(K,W,Rr);gummi(N,a,nrm(sub(W[1],W[0])),.015*hs);flechte(N,Kd,W,.015*hs,R);gummi(N,W[14],nrm(sub(W[14],W[13])),.009*hs)}}}
 else if(name=='irokese'){f=(x,y,z)=>zone(x,y,z,.015)*mix(.3,1,mitte(x,y,z));fell=.0022;schale(N,K,Kd,.004*hs,(x,y,z)=>zone(x,y,z)*mitte(x,y,z,.02),0,6);
  // dichter Kamm aus Büscheln, nach hinten geneigt
  for(let i=0;i<420;i++){const an=mix(.5,3.45,R()),q=(R()-.5)*2,p0=flaeche(Kd,K,[q*.2,Math.sin(an),Math.cos(an)],.002),n=nrm(sub(p0,C)),t0=(an-.5)/2.95;
   const h=mix(.066,.028,Math.min(1,Math.abs(t0-.3)*1.4))*hs*(.65+R()*.5)*(1-.3*q*q),W=[],dx=(R()-.5)*.016-q*.008,dz=-.012-R()*.022;
   for(let s=0;s<=5;s++){const t=s/5;W.push([p0[0]+n[0]*h*t+dx*t*t,p0[1]+n[1]*h*t,p0[2]+n[2]*h*t+dz*t*t])}band(N,Kd,W,.0065*hs,R()*3.14)}}
 for(let i=0;i<nb;i++){const q=vi[i];if(q>=13380)continue;const x=v[q*3],y=v[q*3+1],z=v[q*3+2];if(y<yN)continue;sc[i]=f(x,y,z)}
 return{sc,fell,hair:N.t.length?{p:new Float32Array(N.p),uv:new Float32Array(N.uv),t:new Uint32Array(N.t),a:new Float32Array(N.a)}:null}}
