// Körperverfeinerung: Topologie und Skinning bleiben unverändert. Nur hochfrequente Ecken werden gemildert.
export const unit=(x,d=.5)=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):d;
const cache=new WeakMap();
function topology(I,A){let c=cache.get(I);if(c)return c;
 const vi=A('body.vi'),t=A('body.t'),n=vi.reduce((m,x)=>Math.max(m,x),0)+1,nb=Array.from({length:n},()=>new Set),tri=new Uint32Array(t.length);
 for(let k=0;k<t.length;k+=3){const a=vi[t[k]],b=vi[t[k+1]],d=vi[t[k+2]];tri.set([a,b,d],k);nb[a].add(b).add(d);nb[b].add(a).add(d);nb[d].add(a).add(b)}
 const near=new Float32Array(n).fill(1),ji=A('body.ji'),jw=A('body.jw'),S=jw instanceof Uint8Array?255:jw instanceof Uint16Array?65535:1;
 // Finger, Füße und ihre Gelenke behalten die Präzision der bisherigen Kontaktflächen.
 const small=I.bones.map(b=>/^(hand|thumb|index|middle|ring|pinky|foot|ball)/.test(b));
 for(let i=0;i<vi.length;i++){let w=0;for(let j=0;j<4;j++)if(small[ji[i*4+j]])w+=jw[i*4+j]/S;near[vi[i]]=Math.min(near[vi[i]],1-.85*Math.min(1,w))}
 // Augen- und Wimpernanker möglichst unverändert lassen.
 for(const name of ['eyes','lash']){const k='px.'+name+'.i';if(I.a[k])for(const q of A(k))if(q<n)near[q]=Math.min(near[q],.28)}
 c={n,nb:nb.map(s=>Int32Array.from(s)),tri,near};cache.set(I,c);return c}
const smooth=(a,b,x)=>{x=unit((x-a)/(b-a),0);return x*x*(3-2*x)};
// Gestapelte Formregler können sonst an derselben Stelle übermäßig große Verschiebungen summieren.
export function formKraft(key,x,muscle,forms={}){x=(unit(x)-.5)*2;const core=['schulter','brustm','arme','schenkel'],torso=['taille','huefte','po'],group=core.includes(key)?core:torso.includes(key)?torso:[key];
 const extra=group.filter(k=>k!==key).reduce((s,k)=>s+Math.abs(unit(forms[k])-.5)*2,0),stack=extra/Math.max(1,group.length-1);
 const strength=key==='brustm'&&x>0?.77:key==='beine'?.88:.90;
 return x*strength*(1-.18*stack)*(core.includes(key)&&x>0?1-.12*smooth(.70,1,unit(muscle)):1)}
export function verfeinereKoerper(v,I,A){const {n,nb,tri,near}=topology(I,A);if(v.length<n*3)return v;
 const ri=A('rig.i'),idx=I.bones.indexOf('head'),R=I.rig;let hy=0;if(idx>=0){for(let i=R[idx*2];i<R[idx*2+1];i++)hy+=v[ri[i]*3+1];hy/=Math.max(1,R[idx*2+1]-R[idx*2])}else return v;
 const original=new Float32Array(v.subarray(0,n*3)),P=new Float32Array(original),Q=new Float32Array(P.length),amount=new Float32Array(n),cap=new Float32Array(n);let floor=Infinity;for(let i=0;i<n;i++)floor=Math.min(floor,original[i*3+1]);
 for(let i=0;i<n;i++){const y=original[i*3+1],head=smooth(hy-.13,hy-.045,y);amount[i]=near[i]*(.54+.32*head)*smooth(floor+.005,floor+.075,y);cap[i]=(.0024-.0006*head)*near[i]}
 // 4 Taubin-Paare nehmen die kantigen Details, ohne das Gesicht zu schrumpfen oder den Muskelumfang zu glätten.
 for(let s=0;s<8;s++){const l=s%2?-.49:.46;for(let i=0;i<n;i++){const j=i*3,L=nb[i],w=amount[i]*l;if(!L.length||!w){Q[j]=P[j];Q[j+1]=P[j+1];Q[j+2]=P[j+2];continue}let x=0,y=0,z=0;for(const b of L){const k=b*3;x+=P[k];y+=P[k+1];z+=P[k+2]}const a=P[j]+(x/L.length-P[j])*w,b=P[j+1]+(y/L.length-P[j+1])*w,d=P[j+2]+(z/L.length-P[j+2])*w,dx=a-original[j],dy=b-original[j+1],dz=d-original[j+2],len=Math.hypot(dx,dy,dz),f=len>cap[i]?cap[i]/len:1;Q[j]=original[j]+dx*f;Q[j+1]=original[j+1]+dy*f;Q[j+2]=original[j+2]+dz*f}P.set(Q)}
 // Sicherheitsnetz: sensible winzige Dreiecke an Augen/Mund nicht umklappen oder stark kollabieren lassen.
 const cross=(p,a,b,c)=>{a*=3;b*=3;c*=3;const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[c]-p[a],w=p[c+1]-p[a+1],r=p[c+2]-p[a+2];return[y*r-z*w,z*u-x*r,x*w-y*u]};
 for(let s=0;s<3;s++){let bad=0;const fix=new Uint8Array(n);for(let k=0;k<tri.length;k+=3){const a=tri[k],b=tri[k+1],d=tri[k+2],u=cross(original,a,b,d),w=cross(P,a,b,d),l=Math.hypot(...u);if(l<1e-10)continue;if(u[0]*w[0]+u[1]*w[1]+u[2]*w[2]<.15*l*l){fix[a]=fix[b]=fix[d]=1;bad++}}if(!bad)break;for(let i=0;i<n;i++)if(fix[i]){const k=i*3;P[k]=original[k];P[k+1]=original[k+1];P[k+2]=original[k+2]}}
 // Nur sichtbare Hautpunkte werden verändert; sämtliche Rig-Hilfspunkte bleiben exakt gleich.
 v.set(P,0);return v}
