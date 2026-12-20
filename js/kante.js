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

// Stoffdicke und Krägen: an jeden Randpunkt einen Querschnitt aus K Punkten hängen und die Nachbarn zu Streifen verbinden.
// prof(q,p,e,N) gibt K Punkte [x,y,z,auxX] (auxX: 0 Band, -1 Reißverschluss, sonst null = 0). e = aus dem Stoff hinaus, N = von der Haut weg
export function wulst(pt,src,nrm,prof,K=6){const n=pt.p.length/3,R=rand(pt.t,n),A=arrs(pt,n),P=pt.p,ot=Array.from(pt.t);
 const E=new Map,NB=new Map;for(const[a,b,c]of R){for(const q of[a,b]){let e=E.get(q);if(!e)E.set(q,e=[0,0,0]);const m=[(P[a*3]+P[b*3])/2,(P[a*3+1]+P[b*3+1])/2,(P[a*3+2]+P[b*3+2])/2];for(let k=0;k<3;k++)e[k]+=m[k]-P[c*3+k]}(NB.get(a)||NB.set(a,[]).get(a)).push(b);(NB.get(b)||NB.set(b,[]).get(b)).push(a)}
 // Richtungen erst je Punkt, dann entlang des Randes mitteln (kein Zittern)
 let F=new Map;for(const[q,e]of E){const N=nrm(q),dn=e[0]*N[0]+e[1]*N[1]+e[2]*N[2];const f=[e[0]-N[0]*dn,e[1]-N[1]*dn,e[2]-N[2]*dn];const l=Math.hypot(...f)||1;F.set(q,[f.map(x=>x/l),N])}
 for(let it=0;it<2;it++){const G=new Map;for(const[q,[e,N]]of F){const L=NB.get(q)||[],ee=[...e],nn=[...N];for(const b of L){const o=F.get(b);for(let k=0;k<3;k++){ee[k]+=o[0][k]*.5;nn[k]+=o[1][k]*.5}}const le=Math.hypot(...ee)||1,ln=Math.hypot(...nn)||1;G.set(q,[ee.map(x=>x/le),nn.map(x=>x/ln)])}F=G}
 const ring=new Map,top=new Map,flip=new Map;for(const q of E.keys())top.set(q,pt.aux[q*2]<=pt.aux[q*2+1]);
 for(const[q,[e,N]]of F){const p=[P[q*3],P[q*3+1],P[q*3+2]],L=prof(q,p,e,N),ids=[];flip.set(q,!!L.flip);
  for(const x of L){const j=neu(A,q,q,0);A.p[j*3]=x[0];A.p[j*3+1]=x[1];A.p[j*3+2]=x[2];
   if(x[3]!=null){A.aux[j*2]=x[3];A.aux[j*2+1]=x[3]<0?x[3]:Math.max(.05,pt.aux[q*2+1])}else if(top.get(q))A.aux[j*2]=0;else{A.aux[j*2]=pt.aux[q*2];A.aux[j*2+1]=0}ids.push(j);src.push(-1)}
  ring.set(q,ids)}
 // Querschnitte entlang des Randes glätten (keine Zacken im Kragen)
 for(let it=0;it<3;it++){const T=new Map;for(const[q,ids]of ring){const L=(NB.get(q)||[]).filter(b=>ring.has(b));if(L.length!=2)continue;T.set(q,ids.map((j,s)=>{const r=[0,0,0];for(let c=0;c<3;c++)r[c]=A.p[j*3+c]*.5+(A.p[ring.get(L[0])[s]*3+c]+A.p[ring.get(L[1])[s]*3+c])*.25;return r}))}
  for(const[q,v]of T)ring.get(q).forEach((j,s)=>{for(let c=0;c<3;c++)A.p[j*3+c]=v[s][c]})}
 for(const[a,b]of R){const ia=ring.get(a),ib=ring.get(b);if(!ia||!ib)continue;const ca=[a,...ia],cb=[b,...ib],fl=flip.get(a)&&flip.get(b);
  for(let s=0;s<K;s++)if(fl)ot.push(cb[s],ca[s+1],ca[s],cb[s],cb[s+1],ca[s+1]);else ot.push(cb[s],ca[s],ca[s+1],cb[s],ca[s+1],cb[s+1])}
 return fertig(A,ot)}

// Kordel (Rohr) entlang Punkten: an Stoffpunkt q hängen (Gewichte), auxX = -2 (Farbe 2)
export function kordel(pt,src,wege,r=.0026,seg=6){const n=pt.p.length/3,A=arrs(pt,n),ot=Array.from(pt.t);
 for(const{w,q}of wege){let prev=null;for(let i=0;i<w.length;i++){const a=w[Math.max(0,i-1)],b=w[Math.min(w.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;for(let k=0;k<3;k++)d[k]/=l;
   let u=[d[1]*0-d[2]*1,d[2]*0-d[0]*0,d[0]*1-d[1]*0];const lu=Math.hypot(...u)||1;u=u.map(x=>x/lu);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
   const rr=i==w.length-1?r*.4:i==w.length-2?r*1.8:r,cur=[];
   for(let s=0;s<seg;s++){const an=s/seg*6.2832,j=neu(A,q[i],q[i],0);for(let k=0;k<3;k++)A.p[j*3+k]=w[i][k]+(u[k]*Math.cos(an)+v[k]*Math.sin(an))*rr;A.aux[j*2]=-2;A.aux[j*2+1]=-2;src.push(-1);cur.push(j)}
   if(prev)for(let s=0;s<seg;s++){const s2=(s+1)%seg;ot.push(prev[s],cur[s],cur[s2],prev[s],cur[s2],prev[s2])}prev=cur}}
 return fertig(A,ot)}

// Haut-Gewichte im Schritt glätten: benachbarte Punkte hängen sonst an verschiedenen Beinen und reißen beim Treten auseinander
// m(i) = 0..1 wie stark, it Durchgänge
export function glattGew(pt,m,it=10){const n=pt.p.length/3,S=pt.jw instanceof Uint8Array?255:pt.jw instanceof Uint16Array?65535:1,NB=Array.from({length:n},()=>new Set),t=pt.t;
 // gleiche Stelle (Naht) = ein Punkt, sonst reißt die Naht auf
 const RP=new Int32Array(n),key=new Map,P=pt.p;for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2e4)+','+Math.round(P[i*3+1]*2e4)+','+Math.round(P[i*3+2]*2e4);const r=key.get(k);if(r==null){key.set(k,i);RP[i]=i}else RP[i]=r}
 for(let k=0;k<t.length;k+=3)for(let c=0;c<3;c++){const a=RP[t[k+c]];NB[a].add(RP[t[k+(c+1)%3]]);NB[a].add(RP[t[k+(c+2)%3]])}
 let W=[];for(let i=0;i<n;i++){const w=new Map;for(let c=0;c<4;c++){const x=pt.jw[i*4+c]/S;if(x>0)w.set(pt.ji[i*4+c],(w.get(pt.ji[i*4+c])||0)+x)}W.push(w)}
 const M=new Float32Array(n);for(let i=0;i<n;i++)M[i]=m(i);
 for(let s=0;s<it;s++){const V=W.map((w,i)=>{if(M[i]<=0)return w;const a=new Map;let c=1;for(const[b,x]of w)a.set(b,x);for(const j of NB[i]){c++;for(const[b,x]of W[j])a.set(b,(a.get(b)||0)+x)}const r=new Map;for(const[b,x]of a)r.set(b,(w.get(b)||0)*(1-M[i])+x/c*M[i]);return r});W=V}
 const ji=new pt.ji.constructor(n*4),jw=new pt.jw.constructor(n*4);
 for(let i=0;i<n;i++){const L=[...W[RP[i]]].sort((a,b)=>b[1]-a[1]).slice(0,4);let sm=0;for(const x of L)sm+=x[1];const ws=L.map(x=>S==1?x[1]/sm:Math.round(x[1]/sm*S));if(S>1&&ws.length)ws[0]+=S-ws.reduce((a,b)=>a+b,0);for(let c=0;c<4;c++){ji[i*4+c]=L[c]?L[c][0]:0;jw[i*4+c]=L[c]?ws[c]:0}}
 return{...pt,ji,jw}}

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
// Schritt: Stoff- und Hautpunkte im Schritt hingen teils am falschen Bein (links an thigh_r) und rissen beim Tritt auseinander.
// Punkte an gleicher Stelle verschweißen (0,25 mm); Bereich F um den Schritt (voll bis 5 cm, aus bei 9 cm seitlich / 10 cm Höhe; Bund bleibt);
// nach oben bis hoch über dem Schritt (Hosen: hinten bis zum Bund, dort hingen Punkte links/rechts an beiden Beinen);
// Summe beider Oberschenkel behalten, nach der Lage neu teilen (links = smoothstep(-4 cm, 4 cm, x)); dann in F über Nachbarn glätten (15 x 0,6)
export function schritt(pt,yc,L,R,hoch=.05,tief=.05,it=15,st=.6,yb=yc-.015){const P=pt.p,n=P.length/3,t=pt.t,S=pt.jw instanceof Uint8Array?255:1,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 const RP=new Int32Array(n),key=new Map;for(let i=0;i<n;i++){const k=Math.round(P[i*3]*4e3)+','+Math.round(P[i*3+1]*4e3)+','+Math.round(P[i*3+2]*4e3),r=key.get(k);if(r==null){key.set(k,i);RP[i]=i}else RP[i]=r}
 const F=new Float32Array(n);let any=0;for(let i=0;i<n;i++){const dy=P[i*3+1]-yc;F[i]=(1-sm(.05,.09,Math.abs(P[i*3])))*(dy<0?1-sm(tief,tief+.05,-dy):1-sm(hoch,hoch+.05,dy));if(F[i]>0)any=1}if(!any)return pt;
 const W=[];for(let i=0;i<n;i++){const r=RP[i];if(r!=i){W.push(null);continue}const w=new Map;const add=j=>{for(let c=0;c<4;c++){const x=pt.jw[j*4+c]/S;if(x>0)w.set(pt.ji[j*4+c],(w.get(pt.ji[j*4+c])||0)+x)}};add(i);W.push(w)}
 // verschweißte Punkte: Mittel aller Kopien
 for(let i=0;i<n;i++){const r=RP[i];if(r!=i)for(let c=0;c<4;c++){const x=pt.jw[i*4+c]/S;if(x>0)W[r].set(pt.ji[i*4+c],(W[r].get(pt.ji[i*4+c])||0)+x)}}
 const NB=Array.from({length:n},()=>new Set);for(let k=0;k<t.length;k+=3)for(let c=0;c<3;c++){const a=RP[t[k+c]];NB[a].add(RP[t[k+(c+1)%3]]);NB[a].add(RP[t[k+(c+2)%3]])}
 // unter dem Schritt: Seite je Hosenbein (zusammenhängendes Stück), nicht nach x (Bein-Innenseite reicht über die Mitte)
 const SI=new Float32Array(n).fill(-1);for(let i=0;i<n;i++){if(SI[i]>=0||RP[i]!=i||P[i*3+1]>=yb)continue;const q=[i],gr=[];SI[i]=2;while(q.length){const a=q.pop();gr.push(a);for(const b of NB[a])if(SI[b]<0&&P[b*3+1]<yb){SI[b]=2;q.push(b)}}let mx=0;for(const a of gr)mx+=P[a*3];mx/=gr.length;const v=Math.abs(mx)>.02?(mx>0?1:0):-1;for(const a of gr)SI[a]=v}
 for(let i=0;i<n;i++){const w=W[i];if(!w)continue;let s=0;for(const x of w.values())s+=x;for(const[b,x]of w)w.set(b,x/s);const f=F[i];if(f<=0)continue;
  const sL=w.get(L)||0,sR=w.get(R)||0,su=sL+sR;if(su<=0)continue;const a=SI[i]>=0?SI[i]:sm(-.04,.04,P[i*3]);w.set(L,sL+(su*a-sL)*f);w.set(R,sR+(su*(1-a)-sR)*f)}
 let Wc=W;for(let s=0;s<it;s++)Wc=Wc.map((w,i)=>{if(!w||F[i]<=0)return w;const a=new Map;let c=0;for(const j of NB[i]){if(j==i||!Wc[j])continue;c++;for(const[b,x]of Wc[j])a.set(b,(a.get(b)||0)+x)}if(!c)return w;const k=st*F[i],r=new Map;for(const[b,x]of w)r.set(b,x*(1-k));for(const[b,x]of a)r.set(b,(r.get(b)||0)+x/c*k);return r});
 const ji=new pt.ji.constructor(n*4),jw=new pt.jw.constructor(n*4);
 for(let i=0;i<n;i++){const L4=[...Wc[RP[i]]].filter(x=>x[1]>1e-4).sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;for(const x of L4)s+=x[1];const ws=L4.map(x=>S==1?x[1]/s:Math.floor(x[1]/s*S));if(S>1&&ws.length)ws[0]+=S-ws.reduce((a,b)=>a+b,0);for(let c=0;c<4;c++){ji[i*4+c]=L4[c]?L4[c][0]:0;jw[i*4+c]=L4[c]?ws[c]:0}}
 return{...pt,ji,jw}}
