// Eigene Frisuren (ohne fremde Dateien): Kopfhaut-Maske + Haar-Netze aus Schalen, Röhren und Karten, erzeugt aus dem Kopf der Figur.
// Alles grau (Farbe kommt im Spiel dazu). Atlas: 4 Kacheln nebeneinander (Strähnen, Zopf, Locken, Dreads), oben/unten wiederholt.
import * as T from '../lib/three.module.js';
export const NEUE=[['buzz','Buzz Cut'],['fade','Fade'],['undercut','Undercut'],['locken','Locken'],['cornrows','Cornrows'],['dreads','Dreads'],['dutt','Dutt'],['zoepfe','Zwei Zöpfe'],['hochzopf','Hoher Pferdeschwanz'],['irokese','Irokese'],['crop','French Crop'],['zurueck','Zurückgekämmt'],['tolle','Tolle'],['igel','Igel'],['mittel','Mittelscheitel'],['surfer','Schulterlang'],['vokuhila','Vokuhila'],['manbun','Man Bun'],['boxbraids','Box Braids']];
// diese alten Frisuren werden auch hier erzeugt (die Dateien sahen wie Plastik aus)
const AUCH=['messy','stufen','afro','short01','short02','short03','short04','zopf','flecht','bob1','bob2','bobpony','bobrund','lang'];
export const istNeu=n=>AUCH.includes(n)||NEUE.some(e=>e[0]==n);
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
// Zufall mit festem Startwert: gleiche Frisur sieht immer gleich aus
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;

// ---------- Textur-Atlas ----------
let ATL=null;
export function frisurTex(){if(ATL)return ATL;const W=512,H=1024,c=document.createElement('canvas');c.width=W*4;c.height=H;const g=c.getContext('2d'),R=rng(7);
 g.clearRect(0,0,c.width,H);
 // 0: Strähnen (Alpha mit Lücken)
 for(let i=0;i<2200;i++){const x=R()*W,w=1+R()*1.8,l=R()*.85+.25,y0=R()*H,b=150+R()*105|0;g.strokeStyle=`rgba(${b},${b},${b},${.75+R()*.25})`;g.lineWidth=w;g.beginPath();g.moveTo(x,y0);g.bezierCurveTo(x+(R()-.5)*6,y0+H*l*.3,x+(R()-.5)*6,y0+H*l*.6,x+(R()-.5)*4,y0+H*l);g.stroke();
  if(y0+H*l>H){g.beginPath();g.moveTo(x,y0-H);g.lineTo(x,y0-H+H*l);g.stroke()}}
 // 1: Büschel: unten (v=0) dicht, nach oben (v=1) einzelne Spitzen
 {const x0=W;g.lineCap='round';for(let i=0;i<380;i++){const x=x0+W*(.06+.88*R()),l=H*(.55+R()*.45),b=80+R()*175|0,w=3+R()*6,dx=(R()-.5)*50,mx=(x0+W/2-x)*.25*R();
  for(let k=0;k<8;k++){const t=k/8,u=(k+1)/8,px=t=>x+mx*t*t+dx*t*(1-t);g.strokeStyle=`rgb(${b},${b},${b})`;g.lineWidth=w*(1-.8*t);g.beginPath();g.moveTo(px(t),H-l*t);g.lineTo(px(u),H-l*u);g.stroke()}}}
 // 2: Locken (Kringel mit Alpha)
 {const x0=W*2;for(let i=0;i<2600;i++){const x=x0+16+R()*(W-32),y=R()*H,r=5+R()*9,b=130+R()*125|0;g.strokeStyle=`rgba(${b},${b},${b},.95)`;g.lineWidth=2.5+R()*2.5;g.beginPath();g.arc(x,y,r,R()*6,R()*6+4.5);g.stroke()}}
 // 3: Dreads (verfilzt, deckend, Ringe)
 {const x0=W*3;g.fillStyle='rgb(125,125,125)';g.fillRect(x0,0,W,H);for(let i=0;i<4000;i++){const x=x0+R()*W,y=R()*H,b=60+R()*170|0;g.fillStyle=`rgba(${b},${b},${b},.5)`;g.fillRect(x,y,2+R()*5,1+R()*3)}
  for(let y=0;y<H;y+=36+R()*30){g.fillStyle='rgba(30,30,30,.35)';g.fillRect(x0,y,W,3)}}
 ATL=new T.CanvasTexture(c);ATL.wrapT=T.RepeatWrapping;ATL.colorSpace=T.SRGBColorSpace;ATL.anisotropy=4;return ATL}
const TU=k=>[k/4+.004,(k+1)/4-.004];

// ---------- Netz-Bauer ----------
class Netz{constructor(){this.p=[];this.uv=[];this.t=[];this.a=[];this.lo=[]}
 pt(x,y,z,u,v,a=1,lo=0){this.lo.push(lo);this.p.push(x,y,z);this.uv.push(u,v);this.a.push(a);return this.p.length/3-1}
 quad(a,b,c,d){this.t.push(a,b,c,a,c,d)}
 // Röhre entlang Punkten W mit Radien R; Kachel k; Ringe mit 8 Seiten; vk = Wiederholung der Textur je Meter
 rohr(W,R,k,vk=8,seg=8,deck=true){const[u0,u1]=TU(k);let L=0,prev=null,first=null;const n=W.length;
  for(let i=0;i<n;i++){const a=W[Math.max(0,i-1)],b=W[Math.min(n-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;d[0]/=l;d[1]/=l;d[2]/=l;
   if(i)L+=Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1],W[i][2]-W[i-1][2]);
   const up=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let e=[d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]];const le=Math.hypot(...e)||1;e=e.map(x=>x/le);const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];
   const cur=[];for(let s=0;s<=seg;s++){const an=s/seg*6.2832,c=Math.cos(an)*R[i],sn=Math.sin(an)*R[i];cur.push(this.pt(W[i][0]+e[0]*c+f[0]*sn,W[i][1]+e[1]*c+f[1]*sn,W[i][2]+e[2]*c+f[2]*sn,mix(u0,u1,s/seg),L*vk,1,W[i].los||0))}
   if(prev)for(let s=0;s<seg;s++)this.quad(prev[s],cur[s],cur[s+1],prev[s+1]);if(!first)first=cur;prev=cur}
  if(deck){for(const[r,w]of[[first,W[0]],[prev,W[n-1]]]){const c=this.pt(w[0],w[1],w[2],(u0+u1)/2,0,1,w.los||0);for(let s=0;s<seg;s++)this.t.push(c,r[s],r[s+1])}}}
 // Karte (flaches Band) entlang Punkten W, Breite b, Richtung q je Punkt
 karte(W,B,Q,k,vk=6){const[u0,u1]=TU(k);let L=0,prev=null;for(let i=0;i<W.length;i++){if(i)L+=Math.hypot(W[i][0]-W[i-1][0],W[i][1]-W[i-1][1],W[i][2]-W[i-1][2]);const w=W[i],q=Q[i],b=B[i];
   const a=this.pt(w[0]-q[0]*b,w[1]-q[1]*b,w[2]-q[2]*b,u0,L*vk),c=this.pt(w[0]+q[0]*b,w[1]+q[1]*b,w[2]+q[2]*b,u1,L*vk);if(prev)this.quad(prev[0],a,c,prev[1]);prev=[a,c]}}
}

// ---------- Kopf vermessen ----------
function kopf(K){const{v,NB,vi,nb,J,ixb}=K,yN=J[ixb.neck_01][1],H=J[ixb.head];let top=-9,zf=-9,zb=9,xw=0;const idx=[];
 for(let q=0;q<13380;q++){const x=v[q*3],y=v[q*3+1],z=v[q*3+2];if(y<yN+.02||Math.abs(x)>.13||Math.abs(z-H[2])>.16)continue;idx.push(q);if(y>top)top=y;if(z>zf)zf=z;if(z<zb)zb=z;if(Math.abs(x)>xw)xw=Math.abs(x)}
 const hs=(top-yN)/.27,zc=(zb+zf)/2-.01*hs,C=[0,top-.1*hs,zc];
 const yF=top-.06*hs,yT=top-.098*hs,yNp=yN+(K.hoch?.082:.062)*hs;
 // Haaransatz wie vom Friseur gezogen: vorne gerade über der Stirn, Ecken an den Schläfen, Koteletten, hinten gerader Nacken
 const linie=(x,z)=>{const rz=(z-zc)/(zf-zc);let yh;if(rz>=.35)yh=yF;else if(rz>=.05)yh=mix(yT,yF,sm(.05,.35,rz));else if(z>=zc-.015)yh=yT;else yh=mix(yT,mix(yNp,yT,sm(.62,1.35,Math.atan2(Math.abs(x),zc-z))),sm(.015,.04,zc-z));
  if(K.rund){ // Bogen: Mitte hoch, zu den Schläfen weich herunter, vor dem Ohr ein kurzes Stück tiefer
   const vorn=sm(-.05,.45,rz),ax=Math.abs(x);return yh-vorn*(sm(.012,.075,ax)**1.4*.03+.003*Math.cos(Math.min(1,ax/.03)*3.1416))-sm(.05,.07,ax)*sm(-.15,.1,rz)*.012}
  return yh-sm(.052,.068,Math.abs(x))*sm(-.05,.2,rz)*.022};
 const zone=(x,y,z,w=.008)=>{const yh=linie(x,z);return sm(yh-.0025,yh+Math.min(w,.006),y)};
 return{yN,H,top,zf,zb,zc,xw,hs,C,yT,yF,idx,zone,linie}}
// Punkt auf der Kopfhaut in Richtung d (vom Kopfmittelpunkt): nächster Kopfpunkt mit größtem Skalarprodukt
function auf(Kd,K,d){const{v,NB}=K,C=Kd.C;let b=-1,bs=-9;const l=Math.hypot(...d);for(const q of Kd.idx){const x=v[q*3]-C[0],y=v[q*3+1]-C[1],z=v[q*3+2]-C[2],r=Math.hypot(x,y,z)||1,s=(x*d[0]+y*d[1]+z*d[2])/(r*l);if(s>bs){bs=s;b=q}}
 return{p:[v[b*3],v[b*3+1],v[b*3+2]],n:[NB[b*3],NB[b*3+1],NB[b*3+2]]}}
// Weg außen am Körper halten: jeder Punkt mindestens r+Luft über der Haut (nächste Hautstelle), Kleidung mit eingerechnet
function aussen(K,W,Rr,luft=.012){const{v,NB,J,ixb}=K,yN=J[ixb.neck_01][1];if(!K.UB){K.UB=[];for(let q=0;q<13380;q++)if(v[q*3+1]>yN-.45&&Math.abs(v[q*3])<.3&&!(v[q*3+1]>yN+.06&&v[q*3+1]<yN+.17&&Math.abs(v[q*3])>.073))K.UB.push(q)}
 const Z=.04,key=(x,y,z)=>((x/Z+200|0)*400+(y/Z+200|0))*400+(z/Z+200|0);
 if(!K.gitter){K.gitter=new Map;for(const q of K.UB){const k=key(v[q*3],v[q*3+1],v[q*3+2]);let l=K.gitter.get(k);if(!l)K.gitter.set(k,l=[]);l.push(q)}}
 for(let it=0;it<2;it++)W.forEach((p,i)=>{let b=-1,bd=1e9;const nimm=q=>{const e=(v[q*3]-p[0])**2+(v[q*3+1]-p[1])**2+(v[q*3+2]-p[2])**2;if(e<bd){bd=e;b=q}};
  for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const l=K.gitter.get(key(p[0]+x*Z,p[1]+y*Z,p[2]+z*Z));if(l)for(const q of l)nimm(q)}
  if(bd>Z*Z)for(const q of K.UB)nimm(q);
  const n=[NB[b*3],NB[b*3+1],NB[b*3+2]],d=(p[0]-v[b*3])*n[0]+(p[1]-v[b*3+1])*n[1]+(p[2]-v[b*3+2])*n[2],m=Rr[i]+(p[1]<yN+.02?luft:.002)-d;if(m>0)for(let c=0;c<3;c++)p[c]+=n[c]*m})
 // glätten
 for(let it=0;it<2;it++)for(let i=1;i<W.length-1;i++)for(let c=0;c<3;c++)W[i][c]=W[i][c]*.5+(W[i-1][c]+W[i+1][c])*.25}
const kugel=(th,ph)=>[Math.sin(th)*Math.sin(ph),Math.cos(th),Math.sin(th)*Math.cos(ph)]; // th von oben, ph um y (0 = vorne)

// Schale über der Kopfhaut: Dreiecke des Körpers, wo Haare sind, nach außen versetzt
function schale(N,K,Kd,off,maske,k,vk=7){const{v,NB,vi,bt}=K,[u0,u1]=TU(k),map=new Map,n=Math.round(vk);
 // Schalenpunkt aus Hautstelle (Position, Normale): nach außen versetzt, am Rand durchsichtig
 const mk=(x,y,z,nx,ny,nz)=>{const l=Math.hypot(nx,ny,nz)||1,yh=Kd.linie(x,z);
  // Punkte knapp unter dem Ansatz auf die Linie schieben: gerade Kante statt Zacken
  if(y<yh){const p=flaeche(Kd,K,[x-Kd.C[0],yh+.001-Kd.C[1],z-Kd.C[2]]);[x,y,z]=p;if(y<yh)y=yh+.0005}
  const m=maske(x,y,z),o=.0012+off*m*Math.min(1,.18+Math.max(0,y-yh)*(z<Kd.zc-.02&&y<Kd.yT?18:55));
  // Strähnen laufen von der Stirn über den Kopf nach hinten: u quer (x), v = Winkel um die Querachse (ganze Zahl Wiederholungen, keine Naht)
  const an=Math.atan2(z-Kd.zc,y-Kd.C[1])/6.2832;return N.pt(x+nx/l*o,y+ny/l*o,z+nz/l*o,mix(u0,u1,Math.min(1,Math.max(0,x/.3+.5))),an*n,sm(.2,.65,m))};
 const P=r=>{const q=vi[r];return[v[q*3],v[q*3+1],v[q*3+2],NB[q*3],NB[q*3+1],NB[q*3+2]]};
 const id=r=>{let j=map.get(r);if(j==null){j=mk(...P(r));map.set(r,j)}return j};
 const mid=(a,b)=>{const key=a<b?a+'_'+b:b+'_'+a;let j=map.get(key);if(j==null){const A=P(a),B=P(b);j=mk(...A.map((x,c)=>(x+B[c])/2));map.set(key,j)}return j};
 const tri=(A,B,C)=>{const v0=N.uv[A*2+1];const fix=X=>{const d=N.uv[X*2+1]-v0;if(Math.abs(d)<n/2)return X;return N.pt(N.p[X*3],N.p[X*3+1],N.p[X*3+2],N.uv[X*2],N.uv[X*2+1]-Math.sign(d)*n,N.a[X])};
  // Winkel springt unten an der Seite um eine Runde: Ecken kopieren und v angleichen
  if(Math.max(N.a[A],N.a[B],N.a[C])<.05)return;N.t.push(A,fix(B),fix(C))};
 for(let i=0;i<bt.length;i+=3){const a=bt[i],b=bt[i+1],c=bt[i+2];let ok=0;for(const r of[a,b,c]){const q=vi[r];if(q>=13380){ok=-9;break}const x=v[q*3],y=v[q*3+1],z=v[q*3+2];if(y<Kd.yN||Math.abs(x)>.14)ok=-9;else if(maske(x,Math.max(y,y>Kd.linie(x,z)-.012?Kd.linie(x,z)+.004:y),z)>.02)ok++}
  if(ok>0){// einmal unterteilen: weicher Haaransatz
   const A=id(a),B=id(b),C=id(c),ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);tri(A,ab,ca);tri(ab,B,bc);tri(ca,bc,C);tri(ab,bc,ca)}}}

// ---------- Frisuren ----------
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Kopfoberfläche in Richtung d, weich gemittelt (keine Sprünge zwischen den Netzpunkten)
function flaeche(Kd,K,d,hoch=0){const C=Kd.C,n=nrm(d),nx=n[0],ny=n[1],nz=n[2];
 // Richtungen und Abstände der Kopfpunkte nur einmal rechnen (wird tausendfach gebraucht)
 let E=Kd.E;if(!E){const{v}=K;E=Kd.E=new Float32Array(Kd.idx.length*4);Kd.idx.forEach((q,i)=>{const x=v[q*3]-C[0],y=v[q*3+1]-C[1],z=v[q*3+2]-C[2],r=Math.hypot(x,y,z)||1;E[i*4]=x/r;E[i*4+1]=y/r;E[i*4+2]=z/r;E[i*4+3]=r})}
 let S=0,W=0;for(let i=0;i<E.length;i+=4){const c=E[i]*nx+E[i+1]*ny+E[i+2]*nz;if(c<.95)continue;const w=Math.exp((c-1)*350);S+=E[i+3]*w;W+=w}
 const r=W?S/W:.1;return add(C,n,r+hoch)}
// ein Büschel: flaches Band entlang W mit auslaufenden Spitzen; nach = Richtung "außen", dreh = Verdrehung
function band(N,Kd,W,breit,dreh=0,k=1,spitz=.72){const[u0,u1]=TU(k),n=W.length;let prev=null,vor=null;for(let i=0;i<n;i++){const t=i/(n-1),d=nrm(sub(W[Math.min(n-1,i+1)],W[Math.max(0,i-1)])),o=nrm(sub(W[i],Kd.C));let q=nrm(kreuz(d,o));
   // Band nicht verdrehen (sonst steht an den Ohren ein Zipfel ab)
   if(vor&&q[0]*vor[0]+q[1]*vor[1]+q[2]*vor[2]<0)q=q.map(x=>-x);vor=q;const q2=kreuz(d,q);q=add(q.map(x=>x*Math.cos(dreh)),q2,Math.sin(dreh));
   const b=breit*(1-spitz*t*t)*(.3+.7*sm(0,.28,t)),a=add(W[i],q,-b),c=add(W[i],q,b);
   if(W[i].kopf)for(const v of[a,c]){const yh=Kd.linie(v[0],v[2])+.001;if(v[1]<yh)v[1]=yh}
   const L=W[i].los||0,A=N.pt(...a,u0,.015+.97*t,1,L),B=N.pt(...c,u1,.015+.97*t,1,L);if(prev)N.quad(prev[0],A,B,prev[1]);prev=[A,B]}}
// Haare, die auf dem Kopf liegen: Start in Richtung d, laufen Richtung ziel; hub = wie weit die Spitzen abstehen
function liegend(N,Kd,K,d,ziel,weit,o0,o1,breit,R,S=6){const W=[],z=nrm(ziel),a=nrm(d);for(let s=0;s<=S;s++){const t=s/S,dd=nrm(add(a,sub(z,a),t*weit));const p=flaeche(Kd,K,dd,mix(o0,o1,t));p.kopf=1;W.push(p)}band(N,Kd,W,breit,(R()-.5)*.5)}
// Zopf aus drei Strängen, die übereinander laufen; danach ein Büschel als Ende
function flechte(N,Kd,W,r,R,quaste=true,lose=false){const frei=(p,t)=>{if(lose)p.los=sm(0,.85,t);return p};const L=[0];for(let i=1;i<W.length;i++)L.push(L[i-1]+Math.hypot(...sub(W[i],W[i-1])));const len=L[L.length-1],M=Math.max(10,Math.round(len/r*2.6));
 const bei=x=>{let i=1;while(i<W.length-1&&L[i]<x)i++;const t=(x-L[i-1])/((L[i]-L[i-1])||1);return[add(W[i-1],sub(W[i],W[i-1]),t),nrm(sub(W[i],W[i-1]))]};
 for(let j=0;j<3;j++){const P=[],Rr=[];for(let i=0;i<=M;i++){const t=i/M,[p,d]=bei(t*len),o=nrm(sub(p,Kd.C)),e=nrm(kreuz(d,o)),f=kreuz(e,d),an=t*len/r*1.35+j*2.0944,k=r*(1-.35*t);
    P.push(frei(add(add(p,e,Math.sin(an)*k*.72),f,Math.sin(an*2)*k*.3),t));Rr.push(k*.55)}N.rohr(P,Rr,0,22,r<.008?4:6)}
 if(quaste){const[p,d]=bei(len);for(let i=0;i<9;i++){const q=[(R()-.5)*r*1.6,(R()-.5)*r*1.6,(R()-.5)*r*1.6];band(N,Kd,[add(p,d,-r),add(add(p,q,.6),d,r*1.6),add(add(p,q),d,r*4)].map(x=>frei(x,1)),r*.55,R()*6)}}}
// Weg einer Strähne: läuft in Richtung dir über den Kopf; ist sie länger als der Kopf, fällt sie außen am Körper herunter.
// lift0/lift1 = Höhe über der Haut am Ansatz/Ende, grav = wie schnell sie nach unten fällt; nie über das Gesicht
function weg(Kd,K,d0,dir,L,lift0,lift1,grav=0,S=7,pony=false,haft=false){const C=Kd.C,feld=typeof dir=='function';let p=flaeche(Kd,K,d0,lift0),d=nrm(feld?dir(p):dir),frei=false;p.kopf=1;const W=[p],gesicht=q=>q[2]>Kd.zc+.035&&Math.abs(q[0])<.061&&q[1]<Kd.yF+.004;
 for(let s=1;s<=S;s++){const t=s/S,n=nrm(sub(p,C));if(feld&&!frei)d=nrm(add(nrm(dir(p)),d,.45));d=add(d,[0,-1,0],grav*(.3+t));if(!frei){const dn=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];d=add(d,n,-dn)}d=nrm(d);let q=add(p,d,L/S);const u=sub(q,C),l=Math.hypot(...u),h=mix(lift0,lift1,t);
  if((haft||q[1]>C[1]-.035)&&!frei){q=flaeche(Kd,K,u,h);q.kopf=1}else{if(!frei){frei=true;Kd.ab=p[1];Kd.haengt=Math.min(.082*Kd.hs,Math.hypot(p[0]-C[0],p[2]-C[2]))}d=nrm([d[0]*.55,d[1]-.35,d[2]*.55]);const rr=Math.hypot(q[0]-C[0],q[2]-C[2]),m=Kd.haengt-.004*s/S;if(q[1]>Kd.yN+.02&&rr<m){const k=m/(rr||1);q=[C[0]+(q[0]-C[0])*k,q[1],C[2]+(q[2]-C[2])*k]}}
  if(frei)q.los=sm(0,.1*Kd.hs,Kd.ab-q[1]);
  if(!pony&&gesicht(q))break;// nie ins Gesicht: die Strähne endet hier
  W.push(q);p=q}
 return W}
// Haarknoten: dicht gefüllter Kern, darum ein gedrehter Strang in zwei Lagen
function knoten(N,Kd,K,n,hs,R){const c=flaeche(Kd,K,n,.017*hs),e=nrm(kreuz(n,[1,0,0])),g=kreuz(n,e),um=(u,v,h)=>add(add(add(c,e,u),g,v),n,h);
 N.rohr([-.012,-.006,.002,.01,.015].map(h=>um(0,0,h*hs)),[.017,.025,.024,.017,.006].map(r=>r*hs),3,30,12);
 for(const[r,h,d,st]of[[.02,-.002,.0105,0],[.012,.012,.009,2.4]]){const W=[];for(let s=0;s<=26;s++){const an=st+s/26*6.6;W.push(um(Math.cos(an)*r*hs,Math.sin(an)*r*hs,(h+s/26*.005)*hs))}flechte(N,Kd,W,d*hs,R,false)}
 for(let i=0;i<14;i++){const an=R()*6.2832,p=um(Math.cos(an)*.022*hs,Math.sin(an)*.022*hs,0);band(N,Kd,[p,add(p,[R()-.5,R()-.5,R()-.5],.018),add(p,[R()-.5,-R(),R()-.5],.03)],.0022*hs,R()*6)}}
// Haargummi
const gummi=(N,p,d,r)=>N.rohr([add(p,d,-.006),add(p,d,.006)],[r,r],0,3,10,false);

// K: {v,NB,vi,nb,bt,J,ixb}; gibt {sc: Kopfhaut je Render-Punkt, hair: Netz oder null, fell: Länge kurzer Haare}
export function frisur(name,K){K.hoch=['dutt','hochzopf','zoepfe','zopf','flecht','manbun'].includes(name);K.rund=K.frau||['bob1','bob2','bobpony','bobrund','lang','mittel','surfer'].includes(name);const Kd=kopf(K),{v,vi,nb}=K,{zone,hs,C,top,zc,yN,yT}=Kd,R=rng(name.length*977+13),N=new Netz;
 const sc=new Float32Array(nb),kn=new Float32Array(nb);let f=(x,y,z)=>zone(x,y,z,.03),fell=0;
 const mitte=(x,y,z,b=.028)=>1-sm(b,b+.012,Math.abs(x)),weich=(x,y,z)=>zone(x,y,z,.022);
 // zufällige Richtung auf dem behaarten Kopf
 let pn=R()*997|0;const platz=(ok=zone)=>{for(let i=0;i<60;i++){pn++;const d=kugel(Math.acos(1-((pn*.754877666)%1)*1.45),((pn*.569840291)%1-.5)*6.2832+(R()-.5)*.06),p=flaeche(Kd,K,d);if(ok(...p)>.6&&(p[2]>zc||zone(p[0],p[1]-.016,p[2])>.6))return{d,p}}return null};
 // kurze Strähne endet am Haaransatz (keine losen Fäden darunter)
 const stutz=W=>{const e=W.findIndex(p=>p[1]<Kd.linie(p[0],p[2])+.006);if(e>=0)W.length=e;for(const p of W)p.kopf=1};
 // Wuchs wie in echt: vom Wirbel am Hinterkopf in alle Richtungen nach außen (streu = Unordnung)
 const WIR=flaeche(Kd,K,[.12,.82,-.55]),wirbel=(streu=0,runter=.25)=>{const a=(R()-.5)*streu,b=(R()-.5)*streu,c=(R()-.5)*streu;return p=>{const u=nrm(sub(p,WIR));return[u[0]+a,u[1]-runter+b,u[2]+c]}};
 // Ohren vermessen: lange Haare legen sich darüber
 let ox=0,oy=0,oz=0,on=0;for(const q of Kd.idx)if(v[q*3+1]>yN+.05&&v[q*3+1]<yN+.2*hs)ox=Math.max(ox,Math.abs(v[q*3]));
 for(const q of Kd.idx)if(Math.abs(v[q*3])>ox-.008&&v[q*3+1]>yN+.05&&v[q*3+1]<yN+.2*hs){oy+=v[q*3+1];oz+=v[q*3+2];on++}oy/=on||1;oz/=on||1;
 // von oben weich nach außen, ab Ohrhöhe gerade herunter (keine Beule am Ohr)
 const ohr=(p,luft)=>{const dy=p[1]-oy,w=(dy>0?1-sm(0,.085,dy):1-.5*sm(.06,.14,-dy))*(1-sm(1,2,Math.abs(p[2]-oz)/.038)),m=ox+luft*.55-Math.abs(p[0]);if(w>0&&m>0)p[0]+=(Math.sign(p[0])||1)*m*w};
 // Haar-Vorhang: Strähnen in Lagen vom Scheitel über den Kopf zur Seite, dann glatt nach unten.
 // PX = Scheitel, ende = Höhe der Spitzen, rund = nach innen gedreht, fuelle = Volumen, ph0 = wie nah ans Gesicht (0 = vorne)
 const vorhang=(PX,ende,{rund=0,fuelle=1,ph0=1.02,n=74,streu=.008}={})=>{for(let l=0;l<3;l++)for(let i=0;i<n;i++){
   const u=(i+.5+(R()-.5)*.8+l*.33)/n,ph=mix(ph0,6.2832-ph0,u%1),sg=Math.sin(ph)>0?1:-1,hinten=1-Math.abs(ph-3.1416)/(3.1416-ph0); // 0 vorne .. 1 ganz hinten
   const th=mix(.78,-.85,hinten)+(R()-.5)*.16,x0=PX+sg*(.0046+l*.0014),d0=nrm([x0/.085,Math.cos(th),Math.sin(th)]),d1=nrm([Math.sin(ph),-.1,Math.cos(ph)]),W=[];
   const lift=(.0045+l*.0042)*hs*fuelle;
   for(let k=0;k<=9;k++){const t=k/9,p=flaeche(Kd,K,add(d0.map(a=>a*(1-t)),d1,t),lift*(.45+.55*sm(0,.35,t)));p.kopf=1;W.push(p)}
   const p1=W[9],r0=Math.hypot(p1[0],p1[2]-zc),a0=Math.atan2(p1[0],p1[2]-zc),rA=Math.max(r0,(.087+l*.0035)*hs*(.93+.07*fuelle),ox+(.004+l*.003)*hs),ze=ende+(R()-.5)*streu*2+(2-l)*.004;
   const S=p1[1]-ze>.14?12:7;if(p1[1]>ze+.012)for(let k=1;k<=S;k++){const t=k/S,y=mix(p1[1],ze,t),r=mix(r0,rA,sm(0,.3,t))*(1-rund*sm(.55,1,t));W.push([Math.sin(a0)*r,y,zc+Math.cos(a0)*r-(1-hinten)*.012*t])}
   else W.length=Math.max(3,W.findIndex(p=>p[1]<ze)+1||W.length);
   if(ze<yN+.03){const unten=W.slice(10).map(p=>p.slice());if(unten.length>2){aussen(K,unten,unten.map(()=>.006+l*.003));unten.forEach((p,k)=>W[10+k]=p)}}
   W.forEach((p,k)=>{ohr(p,(.007+l*.0035)*hs);if(k>9)p.los=sm(0,.1*hs,p1[1]-p[1])});
   band(N,Kd,W,(.0082+R()*.002)*hs,(R()-.5)*.22,1,.45)}};
 // vorderste Strähnen: vom Scheitel in zwei Schwüngen über die Stirnecken zur Seite (man sieht, wohin die Haare fallen)
 const schwung=PX=>{for(let i=0;i<64;i++){const sg=i%2?1:-1,u=R(),x0=PX+sg*(.0048+R()*.004),th=mix(.72,1.02,u),d0=nrm([x0/.085,Math.cos(th),Math.sin(th)]),d1=nrm([sg*.93,-.02+R()*.14,.3+u*.22]),W=[];
   for(let k=0;k<=10;k++){const t=k/10,p=flaeche(Kd,K,add(d0.map(a=>a*(1-t)),d1,t),(.006+R()*.0015+.008*Math.sin(t*3.14))*hs);p.kopf=1;ohr(p,.014*hs);W.push(p)}band(N,Kd,W,(.0062+R()*.002)*hs,(R()-.5)*.25,1,.6)}};
 // Scheitel: feine freie Linie in der Grundschicht und auf der Kopfhaut
 const scheitel=PX=>(x,y,z)=>y<yT+.02||z<zc-.055?1:sm(.0016,.004,Math.abs(x-PX));
 // Furche im Scheitel: feine dunklere Linie in Haarfarbe (keine nackte Haut)
 const furche=(PX,h)=>{const W=[];for(let k=0;k<=14;k++){const th=mix(1.12,-.45,k/14),p=flaeche(Kd,K,[PX/.085,Math.cos(th),Math.sin(th)],h*hs);p.kopf=1;W.push(p)}band(N,Kd,W,.0017*hs,0,3,0)};
 if(name=='buzz'){f=(x,y,z)=>zone(x,y,z,.02)*.95;fell=.0045}
 else if(name=='fade'){f=(x,y,z)=>zone(x,y,z,.02)*mix(.22,1,sm(yT-.03,yT+.04,y));fell=.005;
  const m=(x,y,z)=>weich(x,y,z)*sm(yT+.015,yT+.055,y);for(let i=0;i<300;i++){const q=platz(m);if(q)liegend(N,Kd,K,q.d,[q.d[0]*.6,q.d[1]+.15,q.d[2]+.9],.22,.003,.007+R()*.009,.006*hs,R,4)}}
 else if(name=='undercut'){f=(x,y,z)=>zone(x,y,z,.02)*mix(.45,1,sm(yT+.005,yT+.03,y));fell=.0035;const m=(x,y,z)=>zone(x,y,z)*sm(yT+.022,yT+.045,y);schale(N,K,Kd,.008*hs,m,0,6);
  // oben lang, von vorne nach hinten zur Seite gekämmt
  for(let i=0;i<420;i++){const q=platz(m);if(q)liegend(N,Kd,K,q.d,[q.d[0]*.5+.35,q.d[1]*.6+.2,q.d[2]-.8],.3+R()*.2,.008*hs,(.012+R()*.016)*hs,.0075*hs,R)}}
 else if(name=='messy'||name=='stufen'){f=(x,y,z)=>zone(x,y,z,.014);schale(N,K,Kd,.006*hs,weich,0,5);const M=name=='messy';
  for(let i=0;i<(M?760:600);i++){const q=platz();if(!q)continue;const d=q.d,oben=sm(yT,top-.04,q.p[1]);
   // Wuschelig: in alle Richtungen; Stufen: vom Wirbel nach vorne und zur Seite, in Lagen
   const W=weg(Kd,K,d,M?wirbel(1.1,-.1):wirbel(.3,.2),(M?.035+R()*.025:.05+R()*.02)*hs,(M?.006:.005)*hs,(M?.008+R()*.024*(.4+oben):.007+oben*.009+R()*.005)*hs,0,7,false,true);stutz(W);if(W.length>2)band(N,Kd,W,((M?.0046:.0058)+R()*.0022)*hs,(R()-.5)*.4)}}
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
   for(let s=0;s<=14;s++){const t=s/14;W.push(p.slice());W[s].los=sm(.15,.8,t);Rr.push(r*(1-.3*t*t)*(.82+R()*.36)*(s==14?.45:1));d=nrm([d[0]*.78+(R()-.5)*.16,d[1]*.78-.22,d[2]*.78-.03+(R()-.5)*.16]);p=add(p,d,L/14);
    const u=sub(p,C),l=Math.hypot(...u);if(p[1]>yN&&l<r0)p=add(C,u,r0/l)}
   aussen(K,W,Rr);const e=W.findIndex(p=>p[2]>zc+.02&&Math.abs(p[0])<.082&&p[1]<Kd.yF+.004);if(e>=0){W.length=Math.max(2,e);Rr.length=W.length}N.rohr(W,Rr,3,11,7);
  }}
 else if(['short01','short02','short04','crop','zurueck','tolle','igel'].includes(name)){
  const seiten=['crop','tolle'].includes(name),oben=(x,y,z)=>zone(x,y,z)*sm(yT+.012,yT+.038,y);
  f=seiten?((x,y,z)=>zone(x,y,z,.02)*mix(.35,1,sm(yT,yT+.035,y))):((x,y,z)=>zone(x,y,z,.014));if(seiten)fell=.0038;
  schale(N,K,Kd,.0055*hs,seiten?oben:weich,0,5);
  const anz={short02:850,short04:950,igel:900,zurueck:720}[name]||760;
  for(let i=0;i<anz;i++){const q=platz(seiten?oben:((x,y,z)=>zone(x,y-.012,z)));if(!q)continue;const d=q.d,n=nrm(sub(q.p,C)),r=()=>R()-.5,vorne=sm(.15,.8,n[2]);
   let dir,L,h0=.003,h1=.007,gr=0,br=.0056;
   if(name=='short01'){dir=wirbel(.12);L=.038+R()*.014;h1=.005+R()*.004}
   else if(name=='short02'){dir=wirbel(.55,.15);L=.024+R()*.012;h1=.006+R()*.008;br=.0048}
   else if(name=='short04'){dir=wirbel(1,0);L=.028+R()*.02;h1=.008+R()*.012;br=.0042}
   else if(name=='crop'){dir=wirbel(.2,.05);L=.032+R()*.012;h1=.006+R()*.005}
   else if(name=='zurueck'){dir=[d[0]*.22,.12,-1];L=.09+R()*.03;h0=.004;h1=.007+vorne*.009+R()*.003;gr=.035;br=.0062}
   else if(name=='tolle'){dir=[.18,vorne*.9,-1];L=.06+R()*.02;h0=.006+vorne*.014;h1=.009+R()*.005;br=.0062}
   else{const W=[],h=(.014+R()*.014)*hs,u=nrm(wirbel(.3,0)(q.p));for(let k=0;k<=3;k++)W.push(add(add(q.p,n,.001+h*k/3),u,h*.55*(k/3)**2));band(N,Kd,W,.0036*hs,r()*1.2);continue}
   const W=weg(Kd,K,d,dir,L*hs,h0*hs,h1*hs,gr,L>.07?10:6,false,true);stutz(W);if(W.length>2)band(N,Kd,W,br*hs,r()*.3)}}
 else if(name=='vokuhila'){f=(x,y,z)=>zone(x,y,z,.014);schale(N,K,Kd,.0055*hs,weich,0,5);
  for(let i=0;i<620;i++){const q=platz();if(!q||q.p[2]<zc-.02&&q.p[1]<yT+.035)continue;const W=weg(Kd,K,q.d,wirbel(.4,.1),(.03+R()*.015)*hs,.003*hs,(.007+R()*.008)*hs,0,6,false,true);stutz(W);if(W.length>2)band(N,Kd,W,.0052*hs,(R()-.5)*.3)}
  vorhang(0,yN-.02,{ph0:2.05,n:44,fuelle:1.1,streu:.02})}
 else if(['bob1','bob2','bobpony','bobrund','lang','mittel','surfer'].includes(name)){ // Vorhang mit Scheitel, Gesicht bleibt frei
  const pony=name=='bobpony',PX=name=='bob1'?.028*hs:0,str=pony?()=>1:scheitel(PX);
  f=(x,y,z)=>zone(x,y,z,.014);schale(N,K,Kd,.005*hs,(x,y,z)=>weich(x,y,z)*str(x,y,z),0,5);
  if(!pony){schwung(PX);furche(PX,.0075)}
  if(name=='lang')vorhang(PX,yN-.17,{streu:.03});
  else if(name=='surfer')vorhang(PX,yN-.015,{fuelle:1.15,streu:.022});
  else if(name=='mittel')vorhang(PX,yN+.085,{fuelle:1.25,ph0:.95,rund:.05,streu:.016});
  else if(name=='bob1')vorhang(PX,yN+.06,{rund:.04});
  else if(name=='bob2')vorhang(PX,yN+.04);
  else if(name=='bobrund')vorhang(PX,yN+.055,{rund:.2,fuelle:1.25});
  else{vorhang(PX,yN+.045,{rund:.06});
   // Pony: gerade über den Augenbrauen
   for(let l=0;l<2;l++)for(let i=0;i<30;i++){const u=(i+.5+l*.5)/30*2-1,W=[];for(let k=0;k<=8;k++){const t=k/8,an=mix(-.25,1.2,t),p=flaeche(Kd,K,[u*mix(.25,.75,t),Math.cos(an),Math.sin(an)],(.007+l*.004)*hs);if(p[1]<Kd.yF-.022){p[1]=Kd.yF-.022;W.push(p);break}W.push(p)}band(N,Kd,W,.007*hs,0,1,.3)}}}
 else if(name=='short03'){ // klassischer Seitenscheitel (40er Jahre): Seiten und Nacken kurz, oben glatt zur Seite gekämmt, gerader Scheitelstrich
  const PX=.034*hs,strich=(x,y,z)=>1-(1-sm(.0055,.012,Math.abs(x-PX)))*sm(zc-.06,zc-.03,z),oben=(x,y,z)=>zone(x,y,z)*sm(yT+.014,yT+.036,y)*strich(x,y,z);
  f=(x,y,z)=>zone(x,y,z,.02)*mix(.4,1,sm(yT,yT+.035,y))*mix(.7,1,y>yT+.02?strich(x,y,z):1);fell=.0038;
  schale(N,K,Kd,.0055*hs,oben,0,5);
  for(let i=0;i<760;i++){const q=platz(oben);if(!q)continue;const gross=q.p[0]<PX,n=nrm(sub(q.p,C)),vorne=sm(.2,.8,n[2]),dir=gross?[-1,.06,-.5+vorne*.2]:[1,-.35,-.45],L=(gross?.06+R()*.025:.028+R()*.012)*hs;
   const W=weg(Kd,K,q.d,dir,L,.004*hs,(.007+(gross?vorne*.012+.003*sm(.006,.025,PX-q.p[0]):0)+R()*.002)*hs,.02,7);if(W.length<3||W.some(p=>gross?p[0]>PX-.0095:p[0]<PX+.0095))continue;band(N,Kd,W,.0048*hs,(R()-.5)*.25)}furche(PX,.0078)}
 else if(name=='boxbraids'){f=(x,y,z)=>zone(x,y,z,.012);schale(N,K,Kd,.004*hs,weich,3,8);
  for(let i=0;i<110;i++){const q=platz();if(!q)continue;const n=nrm(sub(q.p,C)),vorn=sm(.2,.7,n[2]),W=weg(Kd,K,q.d,[Math.sign(n[0]||1)*(.35+vorn*.9),-.3,-.55-vorn*.4],(.2+R()*.1)*hs,.005*hs,(.008+R()*.014)*hs,.34,16);
   const Rr=W.map((_,k)=>.0043*hs*(1+.2*Math.sin(k*2.6))*(1-.35*(k/16)**3));if(W.length<8)continue;aussen(K,W,Rr);N.rohr(W,Rr,3,26,5)}}
 else if(name=='manbun'){f=(x,y,z)=>zone(x,y,z,.02)*mix(.35,1,sm(yT,yT+.035,y));fell=.0035;const oben=(x,y,z)=>zone(x,y,z)*sm(yT+.012,yT+.04,y),ziel=kugel(.85,3.14159);
  schale(N,K,Kd,.005*hs,oben,0,5);for(let i=0;i<520;i++){const q=platz(oben);if(q)liegend(N,Kd,K,q.d,ziel,.4+R()*.6,.004*hs,(.007+R()*.004)*hs,.0048*hs,R)}knoten(N,Kd,K,nrm(ziel),hs,R)}
 else if(name=='dutt'||name=='hochzopf'||name=='zoepfe'||name=='zopf'||name=='flecht'){
  // eng anliegend: Grundschicht und darüber Strähnen, die zum Haargummi gezogen sind
  const hy=(x,y,z)=>y-.005*sm(zc+.03,zc+.06,z)+.011*sm(.045,.065,Math.abs(x))*sm(zc-.04,zc+.01,z);f=(x,y,z)=>zone(x,hy(x,y,z),z,.016);schale(N,K,Kd,.0045*hs,(x,y,z)=>weich(x,hy(x,y,z),z),0,5);
  const ziele=name=='zoepfe'?[kugel(1.75,-2.3),kugel(1.75,2.3)]:[kugel(name=='dutt'?.95:name=='hochzopf'?.6:1.72,3.14159)];
  for(let i=0;i<800;i++){const q=platz((x,y,z)=>zone(x,hy(x,y,z),z));if(!q)continue;const z=ziele.length>1?ziele[q.p[0]<0?0:1]:ziele[0];liegend(N,Kd,K,q.d,z,.35+R()*.6,.0035*hs,(.005+R()*.004)*hs,.0045*hs,R)}
  for(let i=0;i<110;i++){const an=(R()-.5)*2.3,dn=[Math.sin(an),-.9,-Math.cos(an)];let p=flaeche(Kd,K,dn);for(let k=0;k<12&&p[1]<Kd.linie(p[0],p[2])+.004;k++){dn[1]+=.09;p=flaeche(Kd,K,dn)}
   liegend(N,Kd,K,dn,ziele.length>1?ziele[an<0?1:0]:ziele[0],.45+R()*.45,.0022*hs,(.0045+R()*.003)*hs,.0042*hs,R,8)}
  if(name=='dutt')knoten(N,Kd,K,nrm(ziele[0]),hs,R);
  else if(name=='zopf'||name=='flecht'){const n=nrm(ziele[0]),start=flaeche(Kd,K,n,.012*hs),W=[],Rr=[];let p=start,d=nrm([0,-.35,-.9]);const M=name=='zopf'?12:13;
   for(let s=0;s<=M;s++){W.push(p.slice());W[s].los=sm(0,.85,s/M);Rr.push(.017*hs);d=nrm([d[0]*.6,d[1]*.6-.45,d[2]*.6]);p=add(p,d,.022*hs)}aussen(K,W,Rr,.016);gummi(N,add(W[0],sub(W[1],W[0]),.4),nrm(sub(W[1],W[0])),.016*hs);
   if(name=='flecht'){flechte(N,Kd,W,.022*hs,R,true,true);gummi(N,W[M],nrm(sub(W[M],W[M-1])),.01*hs)}
   else for(let i=0;i<150;i++){const u=R()*6.2832,a=Math.sqrt(R()),ende=8+Math.floor(R()*5),ph=R()*6,P=[];for(let s=0;s<=ende;s++){const t=s/M,dick=(.008+.022*Math.sin(Math.min(1,t*1.4)*2.2))*hs,x=Math.cos(u)*a*dick,y=Math.sin(u)*a*dick;
       P.push(add(W[s],[x+Math.sin(t*9+ph)*.002,y*.4,y*.6+Math.cos(t*8+ph)*.002]));P[s].los=W[s].los}band(N,Kd,P,.0075*hs,R()*6)}}
  else if(name=='hochzopf'){const n=nrm(ziele[0]),start=flaeche(Kd,K,n,.012*hs),W=[],Rr=[];let p=start,d=nrm([0,.55,-.85]);
   for(let s=0;s<=14;s++){W.push(p.slice());W[s].los=sm(0,.85,s/14);Rr.push(.02*hs);d=nrm([d[0]*.72,d[1]*.72-.3,d[2]*.72-.01]);p=add(p,d,.027*hs)}aussen(K,W,Rr);gummi(N,add(W[0],sub(W[1],W[0]),.5),nrm(sub(W[1],W[0])),.017*hs);
   for(let i=0;i<150;i++){const u=R()*6.2832,a=Math.sqrt(R()),ende=8+Math.floor(R()*7),ph=R()*6,P=[];for(let s=0;s<=ende;s++){const t=s/14,dick=(.008+.032*Math.sin(Math.min(1,t*1.5)*2.2))*hs,x=Math.cos(u)*a*dick,y=Math.sin(u)*a*dick;
       P.push(add(W[s],[x+Math.sin(t*9+ph)*.003,y*.5,y*.7+Math.cos(t*8+ph)*.003]));P[s].los=W[s].los}band(N,Kd,P,.0085*hs,R()*6)}}
  else{for(const sg of[-1,1]){const a=flaeche(Kd,K,kugel(1.75,sg*2.3),.013*hs),W=[],Rr=[];let p=a,d=nrm([sg*.4,-.5,-.55]);
     for(let s=0;s<=14;s++){W.push(p.slice());W[s].los=sm(0,.85,s/14);Rr.push(.014*hs);d=nrm([d[0]*.7,d[1]*.7-.3,d[2]*.7+.03]);p=add(p,d,.022*hs)}aussen(K,W,Rr);gummi(N,a,nrm(sub(W[1],W[0])),.015*hs);flechte(N,Kd,W,.015*hs,R,true,true);gummi(N,W[14],nrm(sub(W[14],W[13])),.009*hs)}}}
 else if(name=='irokese'){f=(x,y,z)=>zone(x,y,z,.015)*mix(.3,1,mitte(x,y,z));fell=.0022;schale(N,K,Kd,.004*hs,(x,y,z)=>zone(x,y,z)*mitte(x,y,z,.02),0,6);
  // dichter Kamm aus Büscheln, nach hinten geneigt
  for(let i=0;i<420;i++){const an=mix(.5,3.45,R()),q=(R()-.5)*2,p0=flaeche(Kd,K,[q*.2,Math.sin(an),Math.cos(an)],.002),n=nrm(sub(p0,C)),t0=(an-.5)/2.95;
   const h=mix(.066,.028,Math.min(1,Math.abs(t0-.3)*1.4))*hs*(.65+R()*.5)*(1-.3*q*q),W=[],dx=(R()-.5)*.016-q*.008,dz=-.012-R()*.022;
   for(let s=0;s<=5;s++){const t=s/5;W.push([p0[0]+n[0]*h*t+dx*t*t,p0[1]+n[1]*h*t,p0[2]+n[2]*h*t+dz*t*t])}band(N,Kd,W,.0065*hs,R()*3.14)}}
 for(let i=0;i<nb;i++){const q=vi[i];if(q>=13380)continue;const x=v[q*3],y=v[q*3+1],z=v[q*3+2];if(y<yN)continue;const yl=Kd.linie(x,z);kn[i]=yl-y;sc[i]=f(x,y<yl&&y>yl-.03?yl+.004:y,z)}
 return{sc,kn,fell,hair:N.t.length?{lo:new Float32Array(N.lo),p:new Float32Array(N.p),uv:new Float32Array(N.uv),t:new Uint32Array(N.t),a:new Float32Array(N.a)}:null}}
