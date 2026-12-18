// Mensch: setzt aus dem Baukasten einen Kaempfer nach Wunsch zusammen (Koerper, Gesicht, Haut, Haare, Kleidung)
import{Figur,pack}from'./figur.js';
const ARR={float32:Float32Array,int8:Int8Array,uint8:Uint8Array,uint16:Uint16Array};
let BK=null;
const AC=(I,B)=>n=>{const[o,l,t]=I.a[n];return new ARR[t](B,o,l)};
export async function baukasten(){if(!BK)BK=Promise.all([pack('mensch'),pack('kleider'),pack('brauen')]).then(([[i,b],[k,kb],[r,rb]])=>({I:i,A:AC(i,b),K:k.k,B:AC(k,kb),R:{I:r,A:AC(r,rb)}}));return BK}
// Frisuren erst laden, wenn sie gebraucht werden
const HC={};const haar=n=>HC[n]||(HC[n]=pack('haar_'+n).then(([i,b])=>({I:i,A:AC(i,b)})).catch(e=>{delete HC[n];throw e}));

// Auswahl im Editor
const ORD=['bandage','handschuh','schuhe','bh','boxer','mma','jogger','jeans','gihose','tank','shirt','hoodie','leder','gijacke','guertel','gende','kapuze','kragen'],SOLO=['gende','kapuze','kragen'];
export const WAHL={
 unten:[['boxer','Boxershorts'],['mma','MMA-Shorts'],['jogger','Jogginghose'],['jeans','Jeans'],['gihose','Kampfsporthose']],
 oben:[['','Nichts'],['bh','Sport-BH'],['tank','Tanktop'],['shirt','T-Shirt'],['hoodie','Hoodie'],['leder','Lederjacke'],['gijacke','Kampfsportjacke']],
 haende:[['','Nichts'],['bandage','Bandagen'],['handschuh','Handschuhe']],
 fuesse:[['','Barfuß'],['schuhe','Schuhe']],
 haare:[['','Glatze'],['short02','Kurz'],['short01','Kurz glatt'],['short03','Seitenscheitel'],['short04','Strubbelig'],['messy','Wuschelig'],['stufen','Stufen'],['afro','Afro'],['bob1','Bob'],['bob2','Bob glatt'],['bobpony','Bob mit Pony'],['bobrund','Bob rund'],['lang','Lang'],['zopf','Pferdeschwanz'],['flecht','Zopf']],
 brauen:[['brow1','Schmal'],['brow2','Kräftig'],['brow3','Gerade'],['brow4','Bogen'],['brow5','Dicht'],['brow6','Fein'],['brow7','Buschig'],['brow8','Hoch']],
 augen:[['eye1','Blau'],['eye5','Hellblau'],['eye3','Grün'],['eye4','Grau'],['eye6','Hellbraun'],['eye2','Braun']],
 bart:[[0,'Glatt'],[1,'Stoppeln'],[2,'Bart']],
 haut:[[1.1,1.07,1.05],[1,1,1],[.86,.76,.66],[.66,.52,.41],[.46,.33,.25],[.3,.21,.16]]};
export const SPIELER={name:'Du',sex:'m',muscle:.83,weight:.47,height:.56,cup:.5,face:0,haut:1,bart:1,haare:'short02',hairc:'#4a3426',brauen:'brow1',augen:'eye1',
 unten:{t:'boxer',c:'#1c2a44',c2:'#cfc8b8'},oben:{t:'',c:'#d8d2c4',c2:'#202020'},haende:{t:'bandage',c:'#ded6c6',c2:'#202020'},fuesse:{t:'',c:'#202020',c2:'#e8e4dc'},tat:{}};
export const AMBOSS={name:'Amboss',sex:'m',muscle:.95,weight:.66,height:.6,cup:.5,face:1,haut:4,bart:2,haare:'',hairc:'#15100e',brauen:'brow2',augen:'eye2',
 unten:{t:'boxer',c:'#7d1512',c2:'#14110f'},oben:{t:'',c:'#202020',c2:'#202020'},haende:{t:'bandage',c:'#96201e',c2:'#202020'},fuesse:{t:'',c:'#202020',c2:'#e8e4dc'},tat:{}};
const two=x=>x<.5?[1-2*x,2*x,0]:[0,2-2*x,2*x-1];
const hex=s=>parseInt(String(s).slice(1),16);
// Punkte des Koerpers fuer diesen Entwurf
function punkte(B,d){const{I,A}=B,v=new Float32Array(A('v0'));
 const add=(n,w)=>{if(Math.abs(w)<1e-4||!I.tg[n])return;const t=I.tg[n],s=t.s*w;if(t.sp){const ix=A(`tg.${n}.i`),dd=A(`tg.${n}.d`);for(let k=0;k<ix.length;k++){const j=ix[k]*3,q=k*3;v[j]+=dd[q]*s;v[j+1]+=dd[q+1]*s;v[j+2]+=dd[q+2]*s}}else{const dd=A('tg.'+n);for(let k=0;k<dd.length;k++)v[k]+=dd[k]*s}};
 const sx=d.sex=='f'?'f':'m',M=two(d.muscle),W=two(d.weight);for(let i=0;i<3;i++)for(let j=0;j<3;j++)add(`${sx}.g${i}${j}`,M[i]*W[j]);
 const fi=Math.min(d.face|0,I.faces[sx].length-1),fc=I.faces[sx][fi];for(const r in fc.race)add(`${sx}.${r}`,fc.race[r]);add(`face.${sx}${fi}`,1);
 if(d.height>.5)add(sx+'.hi',(d.height-.5)*2);else add(sx+'.lo',(.5-d.height)*2);
 if(sx=='f'){const cu=d.cup??.5;if(cu<.5)add('f.cup0',1-2*cu);else add('f.cup1',2*cu-1)}
 return v}
// Mimik als Verschiebung je Punkt (einmal)
let MOC=null;const mimik=B=>MOC||(MOC=B.I.morphs.map(n=>{const t=B.I.tg['mo.'+n],a=new Float32Array(B.I.NU*3),ix=B.A(`tg.mo.${n}.i`),dd=B.A(`tg.mo.${n}.d`);for(let k=0;k<ix.length;k++)for(let c=0;c<3;c++)a[ix[k]*3+c]=dd[k*3+c]*t.s;return a}));
// Teil an den Koerper heften: Gewichte auf Dreieck + fester Abstand
function heft(v,I3,W3,O,dy=0){const n=I3.length/3,P=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++){const q=i*3;P[q+c]=W3[q]*v[I3[q]*3+c]+W3[q+1]*v[I3[q+1]*3+c]+W3[q+2]*v[I3[q+2]*3+c]+O[q+c]-(c==1?dy:0)}return P}
// glatte Normalen; Punkte an gleicher Stelle teilen sich eine Normale
function normals(P,t,key){const n=P.length/3,G=key||weld(P),m=Math.max(...G)+1,acc=new Float32Array(m*3);
 for(let k=0;k<t.length;k+=3){const a=t[k]*3,b=t[k+1]*3,c=t[k+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;for(const i of[t[k],t[k+1],t[k+2]]){const g=G[i]*3;acc[g]+=nx;acc[g+1]+=ny;acc[g+2]+=nz}}
 const N=new Float32Array(n*3);for(let i=0;i<n;i++){const g=G[i]*3,l=Math.hypot(acc[g],acc[g+1],acc[g+2])||1;N[i*3]=acc[g]/l;N[i*3+1]=acc[g+1]/l;N[i*3+2]=acc[g+2]/l}return N}
function weld(P){const M=new Map,G=new Int32Array(P.length/3);for(let i=0;i<G.length;i++){const k=Math.round(P[i*3]*2e4)+','+Math.round(P[i*3+1]*2e4)+','+Math.round(P[i*3+2]*2e4);let g=M.get(k);if(g===undefined){g=M.size;M.set(k,g)}G[i]=g}return G}

export async function bau(d){const HS=d.haare?await haar(d.haare).catch(()=>null):null,B=await baukasten(),{I,A}=B,K=B.K,KB=B.B,v=punkte(B,d),NU=I.NU;
 // Kleidung waehlen
 const kl=[];for(const s of['unten','oben','haende','fuesse']){let o=d[s];if(s=='oben'&&d.sex=='f'&&!(o&&o.t))o={...o,t:'bh'};if(s=='unten'&&!(o&&o.t))o={c:'#202020',...o,t:'boxer'};if(o&&o.t){kl.push([o.t,o]);if(o.t=='gijacke')kl.push(['guertel',{c:o.c2,c2:o.c2}],['gende',{c:o.c2,c2:o.c2}]);if(o.t=='hoodie')kl.push(['kapuze',o]);if(o.t=='leder')kl.push(['kragen',o])}}
 // Boden: tiefster Punkt der Fuesse (mit Schuhen deren Sohle)
 let gy=1e9;for(let i=0;i<13380;i++)gy=Math.min(gy,v[i*3+1]);
 // Schichten: aeussere Teile liegen mindestens 3 mm ueber inneren (nichts sticht durch)
 kl.sort((a,b)=>ORD.indexOf(a[0])-ORD.indexOf(b[0]));const shell=new Float32Array(NU),OF={};
 for(const[k]of kl){const I3=KB(`k.${k}.i`),W3=KB(`k.${k}.w`),O=OF[k]=new Float32Array(KB(`k.${k}.o`)),n=I3.length/3,L=new Float32Array(n);
  for(let i=0;i<n;i++){let s=0;for(let c=0;c<3;c++)if(W3[i*3+c]>.05)s=Math.max(s,shell[I3[i*3+c]]);const m=Math.hypot(O[i*3],O[i*3+1],O[i*3+2]),need=s>0?s+.003:0;
   if(m<need&&m>1e-6){const f=need/m;O[i*3]*=f;O[i*3+1]*=f;O[i*3+2]*=f;L[i]=need}else L[i]=m}
  if(!SOLO.includes(k))for(let i=0;i<n;i++)for(let c=0;c<3;c++)if(W3[i*3+c]>.2){const j=I3[i*3+c];if(L[i]>shell[j])shell[j]=L[i]}}
 const KP={};for(const[k]of kl){KP[k]=heft(v,KB(`k.${k}.i`),KB(`k.${k}.w`),OF[k])}
 if(KP.schuhe)for(let i=1;i<KP.schuhe.length;i+=3)gy=Math.min(gy,KP.schuhe[i]);
 for(let i=1;i<v.length;i+=3)v[i]-=gy;for(const k in KP)for(let i=1;i<KP[k].length;i+=3)KP[k][i]-=gy;
 // Gelenke
 const R=I.rig,ri=A('rig.i'),mean=(a,b)=>{const p=[0,0,0];for(let k=a;k<b;k++)for(let c=0;c<3;c++)p[c]+=v[ri[k]*3+c];return p.map(x=>x/(b-a))};
 const J=I.bones.map((_,b)=>mean(R[b*2],R[b*2+1])),Tt=I.bones.map((_,b)=>mean(R[b*2+1],R[b*2+2]));
 const c={bones:I.bones,par:I.par,J,T:Tt,morphs:I.morphs},parts={},MO=mimik(B);
 // Koerper: verdeckte Dreiecke weglassen
 const vi=A('body.vi'),nb=vi.length,bp=new Float32Array(nb*3);for(let i=0;i<nb;i++)for(let q=0;q<3;q++)bp[i*3+q]=v[vi[i]*3+q];
 const bt=A('body.t'),hide=new Uint8Array(bt.length/3);for(const[k]of kl){const h=KB(`k.${k}.hide`);for(let i=0;i<hide.length;i++)if(h[i>>3]&(128>>(i&7)))hide[i]=1}
 const t2=new Uint16Array(bt.length-hide.reduce((a,b)=>a+b,0)*3);for(let i=0,j=0;i<hide.length;i++)if(!hide[i]){t2[j++]=bt[i*3];t2[j++]=bt[i*3+1];t2[j++]=bt[i*3+2]}
 parts.body={p:bp,n:normals(bp,bt,vi),uv:A('body.uv'),ji:A('body.ji'),jw:A('body.jw'),t:t2,tAll:bt,mo:MO.map(m=>{const a=new Float32Array(nb*3);for(let i=0;i<nb;i++)for(let q=0;q<3;q++)a[i*3+q]=m[vi[i]*3+q];return a})};
 // Augen, Brauen, Wimpern, Haare
 const px=(key,src,Q)=>{Q=Q||(I.px[src]?{I,A}:B.R);const X=Q.A,i3=X(`px.${src}.i`),w3=X(`px.${src}.w`),o3=X(`px.${src}.o`),P=heft(v,i3,w3,o3),t=X(`px.${src}.t`),p={p:P,n:normals(P,t),uv:X(`px.${src}.uv`),ji:X(`px.${src}.ji`),jw:X(`px.${src}.jw`),t};
  if(Q.I.px[src].mo){const v2=new Float32Array(v.length);p.mo=MO.map(m=>{for(let k=0;k<v.length;k++)v2[k]=v[k]+m[k];const Q=heft(v2,i3,w3,o3);for(let k=0;k<Q.length;k++)Q[k]-=P[k];return Q})}parts[key]=p};
 px('eyes','eyes');px('brows',d.brauen||'brow1');px('lash','lash');if(HS)px('hair',d.haare,HS);
 // Koerper-UV fuer jeden Stoffpunkt: Blut, Schmutz und Risse aus der Wundenschicht liegen genau ueber der Haut
 const TM=new Map(),buv=A('body.uv');for(let i=0;i<bt.length/3;i++)TM.set(vi[bt[i*3]]*268435456+vi[bt[i*3+1]]*16384+vi[bt[i*3+2]],i);
 for(const[k,o]of kl){const P=KP[k],t=KB(`k.${k}.t`),I3=KB(`k.${k}.i`),W3=KB(`k.${k}.w`),n=I3.length/3,bu=new Float32Array(n*2);
  for(let i=0;i<n;i++){const tr=TM.get(I3[i*3]*268435456+I3[i*3+1]*16384+I3[i*3+2]);if(tr===undefined)continue;for(let c=0;c<3;c++){const m=bt[tr*3+c];bu[i*2]+=W3[i*3+c]*buv[m*2];bu[i*2+1]+=W3[i*3+c]*buv[m*2+1]}}
  parts[k]={p:P,n:normals(P,t),uv:KB(`k.${k}.uv`),aux:KB(`k.${k}.aux`),ji:KB(`k.${k}.ji`),jw:KB(`k.${k}.jw`),t,buv:bu,kind:k,c:hex(o.c),c2:hex(o.c2||o.c)}}
 const f=await Figur.make(c,parts,{skin:d.sex=='f'?'frau':'mann'+(d.bart??1),eye:d.augen||'eye1',brow:d.brauen||'brow1',hair:!!HS,hairTex:'haar_'+d.haare,hairc:hex(d.hairc||'#3a2a20'),tone:WAHL.haut[d.haut??1]});
 f.d=d;f.sole=KP.schuhe?1:0;return f}
