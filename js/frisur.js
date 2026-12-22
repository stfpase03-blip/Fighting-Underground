// Eigene Frisuren (ohne fremde Dateien): Kopfhaut-Maske + Haar-Netze aus Schalen, Röhren und Karten, erzeugt aus dem Kopf der Figur.
// Alles grau (Farbe kommt im Spiel dazu). Atlas: 4 Kacheln nebeneinander (Strähnen, Zopf, Locken, Dreads), oben/unten wiederholt.
import * as T from '../lib/three.module.js';
export const NEUE=[['buzz','Buzz Cut'],['fade','Fade'],['undercut','Undercut'],['locken','Locken'],['cornrows','Cornrows'],['dreads','Dreads'],['dutt','Dutt'],['zoepfe','Zwei Zöpfe'],['hochzopf','Hoher Pferdeschwanz'],['irokese','Irokese']];
export const istNeu=n=>NEUE.some(e=>e[0]==n);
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
 // 1: Zopf (geflochtene Glieder, deckend)
 {const x0=W;g.fillStyle='rgb(120,120,120)';g.fillRect(x0,0,W,H);const n=8,h=H/n;for(let k=0;k<n*2;k++){const y=k*h/2,s=k%2?1:-1;
  const gr=g.createLinearGradient(x0,y,x0+W,y+h);gr.addColorStop(0,'rgb(90,90,90)');gr.addColorStop(.5,'rgb(235,235,235)');gr.addColorStop(1,'rgb(80,80,80)');g.fillStyle=gr;g.beginPath();g.ellipse(x0+W/2+s*W*.18,y+h*.25,W*.34,h*.42,s*.5,0,6.283);g.fill()}
  for(let i=0;i<500;i++){const x=x0+R()*W,y=R()*H;g.strokeStyle=`rgba(40,40,40,${R()*.25})`;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*30,y+20+R()*30);g.stroke()}}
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
// K: {v,NB,vi,nb,bt,J,ixb}; gibt {sc: Kopfhaut je Render-Punkt, hair: Netz oder null}
export function frisur(name,K){const Kd=kopf(K),{v,vi,nb}=K,{zone,hs,C,top,zc,yN,yT}=Kd,R=rng(name.length*977+13),N=new Netz;
 const sc=new Float32Array(nb);let f=(x,y,z)=>zone(x,y,z,.03);
 const seite=(x,y,z)=>sm(yT+.005,yT+.045*hs,y)*sm(-.8,-.2,(z-zc)/(Kd.zf-zc)+1); // Oberkopf-Anteil
 const mitte=(x,y,z,b=.028)=>1-sm(b,b+.012,Math.abs(x));
 if(name=='buzz')f=(x,y,z)=>zone(x,y,z)*.92;
 else if(name=='fade'){f=(x,y,z)=>zone(x,y,z)*mix(.25,1,sm(yT-.03,yT+.04,y));schale(N,K,Kd,.007*hs,(x,y,z)=>zone(x,y,z)*sm(yT+.01,yT+.05,y),0,9)}
 else if(name=='undercut'){f=(x,y,z)=>zone(x,y,z)*mix(.45,1,sm(yT+.005,yT+.03,y));const m=(x,y,z)=>zone(x,y,z)*sm(yT+.012,yT+.04,y);schale(N,K,Kd,.012*hs,m,0,6);schale(N,K,Kd,.021*hs,(x,y,z)=>m(x,y,z)*sm(top-.09,top-.05,y),0,5)}
 else if(name=='locken'){schale(N,K,Kd,.005*hs,zone,3,5);for(const o of[.011,.019,.027,.035])schale(N,K,Kd,o*hs,(x,y,z)=>zone(x,y,z)*(o>.03?sm(yN+.02,yT,y):1),2,3+o*40)}
 else if(name=='cornrows'){f=(x,y,z)=>zone(x,y,z)*.8;
  for(let i=-3;i<=3;i++){const ph=i*.21,W=[],Rr=[];for(let s=0;s<=24;s++){const an=mix(.45,3.75,s/24),a=auf(Kd,K,[ph*1.6*(1-.3*Math.sin(an*.5)),Math.sin(an),Math.cos(an)]);if(zone(...a.p)<.4&&s>2)break;const r=.0055*hs;W.push(a.p.map((x,c)=>x+a.n[c]*r*.8));Rr.push(r)}
   if(W.length>3){const S=[];for(let k=0;k<W.length;k++){const a=W[Math.max(0,k-1)],b=W[k],c=W[Math.min(W.length-1,k+1)];S.push([0,1,2].map(q=>(a[q]+b[q]*2+c[q])/4))}N.rohr(S,Rr,1,14,6)}}}
 else if(name=='dreads'){schale(N,K,Kd,.006*hs,zone,3,6);
  for(let i=0;i<52;i++){const th=.2+R()*1.6,ph=(R()-.5)*5.6,a=auf(Kd,K,kugel(th,ph));if(zone(...a.p)<.6)continue;const L=(.17+R()*.12)*hs,W=[],Rr=[],r=(.0065+R()*.003)*hs;
   // fällt vom Ansatz über den Kopf nach unten, bleibt außen am Kopf (Abstand zum Kopfmittelpunkt)
   const r0=Math.hypot(a.p[0]-C[0],a.p[1]-C[1],a.p[2]-C[2])+r*1.2;let p=a.p.map((x,c)=>x+a.n[c]*r),d=[a.n[0]*.5,-.8,a.n[2]*.5-.1];
   for(let s=0;s<=12;s++){W.push(p.slice());Rr.push(r*(s==12?.7:1));d=[d[0]*.75+(R()-.5)*.08,d[1]*.75-.25,d[2]*.75-.02];const l=Math.hypot(...d);d=d.map(x=>x/l);p=p.map((x,c)=>x+d[c]*L/12);
    const q=[p[0]-C[0],p[1]-C[1],p[2]-C[2]],lq=Math.hypot(...q);if(p[1]>yN&&lq<r0)p=q.map((x,c)=>C[c]+x/lq*r0)}
   aussen(K,W,Rr);N.rohr(W,Rr,3,9,6)}}
 else if(name=='dutt'||name=='hochzopf'||name=='zoepfe'){
  // eng anliegend, Strähnen nach hinten gekämmt
  schale(N,K,Kd,.0055*hs,zone,0,5);
  if(name=='dutt'){const a=auf(Kd,K,kugel(.95,3.14)),c=a.p.map((x,q)=>x+a.n[q]*.03*hs);const W=[],Rr=[];
   for(let s=0;s<=40;s++){const t=s/40,an=t*6.2832*2.6,rr=(.028-.018*t)*hs,u=[1,0,0],w=[0,a.n[2]*0+.0,0];const up=[a.n[1]*0,1,0];
    // Spirale in der Ebene senkrecht zur Kopfrichtung
    const e1=[1,0,0],e2=[a.n[1]*0-a.n[2]*1,0,a.n[0]*1];const l2=Math.hypot(...e2)||1;const ex=[e2[0]/l2,0,e2[2]/l2];const ey=[0,1,0];const g=[a.n[1]*ex[2]-a.n[2]*ex[1],a.n[2]*ex[0]-a.n[0]*ex[2],a.n[0]*ex[1]-a.n[1]*ex[0]];
    W.push([c[0]+e1[0]*Math.cos(an)*rr+g[0]*Math.sin(an)*rr+a.n[0]*(t-.5)*.012,c[1]+e1[1]*Math.cos(an)*rr+g[1]*Math.sin(an)*rr+a.n[1]*(t-.5)*.012,c[2]+e1[2]*Math.cos(an)*rr+g[2]*Math.sin(an)*rr+a.n[2]*(t-.5)*.012]);Rr.push((.014-.004*t)*hs)}
   N.rohr(W,Rr,0,18,8)}
  else if(name=='hochzopf'){const a=auf(Kd,K,kugel(.55,3.14)),W=[],Rr=[];let p=a.p.map((x,c)=>x+a.n[c]*.012*hs),d=[0,.05,-1];
   for(let s=0;s<=14;s++){const t=s/14;W.push(p.slice());Rr.push(mix(.019,.006,t)*hs*(s==0?.8:1));d=[d[0]*.7,d[1]*.7-.32,d[2]*.7-.02];const l=Math.hypot(...d);d=d.map(x=>x/l);p=p.map((x,c)=>x+d[c]*.028*hs)}
   aussen(K,W,Rr);N.rohr(W,Rr,0,7,10);// Haargummi
   N.rohr([W[0].map((x,c)=>x-d[c]*0),W[1]].map((w,i)=>i?[W[0][0]*.6+W[1][0]*.4,W[0][1]*.6+W[1][1]*.4,W[0][2]*.6+W[1][2]*.4]:w),[.021*hs,.021*hs],1,2,10)}
  else{for(const sg of[-1,1]){const a=auf(Kd,K,kugel(1.75,sg*2.2)),W=[],Rr=[];let p=a.p.map((x,c)=>x+a.n[c]*.016*hs),d=[sg*.4,-.5,-.6];
    for(let s=0;s<=14;s++){const t=s/14;W.push(p.slice());Rr.push(mix(.015,.007,t)*hs);d=[d[0]*.7,d[1]*.7-.3,d[2]*.7+.03];const l=Math.hypot(...d);d=d.map(x=>x/l);p=p.map((x,c)=>x+d[c]*.024*hs)}
    aussen(K,W,Rr);N.rohr(W,Rr,1,9,8)}}}
 else if(name=='irokese'){f=(x,y,z)=>zone(x,y,z)*mix(.35,1,mitte(x,y,z));schale(N,K,Kd,.005*hs,(x,y,z)=>zone(x,y,z)*mitte(x,y,z,.022),0,6);
  // viele dünne, leicht schiefe Büschel in 3 Reihen (keine einzelnen Zacken)
  for(let i=0;i<150;i++){const t0=i/149,r=i%3-1,an=mix(.55,3.3,t0)+(R()-.5)*.07,b=auf(Kd,K,[r*.09+(R()-.5)*.05,Math.sin(an),Math.cos(an)]),n0=b.n,p0=[b.p[0]+(R()-.5)*.004,b.p[1],b.p[2]];
   const h=mix(.066,.036,Math.abs(t0-.35)*1.5)*hs*(.7+R()*.45)*(r?.82:1),W=[],B=[],Q=[],dx=(R()-.5)*.012,dz=-.006-R()*.014,a=R()*3.14;
   for(let s=0;s<=4;s++){const t=s/4;W.push(p0.map((x,c)=>x+n0[c]*h*t+(c==0?dx*t*t:c==2?dz*t*t:0)*hs));B.push(mix(.0065,.0006,t)*hs);const tg=[0,n0[2],-n0[1]],l=Math.hypot(...tg)||1;Q.push([Math.sin(a),Math.cos(a)*tg[1]/l,Math.cos(a)*tg[2]/l])}
   N.karte(W,B,Q,0,4)}}
 for(let i=0;i<nb;i++){const q=vi[i];if(q>=13380)continue;const x=v[q*3],y=v[q*3+1],z=v[q*3+2];if(y<yN)continue;sc[i]=f(x,y,z)}
 return{sc,hair:N.t.length?{p:new Float32Array(N.p),uv:new Float32Array(N.uv),t:new Uint32Array(N.t),a:new Float32Array(N.a)}:null}}
