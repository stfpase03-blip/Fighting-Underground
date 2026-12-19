// Aufgesetzte Kapuze (Hoodie): wird für jeden Kämpfer neu aus der Kopfform gebaut.
// Kugel-Raster um die Kopfmitte: je Richtung der weiteste Punkt von Kopf/Hals (Ohren eingeschlossen) plus Stoffdicke,
// vorne ein ovales Gesichtsloch, oben an der Stirn ragt der Rand etwas vor (Schatten auf die Augen), unten läuft sie in den Kragen.
// Gewichte: oben 100 % Kopf, nach unten weich auf Hals (neck_01) und Brustwirbel (spine_03). Keine Feder (bleibt am Kopf).
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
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
 const R0=R.slice();for(let it=0;it<5;it++){const Q=R.slice();for(let b=0;b<PB;b++)for(let a=0;a<TB;a++){const k=b*TB+a;let s=0,n=0;for(const[da,db,w]of[[0,0,4],[1,0,2],[-1,0,2],[0,1,2],[0,-1,2],[1,1,1],[-1,1,1],[1,-1,1],[-1,-1,1]]){const bb=b+db;if(bb<0||bb>=PB)continue;s+=Q[bb*TB+((a+da+TB)%TB)]*w;n+=w}R[k]=Math.max(R0[k]*.985,s/n)}}
 const rad=(th,ph)=>{const u=((th+Math.PI)/(2*Math.PI)*TB-.5+TB)%TB,v=Math.min(PB-1.001,Math.max(0,(ph-PH0)/(PH1-PH0)*PB-.5)),a=Math.floor(u),b=Math.floor(v),fu=u-a,fv=v-b,g=(A,Bb)=>R[Bb*TB+(A%TB)];
  return(g(a,b)*(1-fu)+g(a+1,b)*fu)*(1-fv)+(g(a,b+1)*(1-fu)+g(a+1,b+1)*fu)*fv};
 // Raster: Spalten von der einen Gesichtskante hinten herum zur anderen, Zeilen vom Hals bis zum Scheitel
 const M=34,RW=18,pb=.32,P=[],UV=[],BUV=[],JI=[],JW=[],T=[],SC=jw instanceof Uint8Array?255:jw instanceof Uint16Array?65535:1,neckR=Math.hypot(N1[0]-C[0],N1[2]-C[2]);
 for(let r=0;r<=RW+1;r++){const last=r==0,ph=PH0+.12+(PH1-PH0-.12)*Math.max(0,r-1)/RW,
   // Gesichtsloch: unten und an den Wangen offen (±66°), ab der Stirn zu (Mittelnaht)
   ts=1.15*(1-sm(pb-.15,pb+.12,ph))+.6*sm(-.2,-.65,ph);
  for(let m=0;m<=M;m++){const th=ts+(2*Math.PI-2*ts)*m/M,thw=th>Math.PI?th-2*Math.PI:th,dk=.028*sm(-.7,-.2,ph)+.012,rr=rad(thw,ph)+dk,
    // Stirnrand ragt vor: nahe der Gesichtskante, auf Augenbrauenhöhe
    kante=Math.max(0,1-Math.min(m,M-m)/3),vor=.02*kante*sm(pb-.3,pb-.05,ph)*(1-sm(pb+.1,pb+.3,ph));
   let x=C[0]+Math.sin(thw)*Math.cos(ph)*rr,y=C[1]+Math.sin(ph)*rr,z=C[2]+Math.cos(thw)*Math.cos(ph)*rr+vor;
   // unten fällt die Kapuze von den Wangen weit auf den Kragen (nicht eng um den Hals)
   {const h=Math.hypot(x-C[0],z-C[2]),hm=(last?neckR+.07:ph<-.25?.075+(neckR+.045-.075)*sm(-.25,PH0+.12,ph):0)*(.75+.25*sm(.9,1.7,Math.abs(thw)));const hx=ph<-.3?.105:9;if(h<hm){x=C[0]+(x-C[0])/h*hm;z=C[2]+(z-C[2])/h*hm}else if(h>hx){x=C[0]+(x-C[0])/h*hx;z=C[2]+(z-C[2])/h*hx}}
   if(last)y=yb-.055;
   P.push(x,y,z);UV.push(m/M*2,y*2.5);
   const i=RI[bin(thw,Math.max(PH0,Math.min(PH1-.01,ph)))];BUV.push(i>=0?uv[i*2]:0,i>=0?uv[i*2+1]:0);
   const wh=sm(C[1]-.12,C[1]-.03,y),wn=(1-wh)*sm(yb-.04,yb+.03,y),ws=1-wh-wn;JI.push(hb,ix.neck_01,ix.spine_03,hb);JW.push(wh*SC,wn*SC,ws*SC,0)}}
 const W=M+1;for(let r=0;r<=RW;r++)for(let m=0;m<M;m++){const a=r*W+m,b=a+1,c2=a+W,d=c2+1;T.push(a,c2,b,b,c2,d)}
 // Drehsinn: Vorderseite nach außen
 const tp=(i,k)=>P[T[i]*3+k],e1=[0,1,2].map(k=>tp(1,k)-tp(0,k)),e2=[0,1,2].map(k=>tp(2,k)-tp(0,k)),nn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],o=[0,1,2].map(k=>tp(0,k)-C[k]);
 let sg=0;for(let i=0;i<T.length;i+=3){const a=T[i]*3,b=T[i+1]*3,c3=T[i+2]*3,u=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],v=[P[c3]-P[a],P[c3+1]-P[a+1],P[c3+2]-P[a+2]],q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];sg+=q[0]*(P[a]-C[0])+q[1]*(P[a+1]-C[1])+q[2]*(P[a+2]-C[2])}
 if(sg<0)for(let i=0;i<T.length;i+=3){const s=T[i+1];T[i+1]=T[i+2];T[i+2]=s}
 return{p:new Float32Array(P),uv:new Float32Array(UV),buv:new Float32Array(BUV),ji:new ji.constructor(JI),jw:new jw.constructor(SC==1?JW:JW.map(Math.round)),t:new Uint32Array(T),jg:[]}}
