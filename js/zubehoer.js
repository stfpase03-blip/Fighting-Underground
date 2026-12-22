// Zubehör, ganz aus Formeln gebaut: Boxstiefel (aus Fuß-Umrissen gestapelt) und gepolsterte Boxhandschuhe (weiche Körper, am Handknochen).
// W = Werkstatt aus schneider.js. Gibt Teile {p,uv,aux,buv,ji,jw,t,grp} zurück, dazu welche Haut darunter verschwindet
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
const nrm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const pak=L=>{L=L.filter(e=>e[1]>.002).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=L.reduce((a,b)=>a+b[1],0),q=L.map(e=>Math.floor(e[1]/s*255));q[0]+=255-q.reduce((a,b)=>a+b,0);return L.map((e,i)=>[e[0],q[i]])};
export const SOHLE=.021;// Dicke der Sohle unter dem Fuß (m)
// Gitter aus Zeilen (geschlossen im Winkel) zu einem Netz; zeile = Liste Punkte [x,y,z,u,v,a0,a1]
function netz(Z,gew,buv,zu=true){const M=Z[0].length,p=[],uv=[],aux=[],ji=[],jw=[],bu=[],t=[],grp=[];Z.forEach((R,r)=>{for(let i=0;i<=M;i++){const q=R[i%M];p.push(q[0],q[1],q[2]);uv.push(i/M,q[4]);aux.push(q[5],q[6]);const g=gew(q);for(let c=0;c<4;c++){ji.push(g[c]?g[c][0]:0);jw.push(g[c]?g[c][1]:0)}const b=buv(q);bu.push(b[0],b[1]);grp.push(r*M+i%M)}});
 const W=M+1;for(let r=0;r<Z.length-1;r++)for(let i=0;i<M;i++){const a=r*W+i,b=a+1,c=a+W,d=c+1;t.push(a,b,c,b,d,c)}
 // Vorderseite nach außen drehen
 {const m=[0,0,0],n=p.length/3;for(let i=0;i<p.length;i++)m[i%3]+=p[i]/n;let s=0;for(let k=0;k<t.length;k+=3){const A=t[k]*3,B=t[k+1]*3,C=t[k+2]*3,u=[p[B]-p[A],p[B+1]-p[A+1],p[B+2]-p[A+2]],v=[p[C]-p[A],p[C+1]-p[A+1],p[C+2]-p[A+2]];s+=dot(kr(u,v),[p[A]-m[0],p[A+1]-m[1],p[A+2]-m[2]])}if(s<0)for(let k=0;k<t.length;k+=3){const x=t[k+1];t[k+1]=t[k+2];t[k+2]=x}}
 return{p:new Float32Array(p),uv:new Float32Array(uv),aux:new Float32Array(aux),buv:new Float32Array(bu),ji:new Uint8Array(ji),jw:new Uint8Array(jw),t:new Uint32Array(t),grp}}
const verbinde=L=>{const n=L.map(x=>x.p.length/3),N=n.reduce((a,b)=>a+b,0),o={grp:[]};for(const[k,d,C]of[['p',3,Float32Array],['uv',2,Float32Array],['aux',2,Float32Array],['buv',2,Float32Array],['ji',4,Uint8Array],['jw',4,Uint8Array]]){const a=new C(N*d);let i=0;for(const x of L){a.set(x[k],i);i+=x[k].length}o[k]=a}const t=[];let i=0,g=0;L.forEach((x,j)=>{for(const q of x.t)t.push(q+i);let m=0;for(const q of x.grp){o.grp.push(q+g);if(q>m)m=q}i+=n[j];g+=m+1});o.t=new Uint32Array(t);return o};
const naechstUV=(W,L)=>q=>{let b=L[0],bd=1e9;for(const i of L){const e=(W.v[i*3]-q[0])**2+(W.v[i*3+1]-q[1])**2+(W.v[i*3+2]-q[2])**2;if(e<bd){bd=e;b=i}}const m=W.erst||(W.erst=(()=>{const r=new Int32Array(W.N0).fill(-1);W.vi.forEach((x,i)=>{if(x<W.N0&&r[x]<0)r[x]=i});return r})());return[W.buv[m[b]*2],W.buv[m[b]*2+1]]};
// konvexe Hülle in der Ebene
function huelle2(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),H=[];for(const s of[1,-1]){const L=[];for(const p of s>0?P:P.slice().reverse()){while(L.length>1&&c(L[L.length-2],L[L.length-1],p)<=0)L.pop();L.push(p)}L.pop();H.push(...L)}return H}
// Strahl von c in Richtung d bis zur Hülle
function strahl(H,c,d){let r=0;for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length],ex=b[0]-a[0],ey=b[1]-a[1],det=d[0]*-ey+d[1]*ex;if(Math.abs(det)<1e-9)continue;const ax=a[0]-c[0],ay=a[1]-c[1],t=(ax*-ey+ay*ex)/det,u=(d[0]*ay-d[1]*ax)/det;if(t>0&&u>=-1e-6&&u<=1+1e-6&&t>r)r=t}return r}
export function schuhe(W){const T=[],deck=new Uint8Array(W.N0);let mass=null;
 for(const s of[0,1]){const g=s?'_r':'_l',A=W.P('foot'+g),B=W.P('ball'+g),K=W.P('calf'+g),yA=A[1],yT=yA+.108,f=(()=>{const d=[B[0]-A[0],0,B[2]-A[2]];return nrm(d)})(),q=[f[2],0,-f[0]],L=[];
  for(let i=0;i<W.N0;i++)if(W.bw[s][i]>.5&&W.v[i*3+1]<yT+.09)L.push(i);
  const lok=i=>{const x=W.v[i*3]-A[0],z=W.v[i*3+2]-A[2];return[x*f[0]+z*f[2],x*q[0]+z*q[2],W.v[i*3+1]]},P=L.map(lok),sBall=(B[0]-A[0])*f[0]+(B[2]-A[2])*f[2],s0=Math.min(...P.map(p=>p[0])),s1=Math.max(...P.map(p=>p[0]));mass=[yA,yT,sBall,s1];
  // Umriss der Haut in Höhe y: genau aus den Dreiecken geschnitten (ruhiger Rand am Schaft)
  const inL=new Uint8Array(W.N0);for(const i of L)inL[i]=1;const DR=[];for(let i=0;i<W.bt.length;i+=3){const a=W.vi[W.bt[i]],b=W.vi[W.bt[i+1]],c=W.vi[W.bt[i+2]];if(a<W.N0&&b<W.N0&&c<W.N0&&inL[a]&&inL[b]&&inL[c])DR.push([lok(a),lok(b),lok(c)])}
  const schnittY=y=>{const o=[];for(const D of DR)for(let e=0;e<3;e++){const a=D[e],b=D[(e+1)%3];if((a[2]-y)*(b[2]-y)<0){const k=(y-a[2])/(b[2]-a[2]);o.push([mix(a[0],b[0],k),mix(a[1],b[1],k),y])}}return o};
  const y0=SOHLE,HS=huelle2(P.filter(p=>p[2]<y0+.05)),M=64,mid=[(s0+s1)*.5,P.reduce((a,p)=>a+p[1],0)/P.length*.0+((Math.min(...HS.map(h=>h[1]))+Math.max(...HS.map(h=>h[1])))*.5)];
  const mitte=y=>{const k=sm(y0+.02,yA+.01,y),u=Math.min(1,Math.max(0,(y-A[1])/(K[1]-A[1]))),x=(K[0]-A[0])*u,z=(K[2]-A[2])*u,ob=schnittY(Math.max(y,yA+.03)),b0=(i,f_)=>f_(...ob.map(p=>p[i])),m=ob.length>2?[(b0(0,Math.min)+b0(0,Math.max))/2,(b0(1,Math.min)+b0(1,Math.max))/2]:[x*f[0]+z*f[2],x*q[0]+z*q[2]];return[mix(mid[0],m[0],k),mix(mid[1],m[1],k)]};
  const dir=i=>{const w=i/M*TAU;return[Math.cos(w),Math.sin(w)]},R=[],ys=[];
  for(let y=y0+.002;y<yT;y+=y<yA?.0055:.009)ys.push(y);ys.push(yT);
  ys.forEach(y=>{const c=mitte(y),h=y-y0,S=huelle2(h<.05?P.filter(p=>Math.abs(p[2]-y)<.009):schnittY(y)),k=sm(.03,.056,h),ein=.0115*Math.pow(Math.min(1,h/.05),2.4);
   R.push({y,c,r:Array.from({length:M},(_,i)=>{const d=dir(i),a=strahl(HS,c,d)-ein+.0045,b=(S.length>2?strahl(S,c,d):.03)+.0062;return mix(a,mix(Math.min(a+.004,b),b,sm(.07,.095,h)),k)}),haut:h<.05?null:Array.from({length:M},(_,i)=>S.length>2?strahl(S,c,dir(i)):0)})});
  // Fußform beruhigen: runde Kappe, keine Zehen, Schaft gleichmäßig
  for(let it=0;it<7;it++){const Q=R.map(o=>o.r.slice());for(let j=1;j<R.length;j++)for(let i=0;i<M;i++){const o=R[j],up=Q[Math.min(R.length-1,j+1)],dn=Q[j-1],d=dir(i),kor=(a)=>(a.c[0]-o.c[0])*d[0]+(a.c[1]-o.c[1])*d[1],u=up[i]+kor(R[Math.min(R.length-1,j+1)]),v=dn[i]+kor(R[j-1]);o.r[i]=Q[j][i]*.5+(Q[j][(i+1)%M]+Q[j][(i+M-1)%M])*.13+(u+v)*.12;if(o.haut)o.r[i]=Math.max(o.r[i],o.haut[i]+.0042)}}
  const pt=(c,r,i,y)=>{const d=dir(i),a=c[0]+d[0]*r,b=c[1]+d[1]*r;return[A[0]+f[0]*a+q[0]*b,y,A[2]+f[2]*a+q[2]*b,0,a,b-c[1]*sm(.03,.09,y),y]},Z=[],HR=Array.from({length:M},(_,i)=>strahl(HS,mid,dir(i)));for(let it=0;it<3;it++){const Q=HR.slice();for(let i=0;i<M;i++)HR[i]=(Q[i]*2+Q[(i+1)%M]+Q[(i+M-1)%M])/4}
  // Sohle: vorne leicht hochgezogen, seitlich gerundet
  const spr=i=>.006*sm(.55,1,dir(i)[0]);
  for(const[k,y]of[[-9,0],[-.01,0],[.004,.001],[.0085,.0045],[.0095,.012],[.0085,.0205],[.006,.0235]])Z.push(Array.from({length:M},(_,i)=>pt(mid,k<-1?.002:HR[i]+k,i,y+(y<.01?spr(i)*(k<-1?0:1):0))));
  for(const o of R)Z.push(Array.from({length:M},(_,i)=>pt(o.c,o.r[i],i,o.y+0)));
  const top=Z[Z.length-1],o=R[R.length-1];for(const[e,h]of[[.001,.003],[-.004,.003],[-.0065,-.002],[-.0065,-.03]])Z.push(top.map((p,i)=>{const n=pt(o.c,o.r[i]+e,i,p[1]+h);return n}));
  const ic=W.ix['calf'+g],iF=W.ix['foot'+g],ib=W.ix['ball'+g];
  T.push(netz(Z,p=>{const c=sm(yA-.012,yA+.05,p[1]),b=(1-c)*sm(-.02,.022,p[4]-sBall)*sm(yA+.0,yA-.03,p[1]);return pak([[ic,c],[ib,b],[iF,1-c-b]])},naechstUV(W,L)));
  for(const i of L)if(W.v[i*3+1]<yT-.03)deck[i]=1}
 const v=verbinde(T);return{...v,deck,mass}}

export function handschuhe(W){const T=[],C=[],deck=new Uint8Array(W.N0);
 for(const s of[0,1]){const g=s?'_r':'_l',H=W.P('hand'+g),K=W.P('middle_01'+g),E=W.P('lowerarm'+g),I=W.P('index_01'+g),Pk=W.P('pinky_01'+g),L=Math.hypot(...sub(K,H)),S=L/.103,f=nrm(sub(K,H));let n=nrm(kr(sub(I,H),sub(Pk,H)));if(!s)n=n.map(x=>-x);n=nrm(sub(n,f.map(x=>x*dot(n,f))));let b=kr(f,n);if(dot(b,sub(Pk,I))<0)b=b.map(x=>-x);
  const sk=[];for(let i=0;i<W.N0;i++)if(W.aw[s][i]>.5){const p=[W.v[i*3],W.v[i*3+1],W.v[i*3+2]],t=dot(sub(p,H),nrm(sub(E,H)));if(W.ha[i]>.5||t<.055){deck[i]=1}if(t<.14)sk.push(i)}
  // weiche Körper (Einheit: Meter bei normaler Handgröße): a entlang der Hand, b zum kleinen Finger, c zur Handfläche
  const ell=(p,m,r)=>{const q=p.map((x,i)=>(x-m[i])/r[i]),l=Math.hypot(...q);return(l-1)*Math.min(...r)},kap=(p,A,B,r)=>{const d=sub(B,A),h=Math.max(0,Math.min(1,dot(sub(p,A),d)/dot(d,d)));return Math.hypot(...p.map((x,i)=>x-A[i]-d[i]*h))-r},un=(a,b_,k)=>{const h=Math.max(0,Math.min(1,.5+.5*(b_-a)/k));return mix(b_,a,h)-k*h*(1-h)};
  const F=p=>{let d=ell(p,[.108,.002,.022],[.064,.06,.058]);d=un(d,kap(p,[.035,.002,.006],[.095,.002,-.002],.049),.03);d=un(d,ell(p,[.078,.002,.05],[.052,.05,.032]),.025);return un(d,kap(p,[.04,-.036,.03],[.112,-.05,.052],.0215),.009)};
  const c0=[.082,0,.016],N1=40,N2=52,Z=[];for(let r=0;r<=N1;r++){const ph=r/N1*Math.PI,row=[];for(let i=0;i<N2;i++){const w=i/N2*TAU,d=[-Math.cos(ph),Math.sin(ph)*Math.cos(w),Math.sin(ph)*Math.sin(w)];let t=.15,o=F(c0.map((x,j)=>x+d[j]*t));for(let k=0;k<60&&o>.0001;k++){t-=Math.max(.0008,o*.8);o=F(c0.map((x,j)=>x+d[j]*t))}const l=c0.map((x,j)=>(x+d[j]*t)*S);row.push([0,1,2].map(j=>H[j]+f[j]*l[0]+b[j]*l[1]+n[j]*l[2]).concat([0,l[0]/S,l[1]/S,l[2]/S]))}Z.push(row)}
  for(let it=0;it<2;it++){const Q=Z.map(r=>r.map(p=>p.slice()));for(let r=1;r<N1;r++)for(let i=0;i<N2;i++)for(let j=0;j<3;j++)Z[r][i][j]=Q[r][i][j]*.6+(Q[r-1][i][j]+Q[r+1][i][j]+Q[r][(i+1)%N2][j]+Q[r][(i+N2-1)%N2][j])*.1}
  const nu=naechstUV(W,sk);T.push(netz(Z,()=>[[W.ix['hand'+g],255]],nu));
  // Stulpe um das Handgelenk
  const d=nrm(sub(E,H)),e1=nrm(sub(b,d.map(x=>x*dot(b,d)))),e2=kr(d,e1),MM=44,Rr=[];const tz=[-.032,-.012,.008,.03,.052,.072];
  for(const t of tz){const r=new Float32Array(MM);for(const i of sk){const p=sub([W.v[i*3],W.v[i*3+1],W.v[i*3+2]],H),h=dot(p,d);if(Math.abs(h-Math.max(.0,t))>.02)continue;const x=dot(p,e1),y=dot(p,e2),k=((Math.round(Math.atan2(y,x)/TAU*MM)%MM)+MM)%MM;r[k]=Math.max(r[k],Math.min(.05,Math.hypot(x,y)))}for(let it=0;it<20;it++)for(let i=0;i<MM;i++)if(!r[i])r[i]=Math.max(r[(i+1)%MM],r[(i+MM-1)%MM]);for(let it=0;it<8;it++){const q=r.slice();for(let i=0;i<MM;i++)r[i]=Math.max(q[i]*.985,(q[(i+1)%MM]+2*q[i]+q[(i+MM-1)%MM])/4)}Rr.push(r)}
  const zc=(t,ri,o,ay)=>Array.from({length:MM},(_,i)=>{const w=i/MM*TAU,r=Rr[ri][i]+o;return[0,1,2].map(j=>H[j]+d[j]*t+(e1[j]*Math.cos(w)+e2[j]*Math.sin(w))*r).concat([0,ay,ay,0])});
  const CZ=[zc(-.032,0,.004,.104),zc(-.028,0,.0115,.1),zc(-.012,1,.0115,.084),zc(.008,2,.0112,.064),zc(.03,3,.0112,.042),zc(.052,4,.0112,.02),zc(.069,5,.0112,.003),zc(.0725,5,.0085,0),zc(.071,5,.0045,0),zc(.045,4,.004,0)];
  C.push(netz(CZ,p=>{const t=dot(sub(p,H),d),k=sm(-.005,.05,t);return pak([[W.ix['hand'+g],1-k],[W.ix['lowerarm'+g],k]])},nu))}
 return{hand:verbinde(T),stulpe:verbinde(C),deck}}
