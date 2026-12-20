// Boxrobe: eigener, offener Mantelsaum und Gürtel, aus dem angepassten Oberteil berechnet.
const TAU=Math.PI*2, N=64;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const angle=(x,z)=>Math.atan2(x,z);
const delta=(a,b)=>{let d=Math.abs(a-b);if(d>TAU)d-=TAU;return Math.min(d,TAU-d)};
function armWeight(pt,i,ix){const S=pt.jw instanceof Uint8Array?255:pt.jw instanceof Uint16Array?65535:1;let w=0;for(let j=0;j<4;j++){const b=pt.ji[i*4+j];if(b===ix.upperarm_l||b===ix.upperarm_r||b===ix.lowerarm_l||b===ix.lowerarm_r||b===ix.hand_l||b===ix.hand_r)w+=pt.jw[i*4+j]/S}return w}
// Bundhöhe aus dem tatsächlich vorhandenen Oberteil bestimmen.
export function robeWaist(pt,J,ix){
 const C=J[ix.pelvis],nom=C[1]+.085, ys=[];
 for(const i of new Set(pt.t)){const x=pt.p[i*3]-C[0],y=pt.p[i*3+1];if(armWeight(pt,i,ix)<.35&&Math.abs(x)<.23&&y<C[1]+.19&&y>C[1]-.22)ys.push(y)}
 ys.sort((a,b)=>a-b);return Math.max(nom,ys.length?ys[Math.floor(ys.length*.08)]+.035:nom);
}
// Signierter Schnitt: der Gürtel deckt die Naht zwischen Oberteil und Mantel ab.
export function robeCut(pt,waist,ix={}){return Float32Array.from({length:pt.p.length/3},(_,i)=>armWeight(pt,i,ix)>.35?1:pt.p[i*3+1]-(waist-.021));}
function cloud(P,C,indices){const out=[];for(const i of indices||Array.from({length:P.length/3},(_,i)=>i)){const x=P[i*3]-C[0],z=P[i*3+2]-C[2],y=P[i*3+1];if(!Number.isFinite(x+y+z)||Math.abs(x)>.42)continue;out.push({i,y,a:angle(x,z),r:Math.hypot(x,z)})}return out}
function nearest(L,a,y){let b=null,d=Infinity;for(const q of L){const e=delta(q.a,a)**2+((q.y-y)*12)**2;if(e<d){d=e;b=q}}return b}
function radial(L,a,y,dy,da){let r=0;for(const q of L)if(Math.abs(q.y-y)<dy&&delta(q.a,a)<da)r=Math.max(q.r,r);return r}
function geometry(base){const p=[],t=[],uv=[],aux=[],buv=[],ji=[],jw=[],jg=base.jg.map(()=>[]);const scale=base.jw instanceof Uint8Array?255:base.jw instanceof Uint16Array?65535:1;
 function put(x,y,z,u,v,edge,q,custom){const i=p.length/3;p.push(x,y,z);uv.push(u,v);aux.push(...edge);buv.push(base.buv[q*2]||0,base.buv[q*2+1]||0);const W=new Map();for(let j=0;j<4;j++){const w=base.jw[q*4+j]/scale;if(w>0)W.set(base.ji[q*4+j],(W.get(base.ji[q*4+j])||0)+w*(1-(custom?.mix||0)))}if(custom)for(const [bone,w] of custom.bones)W.set(bone,(W.get(bone)||0)+w*custom.mix);const L=[...W].filter(e=>e[1]>1e-6).sort((a,b)=>b[1]-a[1]).slice(0,4);const sum=L.reduce((a,b)=>a+b[1],0)||1,ws=L.map(e=>scale===1?e[1]/sum:Math.round(e[1]/sum*scale));if(scale!==1&&ws.length)ws[0]+=scale-ws.reduce((a,b)=>a+b,0);for(let j=0;j<4;j++){ji.push(L[j]?.[0]??0);jw.push(ws[j]??0)}jg.forEach((g,j)=>g.push((base.jg[j][q]||0)*(1-(custom?.mix||0))));return i}
 // Reihen von oben nach unten, Winkel wächst von vorne nach links: Außenseite korrekt gewickelt.
 function strip(a,b){for(let j=0;j<a.length-1;j++)t.push(a[j],b[j],a[j+1],a[j+1],b[j],b[j+1])}
 function result(){return {p:new Float32Array(p),t:new Uint32Array(t),uv:new Float32Array(uv),aux:new Float32Array(aux),buv:new Float32Array(buv),ji:new base.ji.constructor(ji),jw:new base.jw.constructor(jw),jg:jg.map(g=>new Float32Array(g))}}
 return {put,strip,result};
}
export function robePieces(base,J,ix,waist,body,trousers=[],AW=null){
 const C=J[ix.pelvis],knee=(J[ix.calf_l][1]+J[ix.calf_r][1])/2,hem=Math.max(knee+.065,waist-.42),len=clamp(waist-hem,.20,.43);
 const upper=cloud(base.p,C,[...new Set(base.t)].filter(i=>armWeight(base,i,ix)<.35)),lower=[...cloud(body,C,AW?Array.from({length:AW.length},(_,i)=>i).filter(i=>AW[i]<.35):null),...trousers.flatMap(p=>cloud(p,C))].filter(q=>q.y<waist+.04&&q.y>waist-len-.05);
 let band=upper.filter(q=>Math.abs(q.y-waist)<.055);if(!band.length)band=upper;
 if(!band.length)throw Error('Boxrobe: Oberteil besitzt keine aktiven Punkte');
 const profile=Array.from({length:N},(_,i)=>{const a=i/N*TAU,b=nearest(band,a,waist);return Math.max(.065,radial(band,a,waist,.047,.16)||b.r)});
 // Zwischen den Winkelproben weich interpolieren.
 const R=a=>{const f=((a/TAU*N)%N+N)%N,i=Math.floor(f),s=f-i;return profile[i]*(1-s)+profile[(i+1)%N]*s};
 const sample=a=>nearest(band,a,waist).i;
 const mantle=geometry(base),belt=geometry(base),rows=14;
 let prev;
 for(let k=0;k<=rows;k++){const s=k/rows,row=[],y=waist-.007-len*s,gap=.055+.32*smooth(s),mix=smooth(s)*.86;
  for(let j=0;j<=N;j++){const a=gap+(TAU-2*gap)*j/N,side=smooth((Math.sin(a)+.40)/.8);
   const clear=radial(lower,a,y,.039,.19)+.022;
   const fold=(.0035+.006*s)*(.5+.5*Math.cos(a*11+s*1.3));
   const r=Math.max(R(a)+.004+s*.014, R(a)+.004+(clear-R(a)-.004)*smooth(s*3))+fold*s;
   const custom={mix,bones:[[ix.pelvis,1-.80],[ix.thigh_l,.80*side],[ix.thigh_r,.80*(1-side)]]};
   row.push(mantle.put(C[0]+Math.sin(a)*r,y,C[2]+Math.cos(a)*r,j/N,s*len,[.22+s*len,Math.min((1-s)*len,Math.min(j,N-j)*.012)],sample(a),custom));
  }if(prev)mantle.strip(prev,row);prev=row;
 }
 // Stoffband ist rundum geschlossen, gekrümmte Kanten statt harter, herausstehender Gürtel.
 prev=null;
 for(let k=0;k<=6;k++){const s=k/6,row=[],y=waist+.026-.052*s;
  for(let j=0;j<=N;j++){const a=j/N*TAU,near=delta(a,0),r=R(a)+.009+.004*Math.sin(Math.PI*s)+.008*Math.exp(-((near/.18)**2))*Math.sin(Math.PI*s);
   row.push(belt.put(C[0]+Math.sin(a)*r,y,C[2]+Math.cos(a)*r,j/N,s,[.025,.025],sample(a)));
  }if(prev)belt.strip(prev,row);prev=row;
 }
 // Flacher Stoffknoten und zwei kurze, abgerundete Enden, vor dem Mantel.
 for(const sign of [-1,1]){prev=null;const length=sign<0?.075:.097;
  for(let k=0;k<=8;k++){const s=k/8,row=[],w=.021*(1-.18*s);for(let j=0;j<=6;j++){const u=j/6,x=sign*(.014+.036*s)+(u-.5)*w,y=waist+.004-length*s-.002*Math.sin(Math.PI*u),a=angle(x,R(0)),z=C[2]+R(a)+.018+.004*Math.sin(Math.PI*u),q=sample(a);row.push(belt.put(C[0]+x,y,z,u,s,[.025,.025],q))}if(prev)belt.strip(prev,row);prev=row;
  }
 }
 return {mantle:mantle.result(),belt:belt.result()};
}
