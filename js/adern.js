// Adern: je Hautpunkt Lage rund um das Körperteil (Ruhehaltung), der Haut-Shader zeichnet daraus feine, leicht erhabene Adern.
// Attribut vene = (cos*Radius, sin*Radius, Strecke entlang des Teils in m, Stärke). Stärke läuft an den Gelenken auf 0 aus.
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function adern(P,J,ix){const n=P.p.length/3,A=new Float32Array(n*4),fing=/thumb|index|middle|ring|pinky/,art=[];
 // [Teil, von Gelenk, zu Gelenk, Stärke]
 const T=[];for(const s of['_l','_r'])T.push({b:['lowerarm'+s],a:'lowerarm'+s,z:'hand'+s,k:1},{b:['hand'+s],a:'lowerarm'+s,z:'hand'+s,k:.8,hand:1},{b:['upperarm'+s],a:'upperarm'+s,z:'lowerarm'+s,k:.85},{b:['calf'+s],a:'calf'+s,z:'foot'+s,k:.55},{b:['thigh'+s],a:'thigh'+s,z:'calf'+s,k:.4});
 T.push({b:['neck_01'],a:'neck_01',z:'head',k:.45},{b:['pelvis','spine_01'],a:'pelvis',z:'spine_03',k:.5,bauch:1});
 for(const[nm,i]of Object.entries(ix)){const t=T.findIndex(t=>t.b.includes(nm));art[i]=t<0?(fing.test(nm)?T.findIndex(t=>t.hand&&nm.endsWith(t.z.slice(-2))):-1):t}
 const W=P.jw instanceof Uint8Array?255:1,sum=new Float32Array(T.length);
 for(let v=0;v<n;v++){sum.fill(0);for(let c=0;c<4;c++){const w=P.jw[v*4+c]/W;if(w){const t=art[P.ji[v*4+c]];if(t>=0)sum[t]+=w}}
  let t=0;for(let i=1;i<T.length;i++)if(sum[i]>sum[t])t=i;if(sum[t]<.5)continue;
  const o=T[t],A0=J[ix[o.a]],Z=J[ix[o.z]],a=[A0.x,A0.y,A0.z],z=[Z.x,Z.y,Z.z],d=[z[0]-a[0],z[1]-a[1],z[2]-a[2]],L=Math.hypot(...d)||1;for(let c=0;c<3;c++)d[c]/=L;
  const p=[P.p[v*3]-a[0],P.p[v*3+1]-a[1],P.p[v*3+2]-a[2]],s=p[0]*d[0]+p[1]*d[1]+p[2]*d[2],q=p.map((x,c)=>x-d[c]*s),u=[-d[0]*d[2],-d[1]*d[2],1-d[2]*d[2]],ul=Math.hypot(...u)||1;for(let c=0;c<3;c++)u[c]/=ul;
  const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],x=q[0]*u[0]+q[1]*u[1]+q[2]*u[2],y=q[0]*w[0]+q[1]*w[1]+q[2]*w[2];
  let k=o.k*sm(.5,.85,sum[t]);
  if(o.bauch)k*=sm(.3,.8,x/(Math.hypot(x,y)||1))*sm(-.09,-.02,s)*(1-sm(.03,.1,s))*sm(.14,.06,Math.abs(P.p[v*3]));
  else if(o.hand)k*=1-sm(L+.05,L+.085,s);
  else k*=sm(0,.05,s)*(o.a.startsWith('lowerarm')?1:1-sm(L-.06,L,s));
  A[v*4]=x;A[v*4+1]=y;A[v*4+2]=s+t*.37;A[v*4+3]=k}
 return A}
