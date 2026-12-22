// Aufgesetzte Kapuze (Hoodie): wird für jeden Kämpfer neu aus der Kopfform gebaut.
// Kugel-Raster um die Kopfmitte: je Richtung der weiteste Punkt von Kopf/Hals (Ohren eingeschlossen) plus Stoffdicke,
// vorne ein ovales Gesichtsloch, oben an der Stirn ragt der Rand etwas vor (Schatten auf die Augen), unten läuft sie in den Kragen.
// Gewichte: oben 100 % Kopf, nach unten weich auf Hals (neck_01) und Brustwirbel (spine_03). Keine Feder (bleibt am Kopf).
const mix=(a,b,t)=>a+(b-a)*t;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
import{schneide,glaette,rand,abstand}from'./kante.js';
export function kapuzeAuf(p,bt,uv,ji,jw,J,ix){const nb=p.length/3,H=J[ix.head],N1=J[ix.neck_01],S3=J[ix.spine_03],hb=ix.head;
 // Kopfpunkte: Haut, die überwiegend am Kopf hängt
 let cx=0,cy=0,cz=0,c=0,top=-9;const kopf=new Uint8Array(nb);
 for(let i=0;i<nb;i++){let w=0;for(let k=0;k<4;k++)if(ji[i*4+k]==hb)w+=jw[i*4+k];const s=jw instanceof Uint8Array?255:jw instanceof Uint16Array?65535:1;if(w/s>.5){kopf[i]=1;cx+=p[i*3];cy+=p[i*3+1];cz+=p[i*3+2];c++;top=Math.max(top,p[i*3+1])}}
 if(!c)return null;const C=[cx/c,cy/c+.01,cz/c-.01],yb=N1[1]-.015;
 // weitester Hautpunkt je Richtung (Winkel um die Hochachse th, Höhe ph), Hals und Kopf
 const TB=36,PB=20,PH0=-1.25,PH1=Math.PI/2,R=new Float32Array(TB*PB),RI=new Int32Array(TB*PB).fill(-1),bin=(th,ph)=>{const a=((Math.floor((th+Math.PI)/(2*Math.PI)*TB)%TB)+TB)%TB,b=Math.min(PB-1,Math.max(0,Math.floor((ph-PH0)/(PH1-PH0)*PB)));return b*TB+a};
 for(let i=0;i<nb;i++){const y=p[i*3+1];if(y<yb-.03)continue;const dx=p[i*3]-C[0],dy=y-C[1],dz=p[i*3+2]-C[2],r=Math.hypot(dx,dy,dz);if(r>.25)continue;const k=bin(Math.atan2(dx,dz),Math.asin(dy/r));if(r>R[k]){R[k]=r;RI[k]=i}}
 // Lücken füllen und glätten
 for(let it=0;it<6;it++){const Q=R.slice();for(let b=0;b<PB;b++)for(let a=0;a<TB;a++){const k=b*TB+a;let s=0,n=0;for(const[da,db]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const bb=b+db;if(bb<0||bb>=PB)continue;const q=bb*TB+((a+da+TB)%TB);if(Q[q]>0){s+=Q[q]*(da||db?1:2);n+=da||db?1:2}}
  if(R[k]==0&&n)R[k]=s/n}}
 // weich machen (sonst Wellen), aber nie enger als die Haut
 // glatte Hülle: erst weiten (Maximum der Nachbarn), dann lange weich machen (keine Wellen), nie enger als die Haut
 const R0=R.slice(),nbr=(Q,b,a,f)=>{for(let db=-1;db<=1;db++){const bb=b+db;if(bb<0||bb>=PB)continue;for(let da=-1;da<=1;da++)f(Q[bb*TB+((a+da+TB)%TB)],da,db)}};
 for(let it=0;it<1;it++){const Q=R.slice();for(let b=0;b<PB;b++)for(let a=0;a<TB;a++){let m=0;nbr(Q,b,a,q=>{m=Math.max(m,q)});R[b*TB+a]=m}}
 for(let it=0;it<14;it++){const Q=R.slice();for(let b=0;b<PB;b++)for(let a=0;a<TB;a++){let s2=0,n=0;nbr(Q,b,a,(q,da,db)=>{const w=da||db?(da&&db?1:2):4;s2+=q*w;n+=w});R[b*TB+a]=Math.max(R0[b*TB+a],s2/n)}}
 const rad=(th,ph)=>{const u=((th+Math.PI)/(2*Math.PI)*TB-.5+TB)%TB,v=Math.min(PB-1.001,Math.max(0,(ph-PH0)/(PH1-PH0)*PB-.5)),a=Math.floor(u),b=Math.floor(v),fu=u-a,fv=v-b,g=(A,Bb)=>R[Bb*TB+(A%TB)];
  return(g(a,b)*(1-fu)+g(a+1,b)*fu)*(1-fv)+(g(a,b+1)*(1-fu)+g(a+1,b+1)*fu)*fv};
 // Raster: Spalten von der einen Gesichtskante hinten herum zur anderen.
 // Zeilen: unten der Kragen-Teil (fällt über Hals und Nacken bis auf den Pullover), oben der Kopf-Teil (Kinnhöhe bis Scheitel)
 const M=56,RH=16,RL=7,pb=.32,PHa=-.5,P=[],UV=[],BUV=[],JI=[],JW=[],T=[],SC=jw instanceof Uint8Array?255:jw instanceof Uint16Array?65535:1,
  yE=N1[1]-.035,tsK=()=>0,
  // Luft zum Kopf: hinten/seitlich gut 2 cm, oben etwas weniger
  dkK=ph=>.02+.009*(1-sm(.5,1.2,ph));
 const kopfP=(m,ph)=>{const ts=tsK(ph),th=ts+(2*Math.PI-2*ts)*m/M,thw=th>Math.PI?th-2*Math.PI:th,hi=sm(.55,-.5,Math.cos(thw)),rr=rad(thw,ph)+.019+(dkK(ph)-.019)*hi,
   vor=.034*Math.exp(-((thw/1.25)**4))*(1-sm(.95,1.45,ph))*sm(-.9,-.35,ph);
  return[C[0]+Math.sin(thw)*Math.cos(ph)*rr,C[1]+Math.sin(ph)*rr,C[2]+Math.cos(thw)*Math.cos(ph)*rr+vor]};
 // Hautabstand waagrecht (um die Achse durch C) je Winkel und Höhe, für den Kragen-Teil: ganzer Körper, nicht nur Kopf
 const AB=36,yA=C[1]-.06,HB=12,HR=new Float32Array(AB*HB),hy=y=>Math.min(HB-1,Math.max(0,Math.round((y-yE)/(yA-yE)*(HB-1))));
 for(let i=0;i<nb;i++){const y=p[i*3+1];if(y<yE-.02||y>yA+.03)continue;const dx=p[i*3]-C[0],dz=p[i*3+2]-C[2],a=((Math.floor((Math.atan2(dx,dz)+Math.PI)/(2*Math.PI)*AB)%AB)+AB)%AB,k=hy(y)*AB+a,h=Math.hypot(dx,dz);if(h<.2&&h>HR[k])HR[k]=h}
 for(let it=0;it<4;it++){const Q=HR.slice();for(let b=0;b<HB;b++)for(let a=0;a<AB;a++){const k=b*AB+a;let s=0,n=0;for(const[da,db]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const bb=b+db;if(bb<0||bb>=HB)continue;const q=Q[bb*AB+((a+da+AB)%AB)];if(q>0){s+=q;n++}}if(n)HR[k]=Math.max(Q[k],it<2&&Q[k]==0?s/n:Q[k]*.6+s/n*.4)}}
 const hr=(th,y)=>{const a=((Math.round((th+Math.PI)/(2*Math.PI)*AB-.5)%AB)+AB)%AB;return HR[hy(y)*AB+a]};
 const rows=[];
 // Kopf-Teil
 const KO=[];for(let r=0;r<=RH;r++){const ph=PHa+(PH1-PHa)*r/RH,row=[];for(let m=0;m<=M;m++)row.push(kopfP(m,ph));KO.push(row)}
 // Kragen-Teil: von der untersten Kopfzeile schräg nach unten auf den Pullover, vorne schließen sich die Ränder unter dem Kinn
 const UNT=KO[0],UN=[];
 for(let k=0;k<RL;k++){const t=1-k/RL,row=[]; // t=1 ganz unten
  const ts=0;
  for(let m=0;m<=M;m++){const th=ts+(2*Math.PI-2*ts)*m/M,thw=th>Math.PI?th-2*Math.PI:th,q=UNT[m],
    y=q[1]+(yE-.075*sm(-.1,-.85,Math.cos(thw))-q[1])*t,r0=Math.hypot(q[0]-C[0],q[2]-C[2]),
    hi=sm(.55,-.5,Math.cos(thw)),gap=mix(.011-.006*t,.03-.02*t,hi),rs=hr(thw,y)+gap,rb=Math.min(mix(.085,.115,hi),hr(thw,yE)+.004),
    // Stoff-Dreieck: gerade Linie vom Hinterkopf zum Kragen, nie enger als die Haut
    rl=r0+(rb-r0)*t,rr=t>.99?rb:Math.max(rl,Math.min(rs,.15+.02*(1-t)));
   row.push([C[0]+Math.sin(thw)*rr,y,C[2]+Math.cos(thw)*rr])}
  UN.push(row)}
 rows.push(...UN,...KO);
 const sack=()=>{for(const row of rows)for(const q of row){const dx=q[0]-C[0],dz=q[2]-C[2],h=Math.hypot(dx,dz);if(h<1e-4)continue;const hi=sm(.2,-.8,dz/h),th=Math.atan2(dx,dz),e=hi*(.03*Math.exp(-(((q[1]-N1[1]-.055)/.055)**2))+.005*Math.sin(q[1]*95+Math.abs(th)*3.2)*Math.exp(-(((q[1]-N1[1]-.02)/.06)**2)))+.004*Math.sin(Math.abs(th)*7+q[1]*30)*sm(C[1],N1[1],q[1]);q[0]+=dx/h*e;q[2]+=dz/h*e}};
 const RT=rows.length-1;
 for(let it=0;it<9;it++){const Q=rows.map(r=>r.map(q=>q.slice()));for(let r=1;r<RT;r++)for(let m=0;m<=M;m++){const a=m%M;for(let c=0;c<3;c++)rows[r][m][c]=Q[r][a][c]*.5+(Q[r-1][a][c]+Q[r+1][a][c]+Q[r][(a+M-1)%M][c]+Q[r][(a+1)%M][c])*.125}
  // Scheitel rund statt spitz
  const s=[0,0,0];for(let m=0;m<M;m++)for(let c=0;c<3;c++)s[c]+=rows[RT-1][m][c]/M;s[1]+=.0015;for(let m=0;m<=M;m++)rows[RT][m]=s.slice()}
 sack();
 for(const row of rows)for(const q of row){const k=sm(C[1]+.04,C[1]+.13,q[1]);q[1]+=.012*k*(.4+.6*sm(C[2]+.08,C[2]-.06,q[2]));const sp=Math.exp(-(((q[0]-C[0])/.05)**2)-(((q[2]-C[2]+.07)/.05)**2))*k;q[1]+=.014*sp;q[2]-=.012*sp}
 for(let it=0;it<4;it++){const Q=rows.map(r=>r.map(q=>q.slice()));for(let r=1;r<RT;r++)for(let m=0;m<=M;m++){const a=m%M;for(let c=0;c<3;c++)rows[r][m][c]=Q[r][a][c]*.5+(Q[r-1][a][c]+Q[r+1][a][c]+Q[r][(a+M-1)%M][c]+Q[r][(a+1)%M][c])*.125}}
 for(let r=0;r<=RT;r++)for(let m=0;m<=M;m++){const[x,y,z]=rows[r][m];P.push(x,y,z);UV.push(m/M*2,y*2.5);
   const dx=x-C[0],dy=y-C[1],dz=z-C[2],rr=Math.hypot(dx,dy,dz),i=RI[bin(Math.atan2(dx,dz),Math.max(PH0,Math.min(PH1-.01,Math.asin(Math.max(-1,Math.min(1,dy/rr))))))];BUV.push(i>=0?uv[i*2]:0,i>=0?uv[i*2+1]:0);
   // oben 100 % Kopf, nach unten weich auf Hals und Brustwirbel (unterer Rand hängt am Pullover)
   const wh=sm(N1[1]+.02,C[1]-.05,y),ws=(1-wh)*sm(N1[1]-.01,yE,y),wn=1-wh-ws;JI.push(hb,ix.neck_01,ix.spine_03,hb);JW.push(wh*SC,wn*SC,ws*SC,0)}
 const W=M+1;for(let r=0;r<RT;r++)for(let m=0;m<M;m++){const n1=(m+1)%M,a=r*W+m,b=r*W+n1,o=r==RT-1,c2=o?RT*W:a+W,d=o?RT*W:(r+1)*W+n1;if(o)T.push(a,c2,b);else T.push(a,c2,b,b,c2,d)}
 // Drehsinn: Vorderseite nach außen
 const tp=(i,k)=>P[T[i]*3+k],e1=[0,1,2].map(k=>tp(1,k)-tp(0,k)),e2=[0,1,2].map(k=>tp(2,k)-tp(0,k)),nn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],o=[0,1,2].map(k=>tp(0,k)-C[k]);
 let sg=0;for(let i=0;i<T.length;i+=3){const a=T[i]*3,b=T[i+1]*3,c3=T[i+2]*3,u=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],v=[P[c3]-P[a],P[c3+1]-P[a+1],P[c3+2]-P[a+2]],q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];sg+=q[0]*(P[a]-C[0])+q[1]*(P[a+1]-C[1])+q[2]*(P[a+2]-C[2])}
 if(sg<0)for(let i=0;i<T.length;i+=3){const s=T[i+1];T[i+1]=T[i+2];T[i+2]=s}
 // seitlich nirgends breiter als Kopf plus wenig Stoff (der Sack hängt nach hinten, nicht zur Seite)
 {const bx=Math.max(rad(Math.PI/2,0),rad(-Math.PI/2,0))+.014;for(let i=0;i<P.length;i+=3){const x=Math.abs(P[i]-C[0]),m=bx+.012*sm(C[2]-.02,C[2]+.04,P[i+2])*sm(N1[1]-.02,N1[1]+.07,P[i+1])+.03*sm(C[2]-.01,C[2]-.09,P[i+2]);if(x>m)P[i]=C[0]+Math.sign(P[i]-C[0])*(m+(x-m)*.15)}}
 // von Kinn bis Nase bleiben die Ränder hinter dem Gesicht (von der Seite sieht man Mund und Kinn)
 {let zk=-9;for(let i=0;i<nb;i++)if(Math.abs(p[i*3])<.03&&p[i*3+1]>N1[1]+.02&&p[i*3+1]<N1[1]+.07)zk=Math.max(zk,p[i*3+2]);
  for(let i=0;i<P.length;i+=3){const y=P[i+1],w=sm(C[1]+.035,C[1]-.02,y);if(w<=0||P[i+2]<C[2])continue;const zmax=zk-.022+.03*sm(N1[1]+.02,N1[1]-.02,y);if(P[i+2]>zmax)P[i+2]=mix(P[i+2],zmax+(P[i+2]-zmax)*.12,w)}}
 // Gesicht als glattes Oval ausschneiden
 let pt={p:new Float32Array(P),uv:new Float32Array(UV),aux:new Float32Array(P.length/3*2).fill(.3),buv:new Float32Array(BUV),ji:new ji.constructor(JI),jw:new jw.constructor(SC==1?JW:JW.map(Math.round)),t:new Uint32Array(T),jg:[]};
 const br=rad(Math.PI/2,0),a=br+.006,b=br*1.2,yc=C[1]-.012,yu=N1[1]-.006,F=new Float32Array(P.length/3);for(let i=0;i<F.length;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];F[i]=z<C[2]+.012?.1:y>yc?(Math.hypot(x/a,(y-yc)/(b*.7))-1)*.08:Math.max((Math.abs(x)/(a*(.05+.95*Math.pow(Math.min(1,Math.max(0,(y-yu)/(yc-.012-yu))),.72)))-1)*.08,(yu-y)*1.2)}
 pt=schneide(pt,[],F);glaette(pt.p,pt.t,8,.5);{const n=pt.p.length/3,R=rand(pt.t,n),d=abstand(pt.p,R,n,e=>pt.p[e[0]*3+1]>yE+.012&&Math.hypot(pt.p[e[0]*3]-pt.p[e[1]*3],pt.p[e[0]*3+1]-pt.p[e[1]*3+1],pt.p[e[0]*3+2]-pt.p[e[1]*3+2])>1e-5&&pt.p[e[0]*3+2]>C[2]&&Math.abs(pt.p[e[0]*3])+Math.abs(pt.p[e[1]*3])>1e-4);for(let i=0;i<n;i++)pt.aux[i*2+1]=Math.min(.3,d[i])}
 pt.unten=yE;return pt}
