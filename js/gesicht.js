// Frauengesichter weiblicher: größere Augen, kleinere Nase, vollere Lippen, weichere Brauen, dezentes Make-up.
// Arbeitet auf den fertigen Teilen (Haut, Augen, Brauen, Wimpern); Attribut mk je Hautpunkt = (Lid, Rouge, Lippe).
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},g=x=>Math.exp(-x*x);
export function schoen(parts,vi){const B=parts.body,p=B.p,uv=B.uv,n=p.length/3,E=parts.eyes.p;
 const aug=[1,-1].map(s=>{const c=[0,0,0];let m=0;for(let i=0;i<E.length;i+=3)if(E[i]*s>0){for(let k=0;k<3;k++)c[k]+=E[i+k];m++}return c.map(x=>x/(m||1))}),ey=(aug[0][1]+aug[1][1])/2,ez=aug[0][2];
 // Mund (über die Lage im Hautbild) und Nasenspitze
 const lip=i=>Math.hypot((uv[i*2]-.91)/.0156,(uv[i*2+1]-.4831)/.023),vorn=i=>p[i*3+2]>ez-.01&&Math.abs(p[i*3+1]-ey+.05)<.06&&Math.abs(p[i*3])<.06;
 let my=0,mw=0,c=0,nz=-9,ny=ey-.04;for(let i=0;i<n;i++){if(!vorn(i))continue;const x=Math.abs(p[i*3]),y=p[i*3+1],z=p[i*3+2];if(lip(i)<1){my+=y;mw=Math.max(mw,x);c++}if(x<.006&&y<ey-.015&&y>ey-.06&&z>nz){nz=z;ny=y}}
 my=c?my/c:ey-.075;
 // Augen größer (Augapfel und Lider gleich, sonst klafft es)
 const auge=(q,i,plus)=>{const a=aug[q[i]>0?0:1],d=[q[i]-a[0],q[i+1]-a[1],q[i+2]-a[2]],w=1-sm(.019,.036,Math.hypot(d[0],d[1]*1.25,d[2]));if(w>0){const f=(.1+plus)*w;for(let k=0;k<3;k++)q[i+k]+=d[k]*f}};
 const mk=new Float32Array(n*3);
 for(let v=0;v<n;v++){const i=v*3,x=p[i],y=p[i+1],z=p[i+2],ax=Math.abs(x);if(y<ey-.13||y>ey+.04||z<ez-.035||ax>.09)continue;
  const sx=Math.sign(x),front=sm(ez-.02,ez+.005,z),ex=Math.abs(aug[0][0]),l=c?lip(v):9;
  mk[i]=g((ax-ex-.002)/.017)*g((y-ey-.0095)/.0055)*front;mk[i+1]=g((ax-.047)/.017)*g((y-ey+.036)/.014)*front;mk[i+2]=z>ez-.01&&y<ey-.05?1:0;
  const nw=g(Math.hypot(ax/1.1,y-ny,(z-nz)*.8)/.019)*front;p[i]-=x*.14*nw;p[i+2]-=.0032*g(Math.hypot(ax,y-ny,z-nz)/.014);p[i+1]+=.0012*nw;
  if(mk[i+2]){const lw=1-sm(.7,1.7,l);p[i+2]+=.0008*lw*(1-sm(.6,1,ax/(mw||.025)));p[i+1]+=(y-my)*.08*lw;
   p[i+1]+=.0018*g(Math.hypot(ax-mw,y-my)/.01)} // Mundwinkel leicht hoch: freundlicher
  auge(p,i,0)}
 B.mk=mk;glaetten(B,vi,ey,ez,my);
 for(const k of['eyes','lash']){const q=parts[k]&&parts[k].p;if(q)for(let i=0;i<q.length;i+=3)auge(q,i,k=='lash'?.035:0)}
 // Brauen: innen etwas höher, außen weniger spitz, etwas voller
 const br=parts.brows&&parts.brows.p;if(br)for(const s of[1,-1]){let a=9,b=0,m=0,c=0;for(let i=0;i<br.length;i+=3)if(br[i]*s>0){const x=br[i]*s;a=Math.min(a,x);b=Math.max(b,x);m+=br[i+1];c++}m/=c||1;
  for(let i=0;i<br.length;i+=3)if(br[i]*s>0){const t=(br[i]*s-a)/(b-a||1),y=br[i+1];br[i+1]=m+(y-m)*1.12+.0028*(1-sm(0,.45,t))-.0018*g((t-.7)/.2)}}
}
// Wangen und Kieferlinie glätten: keine eingefallenen Stellen und Beulen
function glaetten(B,vi,ey,ez,my){const p=B.p,t=B.tAll,w=new Map(),nb=new Map(),eins=new Map();
 for(let i=0;i<p.length/3;i++){const u=vi[i];if(eins.has(u))continue;eins.set(u,i);const x=Math.abs(p[i*3]),y=p[i*3+1],z=p[i*3+2];if(y<my-.06||y>ey-.012||z<ez-.05||x>.085||x<.018)continue;
  const k=sm(.02,.036,x)*sm(ey-.012,ey-.03,y)*sm(my-.06,my-.035,y)*sm(ez-.05,ez-.025,z)*(B.mk[i*3+2]?sm(.028,.04,Math.hypot(x,(y-my)*2)):1);if(k>.01){w.set(u,k);nb.set(u,new Set())}}
 for(let i=0;i<t.length;i+=3)for(let c=0;c<3;c++){const a=vi[t[i+c]],s=nb.get(a);if(s){s.add(vi[t[i+(c+1)%3]]);s.add(vi[t[i+(c+2)%3]])}}
 for(let it=0;it<24;it++){const neu=[];for(const[u,s]of nb){const i=eins.get(u)*3,m=[0,0,0];let n=0;for(const o of s){const j=eins.get(o)*3;for(let c=0;c<3;c++)m[c]+=p[j+c];n++}if(n){const f=(it&1?-.4:.6)*w.get(u);neu.push([i,m.map((v,c)=>p[i+c]+(v/n-p[i+c])*f)])}}
  for(const[i,q]of neu)for(let c=0;c<3;c++)p[i+c]=q[c]}
 for(let i=0;i<p.length/3;i++){const j=eins.get(vi[i]);if(j!==i&&w.has(vi[i]))for(let c=0;c<3;c++)p[i*3+c]=p[j*3+c]}}
