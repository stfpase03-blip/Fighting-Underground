// Weitere Kampfplätze neben dem Keller (js/halle.js): Rooftop-Gym, Bar, Wiese am Waldrand, U-Bahn-Station.
// Alles selbst erzeugt (Rauschen + Canvas), nichts Fremdes. pbr() macht aus einer Höhenkarte Farbe, Relief (normalMap) und Rauheit (roughnessMap),
// damit nichts wie einfarbiges Plastik aussieht. Jede Arena ist eine Gruppe mit eigenem Licht; dazu Himmel, Nebel (2 Werte = FogExp2),
// Spiegelungen, Hauptlicht (key, wirft die Schatten: c Farbe, i Stärke, p Ort, d Reichweite) und tick(t) für Flackern.
import * as T from '../lib/three.module.js';
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mx=(a,b,t)=>a+(b-a)*t;
const zuf=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hs=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),tx=x-xi,ty=y-yi,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),a=hs(xi,yi),b=hs(xi+1,yi),c=hs(xi,yi+1),d=hs(xi+1,yi+1);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy};
const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){s+=vn(x*f+i*17.3,y*f-i*9.1)*a;n+=a;a*=.5;f*=2}return s/n};
const std=o=>new T.MeshStandardMaterial(o),tm=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);

// ---------- Muster-Werkzeug ----------
// kachelbares Rauschen N×N, Grundfrequenz f, auf 0..1 gestreckt
function rauschen(N,f,okt=5,pers=.5,seed=1){const out=new Float32Array(N*N),r=zuf(seed);let amp=1,fr=f;
 for(let o=0;o<okt&&fr<=N;o++){const g=new Float32Array(fr*fr);for(let i=0;i<g.length;i++)g[i]=r();const s=fr/N;
  for(let y=0;y<N;y++){const gy=y*s,y0=gy|0,ty=gy-y0,sy=ty*ty*(3-2*ty),r0=y0*fr,r1=((y0+1)%fr)*fr;
   for(let x=0;x<N;x++){const gx=x*s,x0=gx|0,tx=gx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%fr,a=g[r0+x0]+(g[r0+x1]-g[r0+x0])*sx,b=g[r1+x0]+(g[r1+x1]-g[r1+x0])*sx;out[y*N+x]+=(a+(b-a)*sy)*amp}}
  amp*=pers;fr*=2}
 let lo=9,hi=-9;for(const v of out){if(v<lo)lo=v;if(v>hi)hi=v}const k=1/(hi-lo||1);for(let i=0;i<out.length;i++)out[i]=(out[i]-lo)*k;return out}
// Zellen (Steine, Körnung): F1/F2 Abstand zum nächsten/zweitnächsten Punkt, ID Zufall je Zelle
function zellen(N,n,seed){n=Math.max(2,Math.round(n));const r=zuf(seed),px=new Float32Array(n*n),py=new Float32Array(n*n),id=new Float32Array(n*n);for(let i=0;i<n*n;i++){px[i]=r();py[i]=r();id[i]=r()}
 const s=N/n,F1=new Float32Array(N*N),F2=new Float32Array(N*N),ID=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const cx=Math.floor(x/s),cy=Math.floor(y/s);let d1=81,d2=81,b=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const gx=cx+i,gy=cy+j,k=((gy+n)%n)*n+((gx+n)%n),qx=(gx+px[k])*s-x,qy=(gy+py[k])*s-y,d=(qx*qx+qy*qy)/(s*s);if(d<d1){d2=d1;d1=d;b=id[k]}else if(d<d2)d2=d}
  const q=y*N+x;F1[q]=Math.sqrt(d1);F2[q]=Math.sqrt(d2);ID[q]=b}
 return{F1,F2,ID}}
// Zeichnen auf eine kachelbare Leinwand; W(x,y,rand,zeichne) malt an den Kanten auch auf der Gegenseite
function leinwand(N,seed,f,bg='#000'){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,N,N);g.lineCap=g.lineJoin='round';
 const W=(x,y,m,d)=>{for(const dx of[0,-N,N])for(const dy of[0,-N,N]){if(dx==-N&&x<N-m||dx==N&&x>m||dy==-N&&y<N-m||dy==N&&y>m)continue;g.save();g.translate(dx,dy);d();g.restore()}};
 f(g,N,zuf(seed),W);return g.getImageData(0,0,N,N).data}
const maske=(N,seed,f)=>{const d=leinwand(N,seed,f),m=new Float32Array(N*N);for(let i=0;i<m.length;i++)m[i]=d[i*4]/255;return m};
// verzweigte Risse
const risse=(n,dick=2,st=[20,60],sl=8)=>(g,N,r,W)=>{g.strokeStyle='#fff';
 const eins=(x,y,a,s,w,t)=>{const p=[[x,y]];for(let i=0;i<s;i++){a+=(r()-.5)*.9;x+=Math.cos(a)*sl*(.5+r());y+=Math.sin(a)*sl*(.5+r());p.push([x,y]);if(t<2&&r()<.06)eins(x,y,a+(r()<.5?1:-1)*(.6+r()*.6),s*.4|0,w*.6,t+1)}
  for(let i=1;i<p.length;i++){const[x0,y0]=p[i-1],[x1,y1]=p[i];g.lineWidth=Math.max(.6,w*(1-i/p.length));W(x0,y0,sl*2+4,()=>{g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()})}};
 for(let k=0;k<n;k++)eins(r()*N,r()*N,r()*7,st[0]+r()*(st[1]-st[0])|0,dick*(.6+r()*.8),0)};
const punkte=(n,ra=[1.5,4])=>(g,N,r,W)=>{g.fillStyle='#fff';for(let k=0;k<n;k++){const x=r()*N,y=r()*N,q=ra[0]+r()*(ra[1]-ra[0]);W(x,y,q+2,()=>{g.beginPath();g.arc(x,y,q,0,7);g.fill()})}};
// Pixel für Pixel: fn(o,i,x,y) setzt o.r,o.g,o.b (0..255), o.h Höhe, o.ro Rauheit, o.a Deckkraft. Normalen aus der Höhe.
function pbr(N,fn,{rep=[1,1],nst=2}={}){const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c};
 const cc=mk(),rc=mk(),nc=mk(),cg=cc.getContext('2d'),rg=rc.getContext('2d'),ng=nc.getContext('2d'),ci=cg.createImageData(N,N),ri=rg.createImageData(N,N),ni=ng.createImageData(N,N),H=new Float32Array(N*N),o={r:0,g:0,b:0,h:0,ro:.8,a:1},C=ci.data,R=ri.data,Q=ni.data;
 for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){o.a=1;fn(o,i,x,y);const j=i*4;C[j]=o.r;C[j+1]=o.g;C[j+2]=o.b;C[j+3]=o.a*255;R[j]=R[j+1]=R[j+2]=cl(o.ro)*255;R[j+3]=255;H[i]=o.h}
 for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const xl=(x+N-1)%N,xr=(x+1)%N,yu=(y+N-1)%N,yd=(y+1)%N,dx=(H[y*N+xr]-H[y*N+xl])*nst,dy=(H[yd*N+x]-H[yu*N+x])*nst,l=Math.sqrt(dx*dx+dy*dy+1),j=i*4;Q[j]=(-dx/l*.5+.5)*255;Q[j+1]=(dy/l*.5+.5)*255;Q[j+2]=(1/l*.5+.5)*255;Q[j+3]=255}
 cg.putImageData(ci,0,0);rg.putImageData(ri,0,0);ng.putImageData(ni,0,0);
 const t=(c,s)=>{const x=new T.CanvasTexture(c);x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(...rep);x.anisotropy=8;if(s)x.colorSpace=T.SRGBColorSpace;return x};
 return{map:t(cc,1),normalMap:t(nc),roughnessMap:t(rc)}}
// Material aus pbr-Satz; s = Meter je Musterwiederholung (Kisten/Zylinder bekommen dann gleich große Muster)
const M=(t,{ns=1,s=0,phys=0,...o}={})=>{const m=new(phys?T.MeshPhysicalMaterial:T.MeshStandardMaterial)({map:t.map,normalMap:t.normalMap,roughnessMap:t.roughnessMap,roughness:1,...o});m.normalScale.set(ns,ns);if(s)m.userData.s=s;return m};
const kopie=(t,rep,rot=0)=>{const o={};for(const k in t){o[k]=t[k].clone();if(rep)o[k].repeat.set(...rep);o[k].rotation=rot;o[k].needsUpdate=true}return o};
function wuv(geo,s){const p=geo.parameters,u=geo.attributes.uv,d=[[p.depth,p.height],[p.depth,p.height],[p.width,p.depth],[p.width,p.depth],[p.width,p.height],[p.width,p.height]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;u.setXY(i,u.getX(i)*d[f][0]/s,u.getY(i)*d[f][1]/s)}return geo}
function cuv(geo,r,h,s){const u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.PI*2*r/s,u.getY(i)*h/s);return geo}
// viele Teile zu einem Netz (spart Zeichenaufrufe): {g,m Matrix,c Farbe,uv [u0,v0,su,sv],mitte (Normalen kugelig), auf (Normale nach oben)}
function verbinde(L){let n=0;const G=L.map(t=>{const g=t.g.index?t.g.toNonIndexed():t.g.clone();if(t.m)g.applyMatrix4(t.m);n+=g.attributes.position.count;return g});
 const P=new Float32Array(n*3),Nn=new Float32Array(n*3),U=new Float32Array(n*2),C=new Float32Array(n*3);let o=0;
 G.forEach((g,k)=>{const t=L[k],p=g.attributes.position.array,nr=g.attributes.normal.array,uv=g.attributes.uv&&g.attributes.uv.array,c=t.c||{r:1,g:1,b:1},q=t.uv,m=t.mitte;
  for(let i=0;i<g.attributes.position.count;i++,o++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];P[o*3]=x;P[o*3+1]=y;P[o*3+2]=z;let a=nr[i*3],b=nr[i*3+1],e=nr[i*3+2];
   if(m){const dx=x-m.x,dy=y-m.y,dz=z-m.z,l=Math.hypot(dx,dy,dz)||1;a=dx/l*.8+a*.2;b=dy/l*.8+b*.2+.15;e=dz/l*.8+e*.2;const l2=Math.hypot(a,b,e)||1;a/=l2;b/=l2;e/=l2}if(t.auf){a=0;b=1;e=0}
   Nn[o*3]=a;Nn[o*3+1]=b;Nn[o*3+2]=e;if(uv){U[o*2]=q?q[0]+uv[i*2]*q[2]:uv[i*2];U[o*2+1]=q?q[1]+uv[i*2+1]*q[3]:uv[i*2+1]}C[o*3]=c.r;C[o*3+1]=c.g;C[o*3+2]=c.b}g.dispose()});
 const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(P,3));r.setAttribute('normal',new T.BufferAttribute(Nn,3));r.setAttribute('uv',new T.BufferAttribute(U,2));r.setAttribute('color',new T.BufferAttribute(C,3));r.computeBoundingSphere();return r}
// Blattkarte mit beiden Seiten (für kugelige Normalen ohne DoubleSide)
function karte(){const p=new T.PlaneGeometry(1,1).toNonIndexed(),a=p.attributes.position.array,u=p.attributes.uv.array,n=a.length/3,P=new Float32Array(n*6),U=new Float32Array(n*4),Nn=new Float32Array(n*6);P.set(a);U.set(u);
 for(let t=0;t<n/3;t++)for(let k=0;k<3;k++){const s=t*3+k,d=n+t*3+(2-k);P.set(a.subarray(s*3,s*3+3),d*3);U.set(u.subarray(s*2,s*2+2),d*2)}for(let i=0;i<n*2;i++)Nn[i*3+2]=1;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('normal',new T.BufferAttribute(Nn,3));return g}
function mal(w,h,f,r=[1,1],srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...r);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// Himmel als Verlauf mit weichen Wolken
function himmel(stops,wolken=0){const t=mal(256,512,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);for(const[c,p]of stops)l.addColorStop(p,c);g.fillStyle=l;g.fillRect(0,0,w,h);
 for(let k=0;k<wolken;k++){const x=Math.random()*w,y=h*(.1+Math.random()*.45),s=8+Math.random()*26;for(let j=0;j<14;j++){const cx=x+rnd(-2,2)*s,cy=y+rnd(-.4,.4)*s,r=g.createRadialGradient(cx,cy,0,cx,cy,s*2);r.addColorStop(0,'rgba(255,255,255,.13)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.beginPath();g.ellipse(cx,cy,s*2,s*.7,0,0,7);g.fill()}}});t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}
function teile(g){const add=(m,x,y,z,sh=true)=>{m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;g.add(m);return m};
 const box=(w,h,d,m,x,y,z,ry=0,sh=true)=>{const geo=new T.BoxGeometry(w,h,d);if(m.userData.s)wuv(geo,m.userData.s);const b=add(new T.Mesh(geo,m),x,y,z,sh);b.rotation.y=ry;return b};
 const zyl=(r1,r2,h,m,x,y,z,seg=16,sh=true)=>{const geo=new T.CylinderGeometry(r1,r2,h,seg);if(m.userData.s)cuv(geo,Math.max(r1,r2),h,m.userData.s);return add(new T.Mesh(geo,m),x,y,z,sh)};
 const boden=(w,d,m,z=0,y=0)=>{const f=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),m);f.position.set(0,y,z);f.receiveShadow=true;g.add(f);return f};return{box,zyl,boden,add}}
const bx=(w,h,d,s,m)=>{const g=new T.BoxGeometry(w,h,d);if(s)wuv(g,s);return m?{g,m}:g};
// Leuchtschrift (Neon) als Bild mit Schein
function neon(text,farbe,w=2,h=.7){const t=mal(512,180,(g,W,H)=>{g.font='bold 120px Teko, Arial Narrow, sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=farbe;g.shadowBlur=30;g.fillStyle=farbe;for(let i=0;i<3;i++)g.fillText(text,W/2,H/2+6,W-50);g.shadowBlur=0;g.fillStyle='#fff';g.globalAlpha=.85;g.fillText(text,W/2,H/2+6,W-50)});
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))}
// Lichtkegel unter einer Lampe (wie im Keller)
function kegel(r,h,o,f='1.,.82,.56'){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{o:{value:o}},vertexShader:'varying vec3 n,v;varying float y;void main(){y=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;varying float y;uniform float o;void main(){float f=pow(abs(dot(n,v)),2.2);gl_FragColor=vec4('+f+',f*o*pow(y,1.4));}'});return new T.Mesh(new T.ConeGeometry(r,h,32,1,true).translate(0,-h/2,0),m)}

// ---------- Oberflächen ----------
function betonT(N,seed,{farbe=[170,164,154],rep=[1,1],fugen=0,pfuetzen=0,riss=10,kaugummi=0,nst=3}={}){
 const a=rauschen(N,6,5,.5,seed),b=rauschen(N,64,3,.6,seed+1),s=rauschen(N,3,4,.55,seed+2),cr=maske(N,seed+3,risse(riss,2.2*N/1024,[20,60],8*N/1024)),k=zellen(N,N/7,seed+4),gm=kaugummi?maske(N,seed+5,punkte(kaugummi,[1.2,3.2])):null,fb=Math.max(2,N/400);
 return pbr(N,(o,i,x,y)=>{const A=a[i],B=b[i],S=s[i],C=cr[i],F=fugen&&Math.min(x%fugen,y%fugen)<fb?1:0,K=k.ID[i]>.55?sm(.3,.05,k.F1[i]):0,P=pfuetzen?sm(.8,.86,S):0,R=sm(.55,.8,S)*(1-P),G=gm?gm[i]:0;
  let v=.92+(A-.5)*.32+(B-.5)*.2+K*(k.ID[i]-.55)*.7;v*=1-R*.22;v*=1-C*.6;v*=1-F*.45;v*=1-P*.5;v*=1-G*.6;
  o.r=farbe[0]*v;o.g=farbe[1]*v;o.b=farbe[2]*v*(1+P*.08);o.h=mx(B*.4+A*.25+K*.1-C*.55-F*.5+G*.15,.35,P);o.ro=mx(.9+(B-.5)*.15-R*.3-G*.3,.04,P)},{rep,nst})}
function stahlT(N,seed,{farbe=[72,82,90],rost=.5,rep=[1,1]}={}){const a=rauschen(N,4,5,.55,seed),b=rauschen(N,48,3,.5,seed+1),c=rauschen(N,12,4,.6,seed+2),t0=1-rost*.5;
 return pbr(N,(o,i)=>{const q=a[i]*.65+c[i]*.35,R=sm(t0,t0+.05,q),E=1-sm(0,.025,Math.abs(q-t0)),B=b[i],p=(.85+B*.25)*(1+E*.3),r=.6+B*.6;
  o.r=mx(farbe[0]*p,118*r,R);o.g=mx(farbe[1]*p,60*r,R);o.b=mx(farbe[2]*p,30*r,R);o.h=mx(.6,.3+B*.35,R)+E*.06;o.ro=mx(.45+B*.12,.92,R)},{rep,nst:3})}
function lederT(N,seed,farbe){const z=zellen(N,N/5,seed),a=rauschen(N,8,4,.5,seed+1),cr=maske(N,seed+2,risse(30,1,[5,14],4));
 return pbr(N,(o,i)=>{const p=sm(0,.45,z.F2[i]-z.F1[i]),v=(.78+a[i]*.4)*(.86+p*.14)*(1-cr[i]*.35);o.r=farbe[0]*v;o.g=farbe[1]*v;o.b=farbe[2]*v;o.h=p*.4-cr[i]*.35+a[i]*.1;o.ro=.48-p*.1+cr[i]*.25+a[i]*.08},{nst:2})}
// Holz: Bretter mit Maserung, Fugen, Abnutzung (abn), Lack (lack = Grund-Rauheit), grau = verwittert, spalt = Risse längs
function holzT(N,seed,{farbe=[72,44,28],brett=64,stoss=[2,3,4],abn=.6,lack=.3,grau=0,spalt=0,rep=[1,1]}={}){
 const g=rauschen(N,8,4,.55,seed),w=rauschen(N,3,4,.5,seed+1),f=rauschen(N,128,2,.5,seed+2),r=zuf(seed+4),rows=Math.max(1,Math.round(N/brett)),bh=N/rows,NR=[],OF=[];for(let k=0;k<rows;k++){NR.push(stoss[r()*stoss.length|0]);OF.push(r()*N|0)}
 const sc=maske(N,seed+3,(G,N,r,W)=>{G.strokeStyle='rgba(255,255,255,.7)';for(let k=0;k<N/4;k++){const x=r()*N,y=r()*N,a=r()*.6-.3,l=6+r()*36;G.lineWidth=.5+r();W(x,y,l+4,()=>{G.beginPath();G.moveTo(x,y);G.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);G.stroke()})}}),
  sp=spalt?maske(N,seed+5,(G,N,r,W)=>{G.strokeStyle='#fff';for(let k=0;k<spalt;k++){let x=r()*N,y=r()*N;const l=N*(.15+r()*.4),st=20;G.lineWidth=.8+r()*1.6;for(let s=0;s<st;s++){const x0=x,y0=y,x1=x+l/st,y1=y+(r()-.5)*3;W(x0,y0,l/st+6,()=>{G.beginPath();G.moveTo(x0,y0);G.lineTo(x1,y1);G.stroke()});x=x1;y=y1}}}):null;
 return pbr(N,(o,i,x,y)=>{const row=Math.floor(y/bh),L=N/NR[row],xx=(x+OF[row])%N,seg=Math.floor(xx/L),ex=xx-seg*L,id=row*8+seg,ly=y-row*bh,gap=(rows>1&&(ly<1.5||ly>bh-1.5))||(NR[row]>1&&(ex<1.5||ex>L-1.5))?1:0,
  gv=g[(Math.floor(y*3+id*37)%N)*N+(Math.floor(xx/6+id*53)%N)],ring=.5+.5*Math.sin(gv*50),fv=f[(y%N)*N+(Math.floor(xx/8+id*31)%N)],tone=.75+hs(id,seed)*.5,W=sm(.45,.85,w[i])*abn,S=sc[i],P=sp?sp[i]:0;
  const k=tone*(.8+ring*.22+(fv-.5)*.25)*(1+W*.3+S*.15)*(1-gap*.7)*(1-P*.6);let cr=farbe[0]*k,cg=farbe[1]*k,cb=farbe[2]*k;
  if(grau){const q=grau*(.55+w[i]*.45),gg=(cr+cg+cb)/3*1.25+18;cr=mx(cr,gg,q);cg=mx(cg,gg*.98,q);cb=mx(cb,gg*.92,q)}
  o.r=cr;o.g=cg;o.b=cb;o.h=.55+ring*.07+(fv-.5)*.16-gap*.5-S*.1-P*.45;o.ro=gap?.92:lack+(fv-.5)*.1+W*.35+S*.15+P*.3},{rep,nst:2.5})}
function ziegelT(N,seed,{cols=13,rows=40,putz=.35,rep=[1,1]}={}){const a=rauschen(N,16,4,.5,seed),b=rauschen(N,96,2,.5,seed+1),p=rauschen(N,3,5,.55,seed+2),d=rauschen(N,6,4,.5,seed+3),bw=N/cols,rh=N/rows,m=Math.max(1.5,N/400),th=1-putz;
 return pbr(N,(o,i,x,y)=>{const r=Math.floor(y/rh),xo=(x+(r%2)*bw/2)%N,c=Math.floor(xo/bw),lx=xo-c*bw,ly=y-r*rh,e=Math.min(lx,bw-lx,ly,rh-ly)-m,t=hs(r*7+seed,c),Z=sm(0,1.2,e),bev=sm(0,4,e),A=a[i],B=b[i],
  P=sm(th-.025,th+.025,p[i]*.85+B*.15),Ed=P*(1-P)*4,bk=t<.15?[88,40,30]:t<.6?[130,60,42]:[152,82,56],k=(.8+A*.35+(B-.5)*.15)*(1-d[i]*.2),mo=(.7+A*.4)*(1-d[i]*.2);
  const br=mx(150*mo,bk[0]*k,Z),bgc=mx(142*mo,bk[1]*k,Z),bb=mx(128*mo,bk[2]*k,Z),pk=(.82+B*.15+A*.1)*(1-d[i]*.3)*(1-Ed*.3);
  o.r=mx(br,192*pk,P);o.g=mx(bgc,180*pk,P);o.b=mx(bb,160*pk,P);o.h=mx(bev*.55+(B-.5)*.15+A*.08,.78+B*.08,P);o.ro=.88+B*.08},{rep,nst:3})}
function kachelT(N,seed,{cols=25,rows=25,farbe=[214,212,200],band=null,schmutz=.6,rep=[1,1]}={}){const a=rauschen(N,6,4,.55,seed),b=rauschen(N,64,3,.5,seed+1),c=rauschen(N,Math.min(N,128),2,.5,seed+2),cr=maske(N,seed+3,risse(6,1.2,[6,16],5)),tw=N/cols,th=N/rows,gw=Math.max(1.5,tw*.07);
 return pbr(N,(o,i,x,y)=>{const col=Math.floor(x/tw),row=Math.floor(y/th),lx=x-col*tw,ly=y-row*th,e=Math.min(lx,tw-lx,ly,th-ly)-gw,K=e>0?1:0,bev=sm(0,tw*.14,e),tone=.93+hs(col+seed,row)*.09,
  f=band&&row>=band.r[0]&&row<=band.r[1]?band.farbe:farbe,st=sm(.62,.92,c[(Math.floor(y/40)%N)*N+x])*(.25+.75*y/N),G=cl((a[i]*.4+st*.7+sm(.72,1,y/N)*.5)*schmutz),C=cr[i]*K;
  const k=(K?tone:.55)*(1-G*.4)*(1-C*.5),gr=G*.35;o.r=mx((K?f[0]:150)*k,90,gr);o.g=mx((K?f[1]:146)*k,80,gr);o.b=mx((K?f[2]:138)*k,66,gr);o.h=K*(bev*.7+(b[i]-.5)*.03)-C*.3;o.ro=K?.07+G*.45+C*.3:.92},{rep,nst:4})}
function schotterT(N,seed,{n=26,farbe=[118,112,104],rep=[1,1]}={}){const z=zellen(N,n,seed),a=rauschen(N,32,3,.5,seed+1);
 return pbr(N,(o,i)=>{const st=sm(0,.25,z.F2[i]-z.F1[i]),t=z.ID[i],v=(.6+t*.55)*(.75+a[i]*.4)*mx(.3,1,st);o.r=farbe[0]*v*(t>.8?1.12:1);o.g=farbe[1]*v;o.b=farbe[2]*v*(t<.2?.9:1);o.h=Math.sqrt(st)*.9+a[i]*.1;o.ro=.82+a[i]*.12},{rep,nst:3.5})}
// gelbe Sicherheitslinie mit Noppen
function linieT(N,seed,rep){const a=rauschen(N,8,4,.5,seed),b=rauschen(N,64,3,.5,seed+1),s=N/8;
 return pbr(N,(o,i,x,y)=>{const dx=(x%s)-s/2,dy=(y%s)-s/2,d=Math.hypot(dx,dy)/(s*.3),dot=d<1?Math.sqrt(1-d*d):0,W=sm(.62,.74,a[i]*.8+b[i]*.2)*(1-dot*.7),k=1-a[i]*.18;
  o.r=mx(226*(.85+b[i]*.2),128,W)*k;o.g=mx(180*(.85+b[i]*.2),126,W)*k;o.b=mx(32,120,W)*k;o.h=dot*.8+(b[i]-.5)*.1;o.ro=mx(.5,.85,W)},{rep,nst:3})}
function grasT(N,seed,rep){const d=leinwand(N,seed,(g,N,r,W)=>{for(let k=0;k<N*N/34;k++){const x=r()*N,y=r()*N,l=4+r()*10,a=-Math.PI/2+(r()-.5)*.9,tr=r()<.12;g.strokeStyle=`hsl(${tr?44+r()*10:75+r()*40},${tr?35:40+r()*25}%,${18+r()*30}%)`;g.lineWidth=.8+r()*1.2;const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;W(x,y,16,()=>{g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()})}},'#3a5524'),a=rauschen(N,4,4,.5,seed+1);
 return pbr(N,(o,i)=>{const j=i*4,v=.88+a[i]*.22;o.r=d[j]*v;o.g=d[j+1]*v;o.b=d[j+2]*v;o.h=d[j+1]/255*.9;o.ro=.93},{rep,nst:2})}
// Erdfleck, wo gekämpft wird (Rand läuft ins Gras aus)
function erdeT(N,seed){const a=rauschen(N,4,5,.55,seed),b=rauschen(N,48,3,.5,seed+1),z=zellen(N,110,seed+2),f=rauschen(N,10,4,.5,seed+3);
 return pbr(N,(o,i,x,y)=>{const u=x/N-.5,v=y/N-.5,dd=Math.hypot(u,v)*2,A=1-sm(.5,.95,dd+(a[i]-.5)*.45),st=z.ID[i]>.6?sm(.32,.08,z.F1[i]):0,Mo=sm(.6,.8,f[i]),k=(.7+b[i]*.45)*(1-Mo*.25)*(1+st*(z.ID[i]-.4));
  o.r=96*k;o.g=73*k;o.b=52*k*(1+st*.15);o.h=b[i]*.35+st*.5+a[i]*.15;o.ro=.95-st*.2-Mo*.15;o.a=A},{nst:3})}
// Feldweg: Schotter, zwei Reifenspuren mit Profil, Grasstreifen in der Mitte
function wegT(N,seed,rep){const a=rauschen(N,6,4,.55,seed),b=rauschen(N,64,3,.5,seed+1),z=zellen(N,70,seed+2);
 return pbr(N,(o,i,x,y)=>{const v=y/N,d1=Math.abs(v-.3),d2=Math.abs(v-.7),rd=Math.min(d1,d2),rut=1-sm(.03,.085,rd),ph=x*.28+Math.abs(y-(d1<d2?.3:.7)*N)*.45,tread=Math.sin(ph)>.35?1:0,
  st=z.ID[i]>.3?sm(0,.22,z.F2[i]-z.F1[i]):0,S=st*(1-rut),mid=sm(.03,.1,Math.abs(v-.5)+(a[i]-.5)*.06),edge=1-sm(.38,.49,Math.abs(v-.5)+(a[i]-.5)*.08),k=(.72+b[i]*.4),q=.6+z.ID[i]*.6;
  o.r=mx(mx(100*k,76*k,rut),150*q,S*.8);o.g=mx(mx(80*k,60*k,rut),142*q,S*.8);o.b=mx(mx(58*k,44*k,rut),130*q,S*.8);
  o.h=.5-rut*.4+tread*rut*.1+S*.35+b[i]*.1;o.ro=.93-rut*.18-S*.1;o.a=edge*mid},{rep,nst:3})}
function rindeT(N,seed){const a=rauschen(N,16,4,.55,seed),b=rauschen(N,8,4,.5,seed+1),c=rauschen(N,64,3,.5,seed+2);
 return pbr(N,(o,i,x,y)=>{const q=a[(Math.floor(y/5)%N)*N+x],h=Math.pow(1-Math.abs(2*q-1),1.5),L=sm(.68,.78,b[i]),k=(.5+h*.65)*(.88+c[i]*.24);o.r=mx(84*k,118*k,L);o.g=mx(72*k,126*k,L);o.b=mx(60*k,94*k,L);o.h=h+c[i]*.1;o.ro=.95},{nst:4})}
function strohT(N,seed){const d=leinwand(N,seed,(g,N,r,W)=>{for(let k=0;k<N*N/28;k++){const x=r()*N,y=r()*N,l=10+r()*36,a=(r()-.5)*.35;g.strokeStyle=`hsl(${36+r()*14},${45+r()*25}%,${30+r()*45}%)`;g.lineWidth=.8+r()*1.4;W(x,y,48,()=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()})}},'#7a5c2c'),a=rauschen(N,6,4,.5,seed+1);
 return pbr(N,(o,i,x,y)=>{const j=i*4,v=1-y/N,cap=v<.13||v>.87,ring=cap?.72+.28*Math.sin(y*1.1):1,k=(.85+a[i]*.3)*ring;o.r=d[j]*k;o.g=d[j+1]*k;o.b=d[j+2]*k;o.h=d[j]/255*.8*ring;o.ro=.92},{nst:3})}
// Blätter-Büschel (mit Durchsicht) und Grashalme
function laubT(N,seed){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),r=zuf(seed);g.lineCap='round';
 g.strokeStyle='#4a3a2a';for(let k=0;k<7;k++){const a=r()*7;g.lineWidth=1.5+r()*2;g.beginPath();g.moveTo(N/2,N/2);g.lineTo(N/2+Math.cos(a)*N*.42,N/2+Math.sin(a)*N*.42);g.stroke()}
 for(let k=0;k<360;k++){const ang=r()*7,rad=Math.sqrt(r())*N*.44,x=N/2+Math.cos(ang)*rad,y=N/2+Math.sin(ang)*rad,l=N*(.03+r()*.028),w=l*(.4+r()*.15),hu=80+r()*36,li=18+r()*22+(1-y/N)*12,sa=38+r()*22;
  g.save();g.translate(x,y);g.rotate(r()*7);const gr=g.createLinearGradient(-l,-w,l,w);gr.addColorStop(0,`hsl(${hu},${sa}%,${li*.7}%)`);gr.addColorStop(1,`hsl(${hu-6},${sa+5}%,${li*1.2}%)`);g.fillStyle=gr;
  g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-w*1.3,l,0);g.quadraticCurveTo(0,w*1.3,-l,0);g.fill();g.strokeStyle='rgba(20,30,10,.35)';g.lineWidth=1;g.beginPath();g.moveTo(-l*.9,0);g.lineTo(l*.9,0);g.stroke();g.restore()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function halmeT(N,seed){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),r=zuf(seed);g.lineCap='round';
 for(let k=0;k<90;k++){const x=N/2+(r()-.5)*N*.5,ex=x+(r()-.5)*N*.7,h=N*(.35+r()*.6);g.strokeStyle=`hsl(${r()<.15?48:72+r()*40},${35+r()*25}%,${20+r()*30}%)`;g.lineWidth=1.5+r()*2.5;g.beginPath();g.moveTo(x,N);g.quadraticCurveTo(x+(ex-x)*.2,N-h*.6,ex,N-h);g.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
// Stadt-Silhouette mit beleuchteten Fenstern (eine Ebene)
function skyline(seed,{W=2048,H=512,farbe=[40,48,70],licht=.3,hmin=.4,hmax=.95}){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=zuf(seed);
 let x=-10;while(x<W){const w=30+r()*90,h=H*(hmin+r()*(hmax-hmin)),top=H-h,k=.8+r()*.4;g.fillStyle=`rgb(${farbe[0]*k|0},${farbe[1]*k|0},${farbe[2]*k|0})`;g.fillRect(x,top,w,h);
  if(r()<.35){const w2=w*(.4+r()*.4);g.fillRect(x+(w-w2)/2,top-h*.1,w2,h*.1+1)}if(r()<.3)g.fillRect(x+w*.5,top-h*.25,2,h*.25);if(r()<.15){g.fillRect(x+w*.2,top-16,14,10);g.fillRect(x+w*.2+2,top-6,2,6);g.fillRect(x+w*.2+10,top-6,2,6)}
  const fw=3+r()*2|0,fh=4+r()*2|0,sx=fw+2+r()*3|0,sy=fh+3+r()*3|0,li=licht*(.5+r());for(let yy=top+6;yy<H-4;yy+=sy)for(let xx=x+4;xx<x+w-fw-2;xx+=sx){const l=r()<li;g.fillStyle=l?(r()<.75?`rgba(255,${200+r()*45|0},${120+r()*70|0},${.7+r()*.3})`:'rgba(205,228,255,.85)'):`rgba(0,0,0,${.12+r()*.2})`;g.fillRect(xx,yy,fw,fh)}
  x+=w+(r()<.3?r()*16:0)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// Waldrand in der Ferne (eine Ebene)
function waldrand(seed,{W=2048,H=512,farbe=[46,70,40],hmin=.45,hmax=.92}){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=zuf(seed);
 g.fillStyle=`rgb(${farbe[0]*.55|0},${farbe[1]*.55|0},${farbe[2]*.55|0})`;g.fillRect(0,H*.82,W,H*.18);
 for(let x=-20;x<W+20;x+=8+r()*18){const R=H*(.07+r()*.09),cy=H-H*(hmin+r()*(hmax-hmin))+R;g.fillStyle=`rgb(${farbe[0]*.45|0},${farbe[1]*.4|0},${farbe[2]*.4|0})`;g.fillRect(x-2,cy,4,H-cy);
  for(let j=0;j<55;j++){const a=r()*7,d=Math.sqrt(r()),px=x+Math.cos(a)*d*R,py=cy+Math.sin(a)*d*R*1.15,s=(1-(py-cy+R)/(2.3*R))*.5+.55-(px-x)/R*.08,q=s*(.75+r()*.4);g.fillStyle=`rgb(${farbe[0]*q|0},${farbe[1]*q|0},${farbe[2]*q|0})`;g.beginPath();g.arc(px,py,R*(.12+r()*.18),0,7);g.fill()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const ebene=(t,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4}));m.position.set(x,y+h/2,z);return m};
const ausrichten=(geo,from,to)=>{const d=new T.Vector3().subVectors(to,from),l=d.length();geo.translate(0,l/2,0);return new T.Matrix4().compose(from,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1))};

// ---------- Rooftop-Gym in der Abenddämmerung ----------
function rooftop(){const g=new T.Group(),{box,zyl,boden,add}=teile(g);
 boden(36,24,M(betonT(1024,101,{farbe:[108,104,100],rep:[6,4],fugen:512,riss:12}),{ns:1.1}),-1);
 const bm=M(betonT(512,111,{farbe:[150,145,136],riss:5,nst:4}),{s:2.2}),blech=M(stahlT(256,121,{farbe:[128,132,136],rost:.25}),{s:1,metalness:.6});
 box(40,1.1,.35,bm,0,.55,-7.2);box(40,.05,.45,blech,0,1.125,-7.2);
 // Stahlrahmen aus I-Trägern mit Rost
 const st=M(stahlT(512,131,{farbe:[64,74,82],rost:.6}),{s:1.6,metalness:.45}),R=[];
 for(const x of[-8,8])R.push(bx(.3,5.4,.025,1.6,tm(x,2.7,-5.25)),bx(.3,5.4,.025,1.6,tm(x,2.7,-5.55)),bx(.02,5.4,.3,1.6,tm(x,2.7,-5.4)),bx(.5,.04,.5,1.6,tm(x,.02,-5.4)));
 R.push(bx(16.4,.025,.3,1.6,tm(0,5.45,-5.4)),bx(16.4,.025,.3,1.6,tm(0,5.15,-5.4)),bx(16.4,.3,.02,1.6,tm(0,5.3,-5.4)));
 for(const s of[-1,1])R.push(bx(.14,3,.14,1.6,new T.Matrix4().compose(new T.Vector3(s*6.95,4.25,-5.4),new T.Quaternion().setFromEuler(new T.Euler(0,0,s*.72)),new T.Vector3(1,1,1))));
 add(new T.Mesh(verbinde(R),st),0,0,0);
 // Boxring: Pfosten mit Polstern, Seile, Schürze
 zyl(.06,.06,1.6,st,-3.6,.8,-4.2,10);zyl(.06,.06,1.6,st,3.6,.8,-4.2,10);box(.22,1.25,.22,M(lederT(256,141,[150,26,30])),-3.6,.95,-4.2);box(.22,1.25,.22,M(lederT(256,142,[34,30,30])),3.6,.95,-4.2);
 box(7.6,.5,.3,M(lederT(512,143,[36,26,26]),{s:1.2}),0,.25,-4.35);
 const seil=[0xefe7d8,0xc4262e,0x1c1816].map(c=>std({color:c,roughness:.65}));for(let i=0;i<3;i++)add(new T.Mesh(new T.CylinderGeometry(.022,.022,7.2,8).rotateZ(Math.PI/2),seil[i]),0,.6+i*.36,-4.2);
 // Boxsack an Kette
 const sack=M(lederT(512,151,[110,30,24]));zyl(.008,.008,2.1,std({color:0x8c9096,metalness:1,roughness:.35}),5.6,4.1,-5.4,6);zyl(.22,.22,1.15,sack,5.6,2.5,-5.4,24);add(new T.Mesh(new T.SphereGeometry(.22,24,10,0,Math.PI*2,0,Math.PI/2),sack),5.6,3.07,-5.4);
 // Hantelbank, Scheiben, Kettlebells, Reifen
 const gummi=M(lederT(256,161,[34,34,36]));box(1.3,.1,.32,M(lederT(256,162,[30,30,32])),-6.3,.52,-3.2);box(.08,.47,.28,st,-6.85,.24,-3.2);box(.08,.47,.28,st,-5.75,.24,-3.2);
 for(const[x,z,r]of[[-7.6,-4.1,.24],[-7.25,-3.5,.2],[-7.9,-3.4,.16]])zyl(r,r,.07,gummi,x,.035,z,24);
 for(const[x,z]of[[6.4,-3.4],[6.8,-3.2]]){add(new T.Mesh(new T.SphereGeometry(.13,18,12),gummi),x,.13,z);add(new T.Mesh(new T.TorusGeometry(.08,.017,8,18,Math.PI),gummi),x,.26,z)}
 const reifen=new T.Mesh(new T.TorusGeometry(.42,.17,14,32),gummi);reifen.rotation.set(.25,.4,0);add(reifen,-9.6,.55,-5.9);
 // Klimagerät, Lüftungsrohre
 const kl=M(stahlT(256,171,{farbe:[150,152,150],rost:.2}),{s:1,metalness:.4});box(1.6,1.1,.9,kl,10.4,.55,-5.9);zyl(.32,.32,.04,std({color:0x1a1a1c,roughness:.6}),10.4,1.12,-5.9,24);
 for(const[x,h]of[[-11.6,1.6],[-12.2,1.2]])zyl(.14,.14,h,kl,x,h/2,-6.6,14);
 // Wasserturm in der Nähe
 const hm=M(kopie(holzT(512,181,{farbe:[92,64,44],brett:64,stoss:[1],abn:.3,lack:.8,grau:.35}),null,Math.PI/2),{s:1.4});
 for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(.12,4.2,.12,st,13+a*1.1,2.1,-14+b*1.1,0,false);zyl(1.45,1.45,2.5,hm,13,5.45,-14,24,false);add(new T.Mesh(new T.ConeGeometry(1.6,.9,24),st),13,7.15,-14,false);
 // Lichterkette zwischen den Trägern
 const kurve=new T.CatmullRomCurve3([...Array(13)].map((_,i)=>{const t=i/12;return new T.Vector3(-7.9+t*15.8,5-Math.sin(t*Math.PI)*1.1,-5.2)}));add(new T.Mesh(new T.TubeGeometry(kurve,48,.006,4),std({color:0x111111})),0,0,0,false);
 const B=[];for(let i=1;i<24;i++){const p=kurve.getPoint(i/24);B.push({g:new T.SphereGeometry(.035,8,6),m:tm(p.x,p.y-.04,p.z)})}add(new T.Mesh(verbinde(B),new T.MeshBasicMaterial({color:0xffd49a})),0,0,0,false);
 for(const x of[-4,4]){const p=new T.PointLight(0xffb873,5,8,1.8);p.position.set(x,4.1,-4.9);g.add(p)}
 // Stadt in 3 Ebenen (Kamera sieht nur bis 60 m), Nebel verschluckt die hinteren
 g.add(ebene(skyline(191,{farbe:[34,38,58],licht:.35,hmin:.3,hmax:.75}),150,22,0,-7,-41),ebene(skyline(192,{farbe:[60,58,80],licht:.25,hmin:.3,hmax:.8}),175,27,0,-8,-49),ebene(skyline(193,{farbe:[96,84,104],licht:.15,hmin:.3,hmax:.7}),200,32,0,-9,-57));
 g.add(new T.HemisphereLight(0x7486bc,0x3a2e28,.7));const sun=new T.DirectionalLight(0xff8a48,2);sun.position.set(9,3.5,-14);g.add(sun);const fill=new T.DirectionalLight(0x8ea8ff,.5);fill.position.set(-7,5,7);g.add(fill);
 return{g,bg:himmel([['#0b1230',0],['#252e5c',.4],['#6e4660',.68],['#b86a48',.86],['#c97d50',1]]),fog:[0x5a3c46,.012],env:.25,key:{c:0xffc890,i:160,p:[-2.5,6.5,6],d:20},dust:false}}

// ---------- Bar ----------
function bar(){const g=new T.Group(),{box,zyl,boden,add}=teile(g);
 boden(26,17,M(holzT(1024,201,{farbe:[62,40,26],brett:64,abn:.85,lack:.62,rep:[8,6]})),1.2);
 const wa=new T.Mesh(new T.PlaneGeometry(26,7),M(ziegelT(1024,211,{cols:13,rows:40,putz:.38,rep:[8,2]}),{ns:1.3}));wa.position.set(0,3.5,-7);wa.receiveShadow=true;g.add(wa);
 const pan=holzT(512,221,{farbe:[44,27,17],brett:128,stoss:[1],abn:.3,lack:.35});box(26,1.1,.06,M(kopie(pan,null,Math.PI/2),{s:1.6}),0,.55,-6.95,0,false);
 // Tresen: Paneele, lackierte Platte, Messingstange
 box(8,1.05,.7,M(kopie(pan,null,Math.PI/2),{s:1.2}),0,.52,-5);const pl=holzT(512,231,{farbe:[86,46,26],brett:96,stoss:[1],abn:.25,lack:.16});box(8.3,.07,.9,M(pl,{s:2,phys:1,clearcoat:.8,clearcoatRoughness:.12}),0,1.08,-5);
 const messing=std({color:0xc9a050,metalness:1,roughness:.28}),chrom=std({color:0xd6dade,metalness:1,roughness:.16});
 add(new T.Mesh(new T.CylinderGeometry(.022,.022,8,12).rotateZ(Math.PI/2),messing),0,.2,-4.52);for(let x=-3.6;x<=3.6;x+=1.8)box(.03,.03,.12,messing,x,.2,-4.6);
 // Rückbuffet: Spiegel, Regale, LED-Leiste, Flaschen
 box(7.4,1.5,.03,std({color:0x40382f,metalness:1,roughness:.1}),0,2.05,-6.93,0,false);
 for(const y of[1.68,2.33]){box(7.2,.04,.26,M(pl,{s:2}),0,y,-6.82);box(7.2,.012,.012,new T.MeshBasicMaterial({color:0xffa850}),0,y-.026,-6.7,0,false)}
 const p0=new T.PointLight(0xffa860,6,5,1.8);p0.position.set(0,2,-6.3);g.add(p0);flaschen(g,[[1.70,34,-3.4,.2],[2.35,30,-3.0,.2]]);
 // Barhocker mit Chromfuß und Lederpolster
 const CH=[],LE=[],sitz=new T.LatheGeometry([[0,0],[.19,0],[.205,.02],[.21,.05],[.2,.075],[.17,.09],[0,.095]].map(([x,y])=>new T.Vector2(x,y)),24);
 for(const x of[-3,-1.5,0,1.5,3]){const z=-4.2;CH.push({g:new T.CylinderGeometry(.19,.21,.025,24),m:tm(x,.0125,z)},{g:new T.CylinderGeometry(.026,.026,.72,12),m:tm(x,.38,z)},{g:new T.TorusGeometry(.17,.011,8,32).rotateX(Math.PI/2),m:tm(x,.3,z)},{g:new T.CylinderGeometry(.05,.13,.04,16),m:tm(x,.73,z)});LE.push({g:sitz,m:tm(x,.75,z)})}
 add(new T.Mesh(verbinde(CH),chrom),0,0,0);add(new T.Mesh(verbinde(LE),M(lederT(512,241,[92,22,18]))),0,0,0);
 // Hängelampen mit Lichtkegel und Spot auf den Tresen
 const schirm=std({color:0x1f3a2c,roughness:.35,metalness:.5,side:T.DoubleSide});
 for(const x of[-2.6,0,2.6]){add(new T.Mesh(new T.ConeGeometry(.22,.2,24,1,true),schirm),x,2.62,-4.9,false);add(new T.Mesh(new T.SphereGeometry(.06,12,8),new T.MeshBasicMaterial({color:0xffe2b0,fog:false})),x,2.53,-4.9,false);zyl(.006,.006,1.4,chrom,x,3.4,-4.9,4,false);
  const k=kegel(1.1,2.4,.07);k.position.set(x,2.55,-4.9);g.add(k);const sp=new T.SpotLight(0xffb36b,26,6,.62,.55,1.6);sp.position.set(x,2.5,-4.9);sp.target.position.set(x,0,-4.9);g.add(sp,sp.target)}
 // Tische und Stühle am Rand
 const tm2=M(holzT(512,251,{farbe:[70,42,26],brett:64,stoss:[1],abn:.5,lack:.3}),{s:1.2}),TS=[];
 for(const x of[-7,7]){zyl(.55,.55,.05,tm2,x,.75,-2.6,32);zyl(.04,.04,.72,chrom,x,.37,-2.6,10);zyl(.25,.28,.02,chrom,x,.01,-2.6,20);
  for(const s of[-1,1]){const cx=x+s*.85;TS.push(bx(.42,.04,.42,1.2,tm(cx,.46,-2.6)),bx(.42,.5,.04,1.2,tm(cx,.72,-2.79)));for(const a of[-1,1])for(const b of[-1,1])TS.push(bx(.035,.46,.035,1.2,tm(cx+a*.18,.22,-2.6+b*.18)))}}
 add(new T.Mesh(verbinde(TS),tm2),0,0,0);
 // Neon (nicht oben in der Mitte, da steht die Zeit)
 const n1=neon('BAR','#ff3da8',2.2,.8);n1.position.set(-5.6,2.45,-6.9);g.add(n1);const n2=neon('OPEN','#38b6ff',1.5,.5);n2.position.set(-8.4,2.1,-6.9);g.add(n2);for(const[s,c,b,y]of[['FIGHTING','#c8955a',1.45,2.3],['UNDERGROUND','#c2400a',1.8,1.87]]){const m=neon(s,c,b,b*.3);m.position.set(4.7,y,-6.9);g.add(m)}
 for(const[c,x]of[[0xff3da8,-5.6],[0x38b6ff,-8.4],[0xffb23d,5.6]]){const p=new T.PointLight(c,6,6,1.8);p.position.set(x,2.7,-6.3);g.add(p)}
 g.add(new T.HemisphereLight(0xffc49a,0x24160f,.4));const r1=new T.DirectionalLight(0xff6a5a,.55);r1.position.set(-6,3,-7);g.add(r1);const r2=new T.DirectionalLight(0x6f9ee0,.6);r2.position.set(6,3,-7);g.add(r2);
 return{g,bg:0x110b09,fog:[0x1b120f,.048],env:.2,key:{c:0xffc890,i:140,p:[1.2,5.2,2.9]},dust:true}}
// Flaschen mit Glas, Inhalt und Etikett (je ein Netz für alle)
function flaschen(g,reihen){const GL=[],FL=[],ET=[];
 const atl=mal(512,512,c=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*128,y=j*128,hu=Math.random()*360;c.fillStyle=`hsl(${hu},${30+Math.random()*40}%,${25+Math.random()*45}%)`;c.fillRect(x,y,128,128);c.fillStyle=Math.random()<.5?'#f1e8cf':'#161616';c.fillRect(x+10,y+30,108,40);c.fillStyle=`hsl(${hu+180},55%,45%)`;c.fillRect(x+22,y+44,84,8);c.fillRect(x+20,y+84,88,7);c.fillRect(x+34,y+98,60,4)}});
 const prof=[[0,0],[.036,0],[.04,.006],[.04,.18],[.036,.215],[.019,.245],[.0135,.265],[.0135,.31],[.016,.314],[.016,.326],[0,.326]].map(([x,y])=>new T.Vector2(x,y)),fl=new T.LatheGeometry(prof,14),et=new T.CylinderGeometry(.0408,.0408,.075,14,1,true),farben=[0x2f6b2a,0x7a4a16,0xd8e4e4,0x3a2a1a,0x1d4d6b,0xd8e4e4,0x8a1a1a];
 for(const[y,n,x0,dx]of reihen)for(let i=0;i<n;i++){const sh=rnd(.8,1.15),m=new T.Matrix4().compose(new T.Vector3(x0+i*dx+rnd(-.02,.02),y,-6.8+rnd(-.03,.03)),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rnd(0,6.3)),new T.Vector3(1,sh,1));
  GL.push({g:fl,m,c:new T.Color(farben[Math.random()*farben.length|0])});const f=rnd(.07,.17);FL.push({g:new T.LatheGeometry([[0,.006],[.034,.006],[.034,f],[0,f]].map(([x,y])=>new T.Vector2(x,y)),12),m,c:new T.Color().setHSL(rnd(.03,.1),.8,rnd(.12,.3))});
  if(Math.random()<.8){const k=Math.random()*16|0;ET.push({g:et,m:m.clone().multiply(tm(0,.1,0)),uv:[(k%4)*.25,(k>>2)*.25,.25,.25]})}}
 const inh=new T.Mesh(verbinde(FL),std({vertexColors:true,roughness:.2,transparent:true,opacity:.92})),eti=new T.Mesh(verbinde(ET),std({map:atl,roughness:.65}));
 const glas=new T.Mesh(verbinde(GL),new T.MeshPhysicalMaterial({vertexColors:true,roughness:.05,metalness:0,transparent:true,opacity:.5,clearcoat:1,clearcoatRoughness:.04,specularIntensity:1,depthWrite:false}));glas.renderOrder=2;g.add(inh,eti,glas)}

// ---------- Wiese am Waldrand ----------
// Gelände: in der Mitte flach (da wird gekämpft), nach außen und hinten Hügel
const hoehe=(x,z)=>{const k=sm(0,7,Math.max(Math.abs(z)-4.5,Math.abs(x)-22,0));return k*((fbm(x*.035,z*.035,4)-.45)*5+(fbm(x*.25,z*.25,2)-.5)*.35)+sm(18,60,-z)*fbm(x*.015+3,z*.015,3)*9};
function wiese(){const g=new T.Group(),{add}=teile(g);
 const geo=new T.PlaneGeometry(170,120,150,110).rotateX(-Math.PI/2).translate(0,0,-30),p=geo.attributes.position,col=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,hoehe(x,z));const n=fbm(x*.06+11,z*.06,3),d=fbm(x*.2,z*.2,2);col[i*3]=.84+n*.34;col[i*3+1]=.9+d*.16;col[i*3+2]=.8+n*.14}
 geo.setAttribute('color',new T.BufferAttribute(col,3));geo.computeVertexNormals();add(new T.Mesh(geo,M(grasT(1024,301,[48,34]),{vertexColors:true,color:0x8d9080})),0,0,0,false);
 const er=new T.Mesh(new T.PlaneGeometry(12,6).rotateX(-Math.PI/2),M(erdeT(1024,311),{color:0xb0a498,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));er.renderOrder=-3;add(er,0,.004,.3,false);
 const weg=new T.Mesh(new T.PlaneGeometry(120,3).rotateX(-Math.PI/2),M(wegT(1024,321,[40,1]),{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));weg.renderOrder=-4;add(weg,0,.003,-3.6,false);
 // verwitterter Holzzaun
 const hz=holzT(512,331,{farbe:[112,92,72],brett:512,stoss:[1],abn:.4,lack:.85,grau:.7,spalt:7}),PF=[],RL=[];
 for(let x=-22;x<=22;x+=2.2){const y=hoehe(x,-7);PF.push(bx(.13,1.35,.13,1.2,new T.Matrix4().compose(new T.Vector3(x,y+.6,-7),new T.Quaternion().setFromEuler(new T.Euler(rnd(-.05,.05),rnd(0,3),rnd(-.05,.05))),new T.Vector3(1,1,1))));
  if(x<21.9)for(const h of[.45,.95]){const y2=hoehe(x+2.2,-7),a=Math.atan2(y2-y,2.2)+rnd(-.03,.03);RL.push(bx(2.3,.1,.05,1.2,new T.Matrix4().compose(new T.Vector3(x+1.1,(y+y2)/2+h+rnd(-.03,.03),-6.92),new T.Quaternion().setFromEuler(new T.Euler(0,0,a)),new T.Vector3(1,1,1))))}}
 add(new T.Mesh(verbinde(PF),M(kopie(hz,null,Math.PI/2),{s:1.2})),0,0,0);add(new T.Mesh(verbinde(RL),M(hz,{s:1.2})),0,0,0);
 // Rundballen aus Stroh
 const bale=new T.LatheGeometry([[0,-.6],[.5,-.6],[.58,-.58],[.62,-.5],[.635,0],[.62,.5],[.58,.58],[.5,.6],[0,.6]].map(([x,y])=>new T.Vector2(x,y)),32).rotateZ(Math.PI/2),stroh=M(strohT(512,341),{ns:1.2});
 for(const[x,z,r]of[[-7.4,-5.8,.1],[-6.1,-6.1,-.3],[6.6,-5.9,.2],[8.6,-5.4,1.3]]){const b=new T.Mesh(bale,stroh);b.rotation.y=r;add(b,x,hoehe(x,z)+.62,z)}
 // Bäume: Stamm mit Ästen, Krone aus mehreren Stufen von Blätterbüscheln
 const L=[],S=[],K=karte(),ast=(r0,r1,from,to)=>{const l=from.distanceTo(to),geo=new T.CylinderGeometry(r1,r0,l,9,1,true);cuv(geo,(r0+r1)/2,l,.8);S.push({g:geo,m:ausrichten(geo,from,to)})};
 for(const[x,z,s]of[[-11,-9.5,1.3],[-4,-14,1.1],[3,-12,1.2],[10.5,-9.2,1.4],[16,-13,1.2],[-17,-12,1.3],[-25,-16,1.2],[24,-17,1.3],[-8,-20,1],[8,-22,1.1],[0,-26,1.2],[-15,-25,1.1],[18,-27,1]]){
  const y0=hoehe(x,z),h=(5+Math.random()*2)*s,top=new T.Vector3(x+rnd(-.3,.3),y0+h*.62,z+rnd(-.3,.3));ast(.34*s,.2*s,new T.Vector3(x,y0-.3,z),top);
  for(let k=0;k<5;k++){const a=k/5*Math.PI*2+Math.random(),from=new T.Vector3(x,y0+h*(.38+Math.random()*.2),z).lerp(top,.3),to=from.clone().add(new T.Vector3(Math.cos(a)*1.8*s,h*.25,Math.sin(a)*1.4*s));ast(.1*s,.035*s,from,to)}
  const mitte=new T.Vector3(x,y0+h*.75,z),tint=rnd(.85,1.1);
  for(let t=0;t<4;t++){const ty=y0+h*(.5+t*.14),tr=2.3*s*(1-t*.18);for(let c=0;c<7-t;c++){const a=Math.random()*7,rr=tr*(.3+Math.random()*.6),cx=x+Math.cos(a)*rr,cz=z+Math.sin(a)*rr*.8,cy=ty+Math.random()*.6*s,ct=new T.Color(tint*rnd(.85,1.12),tint*rnd(.9,1.08),tint*rnd(.8,1));
   for(let k=0;k<6;k++){const sz=(1.1+Math.random()*.7)*s;L.push({g:K,m:new T.Matrix4().compose(new T.Vector3(cx+rnd(-.5,.5)*s,cy+rnd(-.4,.4)*s,cz+rnd(-.5,.5)*s),new T.Quaternion().setFromEuler(new T.Euler(rnd(0,6.3),rnd(0,6.3),rnd(0,6.3))),new T.Vector3(sz,sz,sz)),mitte,c:ct})}}}}
 add(new T.Mesh(verbinde(S),M(rindeT(512,351))),0,0,0,false);add(new T.Mesh(verbinde(L),std({map:laubT(512,361),color:0x8a8674,alphaTest:.45,vertexColors:true,roughness:.8})),0,0,0,false);
 // Grasbüschel rund um den Kampfplatz
 const GB=[];for(let k=0;k<900;k++){const x=rnd(-28,28),z=rnd(-16,9);if(Math.abs(x)<6.8&&Math.abs(z)<3.3||z>-5.1&&z<-2.1&&Math.abs(z+3.6)>.22)continue;const s=rnd(.5,1.1),ry=rnd(0,3),y=hoehe(x,z),c=new T.Color(rnd(.8,1.1),rnd(.85,1.1),rnd(.75,1));
  for(const d of[0,Math.PI/2])GB.push({g:K,m:new T.Matrix4().compose(new T.Vector3(x,y+.2*s,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry+d,0)),new T.Vector3(.6*s,.42*s,1)),auf:1,c})}
 add(new T.Mesh(verbinde(GB),std({map:halmeT(256,371),alphaTest:.5,vertexColors:true,roughness:.9})),0,0,0,false);
 // Waldrand und Hügel in der Ferne
 g.add(ebene(waldrand(381,{farbe:[22,30,32]}),200,30,0,-1.5,-46),ebene(waldrand(382,{farbe:[38,44,58],hmin:.35,hmax:.8}),230,30,0,-1,-56));
 g.add(new T.HemisphereLight(0x7a8cc0,0x2a2e1e,.75));const sun=new T.DirectionalLight(0xff8c4a,1.8);sun.position.set(-7,6,-12);g.add(sun);
 return{g,bg:himmel([['#0d1634',0],['#2a3562',.45],['#7a4e64',.72],['#c87a4c',.9],['#d28c58',1]]),fog:[0x3a3444,.018],env:.25,key:{c:0xffc890,i:200,p:[3.5,8,6],d:18},dust:false}}

// ---------- U-Bahn-Station ----------
function ubahn(){const g=new T.Group(),{box,zyl,boden,add}=teile(g);
 const bs=betonT(1024,401,{farbe:[96,92,86],rep:[5,2],fugen:512,riss:8,kaugummi:160});boden(30,11.8,M(bs),2.5);
 add(new T.Mesh(new T.PlaneGeometry(30,.45).rotateX(-Math.PI/2),M(linieT(512,411,[66,1]),{polygonOffset:true,polygonOffsetFactor:-1})),0,.003,-2.95,false);
 const kante=M(betonT(512,412,{farbe:[178,176,170],riss:3}),{s:1.5}),dunkel=M(betonT(512,413,{farbe:[86,84,80],riss:6}),{s:2});
 box(30,.1,.3,kante,0,-.045,-3.27,0,false);box(30,1,.12,dunkel,0,-.5,-3.46,0,false);
 // Gleisbett: Schotter, Betonschwellen, Schienen
 add(new T.Mesh(new T.PlaneGeometry(30,4.1).rotateX(-Math.PI/2),M(schotterT(512,421,{rep:[12,1.6]}),{ns:1.2})),0,-1,-5.55,false);
 const SW=[];for(let x=-15;x<15;x+=.65)SW.push(bx(.26,.14,2.4,1,tm(x,-.93,-5.55)));add(new T.Mesh(verbinde(SW),kante),0,0,0,false);
 const sh=new T.Shape([[-.07,0],[.07,0],[.07,.012],[.01,.02],[.008,.1],[.035,.105],[.035,.14],[-.035,.14],[-.035,.105],[-.008,.1],[-.01,.02],[-.07,.012]].map(([x,y])=>new T.Vector2(x,y))),rg=new T.ExtrudeGeometry(sh,{depth:30,bevelEnabled:false}).rotateY(Math.PI/2).translate(-15,0,0),rm=std({color:0x5d5048,roughness:.6,metalness:.7}),blank=std({color:0xd8dce0,roughness:.18,metalness:1});
 for(const dz of[-.72,.72]){add(new T.Mesh(rg,rm),0,-.86,-5.55+dz,false);box(30,.004,.06,blank,0,-.718,-5.55+dz,0,false)}
 // Fliesenwand hinter den Gleisen, Säulen
 add(new T.Mesh(new T.PlaneGeometry(30,5.2),M(kachelT(1024,431,{cols:25,rows:26,farbe:[150,144,126],band:{r:[10,11],farbe:[120,58,30]},schmutz:.9,rep:[8,1]}))),0,1.6,-7.6,false);
 const sa=M(kachelT(512,441,{cols:4,rows:21,farbe:[140,134,118],schmutz:.95}));for(const x of[-9,-3.8,3.8,9])box(.6,4.2,.6,sa,x,2.1,-2.1);
 // Stationsschild links (nicht unter der Zeit-Anzeige), Plakate
 const schild=mal(512,128,(c,w,h)=>{c.fillStyle='#8c1218';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#fff';c.font='bold 70px Inter, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('UNTERGRUND',w/2,h/2+4)});
 add(new T.Mesh(new T.PlaneGeometry(2.4,.6),std({map:schild,emissive:0xffffff,emissiveMap:schild,emissiveIntensity:.25,roughness:.3})),-4.4,1.4,-7.55,false);
 for(const[x,c1,c2]of[[2.4,'#a81218','#efe7d8'],[7.4,'#14100d','#efe7d8']]){const p=mal(256,384,(c,w,h)=>{c.fillStyle=c1;c.fillRect(0,0,w,h);c.fillStyle=c2;c.font='bold 64px Teko, Arial Narrow, sans-serif';c.fillText('FIGHT',20,120);c.fillText('NIGHT',20,190);c.fillRect(20,230,w-40,10);
   for(let i=0;i<900;i++){c.fillStyle=`rgba(40,30,20,${Math.random()*.08})`;const r=Math.random()*6;c.fillRect(Math.random()*w,h*Math.pow(Math.random(),.5),r,r)}c.fillStyle='#d4d2c6';c.beginPath();c.moveTo(w,0);c.lineTo(w-50,0);c.lineTo(w,70);c.fill()});
  add(new T.Mesh(new T.PlaneGeometry(1.4,2.1),std({map:p,roughness:.55})),x,1.5,-7.55,false)}
 // Decke mit Rohren, Kabelkanal und Neonröhren (eine flackert)
 add(new T.Mesh(new T.PlaneGeometry(30,12).rotateX(Math.PI/2),M(bs,{color:0x55575c})),0,4.2,-1.5,false);
 const RO=[],KA=[];
 for(const[y,z,r]of[[3.95,-.6,.06],[3.97,-.85,.04],[4.02,-1.1,.03],[3.9,-4.7,.08]]){const c=new T.CylinderGeometry(r,r,30,12);cuv(c,r,30,1);c.rotateZ(Math.PI/2);RO.push({g:c,m:tm(0,y,z)})}
 RO.push(bx(30,.02,.4,1,tm(0,3.72,-3)),bx(30,.1,.02,1,tm(0,3.77,-3.19)),bx(30,.1,.02,1,tm(0,3.77,-2.81)));for(let x=-14;x<=14;x+=2)RO.push(bx(.03,.48,.03,1,tm(x,3.96,-3)));
 add(new T.Mesh(verbinde(RO),M(stahlT(256,451,{farbe:[120,124,126],rost:.3}),{s:1,metalness:.5})),0,0,0,false);
 for(let i=0;i<5;i++)KA.push({g:new T.CylinderGeometry(.014+i%2*.006,.014+i%2*.006,30,6).rotateZ(Math.PI/2),m:tm(0,3.75+(i>2?.03:0),-3.12+i*.06)});add(new T.Mesh(verbinde(KA),std({color:0x161618,roughness:.55})),0,0,0,false);
 const GH=[],RR=[],fm=new T.MeshBasicMaterial({color:0xeef6ff});
 for(const z of[-1,-3.6])for(let x=-9;x<=9;x+=4.5){GH.push({g:bx(1.7,.07,.18),m:tm(x,4.12,z)});const tb=new T.CylinderGeometry(.018,.018,1.55,8).rotateZ(Math.PI/2);if(x==4.5&&z==-1)add(new T.Mesh(tb,fm),x,4.07,z,false);else RR.push({g:tb,m:tm(x,4.07,z)})}
 add(new T.Mesh(verbinde(GH),std({color:0x9aa0a6,metalness:.6,roughness:.4})),0,0,0,false);add(new T.Mesh(verbinde(RR),new T.MeshBasicMaterial({color:0xeef6ff})),0,0,0,false);
 const PL=[];for(const x of[-9,-4.5,4.5,9]){const p=new T.PointLight(0xe8e6cc,7,9,1.6);p.position.set(x,3.8,-1.6);g.add(p);PL.push(p)}
 // Absperrgitter rot-weiß, Mülleimer
 const rw=mal(256,32,(c,w,h)=>{for(let i=0;i<9;i++){c.fillStyle=i%2?'#f2f2f2':'#d0202a';c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+32,0);c.lineTo(i*32+16,h);c.lineTo(i*32-16,h);c.fill()}c.fillStyle='rgba(30,25,20,.25)';for(let i=0;i<200;i++)c.fillRect(Math.random()*w,Math.random()*h,2,2)});
 const gm=std({color:0xa6abb2,roughness:.35,metalness:.8});for(const x of[-6.6,6.6]){box(1.8,.22,.05,std({map:rw,roughness:.5}),x,.9,-2.2);for(const s of[-.85,.85]){box(.05,.95,.05,gm,x+s,.47,-2.2);box(.4,.04,.05,gm,x+s,.02,-2.2)}}
 zyl(.24,.22,.8,M(stahlT(256,461,{farbe:[200,120,30],rost:.3}),{s:1,metalness:.4}),10.2,.4,-1.6,20);
 g.add(new T.HemisphereLight(0xaab4c0,0x2a241e,.55));for(const x of[-6,6]){const p=new T.PointLight(0xffb873,6,9,1.6);p.position.set(x,3.6,-5.8);g.add(p)}const rim=new T.DirectionalLight(0x8fa6c4,.45);rim.position.set(-4,3,-8);g.add(rim);
 // Flackern: meistens an, ab und zu ein kurzes Stottern
 let ne=0,stot=false;const tick=t=>{if(t>ne){stot=!stot;ne=t+(stot?rnd(.3,1.1):rnd(2,7))}const v=stot?(Math.random()<.45?.06:1):1;fm.color.setRGB(.93*v,.96*v,v);PL[2].intensity=7*v};
 return{g,bg:0x0b0d10,fog:[0x12151a,.045],env:.15,key:{c:0xffd6a4,i:110,p:[1.2,4.1,2.9]},dust:true,tick}}

export{M,betonT,bx,cuv,holzT,himmel,kegel,mal,neon,stahlT,std,tm,verbinde,wuv,ziegelT};
export const ARENEN=[['keller','Keller'],['rooftop','Rooftop-Gym'],['bar','Bar'],['wiese','Wiese'],['ubahn','U-Bahn']];
export const BAU={rooftop,bar,wiese,ubahn};
