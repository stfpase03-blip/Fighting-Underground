// Saubere Stoffkanten: Ränder (Kragen, Ärmel, Saum, Schnitte) genau an einer glatten Linie abschneiden
// statt ganze Dreiecke wegzulassen (sonst Treppen/Zacken), dann Rand glätten, Stoffdicke (Wulst) anfügen
// und messen, wie tief jeder Stoffpunkt vom Rand weg liegt (Haut darunter nur weit weg vom Rand ausblenden).
// pt = {p,t,uv,aux,buv,ji,jw,jg}; src[i] = ursprünglicher Stoffpunkt (für die Bindung an den Körper) oder -1

// Randkanten [a,b,c]: a->b liegt am Rand, c = dritter Punkt im Dreieck
export function rand(t,n){const E=new Map;for(let k=0;k<t.length;k+=3)for(let c=0;c<3;c++){const a=t[k+c],b=t[k+(c+1)%3],key=a<b?a*n+b:b*n+a,e=E.get(key);if(e)e[3]++;else E.set(key,[a,b,t[k+(c+2)%3],1])}
 const R=[];for(const e of E.values())if(e[3]==1)R.push(e);return R}

// Abstand jedes Punkts zu den Randkanten (Luftlinie), wahl(e) filtert Kanten
export function abstand(P,R,n,wahl,Q){Q=Q||P;const d=new Float32Array(n).fill(9),S=[];for(const e of R)if(!wahl||wahl(e))S.push(e);if(!S.length)return d;
 // Gitter über die Kanten (schnell genug fürs Handy)
 const h=.03,M=new Map,key=(x,y,z)=>((x+512)*1024+(y+512))*1024+(z+512);
 for(let s=0;s<S.length;s++){const a=S[s][0],b=S[s][1];for(let c=0;c<=1;c+=.5){const x=Math.floor((Q[a*3]*(1-c)+Q[b*3]*c)/h),y=Math.floor((Q[a*3+1]*(1-c)+Q[b*3+1]*c)/h),z=Math.floor((Q[a*3+2]*(1-c)+Q[b*3+2]*c)/h),k=key(x,y,z);let L=M.get(k);if(!L)M.set(k,L=new Set);L.add(s)}}
 for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],cx=Math.floor(x/h),cy=Math.floor(y/h),cz=Math.floor(z/h);let m=9;
  for(let r=1;r<=4;r++){for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)for(let w=-r;w<=r;w++){if(r>1&&Math.max(Math.abs(u),Math.abs(v),Math.abs(w))<r)continue;const L=M.get(key(cx+u,cy+v,cz+w));if(!L)continue;
    for(const s of L){const a=S[s][0]*3,b=S[s][1]*3,ex=Q[b]-Q[a],ey=Q[b+1]-Q[a+1],ez=Q[b+2]-Q[a+2],px=x-Q[a],py=y-Q[a+1],pz=z-Q[a+2],l=ex*ex+ey*ey+ez*ez,q=l>0?Math.max(0,Math.min(1,(px*ex+py*ey+pz*ez)/l)):0,dx=px-ex*q,dy=py-ey*q,dz=pz-ez*q,e=Math.sqrt(dx*dx+dy*dy+dz*dz);if(e<m)m=e}}
   if(m<(r-1)*h)break}
  d[i]=m}return d}

// Netz bei f>=0 abschneiden (neue Punkte genau auf der Linie f=0, Werte dazwischen gemischt)
export function schneide(pt,src,f){const n=pt.p.length/3,A=arrs(pt,n),t=pt.t,ot=[],K=new Map;
 const mix=(a,b)=>{const key=a<b?a*1e6+b:b*1e6+a;let r=K.get(key);if(r!==undefined)return r;let s=f[a]/(f[a]-f[b]);s=Math.max(.04,Math.min(.96,s));r=neu(A,a,b,s);K.set(key,r);src.push(f[a]>=0?src[a]:src[b]);return r};
 for(let k=0;k<t.length;k+=3){const v=[t[k],t[k+1],t[k+2]],i=v.map(q=>f[q]>=0);const c=i[0]+i[1]+i[2];if(c==3){ot.push(...v);continue}if(c==0)continue;
  // so drehen, dass die Reihenfolge bleibt
  let r=0;if(c==1)r=i.indexOf(true);else r=i.indexOf(false);const a=v[r],b=v[(r+1)%3],d=v[(r+2)%3];
  if(c==1){ot.push(a,mix(a,b),mix(a,d))}else{const ab=mix(b,a),ad=mix(d,a);ot.push(b,d,ad,b,ad,ab)}}
 return fertig(A,ot)}

// Rand glätten (nur Randpunkte, entlang der Randlinie)
export function glaette(P,t,it=6,lam=.5){const n=P.length/3,R=rand(t,n),NB=new Map;for(const[a,b]of R){(NB.get(a)||NB.set(a,[]).get(a)).push(b);(NB.get(b)||NB.set(b,[]).get(b)).push(a)}
 // Taubin: abwechselnd glätten und zurückschieben, damit schmale Teile (Träger) nicht schrumpfen
 const T=new Float32Array(P.length);for(let s=0;s<it*2;s++){const l=s&1?-lam*1.06:lam;T.set(P);for(const[i,L]of NB){if(L.length!=2)continue;for(let c=0;c<3;c++)T[i*3+c]=P[i*3+c]+((P[L[0]*3+c]+P[L[1]*3+c])/2-P[i*3+c])*l}P.set(T)}}

// Stoffdicke: am Rand ein runder Wulst, der nach innen umschlägt (Innenseite sichtbar, keine Kante wie Papier)
// nrm(i) = Richtung von der Haut weg, luft(i) = Abstand zur Haut
export function wulst(pt,src,nrm,luft,dick=.0035){const n=pt.p.length/3,R=rand(pt.t,n),A=arrs(pt,n),P=pt.p,ot=Array.from(pt.t),L=new Map;
 // je Randpunkt: Richtung aus dem Stoff hinaus (in der Fläche)
 const E=new Map;for(const[a,b,c]of R)for(const q of[a,b]){let e=E.get(q);if(!e)E.set(q,e=[0,0,0]);const m=[(P[a*3]+P[b*3])/2,(P[a*3+1]+P[b*3+1])/2,(P[a*3+2]+P[b*3+2])/2];for(let k=0;k<3;k++)e[k]+=m[k]-P[c*3+k]}
 const ring=new Map;for(const[q,e]of E){const N=nrm(q),dn=e[0]*N[0]+e[1]*N[1]+e[2]*N[2];for(let k=0;k<3;k++)e[k]-=N[k]*dn;const l=Math.hypot(...e)||1;for(let k=0;k<3;k++)e[k]/=l;
  const r=Math.max(.0012,Math.min(dick,luft(q)*.7)),x=P[q*3],y=P[q*3+1],z=P[q*3+2],ids=[];
  // Querschnitt: oben am Rand, rund über die Kante, unten nach innen zurück
  for(const[u,w]of[[.45,.55],[.75,0],[.45,-.6],[-.9,-1]]){const j=neu(A,q,q,0);const B=A.p;B[j*3]=x+e[0]*r*u+N[0]*r*w;B[j*3+1]=y+e[1]*r*u+N[1]*r*w;B[j*3+2]=z+e[2]*r*u+N[2]*r*w;A.aux[j*2]=0;A.aux[j*2+1]=Math.min(A.aux[j*2+1],A.aux[q*2+1]);ids.push(j);src.push(-1)}
  ring.set(q,ids)}
 // Rand-Art: oben (Kragen/Bund) oder unten (Saum/Ärmel) aus dem alten Abstand
 for(const[q,ids]of ring){const top=pt.aux[q*2]<=pt.aux[q*2+1];for(const j of ids){if(top)A.aux[j*2]=0;else{A.aux[j*2]=pt.aux[q*2];A.aux[j*2+1]=0}}}
 for(const[a,b]of R){const ia=ring.get(a),ib=ring.get(b);if(!ia||!ib)continue;const ca=[a,...ia],cb=[b,...ib];
  // gleiche Drehrichtung wie das Dreieck am Rand (a->b)
  for(let s=0;s<4;s++)ot.push(cb[s],ca[s],ca[s+1],cb[s],ca[s+1],cb[s+1])}
 return fertig(A,ot)}

// ---- Helfer: wachsende Listen für alle Werte je Punkt ----
function arrs(pt,n){const A={n,o:pt};for(const k of['p','uv','aux','buv','ji','jw']){const a=pt[k];if(!a)continue;A[k]=Array.from(a);A['s'+k]=a.length/n}A.jg=pt.jg.map(a=>Array.from(a));
 A.S=pt.jw instanceof Uint8Array?255:pt.jw instanceof Uint16Array?65535:1;return A}
function neu(A,a,b,s){const j=A.n++;
 for(const k of['p','aux','buv']){const r=A[k];if(!r)continue;const d=A['s'+k];for(let c=0;c<d;c++)r.push(r[a*d+c]*(1-s)+r[b*d+c]*s)}
 if(A.uv){const r=A.uv;let u=r[b*2]-r[a*2];if(u>.5)u-=1;else if(u<-.5)u+=1;r.push(r[a*2]+u*s,r[a*2+1]*(1-s)+r[b*2+1]*s)}
 for(const g of A.jg)g.push(g[a]*(1-s)+g[b]*s);
 if(A.ji){const d=A.sji,W=new Map;for(const[q,f]of[[a,1-s],[b,s]])for(let c=0;c<d;c++){const w=A.jw[q*d+c]/A.S*f;if(w>0)W.set(A.ji[q*d+c],(W.get(A.ji[q*d+c])||0)+w)}
  const L=[...W].sort((x,y)=>y[1]-x[1]).slice(0,d);let sm=0;for(const x of L)sm+=x[1];const ws=L.map(x=>A.S==1?x[1]/sm:Math.round(x[1]/sm*A.S));if(A.S>1&&ws.length)ws[0]+=A.S-ws.reduce((x,y)=>x+y,0);
  for(let c=0;c<d;c++){A.ji.push(L[c]?L[c][0]:0);A.jw.push(L[c]?ws[c]:0)}}
 return j}
function fertig(A,ot){const o=A.o,r={...o};for(const k of['p','uv','aux','buv','ji','jw'])if(A[k])r[k]=new o[k].constructor(A[k]);r.jg=A.jg.map(g=>new Float32Array(g));r.t=new Uint32Array(ot);return r}
