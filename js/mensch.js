import{farbig}from'./farben.js';
import{schoen}from'./gesicht.js';
// Mensch: setzt aus dem Baukasten einen Kaempfer nach Wunsch zusammen (Koerper, Gesicht, Haut, Haare, Kleidung)
import{Figur,pack}from'./figur.js';
import{wackel}from'./feder.js';import{rand,abstand,schneide,glaette,wulst,kordel,glattGew,schritt}from'./kante.js';import{kapuzeAuf}from'./kapuze.js';import{NEUE,istNeu,frisur}from'./frisur.js';
import{glatt,koerperNormalen,Gitter,anpassen,schicht,koerperGewichte,haarAuflegen,bundHoch,saum,aufHaut,traeger,anlegen,randGlatt}from'./passform.js';import{neu,werkstatt,naehen,normalen,guertel,rock}from'./schneider.js';import{schuhe,handschuhe,SOHLE}from'./zubehoer.js';
const ARR={float32:Float32Array,int8:Int8Array,uint8:Uint8Array,uint16:Uint16Array};
let BK=null;
const AC=(I,B)=>n=>{const[o,l,t]=I.a[n];return new ARR[t](B,o,l)};
export async function baukasten(){if(!BK)BK=Promise.all([pack('mensch'),pack('kleider'),pack('brauen')]).then(([[i,b],[k,kb],[r,rb]])=>({I:i,A:AC(i,b),K:k.k,B:AC(k,kb),R:{I:r,A:AC(r,rb)}}));return BK}
// Frisuren erst laden, wenn sie gebraucht werden
const HC={};const haar=n=>HC[n]||(HC[n]=pack('haar_'+n).then(([i,b])=>({I:i,A:AC(i,b)})).catch(e=>{delete HC[n];throw e}));

// Auswahl im Editor
const ORD=['bandage','handschuh','schuhe','bh','bikini','slip','tanga','leggings','fshort','boxer','mma','jogger','jeans','gihose','bhband','bband','tank','shirt','hoodie','leder','gijacke','guertel','gende','kapuze','kragen'],SOLO=['gende','kapuze','kragen'],EIGEN=['gende','kapuze','kragen'];
export const WAHL={
 unten:[['boxer','Boxershorts'],['mma','MMA-Shorts'],['muay','Muay-Thai-Shorts'],['bball','Basketball-Shorts'],['jogger','Jogginghose'],['cargo','Cargohose'],['jeans','Jeans'],['gihose','Kampfsporthose'],['leggings','Leggings / Kompression']],
 oben:[['','Nichts'],['bh','Sport-BH'],['tank','Tanktop'],['stringer','Muskelshirt'],['shirt','T-Shirt'],['langarm','Langarm-Shirt'],['crop','Crop-Top'],['tjacke','Trainingsjacke'],['tjacke_o','Trainingsjacke offen'],['hoodie','Hoodie'],['leder','Lederjacke'],['weste','Lederweste'],['gijacke','Kampfsportjacke'],['robe','Box-Robe']],
 haende:[['','Nichts'],['bandage','Bandagen'],['handschuh','Handschuhe']],
 fuesse:[['','Barfuß'],['schuhe','Schuhe']],
 haare:[['','Glatze'],['short02','Kurz'],['short01','Kurz glatt'],['short03','Scheitel (1940er)'],['short04','Strubbelig'],['messy','Wuschelig'],['stufen','Stufen'],['afro','Afro'],['bob1','Bob'],['bob2','Bob glatt'],['bobpony','Bob mit Pony'],['bobrund','Bob rund'],['lang','Lang'],['zopf','Pferdeschwanz'],['flecht','Zopf'],...NEUE],
 brauen:[['brow1','Schmal'],['brow2','Kräftig'],['brow3','Gerade'],['brow4','Bogen'],['brow5','Dicht'],['brow6','Fein'],['brow7','Buschig'],['brow8','Hoch']],
 augen:[['eye1','Blau'],['eye5','Hellblau'],['eye3','Grün'],['eye4','Grau'],['eye6','Hellbraun'],['eye2','Braun']],
 bart:[[0,'Glatt'],[1,'Stoppeln'],[9,'Drei-Tage'],[3,'Kurzer Vollbart'],[2,'Vollbart'],[4,'Langer Bart'],[5,'Rundbart'],[6,'Kinnbart'],[7,'Schnurrbart'],[8,'Koteletten']],
 haut:[[1.1,1.07,1.05],[1,1,1],[.86,.76,.66],[.66,.52,.41],[.46,.33,.25],[.3,.21,.16]]};
// Körpergröße: Regler 0..1 <-> Meter (gemessen: Mitte 1,74 m Mann / 1,61 m Frau), erlaubt nur 1,60 m bis 2,00 m
const HM={m:1.743,f:1.613};
export const meter=(sx,x)=>HM[sx=='f'?'f':'m']+(x<.5?(x-.5)*.734:(x-.5)*1.452);
export const hoehe=(sx,m)=>{const b=HM[sx=='f'?'f':'m'];return m<b?.5+(m-b)/.734:.5+(m-b)/1.452};
// Punkte ohne die Ärmel: hängende Arme würden den Gürtel nach außen ziehen
const ohneArm=(P,ix)=>{const A=new Set(['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r'].map(n=>ix[n])),r=[];for(let i=0;i<P.p.length/3;i++){let w=0;for(let k=0;k<4;k++)if(A.has(P.ji[i*4+k]))w+=P.jw[i*4+k];if(w<40)r.push(P.p[i*3],P.p[i*3+1],P.p[i*3+2])}return r};
export const SPIELER={name:'Du',sex:'m',muscle:.83,weight:.47,height:.56,cup:.5,face:0,haut:1,bart:1,haare:'short02',hairc:'#4a3426',brauen:'brow1',augen:'eye1',
 unten:{t:'boxer',c:'#1c2a44',c2:'#cfc8b8'},oben:{t:'',c:'#d8d2c4',c2:'#202020'},haende:{t:'bandage',c:'#ded6c6',c2:'#202020'},fuesse:{t:'',c:'#202020',c2:'#e8e4dc'},tat:{}};
export const AMBOSS={name:'Amboss',sex:'m',muscle:.95,weight:.66,height:.6,cup:.5,face:1,haut:4,bart:2,haare:'',hairc:'#15100e',brauen:'brow2',augen:'eye2',
 unten:{t:'boxer',c:'#7d1512',c2:'#14110f'},oben:{t:'',c:'#202020',c2:'#202020'},haende:{t:'bandage',c:'#96201e',c2:'#202020'},fuesse:{t:'',c:'#202020',c2:'#e8e4dc'},tat:{}};
// Passform je Teil: s = Anteil des Abstands aus dem Baukasten, min = kleinster Abstand (m), it = wie oft spannen (0 = Form bleibt, z.B. Schuhe)
const FIT={boxer:{s:.40,min:.003,it:12},mma:{s:.35,min:.003,it:10,taut:1},jogger:{s:.38,min:.003,it:12},jeans:{s:.42,min:.003,it:14},gihose:{s:.48,min:.004,it:12},
 bh:{s:.5,min:.0015,it:12,taut:1},tank:{s:.7,min:.002,it:10,taut:1,drape:1.6},shirt:{s:.85,min:.003,it:12,drape:1.2},hoodie:{s:.9,min:.004,it:12,drape:1.1},leder:{s:.9,min:.004,it:10,drape:1.1},gijacke:{s:.9,min:.004,it:12,drape:1.2},
 bikini:{s:.5,min:.0015,it:8,taut:1},leggings:{s:.08,min:.0012,it:14,taut:1},fshort:{s:.08,min:.0012,it:14,taut:1},slip:{s:.5,min:.002,it:0},tanga:{s:.5,min:.002,it:0},
 muay:{s:.52,min:.004,it:10},bball:{s:.48,min:.004,it:10},cargo:{s:.45,min:.004,it:12},
 stringer:{s:.7,min:.002,it:10,taut:1,drape:1.6},langarm:{s:.5,min:.002,it:12,taut:1},crop:{s:.7,min:.0025,it:12},tjacke:{s:.9,min:.004,it:10,drape:1.1},tjacke_o:{s:.9,min:.004,it:10,drape:1.1},weste:{s:.9,min:.004,it:10,drape:1.1},robe:{s:.9,min:.004,it:12,drape:1.2}},
 OBEN=['bh','tank','shirt','hoodie','leder','gijacke','bikini'],HOSE=['jogger','jeans','gihose','leggings','cargo'],
 // Leggings nutzen die Form der Jogginghose, nur eng (Hautschnitt)
 GEO={leggings:'jogger',fshort:'jogger',muay:'mma',bball:'jogger',cargo:'jogger',stringer:'tank',langarm:'hoodie',crop:'shirt',tjacke:'leder',tjacke_o:'leder',weste:'leder',robe:'hoodie'},gk=k=>GEO[k]||k,
 // Material (Aussehen im Stoff-Shader) der neuen Teile
 KIND={muay:'mma',bball:'boxer',cargo:'gihose',stringer:'tank',langarm:'shirt',crop:'shirt',tjacke:'tjacke',tjacke_o:'tjacke',weste:'leder',robe:'shirt'},
 // Frauen eng und körperbetont, Männer lockerer
 ENG=['jeans','jogger','tank','shirt','mma'];
// neue Punkte (z. B. Träger) an ein Teil hängen: Position neu, alles andere vom nächsten alten Punkt kopiert
const sms=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// Teile ohne Kantenpflege (Schuhe, Hände, Gürtel, Bänder) und Abstand, ab dem die Haut unter dem Stoff weg darf
// Krägen: t Art, h Höhe am Hals, l Länge (Rundbund), w Breite (Revers), v = V-Ausschnitt reicht tiefer, d Dicke
const KRAGEN={shirt:{t:'rund',h:.03,l:.016},langarm:{t:'rund',h:.03,l:.016},crop:{t:'rund',h:.03,l:.016},tjacke:{t:'steh',h:.05},tjacke_o:{t:'steh',h:.05},leder:{t:'steh',h:.032,d:.004,g:.008},weste:{t:'steh',h:.032,d:.004,g:.008},gijacke:{t:'revers',w:.05,v:.3},robe:{t:'revers',w:.035,v:.24}},
 sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul3=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm3=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
// alle Hosen-Punkte (für den Mantel darüber)
const unter=(KP,kl)=>{const L=[];for(const[k]of kl)if(HOSE.includes(k)||['boxer','mma','muay','bball','fshort'].includes(k))L.push(KP[k]);if(!L.length)return null;const n=L.reduce((a,b)=>a+b.length,0),P=new Float32Array(n);let o=0;for(const x of L){P.set(x,o);o+=x.length}return new Gitter(P,n/3,.03)};
const OBEN_N=k=>WAHL.oben.some(x=>x[0]==k);
const SHORTS=['boxer','mma','muay','bball','fshort'];
const ROH=['schuhe','bandage','handschuh','guertel','gende','kapuze','kragen','bhband','bband'],TRIM=.012,TRIMM=['shirt','hoodie','leder','gijacke'];
// Kanten: Saum (weg) weglassen, Schnitte (cut) genau an einer weichen Linie schneiden, Rand glätten (keine Treppen), Stoffdicke dran
// Haare: einzelne abstehende Strähnen (dünne Linien) weg: Dreiecke weit weg vom Kopf, oben am Kopf (lange Haare bleiben)
function abstehend(h,v,yN,gr){const P=h.p,t=h.t,G=new Gitter(v,13380,.03),tmp=[],q=[];
 for(let i=0;i<t.length;i+=3){let x=0,y=0,z=0;for(let c=0;c<3;c++){x+=P[t[i+c]*3]/3;y+=P[t[i+c]*3+1]/3;z+=P[t[i+c]*3+2]/3}
  if(y>yN+.04){G.um(x,y,z,.06,tmp);let bd=1;for(const j of tmp){const e=Math.hypot(v[j*3]-x,v[j*3+1]-y,v[j*3+2]-z);if(e<bd)bd=e}if(bd>gr)continue}
  q.push(t[i],t[i+1],t[i+2])}
 return new t.constructor(q)}
// Kopfhaut: Hautpunkte am Kopf, über denen Haare liegen (0..1), für die Haarfarbe auf der Haut
function kopfhaut(v,vi,nb,hp,yN,H){const G=new Gitter(hp,hp.length/3,.03),tmp=[],r=new Float32Array(nb);
 for(let i=0;i<nb;i++){const q=vi[i],x=v[q*3],y=v[q*3+1],z=v[q*3+2];if(y<yN+.05||(y<H[1]+.1&&z>H[2]-.01))continue;G.um(x,y,z,.04,tmp);let bd=1;for(const j of tmp){const d=Math.hypot(hp[j*3]-x,hp[j*3+1]-y,hp[j*3+2]-z);if(d<bd)bd=d}
  r[i]=(1-sms(.012,.03,bd))*sms(yN+.05,yN+.09,y)}
 return r}
function kante(pt,o){const{n,I3,W3,v,NB,gy,COV}=o,m=pt.p.length/3,src=[];for(let i=0;i<m;i++)src.push(i<n?i:o.src?o.src[i-n]:-1);
 const fld=fn=>{const N=pt.p.length/3,f=new Float32Array(N);for(let i=0;i<N;i++)f[i]=fn(i);return f};
 // Innere Saum-Reihe (Wand aus kleider.py) weg, sonst klemmt die Kante zwischen Stoff und Haut
 if(o.wand){const B=new Uint8Array(m);for(const e of rand(pt.t,m)){B[e[0]]=1;B[e[1]]=1}const t=pt.t,q=[];for(let j=0;j<t.length;j+=3)if(!(B[t[j]]||B[t[j+1]]||B[t[j+2]]))q.push(t[j],t[j+1],t[j+2]);pt={...pt,t:new Uint32Array(q)}}
 let unten=new Uint8Array(m);if(o.weg&&o.weg.d){// Saum: an der echten Höhe (vor dem Zusammenschieben) sauber schneiden
  const d=o.weg.d,c0=pt.p.length/3;pt=schneide(pt,src,fld(i=>i<d.length?d[i]+.015:1));const u2=new Uint8Array(pt.p.length/3);for(let i=c0;i<u2.length;i++)u2[i]=1;unten=u2}else if(o.weg){const w=o.weg,t=pt.t,q=[];for(let j=0;j<t.length;j+=3)if(!(w[t[j]]&&w[t[j+1]]&&w[t[j+2]]))q.push(t[j],t[j+1],t[j+2]);else for(let c=0;c<3;c++)unten[t[j+c]]=1;pt={...pt,t:new Uint32Array(q)}}
 // Oberteile mit Ärmeln: Halsloch folgt dem groben Körpernetz (Treppe). Rand erst glätten, dann TRIM daneben sauber schneiden
 if(TRIMM.includes(gk(o.k))){const Q=new Float32Array(pt.p),R=rand(pt.t,m);glaette(Q,pt.t,25,.5);const d=abstand(pt.p,R,m,null,Q);pt=schneide(pt,src,fld(i=>i<m?d[i]-TRIM:1))}
 if(o.cut){const c=new Float32Array(13380),c2=new Float32Array(13380),{bt,vi}=o;for(let q=0;q<13380;q++)c[q]=o.cut[q];
  // Schnitt weich machen (Nachbarn mitteln), dann bei 0.5 schneiden: glatte Linie statt Treppe
  for(let it=0;it<3;it++){c2.fill(0);const cn=new Float32Array(13380);for(let i=0;i<bt.length;i+=3)for(let a=0;a<3;a++){const p=vi[bt[i+a]];for(let b=0;b<3;b++){c2[p]+=c[vi[bt[i+b]]];cn[p]++}}for(let q=0;q<13380;q++)if(cn[q])c[q]=c2[q]/cn[q]}
  const c0=pt.p.length/3;pt=schneide(pt,src,fld(i=>{const s=src[i];if(s<0)return 1;let x=0;for(let a=0;a<3;a++)x+=W3[s*3+a]*c[I3[s*3+a]];return .5-x}));o.offen=[c0,pt.p.length/3]}
 glaette(pt.p,pt.t,20,.5);
 // Abstand zum neuen Rand: Bänder im Stoff (aux) und Haut-Deckung
 const N=pt.p.length/3,R=rand(pt.t,N),ax=pt.aux,top=e=>!unten[e[0]]&&ax[e[0]*2]<=ax[e[0]*2+1],dT=abstand(pt.p,R,N,top),dE=abstand(pt.p,R,N,e=>!top(e)),dA=new Float32Array(N);
 for(let i=0;i<N;i++){ax[i*2]=Math.min(dT[i],ax[i*2]);ax[i*2+1]=Math.min(dE[i],ax[i*2+1]);dA[i]=Math.min(dT[i],dE[i])}
 // nächste Hautstelle (wo der Stoff jetzt liegt): Richtung von der Haut weg und Luft bis zur Haut
 const tmp=[],nah=i=>{const x=pt.p[i*3],y=pt.p[i*3+1],z=pt.p[i*3+2];o.GB.um(x,y,z,.08,tmp);let b=-1,bd=1e9;for(const j of tmp){const dx=v[j*3]-x,dy=v[j*3+1]-y,dz=v[j*3+2]-z,e=dx*dx+dy*dy+dz*dz;if(e<bd){bd=e;b=j}}return b};
 const nrm=i=>{const q=nah(i);return q<0?[0,1,0]:[NB[q*3],NB[q*3+1],NB[q*3+2]]},luft=i=>{const q=nah(i);if(q<0)return .01;let d=0;for(let c=0;c<3;c++)d+=(pt.p[i*3+c]-v[q*3+c])*NB[q*3+c];return Math.max(0,d)};
 // Hosenbund: Stoff am oberen Rand glätten (keine Rüschen), danach nicht in die Haut
 if(o.bund){const P=pt.p,n2=new Map,T=pt.t;for(let k=0;k<T.length;k+=3)for(let c=0;c<3;c++){const a=T[k+c];if(ax[a*2]>.05)continue;let L=n2.get(a);if(!L)n2.set(a,L=new Set);L.add(T[k+(c+1)%3]);L.add(T[k+(c+2)%3])}
  const rd=new Set(rand(T,P.length/3).flatMap(e=>[e[0],e[1]]));
  for(let it=0;it<8;it++){const Q=new Float32Array(P);for(const[a,L]of n2){if(rd.has(a))continue;const w=.5*(1-ax[a*2]/.05);for(let c=0;c<3;c++){let m=0;for(const b of L)m+=P[b*3+c];Q[a*3+c]=P[a*3+c]*(1-w)+m/L.size*w}}P.set(Q)}
  for(const a of n2.keys()){const q=nah(a);if(q<0)continue;let d=0;for(let c=0;c<3;c++)d+=(P[a*3+c]-v[q*3+c])*NB[q*3+c];if(d<.0025)for(let c=0;c<3;c++)P[a*3+c]+=NB[q*3+c]*(.0025-d)}}
 // Haut-Deckung: Abstand zum Rand minus Sicherheit (lockerer Stoff: man sieht tiefer hinein)
 const dk=new Float32Array(N);for(let i=0;i<N;i++)dk[i]=dA[i]-(.008+3*Math.min(luft(i),.009));COV.push({p:new Float32Array(pt.p.subarray(0,N*3)),d:dk,G:new Gitter(pt.p,N,.03)});
 // Querschnitt je Randpunkt: Wulst (Stoffdicke) oder Kragen. Hals-Achse aus dem Skelett
 const J=o.J,X=o.ixb,A0=J[X.neck_01],A1=J[X.head],ax_=norm3(sub3(A1,A0)),art=KRAGEN[o.k],Y3=J[X.spine_03][1],tmp2=[];
 // Punkt auf die Haut legen: an die Ebene der nächsten Hautstelle, Abstand off
 const tmp3=[],auf=(x,off)=>{o.GB.um(x[0],x[1],x[2],.06,tmp3);let b=-1,bd=1e9;for(const j of tmp3){const e=(v[j*3]-x[0])**2+(v[j*3+1]-x[1])**2+(v[j*3+2]-x[2])**2;if(e<bd){bd=e;b=j}}if(b<0)return x;const n=[NB[b*3],NB[b*3+1],NB[b*3+2]],t=(x[0]-v[b*3])*n[0]+(x[1]-v[b*3+1])*n[1]+(x[2]-v[b*3+2])*n[2];return add3(x,mul3(n,off-t))};
 const halsR=(C,d)=>{for(let r=.03;r<.11;r+=.004){const x=C[0]+d[0]*r,y=C[1]+d[1]*r,z=C[2]+d[2]*r;o.GB.um(x,y,z,.009,tmp2);if(!tmp2.length)return r}return .11};
 // Kragen-Anteil je Randpunkt (weich entlang des Randes, damit Übergänge rund sind)
 const Nn=pt.p.length/3,RR=rand(pt.t,Nn),kw=new Float32Array(Nn),nb2=new Map;for(const[a,b]of RR){(nb2.get(a)||nb2.set(a,[]).get(a)).push(b);(nb2.get(b)||nb2.set(b,[]).get(b)).push(a)}
 const istOffen=q=>o.offen&&q>=o.offen[0]&&q<o.offen[1];
 if(art)for(const q of nb2.keys()){const p=[pt.p[q*3],pt.p[q*3+1],pt.p[q*3+2]],h=Math.hypot(p[0]-A0[0],p[2]-A0[2]);
  const hals=p[1]>Y3-(art.v||.03)&&h<(art.v?.2:.15)&&(art.v||ax[q*2]<=ax[q*2+1]);kw[q]=hals?1:istOffen(q)&&p[1]>Y3-.02?1:0}
 for(let it=0;it<3;it++){const k2=new Float32Array(kw);for(const[q,L]of nb2){let m=kw[q]*2;for(const b of L)m+=kw[b];k2[q]=m/(2+L.length)}kw.set(k2)}
 const wul=(q,p,e,N)=>{const lq=luft(q),r=Math.max(.0012,Math.min(.0035,lq*.7)),wl=-Math.max(0,(lq-.0015)/r),f=(u,w)=>(w=Math.max(w,wl),[p[0]+e[0]*r*u+N[0]*r*w,p[1]+e[1]*r*u+N[1]*r*w,p[2]+e[2]*r*u+N[2]*r*w,null]);
  if(istOffen(q)&&o.zip)return[[...f(.4,.5).slice(0,3),-1],[...f(2.2,.6).slice(0,3),-1],[...f(2.6,0).slice(0,3),-1],[...f(2.2,-.6).slice(0,3),-1],[...f(.4,-.7).slice(0,3),-1],f(-.9,-1)];
  return[f(.45,.55),f(.75,0),f(.45,-.6),f(-.9,-1),f(-.9,-1),f(-.9,-1)]};
 const kr=(q,p,e,N)=>{const t=dot3(sub3(p,A0),ax_),C=add3(A0,mul3(ax_,t));let d=sub3(p,C);d=sub3(d,mul3(ax_,dot3(d,ax_)));d=norm3(d);
  const P_=(x,au)=>[x[0],x[1],x[2],au],th=art.d||.003;
  // Revers: breites Band, nach außen umgeschlagen und auf den Stoff gelegt (links etwas höher: gekreuzt), hinten schmaler Kragen
  if(art.t=='revers'){const fr=Math.max(0,Math.min(1,(d[2]+.1)/.7)),W=art.w*(.4+.6*fr),h=.004+(p[0]>0?.002:0),g=(u,w)=>P_(add3(p,add3(mul3(e,u),mul3(N,w+u*u*1.2))),0);
   const r=[g(.0015,h*.7),g(-W*.3,h),g(-W*.75,h),g(-W,h*.8),g(-W-.002,h*.3),g(-W*.8,.001)];r.flip=1;return r}
  const H=art.h,T0=add3(A0,mul3(ax_,t+H)),rT=halsR(add3(A0,mul3(ax_,t+H)),d)+(art.g||.006),Top0=add3(T0,mul3(d,rT));
  // Rundbund: nur ein Stück Richtung Hals
  let Top=Top0;if(art.t=='rund'){const v_=sub3(Top0,p),l=Math.hypot(...v_);Top=add3(p,mul3(v_,Math.min(1,art.l/l)))}
  const L=(s,o2)=>{const b=add3(mul3(p,1-s),mul3(Top,s)),dd=norm3(add3(mul3(N,1-s),mul3(d,s)));return add3(b,mul3(dd,o2))};
  // Lederkragen: kurz stehen, oben umschlagen, außen am Stehteil herunter und leicht auf die Schultern legen
  if(art.t=='leder'){const f1=add3(Top,add3(mul3(d,th+.002),mul3(ax_,.002))),l0=luft(q),end=auf(add3(p,mul3(e,-.03)),l0+.007);
   return[P_(L(.5,th*.5),0),P_(add3(Top,mul3(d,th*.3)),0),P_(f1,0),P_(L(.5,th+.006),0),P_(auf(add3(p,mul3(e,-.012)),l0+.009),0),P_(end,0)]}
  return[P_(L(.35,th*.6),0),P_(L(.75,th*.6),0),P_(add3(Top,add3(mul3(ax_,.0015),mul3(d,th*.2))),0),P_(add3(Top,mul3(d,-th*.6)),0),P_(L(.6,-th*.6),0),P_(L(.2,-th*.8),0)]};
 // Box-Robe: Saum unten als langer Mantel bis übers Knie (fällt gerade, leicht ausgestellt)
 const PYm=J[X.pelvis][1],arm=q=>{const s_=src[q];if(s_<0)return 0;let w=0;for(let a=0;a<3;a++)w+=W3[s_*3+a]*o.AW[I3[s_*3+a]];return w},mantel=(q,p,e,N)=>{const dn=[0,-1,0],P0=J[X.pelvis],c=[p[0]-P0[0],0,p[2]-P0[2]],lc=Math.hypot(...c)||1,ou=mul3(c,1/lc),L=o.mantel;
  // Außenkante der Beine in dieser Richtung (Hose mit Luft): der Mantel fällt außen darüber
  const rs=(G,y)=>{for(let r=.4;r>.02;r-=.01){G.um(P0[0]+ou[0]*r,y,P0[2]+ou[2]*r,.03,tmp2);if(tmp2.length)return r}return 0},
   f=s=>{const y=p[1]-L*s,R=Math.max(lc+.004+.04*s*s,rs(o.GB,y)+.06,rs(o.GB,y+.05)+.06,o.GU?rs(o.GU,y)+.04:0,o.GU?rs(o.GU,y+.05)+.04:0);return[P0[0]+ou[0]*R,y,P0[2]+ou[2]*R]};const Z=null;return[[...f(.3),Z],[...f(.6),Z],[...f(.98),Z],[...add3(f(1),mul3(ou,-.002)),null],[...add3(f(.96),mul3(ou,-.007)),null],[...add3(f(.85),mul3(ou,-.007)),null]]};
 if(o.mantel){for(const q of nb2.keys())if(!(ax[q*2]<=ax[q*2+1])&&pt.p[q*3+1]<PYm+.15&&arm(q)<.3)kw[q]=-1}
 pt=wulst(pt,src,nrm,(q,p,e,N)=>{if(kw[q]<0)return mantel(q,p,e,N);const a=wul(q,p,e,N),w=kw[q];if(!art||w<.02)return a;const b=kr(q,p,e,N);return a.map((x,i)=>{const y=b[i];return[x[0]*(1-w)+y[0]*w,x[1]*(1-w)+y[1]*w,x[2]*(1-w)+y[2]*w,w>.5?y[3]:x[3]]})});
 // Hoodie: zwei Kordeln vorne am Hals
 if(o.k=='hoodie'){const M=pt.p.length/3,w=[];for(const sg of[1,-1]){let b=-1,by=-9;const yN=A0[1]-.088;for(let i=0;i<M;i++){if(src[i]<0)continue;const x=pt.p[i*3],y=pt.p[i*3+1],z=pt.p[i*3+2];if(Math.abs(x-sg*.035)<.014&&z>A0[2]&&y<yN&&y>by){by=y;b=i}}if(b<0)continue;
   const way=[],qs=[];for(let s=0;s<=10;s++){const y=by-s*.015;let c=-1,cd=1e9;for(let i=0;i<M;i++){if(src[i]<0)continue;const dx=pt.p[i*3]-(sg*.035+sg*s*.0015),dy=pt.p[i*3+1]-y,dz=pt.p[i*3+2]>A0[2]?0:1;const e=dx*dx+dy*dy+dz;if(e<cd){cd=e;c=i}}const N=nrm(c);way.push([pt.p[c*3]+N[0]*.007,y,pt.p[c*3+2]+N[2]*.007]);qs.push(c)}
   w.push({w:way,q:qs})}pt=kordel(pt,src,w)}
 return pt}
function dazu(pt,tr,n,gy){const m=tr.src.length,o={};for(const k of['uv','aux','ji','jw','buv']){const a=pt[k];if(!a){o[k]=a;continue}const s=a.length/n,b=new a.constructor((n+m)*s);b.set(a);for(let j=0;j<m;j++)for(let c=0;c<s;c++)b[(n+j)*s+c]=a[tr.src[j]*s+c];o[k]=b}
 o.jg=pt.jg.map(a=>{const b=new Float32Array(n+m);b.set(a);for(let j=0;j<m;j++)b[n+j]=a[tr.src[j]];return b});
 const p=new Float32Array((n+m)*3);p.set(pt.p);for(let j=0;j<m;j++){p[(n+j)*3]=tr.p[j*3];p[(n+j)*3+1]=tr.p[j*3+1]-gy;p[(n+j)*3+2]=tr.p[j*3+2]}o.p=p;
 const t=new Uint32Array(pt.t.length+tr.t.length);t.set(pt.t);t.set(tr.t,pt.t.length);o.t=t;return o}
const two=x=>x<.5?[1-2*x,2*x,0]:[0,2-2*x,2*x-1];
const hex=s=>parseInt(String(s).slice(1),16);
// Punkte des Koerpers fuer diesen Entwurf
function punkte(B,d){const{I,A}=B,v=new Float32Array(A('v0'));
 const add=(n,w)=>{if(Math.abs(w)<1e-4||!I.tg[n])return;const t=I.tg[n],s=t.s*w;if(t.sp){const ix=A(`tg.${n}.i`),dd=A(`tg.${n}.d`);for(let k=0;k<ix.length;k++){const j=ix[k]*3,q=k*3;v[j]+=dd[q]*s;v[j+1]+=dd[q+1]*s;v[j+2]+=dd[q+2]*s}}else{const dd=A('tg.'+n);for(let k=0;k<dd.length;k++)v[k]+=dd[k]*s}};
 const sx=d.sex=='f'?'f':'m',M=two(d.muscle),W=two(d.weight);for(let i=0;i<3;i++)for(let j=0;j<3;j++)add(`${sx}.g${i}${j}`,M[i]*W[j]);
 const fi=Math.min(d.face|0,I.faces[sx].length-1),fc=I.faces[sx][fi];for(const r in fc.race)add(`${sx}.${r}`,fc.race[r]);add(`face.${sx}${fi}`,1);
 {const hg=hoehe(sx,Math.min(2,Math.max(1.6,meter(sx,d.height??.5))));if(hg>.5)add(sx+'.hi',(hg-.5)*2);else add(sx+'.lo',(.5-hg)*2)}
 if(sx=='f'){const cu=d.cup??.5;if(cu<.5)add('f.cup0',1-2*cu);else add('f.cup1',2*cu-1)}
 const kb=d.b||{};for(const k of I.body||[]){const x=((kb[k]??.5)-.5)*2;if(x>0)add(`b.${k}.up`,x);else if(x<0)add(`b.${k}.dn`,-x)}
 kiefer(B,v,d.g||{});if(sx=='f')weich(B,v);return v}
// Kiefer und Kinn: weiche Verformung rund um den Unterkiefer (Brauen, Augen, Haare hängen an der Haut und gehen mit)
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function kiefer(B,v,g){const kb=((g.kiefer??.5)-.5)*2,kn=((g.kinn??.5)-.5)*2;if(Math.abs(kb)<.01&&Math.abs(kn)<.01)return;const{I,A}=B,R=I.rig,ri=A('rig.i'),b=I.bones.indexOf('head');
 let hy=0,hz=0;const n=R[b*2+1]-R[b*2];for(let k=R[b*2];k<R[b*2+1];k++){hy+=v[ri[k]*3+1];hz+=v[ri[k]*3+2]}hy/=n;hz/=n;
 for(let i=0;i<v.length;i+=3){const r=v[i+1]-hy,z=v[i+2]-hz;if(r<-.11||r>.01||z<0)continue;const x=v[i];if(Math.abs(x)>.1)continue;
  const wy=sm(-.105,-.075,r)*(1-sm(-.035,.005,r)),wz=sm(.01,.08,z);
  v[i]+=x*kb*.13*wy*wz; // breiter/schmaler Unterkiefer
  const wc=wy*sm(.1,.145,z)*(1-sm(.025,.06,Math.abs(x)));v[i+1]-=kn*.006*wc;v[i+2]+=kn*.004*wc}} // Kinn länger/kürzer
// Frauen: weicheres Gesicht (schmalerer Unterkiefer, kleineres Kinn, schlankerer Hals, Wangenknochen etwas höher und voller)
function weich(B,v){const{I,A}=B,R=I.rig,ri=A('rig.i'),mitte=n=>{const b=I.bones.indexOf(n),c=[0,0,0];for(let k=R[b*2];k<R[b*2+1];k++)for(let j=0;j<3;j++)c[j]+=v[ri[k]*3+j];const m=R[b*2+1]-R[b*2];return c.map(x=>x/m)},K=mitte('head'),H=mitte('neck_01'),N=v.length;
 for(let i=0;i<N;i+=3){const x=v[i],y=v[i+1],ax=Math.abs(x),r=y-K[1],z=v[i+2]-K[2];
  if(ax<.11&&r>-.12&&r<.09){const vorn=sm(.0,.06,z);
   const jw=sm(-.11,-.075,r)*(1-sm(-.03,.005,r))*sm(-.01,.05,z);v[i]-=x*.045*jw; // Unterkiefer
   const kw=sm(-.11,-.085,r)*(1-sm(-.055,-.035,r))*sm(.09,.13,z)*(1-sm(.02,.055,ax));v[i+1]+=.0035*kw;v[i+2]-=.003*kw; // Kinn
   const wk=Math.exp(-(((ax-.05)/.022)**2)-(((r+.035)/.028)**2))*vorn;v[i+2]+=.0042*wk;v[i]+=Math.sign(x)*.003*wk; // vollere Wangen
   const br=Math.exp(-(((r-.052)/.014)**2))*sm(.06,.1,z)*(1-sm(.055,.075,ax));v[i+2]-=.0025*br} // flachere Brauenwulst
  // Hals schlanker: zwischen Halsansatz und Kiefer zur Halsachse ziehen
  const u=(y-H[1])/Math.max(.05,K[1]-.06-H[1]),hw=sm(-.2,.25,u)*(1-sm(.75,1.15,u))*(1-sm(.075,.1,ax));
  if(hw>0){const az=H[2]+(K[2]-H[2])*Math.min(1,Math.max(0,u));v[i]-=x*.11*hw;v[i+2]-=(v[i+2]-az)*.06*hw}}}
// Mimik als Verschiebung je Punkt (einmal)
// Blinzeln je Auge getrennt (ein Auge kann zuschwellen)
const MOL=B=>B.I.morphs.flatMap(n=>n=='blink'?['blink_l','blink_r']:[n]);
let MOC=null;const mimik=B=>MOC||(MOC=MOL(B).map(nn=>{const n=nn.replace(/_[lr]$/,''),se=/_l$/.test(nn)?1:/_r$/.test(nn)?-1:0,v0=B.A('v0'),t=B.I.tg['mo.'+n],a=new Float32Array(B.I.NU*3),ix=B.A(`tg.mo.${n}.i`),dd=B.A(`tg.mo.${n}.d`);for(let k=0;k<ix.length;k++){if(se&&v0[ix[k]*3]*se<0)continue;for(let c=0;c<3;c++)a[ix[k]*3+c]=dd[k*3+c]*t.s}return a}));
// Teil an den Koerper heften: Gewichte auf Dreieck + fester Abstand
function heft(v,I3,W3,O,dy=0){const n=I3.length/3,P=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++){const q=i*3;P[q+c]=W3[q]*v[I3[q]*3+c]+W3[q+1]*v[I3[q+1]*3+c]+W3[q+2]*v[I3[q+2]*3+c]+O[q+c]-(c==1?dy:0)}return P}
// glatte Normalen; Punkte an gleicher Stelle teilen sich eine Normale
function normals(P,t,key){const n=P.length/3,G=key||weld(P),m=Math.max(...G)+1,acc=new Float32Array(m*3);
 for(let k=0;k<t.length;k+=3){const a=t[k]*3,b=t[k+1]*3,c=t[k+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;for(const i of[t[k],t[k+1],t[k+2]]){const g=G[i]*3;acc[g]+=nx;acc[g+1]+=ny;acc[g+2]+=nz}}
 const N=new Float32Array(n*3);for(let i=0;i<n;i++){const g=G[i]*3,l=Math.hypot(acc[g],acc[g+1],acc[g+2])||1;N[i*3]=acc[g]/l;N[i*3+1]=acc[g+1]/l;N[i*3+2]=acc[g+2]/l}return N}
function weld(P){const M=new Map,G=new Int32Array(P.length/3);for(let i=0;i<G.length;i++){const k=Math.round(P[i*3]*2e4)+','+Math.round(P[i*3+1]*2e4)+','+Math.round(P[i*3+2]*2e4);let g=M.get(k);if(g===undefined){g=M.size;M.set(k,g)}G[i]=g}return G}

// Hoodie: Kapuze ist immer auf, Haare werden dann nicht gebaut (nichts sticht durch)
export async function bau(d0){const d={...d0};for(const s of['unten','oben','haende','fuesse'])d[s]=farbig(d[s]);
 const HOOD=!!(d.oben&&d.oben.t=='hoodie'),HN=HOOD&&d.haare?'buzz':d.haare,NH=HN&&istNeu(HN),HS=d.haare&&!HOOD&&!NH?await haar(d.haare).catch(()=>null):null,B=await baukasten(),{I,A}=B,K=B.K,KB=B.B,v=punkte(B,d),NU=I.NU;
 // Kleidung waehlen
 // Bikini, Slip und Tanga gibt es nicht mehr: alte Spielstände bekommen Sport-BH bzw. Shorts
 const ALT={bikini:'bh',slip:d.sex=='f'?'mma':'boxer',tanga:d.sex=='f'?'mma':'boxer'};
 const kl=[];for(const s of['unten','oben','haende','fuesse']){let o=d[s];if(o&&ALT[o.t])o={...o,t:ALT[o.t]};if(s=='oben'&&d.sex=='f'&&!(o&&o.t&&WAHL.oben.some(x=>x[0]==o.t)))o={...o,t:'bh'};if(s=='unten'&&!(o&&o.t))o={c:'#202020',...o,t:'boxer'};if(o&&o.t){kl.push([o.t=='boxer'&&d.sex=='f'?'fshort':o.t,o]);if(d.sex=='f'&&['gijacke','robe','tank','stringer','tjacke_o','weste'].includes(o.t)){const c=['tank','stringer'].includes(o.t)?o.c:'#1b1b1d';kl.push(['bh',{c,c2:c}])}// Kämpferin: unter offenen und weit geschnittenen Teilen immer Sport-BH
if(o.t=='gijacke'||o.t=='robe')kl.push(['guertel',{c:o.c2,c2:o.c2}],['gende',{c:o.c2,c2:o.c2}]);if(o.t=='bh')kl.push(['bhband',o]);if(o.t=='bikini')kl.push(['bband',o])}}
 // Neue Kleidung (js/schneider.js): alles außer Schuhen, Bandagen und Handschuhen; die alten Schnittmuster dafür werden nicht mehr benutzt
 const ZU={};for(const z of['schuhe','handschuh']){const i=kl.findIndex(([k])=>k==z);if(i>=0){ZU[z]=kl[i][1];kl.splice(i,1)}}
 const NL=kl.filter(([k])=>neu(k)),GU=kl.find(([k])=>k=='gende');for(let i=kl.length-1;i>=0;i--)if(neu(kl[i][0])||['guertel','bhband'].includes(kl[i][0]))kl.splice(i,1);NL.sort((a,b)=>(OBEN_N(a[0])?1:0)-(OBEN_N(b[0])?1:0)||(a[0]=='bh'?-1:b[0]=='bh'?1:0));
 // Boden: tiefster Punkt der Fuesse (mit Schuhen deren Sohle)
 let gy=1e9;for(let i=0;i<13380;i++)gy=Math.min(gy,v[i*3+1]);
 // Passform: Stoff liegt ueber der Haut und ueber inneren Schichten (nichts sticht durch), spannt sich ueber Mulden
 kl.sort((a,b)=>ORD.indexOf(gk(a[0]))-ORD.indexOf(gk(b[0])));
 // Becken- und Knöchelhöhe aus dem Skelett (für Hosenbund und Saum)
 const gm=b=>{const R=I.rig,ri=A('rig.i');let y=0;for(let k=R[b*2];k<R[b*2+1];k++)y+=v[ri[k]*3+1];return y/(R[b*2+1]-R[b*2])},BU={},TR={},SY={},WG={},PY=gm(0),FY=gm(I.bones.indexOf('foot_l'))+.035,
  // Schritt: tiefster Körperpunkt in der Mitte zwischen den Beinen (kurze Hosen dürfen nicht darüber enden)
  CR=(()=>{let m=9;for(let i=0;i<13380;i++)if(Math.abs(v[i*3])<.012&&v[i*3+1]>PY-.35&&v[i*3+1]<PY)m=Math.min(m,v[i*3+1]);return m})();const shell=new Float32Array(13380),KP={},vi=A('body.vi'),bt=A('body.t'),NB=koerperNormalen(v,bt,vi,13380),VS=glatt(v,bt,vi,13380),KK={v,N:NB,vs:VS,NS:koerperNormalen(VS,bt,vi,13380)},G=new Gitter(v,13380);
 const AW=new Float32Array(13380);{const ji=A('body.ji'),jw=A('body.jw'),S=jw instanceof Uint8Array?255:jw instanceof Uint16Array?65535:1,ab=['upperarm_l','lowerarm_l','hand_l','upperarm_r','lowerarm_r','hand_r'].map(n=>I.bones.indexOf(n));for(let i=0;i<vi.length;i++){let w=0;for(let c=0;c<4;c++)if(ab.includes(ji[i*4+c]))w+=jw[i*4+c]/S;AW[vi[i]]=Math.max(AW[vi[i]],w)}}
 // Schnitte: welche Hautstellen ein Teil NICHT bedeckt (Stoff dort weg, Haut sichtbar)
 const AY=gm(I.bones.indexOf('upperarm_l'))-.03,KN=gm(I.bones.indexOf('calf_l')),CUT={
  stringer:q=>v[q*3+1]>PY+.22&&v[q*3+1]<AY&&Math.abs(NB[q*3])>.72&&Math.abs(v[q*3])>.075&&AW[q]<.3,
  tjacke_o:q=>NB[q*3+2]>.2&&Math.abs(v[q*3])<.045&&v[q*3+1]>PY-.03,
  weste:q=>AW[q]>.45,
  // Box-Robe: V-Ausschnitt vorne (Mantel aus der Hoodie-Form, ohne Kapuze)
  robe:q=>NB[q*3+2]>.25&&v[q*3+1]>PY+.15&&Math.abs(v[q*3])<.012+(v[q*3+1]-PY-.15)*.32&&AW[q]<.3},CB={},CW={};
 for(const[k]of kl){const f=FIT[k]||FIT[gk(k)]||{s:1,min:.0015,it:0},o={...f},g=gk(k);
  // Oberteile der Frau: eng, aber der Stoff spannt sich über den Busen (keine einzeln umwickelten Brüste)
  if(d.sex=='f'){if(HOSE.includes(k)||['mma','boxer','muay','bball'].includes(k))o.s*=k=='leggings'?1:.55;else if(OBEN.includes(gk(k)))o.s*=.7;if(ENG.includes(k)&&!OBEN.includes(k))o.taut=1}
  else if(f.it){o.s=Math.min(1.3,o.s*(HOSE.includes(k)||SHORTS.includes(k)?1:1.25));if(o.drape)o.drape*=1.2;o.min*=1.3}
  const{P}=anpassen(KK,G,shell,KB(`k.${g}.i`),KB(`k.${g}.w`),KB(`k.${g}.o`),KB(`k.${g}.t`),KB(`k.${g}.aux`),o);if(HOSE.includes(k)){BU[k]=bundHoch(KK,G,P,PY,k=='leggings'?PY+.17:null,true,d.sex=='f'?.004:.006,KB(`k.${g}.t`));saum(KK,G,P,FY)}else if(k=='fshort'){BU[k]=bundHoch(KK,G,P,PY,null,true,.002,KB(`k.${g}.t`));{const y0=Math.max(PY-.06,CR+.03),yi=CR-.008;SY[k]=(x,z)=>yi+(y0-yi)*sms(.035,.1,Math.abs(x))}WG[k]=saum(KK,G,P,SY[k],.012);{const t0=KB(`k.${g}.t`),w=WG[k],q=[];for(let j=0;j<t0.length;j+=3)if(!(w[t0[j]]&&w[t0[j+1]]&&w[t0[j+2]]))q.push(t0[j],t0[j+1],t0[j+2]);anlegen(KK,G,P,q,.0022,SY[k],PY-.01)}}else if(k=='bball'){BU[k]=bundHoch(KK,G,P,PY,null,true,d.sex=='f'?.004:.006,KB(`k.${g}.t`));const yk=KN+.035;SY[k]=()=>yk;WG[k]=saum(KK,G,P,yk,.015)}else if(k=='crop'){const yc=PY+.19;SY[k]=()=>yc;WG[k]=saum(KK,G,P,yc,.012)}else if(k=='boxer'||k=='mma'||k=='muay')bundHoch(KK,G,P,PY,null,false,d.sex=='f'?.004:.006,KB(`k.${g}.t`));if(gk(k)=='tank')TR[k]=traeger(KK,G,P,Math.max(.003,o.min));if(!EIGEN.includes(k)&&f.it)aufHaut(KK,G,P,Math.max(.0025,o.min));if(CUT[k]){const c=CUT[k],I3=KB(`k.${g}.i`),W3=KB(`k.${g}.w`),n=I3.length/3,w=new Uint8Array(n);for(let i=0;i<n;i++){let b=0;for(let j=1;j<3;j++)if(W3[i*3+j]>W3[i*3+b])b=j;w[i]=c(I3[i*3+b])?1:0}CW[k]=w;{const t0=KB(`k.${g}.t`),q=[];for(let j=0;j<t0.length;j+=3)if(w[t0[j]]+w[t0[j+1]]+w[t0[j+2]]<2)q.push(t0[j],t0[j+1],t0[j+2]);randGlatt(P,q,10,.5);aufHaut(KK,G,P,Math.max(.0025,o.min))}const cb=new Uint8Array(13380);for(let q=0;q<13380;q++)cb[q]=c(q)?1:0;CB[k]=cb}
  if(k=='robe'){randGlatt(P,KB(`k.${g}.t`),8,.5);aufHaut(KK,G,P,Math.max(.0025,o.min))}
  KP[k]=P;if(!SOLO.includes(k))schicht(KK,G,shell,P)}
 if(ZU.schuhe)gy-=SOHLE;
 for(let i=1;i<v.length;i+=3)v[i]-=gy;for(const k in KP)for(let i=1;i<KP[k].length;i+=3)KP[k][i]-=gy;
 // Gelenke
 const R=I.rig,ri=A('rig.i'),mean=(a,b)=>{const p=[0,0,0];for(let k=a;k<b;k++)for(let c=0;c<3;c++)p[c]+=v[ri[k]*3+c];return p.map(x=>x/(b-a))};
 const J=I.bones.map((_,b)=>mean(R[b*2],R[b*2+1])),Tt=I.bones.map((_,b)=>mean(R[b*2+1],R[b*2+2]));
 const ixb=Object.fromEntries(I.bones.map((n,i)=>[n,i])),WK=wackel(v,13380,J,ixb,d.sex,d.cup);
 const c={bones:I.bones,par:I.par,J,T:Tt,morphs:MOL(B),jig:WK.S},parts={},MO=mimik(B);
 // Koerper: verdeckte Dreiecke weglassen
 const nb=vi.length,bp=new Float32Array(nb*3);for(let i=0;i<nb;i++)for(let q=0;q<3;q++)bp[i*3+q]=v[vi[i]*3+q];
 const hide=new Uint8Array(bt.length/3);for(const[k]of kl){const h=KB(`k.${gk(k)}.hide`),ho=HOSE.includes(k);for(let i=0;i<hide.length;i++)if(h[i>>3]&(128>>(i&7))){if(CB[k]&&(CB[k][vi[bt[i*3]]]||CB[k][vi[bt[i*3+1]]]||CB[k][vi[bt[i*3+2]]]))continue;if(SY[k]!=null&&Math.min(v[vi[bt[i*3]]*3+1],v[vi[bt[i*3+1]]*3+1],v[vi[bt[i*3+2]]*3+1])<SY[k]((v[vi[bt[i*3]]*3]+v[vi[bt[i*3+1]]*3]+v[vi[bt[i*3+2]]*3])/3,0)-gy+.025)continue;if(ho&&Math.min(v[vi[bt[i*3]]*3+1],v[vi[bt[i*3+1]]*3+1],v[vi[bt[i*3+2]]*3+1])<FY-gy+.05)continue;hide[i]=1}
  // Haut unter dem hochgezogenen Bund verdecken
  const bu=BU[k];if(bu)for(let i=0;i<hide.length;i++){if(hide[i])continue;let ok=1;for(let c=0;c<3;c++){const q=vi[bt[i*3+c]]*3,y=v[q+1]+gy;if(y<(SY[k]!=null?Math.max(PY-.12,SY[k](v[q],v[q+2])+.03):PY-.12)||y>bu(v[q],v[q+2])-.035){ok=0;break}}if(ok)hide[i]=1}}
 const t2=new Uint16Array(bt.length-hide.reduce((a,b)=>a+b,0)*3);for(let i=0,j=0;i<hide.length;i++)if(!hide[i]){t2[j++]=bt[i*3];t2[j++]=bt[i*3+1];t2[j++]=bt[i*3+2]}
 const bsw=schritt({p:bp,t:bt,ji:A('body.ji'),jw:A('body.jw')},CR-gy,ixb.thigh_l,ixb.thigh_r,.2);
 parts.body={p:bp,n:normals(bp,bt,vi),uv:A('body.uv'),ji:bsw.ji,jw:bsw.jw,t:t2,tAll:bt,mo:MO.map(m=>{const a=new Float32Array(nb*3);for(let i=0;i<nb;i++)for(let q=0;q<3;q++)a[i*3+q]=m[vi[i]*3+q];return a}),jg:WK.W.map(w=>{const a=new Float32Array(nb);for(let i=0;i<nb;i++)a[i]=w[vi[i]];return a})};
 // Aufgesetzte Kapuze aus der Kopfform (js/kapuze.js), Stoff wie der Hoodie
 if(HOOD){const h=kapuzeAuf(bp,bt,A('body.uv'),A('body.ji'),A('body.jw'),J,ixb),o=d.oben;if(h){{const H=J[ixb.head];const sr=[];for(let i=0;i<h.p.length/3;i++)sr.push(-1);
  // Rand der Kapuze mit Stoffdicke (runder Saum statt Papierkante)
  const nr=i=>{const d=[h.p[i*3]-H[0],h.p[i*3+1]-H[1]+.03,h.p[i*3+2]-H[2]],l=Math.hypot(...d)||1;return d.map(x=>x/l)};
  Object.assign(h,wulst(h,sr,nr,(q,p,e,N)=>{const r=p[1]<h.unten+.006?0:.0042,f=(u,w)=>[p[0]+e[0]*r*u+N[0]*r*w,p[1]+e[1]*r*u+N[1]*r*w,p[2]+e[2]*r*u+N[2]*r*w,.3];return[f(.4,.6),f(1,.1),f(.6,-.7),f(-.5,-1),f(-1.5,-1),f(-1.5,-1)]}))}
 const n=h.p.length/3;parts.kapuze_auf={...h,n:normals(h.p,h.t),jg:WK.W.map(()=>new Float32Array(n)),kind:'kapuze',stoff:'fleece',look:'kapuze',ob:1,c:hex(o.c),c2:hex(o.c2||o.c)}}}
 // Augen, Brauen, Wimpern, Haare
 const px=(key,src,Q)=>{Q=Q||(I.px[src]?{I,A}:B.R);const X=Q.A,i3=X(`px.${src}.i`),w3=X(`px.${src}.w`),o3=X(`px.${src}.o`),P=heft(v,i3,w3,o3),t=X(`px.${src}.t`),p={p:P,n:normals(P,t),uv:X(`px.${src}.uv`),ji:X(`px.${src}.ji`),jw:X(`px.${src}.jw`),t};
  if(Q.I.px[src].mo){const v2=new Float32Array(v.length);p.mo=MO.map(m=>{for(let k=0;k<v.length;k++)v2[k]=v[k]+m[k];const Q=heft(v2,i3,w3,o3);for(let k=0;k<Q.length;k++)Q[k]-=P[k];return Q})}parts[key]=p};
 px('eyes','eyes');px('brows',d.brauen||'brow1');px('lash','lash');let NF=null;if(NH){NF=frisur(HN,{v,NB,vi,nb:parts.body.p.length/3,bt,J,ixb,frau:d.sex=='f'});parts.body.scalp=NF.sc;parts.body.kante=NF.kn;if(NF.hair){const q=NF.hair,n=q.p.length/3,ji=new Uint8Array(n*4),jw=new Uint8Array(n*4);for(let i=0;i<n;i++){ji[i*4]=ixb.head;jw[i*4]=255}parts.hair={p:q.p,uv:q.uv,t:q.t,ji,jw,a:q.a,lo:q.lo}}}
 if(HS||(NF&&NF.hair)){if(HS)px('hair',d.haare,HS);const h=parts.hair;for(let i=1;i<v.length;i+=3)v[i]+=gy;for(let i=1;i<h.p.length;i+=3)h.p[i]+=gy;const Jg=J.map(p=>[p[0],p[1]+gy,p[2]]),w=haarAuflegen(KK,G,shell,h.p,h.ji,h.jw,Jg,ixb,!NF);for(let i=1;i<v.length;i+=3)v[i]-=gy;for(let i=1;i<h.p.length;i+=3)h.p[i]-=gy;h.ji=w.ji;h.jw=w.jw;if(HS&&d.haare!='afro')h.t=abstehend(h,v,J[ixb.head][1]+.02,d.haare=='messy'?.032:.045);h.n=normals(h.p,h.t);if(HS)parts.body.scalp=kopfhaut(v,vi,parts.body.p.length/3,h.p,J[ixb.neck_01][1],J[ixb.head])}
 const pm=new Int32Array(13380).fill(-1);for(let i=0;i<nb;i++)if(vi[i]<13380&&pm[vi[i]]<0)pm[vi[i]]=i;const bji=A('body.ji'),bjw=A('body.jw');
 // Haare auf dem Rücken folgen dem Rumpf wie die Haut darunter (nicht starr am Brustwirbel): kein Durchstechen beim Drehen und Treten
 if(parts.hair){const h=parts.hair,P=h.p,yN=J[ixb.neck_01][1],RB=new Set(['pelvis','spine_01','spine_02','spine_03','neck_01','clavicle_l','clavicle_r','upperarm_l','upperarm_r'].map(n=>I.bones.indexOf(n))),Gv=new Gitter(v,13380,.04),tmp=[],S=bjw instanceof Uint8Array?255:1;
  for(let i=0;i<P.length/3;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],s=sms(yN-.02,yN-.12,y);if(s<=0)continue;Gv.um(x,y,z,.12,tmp);let q=-1,bd=1e9;for(const j of tmp){const e=(v[j*3]-x)**2+(v[j*3+1]-y)**2+(v[j*3+2]-z)**2;if(e<bd){bd=e;q=j}}if(q<0||pm[q]<0)continue;
   const T={};let tw=0;for(let k=0;k<4;k++){const b=bji[pm[q]*4+k],w=bjw[pm[q]*4+k]/S;if(w>0&&RB.has(b)){T[b]=(T[b]||0)+w;tw+=w}}if(tw<.3)continue;
   const W={};for(let k=0;k<4;k++){const w=h.jw[i*4+k]/255;if(w>0)W[h.ji[i*4+k]]=(W[h.ji[i*4+k]]||0)+w*(1-s)}for(const b in T)W[b]=(W[b]||0)+T[b]/tw*s;
   const L=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4),sm=L.reduce((a,b)=>a+b[1],0);let r=255;for(let k=0;k<4;k++){const e=L[k];h.ji[i*4+k]=e?+e[0]:0;const w=e?Math.min(r,Math.floor(e[1]/sm*255)):0;h.jw[i*4+k]=k==L.length-1?r:w;r-=h.jw[i*4+k]}}}
 // Anliegende Haare bewegen sich genau wie die Haut darunter (sonst wackelt oder klafft es im Nacken)
 if(parts.hair&&parts.hair.lo){const h=parts.hair,P=h.p,Gf=new Gitter(v,13380,.03),tmp=[],S=bjw instanceof Uint8Array?1:255;
  for(let i=0;i<P.length/3;i++){if(h.lo[i]>.35)continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];Gf.um(x,y,z,.045,tmp);let q=-1,bd=1e9;for(const j of tmp){if(pm[j]<0)continue;const e=(v[j*3]-x)**2+(v[j*3+1]-y)**2+(v[j*3+2]-z)**2;if(e<bd){bd=e;q=j}}if(q<0)continue;
   for(let k=0;k<4;k++){h.ji[i*4+k]=bji[pm[q]*4+k];h.jw[i*4+k]=Math.round(bjw[pm[q]*4+k]*S)}}}
 // Koerper-UV fuer jeden Stoffpunkt: Blut, Schmutz und Risse aus der Wundenschicht liegen genau ueber der Haut
 const TM=new Map(),buv=A('body.uv');for(let i=0;i<bt.length/3;i++)TM.set(vi[bt[i*3]]*268435456+vi[bt[i*3+1]]*16384+vi[bt[i*3+2]],i);
 const COV=[],GB=new Gitter(v,13380,.03);
 for(const[k,o]of kl){const P=KP[k],t=KB(`k.${gk(k)}.t`),I3=KB(`k.${gk(k)}.i`),W3=KB(`k.${gk(k)}.w`),n=I3.length/3,bu=new Float32Array(n*2);
  for(let i=0;i<n;i++){const tr=TM.get(I3[i*3]*268435456+I3[i*3+1]*16384+I3[i*3+2]);if(tr===undefined)continue;for(let c=0;c<3;c++){const m=bt[tr*3+c];bu[i*2]+=W3[i*3+c]*buv[m*2];bu[i*2+1]+=W3[i*3+c]*buv[m*2+1]}}
  const jg=WK.W.map(w=>{const a=new Float32Array(n);for(let i=0;i<n;i++)for(let c=0;c<3;c++)a[i]+=W3[i*3+c]*(w[I3[i*3+c]]||0);return a});
  const sw=EIGEN.includes(k)?{ji:KB(`k.${gk(k)}.ji`),jw:KB(`k.${gk(k)}.jw`)}:koerperGewichte(I3,W3,pm,bji,bjw);
  let pt={jg,p:P,uv:KB(`k.${gk(k)}.uv`),aux:KB(`k.${gk(k)}.aux`),ji:sw.ji,jw:sw.jw,t,buv:bu};if(TR[k]&&TR[k].src.length)pt=dazu(pt,TR[k],n,gy);if(!HOSE.includes(k)&&!SHORTS.includes(k)){pt=schritt(pt,CR-gy,ixb.thigh_l,ixb.thigh_r,.25,k=='robe'||k=='gijacke'?.5:.05);{// Achsel: Gewichte Rumpf/Oberarm weich übergehen lassen (sonst reißt der Stoff beim Schlagen und Fallen)
   const AX=['upperarm_l','upperarm_r'].map(b=>{const q=J[ixb[b]];return[q[0]*.85,q[1]-.06,q[2]]}),P_=pt.p;pt=glattGew(pt,i=>{let m=0;for(const q of AX){const d=Math.hypot(P_[i*3]-q[0],P_[i*3+1]-q[1],P_[i*3+2]-q[2]);m=Math.max(m,1-sms(.06,.11,d))}return m*.7},12)}}if(HOSE.includes(k)||SHORTS.includes(k)){const y1=CR-gy,y0=y1-.22,y2=PY-gy+.02,P_=pt.p;let cy=y1;for(let i=0;i<P_.length;i+=3)if(Math.abs(P_[i])<.004&&P_[i+1]<cy&&P_[i+1]>y1-.3)cy=P_[i+1];// tiefster Punkt der Stoff-Mittelnaht (weite Hosen hängen unter dem Körper-Schritt)
    const ti=Math.max(.05,y1-cy+.04),yb=Math.min(y1,cy)-.012;pt=schritt(pt,y1,ixb.thigh_l,ixb.thigh_r,.2,ti,15,.6,yb);
   // Saum endet über dem Fuß: Fuß-Gewichte gehören zur Wade (sonst reißt der Saum beim Treten)
   // Bund und Schritt: Stoff bekommt die Gewichte der Haut darunter (sonst klafft hinten beim Tritt eine Lücke mit Zacken)
   {const ax=pt.aux,P_=pt.p,J4=pt.ji,W4=pt.jw,tmp=[],m=new Map;for(let i=0;i<J4.length/4;i++){const d=ax[i*2],x=P_[i*3],y=P_[i*3+1],z=P_[i*3+2],dy=y-(CR-gy),w=Math.max(d<.07?1-sms(.035,.07,d):0,sms(PY-gy-.1,PY-gy-.03,y));if(w<=0)continue;GB.um(x,y,z,.06,tmp);let q=-1,bd=1e9;for(const j of tmp){const e=(v[j*3]-x)**2+(v[j*3+1]-y)**2+(v[j*3+2]-z)**2;if(e<bd){bd=e;q=j}}if(q<0||pm[q]<0)continue;const r=pm[q];
    m.clear();for(let c=0;c<4;c++){if(W4[i*4+c])m.set(J4[i*4+c],(m.get(J4[i*4+c])||0)+W4[i*4+c]*(1-w));if(bsw.jw[r*4+c])m.set(bsw.ji[r*4+c],(m.get(bsw.ji[r*4+c])||0)+bsw.jw[r*4+c]*w)}
    const L4=[...m].sort((a,b)=>b[1]-a[1]).slice(0,4),su=L4.reduce((a,b)=>a+b[1],0),q4=L4.map(e=>Math.floor(e[1]/su*255));q4[0]+=255-q4.reduce((a,b)=>a+b,0);for(let c=0;c<4;c++){J4[i*4+c]=L4[c]?L4[c][0]:0;W4[i*4+c]=L4[c]?q4[c]:0}}}
   if(HOSE.includes(k)){const FM={[ixb.foot_l]:ixb.calf_l,[ixb.ball_l]:ixb.calf_l,[ixb.foot_r]:ixb.calf_r,[ixb.ball_r]:ixb.calf_r},J4=pt.ji,W4=pt.jw;for(let i=0;i<J4.length;i+=4){const m=new Map;for(let c=0;c<4;c++){if(!W4[i+c])continue;const b=FM[J4[i+c]]??J4[i+c];m.set(b,(m.get(b)||0)+W4[i+c])}let c=0;for(const[b,w]of m){J4[i+c]=b;W4[i+c]=w;c++}for(;c<4;c++){J4[i+c]=0;W4[i+c]=0}}}pt=schritt(pt,y1,ixb.thigh_l,ixb.thigh_r,.04,ti,20,.6,yb)}
  if(!ROH.includes(gk(k)))pt=kante(pt,{k,n,src:TR[k]&&TR[k].src,I3,W3,v,NB,gy,COV,cut:CB[k],weg:WG[k],bt,vi,GB,J,ixb,zip:k=='tjacke_o',AW,bund:HOSE.includes(k)||SHORTS.includes(k),wand:!(TR[k]&&TR[k].src.length),mantel:k=='robe'?.28:0,GU:k=='robe'?unter(KP,kl):null});
  parts[k]={...pt,n:normals(pt.p,pt.t),kind:KIND[k]||k,c:hex(o.c),c2:hex(k=="leggings"||k=="fshort"?o.c:o.c2||o.c)}}
 {const S=new Float32Array(VS);for(let i=1;i<S.length;i+=3)S[i]-=gy;const WS=werkstatt({v,S,bt,vi,buv,bji:bsw.ji,bjw:bsw.jw,J,ix:ixb,jig:WK.W,CR:CR-gy,frau:d.sex=='f'});WS.NS=KK.NS;WS.NB=NB;WS.GB=GB;WS.hand=KP.bandage;const PY_=WS.PY,mass={PY:PY_,CR:CR-gy,bund:PY_+.075,brust:J[ixb.spine_03][1]+.12};WS.deck=[];
  const teil=(k,q,o,st,look,ms)=>{parts[k]={...q,jg:WK.W.map(()=>new Float32Array(q.p.length/3)),n:normalen(q.p,q.t,q.grp),kind:k,stoff:st,look,mass:ms||mass,c:hex(o.c),c2:hex(o.c2||o.c)}};
  if(ZU.schuhe){const q=schuhe(WS);teil('schuhe',q,ZU.schuhe,'wildleder','schuhe',{PY:q.mass[0],CR:q.mass[1],bund:q.mass[2],brust:q.mass[3]});WS.deck.push(q.deck);WS.extra.push(q.p)}
  if(ZU.handschuh){const q=handschuhe(WS);teil('handschuh',q.hand,ZU.handschuh,'glatt','faust');teil('stulpe',q.stulpe,ZU.handschuh,'glatt','stulpe');WS.deck.push(q.deck);WS.hand=q.stulpe.p}
  if(parts.bandage)Object.assign(parts.bandage,{stoff:'jersey',look:'bandage',mass});
  for(const[k,o]of NL){const r=naehen(WS,k),pt=r.pt;WS.deck.push(r.deck);for(let q=0;q<13380;q++)if(r.tief[q]>(WS.tief||(WS.tief=new Float32Array(13380)))[q])WS.tief[q]=r.tief[q];(WS.saumY||(WS.saumY={}))[k]=r.ySaum;(WS.innen||(WS.innen={}))[k]=r.innen;parts[k]={...pt,n:normalen(pt.p,pt.t,pt.grp),kind:KIND[k]||k,stoff:r.o.stoff,look:r.o.look,ob:r.o.ob,falten:{shirt:1,langarm:1,tank:.6,stringer:.7,hoodie:1.25,tjacke:.7,tjacke_o:.7,gijacke:.9,robe:.9,crop:.6,leder:.01}[k]||0,mass:{...mass,bund:PY_+({jeans:.075,cargo:.075,leggings:.125,fshort:.085}[k]||.095)},c:hex(o.c),c2:hex(k=='leggings'||k=='fshort'?o.c:o.c2||o.c)};
   if(r.o.gurt&&GU){const y=PY_+.095,leer=b=>({...b,buv:new Float32Array(b.p.length/3*2),jg:WK.W.map(()=>new Float32Array(b.p.length/3))});if(r.o.rock){const b=leer(rock(WS,pt.p,y+.016,parts[NL[0][0]]));parts.rock={...b,n:normalen(b.p,b.t,b.grp),kind:'rock',stoff:r.o.stoff,look:'rock',mass,c:hex(o.c),c2:hex(o.c2||o.c)};WS.extra.push(b.p)}const b=leer(guertel(WS,Float32Array.from([...ohneArm(pt,WS.ix),...(parts.rock?parts.rock.p:[])]),y));parts.guertel={...b,n:normalen(b.p,b.t,b.grp),kind:'guertel',stoff:'twill',look:'guertel',mass,c:hex(GU[1].c),c2:hex(GU[1].c)};
    // Knoten und Enden vor den Gürtel setzen
    const g=parts.gende;if(g){let y1=-9,z0=9,c=0,ym=0;for(let i=0;i<g.p.length;i+=3)y1=Math.max(y1,g.p[i+1]);for(let i=0;i<g.p.length;i+=3)if(g.p[i+1]>y1-.04){z0=Math.min(z0,g.p[i+2]);ym+=g.p[i+1];c++}const dy=y-ym/c,dz=b.vorn-z0-.004;for(let i=0;i<g.p.length;i+=3){g.p[i+1]+=dy;g.p[i+2]+=dz}{const Q=parts.rock?[pt.p,parts.rock.p]:[pt.p],F=new Float32Array(60).fill(-9),yo=y+.05;for(const q of Q)for(let i=0;i<q.length;i+=3)if(Math.abs(q[i])<.07){const j=Math.floor((yo-q[i+1])/.01);if(j>=0&&j<60)F[j]=Math.max(F[j],q[i+2])}const f0=b.vorn-.006;let l=f0;for(let j=0;j<60;j++){l=F[j]=Math.max(l,F[j])}for(let i=0;i<g.p.length;i+=3){const j=Math.min(59,Math.max(0,Math.floor((yo-g.p[i+1])/.01)));if(g.p[i+1]<y-.015)g.p[i+2]+=Math.max(0,F[j]-f0)+.002}}g.stoff='twill';g.look='guertel';g.mass=mass;g.aux=new Float32Array(g.p.length/3*2).fill(.3)}}}
  // Hose weit unter dem Oberteil weglassen (sonst blitzt sie beim Bewegen durch)
  {const ob=NL.find(([k])=>OBEN_N(k)&&k!='bh'&&!/_o$|weste/.test(k)),yh=ob?WS.saumY[ob[0]]+.045:9;if(ob)for(const[k]of NL){if(OBEN_N(k))continue;const q=parts[k],t=[],P=q.p;for(let i=0;i<q.t.length;i+=3)if(Math.min(P[q.t[i]*3+1],P[q.t[i+1]*3+1],P[q.t[i+2]*3+1])<yh)t.push(q.t[i],q.t[i+1],q.t[i+2]);q.t=new Uint32Array(t)}}
  // Sport-BH unter dem Top nur dort behalten, wo er zu sehen ist (sonst drückt er beim Bewegen durch)
  for(const k of['tank','stringer'])if(parts[k]&&parts.bh){const q=parts.bh,P=q.p,t=[],w=i=>WS.innen[k](P[i*3],P[i*3+1],P[i*3+2]);for(let i=0;i<q.t.length;i+=3)if(Math.min(w(q.t[i]),w(q.t[i+1]),w(q.t[i+2]))<.007)t.push(q.t[i],q.t[i+1],q.t[i+2]);q.t=new Uint32Array(t)}
  // Kapuze läuft unten in den Pullover
  if(parts.kapuze_auf&&parts.hoodie){const h=parts.kapuze_auf,H=parts.hoodie,y0=h.unten,NB_=new Float32Array(h.p.length),R=[],nz=J[ixb.neck_01][2],GH=new Gitter(H.p,H.p.length/3,.03),tmp=[];
   // Kapuze ist am Halsausschnitt angenäht: ihr unterer Rand liegt genau auf der Ausschnitt-Kante des Pullovers
   for(let j=0;j<H.p.length/3;j++)if(H.aux[j*2]<.004&&H.p[j*3+1]>y0-.12&&Math.abs(H.p[j*3])<.14)R.push(j);
   for(let i=0;i<h.p.length/3&&R.length;i++){const x=h.p[i*3],y=h.p[i*3+1],z=h.p[i*3+2],hinten=sms(-.015,-.065,z-nz),w=1-sms(.004,.06,y-y0+.075*hinten);if(w<=0)continue;
    // hinten liegt die Kapuze auf dem oberen Rücken, vorne ist sie am Ausschnitt angenäht
    if(hinten>.5){GH.um(x,y,z,.11,tmp);if(tmp.length){let b=1e9;for(const j of tmp){const e=(H.p[j*3]-x)**2+(H.p[j*3+1]-y)**2+(H.p[j*3+2]-z)**2;if(e<b)b=e}let s=0,d=0;const M=[0,0,0];for(const j of tmp){const dx=x-H.p[j*3],dy=y-H.p[j*3+1],dz=z-H.p[j*3+2],q=Math.exp(-(dx*dx+dy*dy+dz*dz-b)*2500);s+=q;d+=q*(dx*H.n[j*3]+dy*H.n[j*3+1]+dz*H.n[j*3+2]);for(let c=0;c<3;c++)M[c]+=q*H.n[j*3+c]}const l=Math.hypot(...M)||1,e=(.006-d/s)*w*(2*hinten-1);for(let c=0;c<3;c++){h.p[i*3+c]+=M[c]/l*e;NB_[i*3+c]=M[c]/l*w*.5}}continue}
    let ws=0,bd=1e9;const P=[0,0,0],N=[0,0,0],D=R.map(j=>(H.p[j*3]-x)**2+(H.p[j*3+2]-z)**2+.15*(H.p[j*3+1]-y)**2);for(const e of D)if(e<bd)bd=e;
    R.forEach((j,k)=>{const q=Math.exp(-(D[k]-bd)*12000);ws+=q;for(let c=0;c<3;c++){P[c]+=q*H.p[j*3+c];N[c]+=q*H.n[j*3+c]}});const l=Math.hypot(...N)||1;
    for(let c=0;c<3;c++){h.p[i*3+c]+=(P[c]/ws+N[c]/l*.002-h.p[i*3+c])*w;NB_[i*3+c]=N[c]/l*w*.7}}
   // Kordeln beginnen an der Spitze des Ausschnitts (uM.z im Stoff-Shader), auf Kapuze und Pullover
   for(const P_ of[h,H])P_.mass={...(H.mass||{}),bund:J[ixb.neck_01][1]-.04};
   h.n=normals(h.p,h.t);for(let i=0;i<h.p.length/3;i++){const q=Math.hypot(NB_[i*3],NB_[i*3+1],NB_[i*3+2]);if(!q)continue;const m=[0,1,2].map(c=>h.n[i*3+c]*(1-q)+NB_[i*3+c]),l=Math.hypot(...m)||1;for(let c=0;c<3;c++)h.n[i*3+c]=m[c]/l}}
  // Haut unter dem Stoff etwas nach innen setzen: nichts sticht durch
  if(WS.tief){const b=parts.body.p;for(let i=0;i<nb;i++){const q=vi[i];if(q<13380&&WS.tief[q])for(let c=0;c<3;c++)b[i*3+c]-=NB[q*3+c]*WS.tief[q]}}
  // Haut unter dem Stoff weglassen
  const t3=[];for(let i=0;i<bt.length;i+=3){const a=vi[bt[i]],b=vi[bt[i+1]],c=vi[bt[i+2]];if(!WS.deck.some(D=>D[a]&&D[b]&&D[c]))t3.push(bt[i],bt[i+1],bt[i+2])}parts.body.t=new Uint16Array(t3)}
 // Haare liegen über der Kleidung (Träger, Kragen nicht durch die Haare)
 if(parts.hair&&!NF){const h=parts.hair.p,yN=J[ixb.neck_01][1],tmp=[],tm2=[],CG=NL.filter(([k])=>OBEN_N(k)&&parts[k]).map(([k])=>[parts[k].p,new Gitter(parts[k].p,parts[k].p.length/3,.03)]);
  if(CG.length){for(let i=0;i<h.length/3;i++){const x=h[i*3],y=h[i*3+1],z=h[i*3+2];if(y>yN+.06)continue;GB.um(x,y,z,.08,tmp);let q=-1,bd=1e9;for(const j of tmp){const e=(v[j*3]-x)**2+(v[j*3+1]-y)**2+(v[j*3+2]-z)**2;if(e<bd){bd=e;q=j}}if(q<0)continue;
   const N=[NB[q*3],NB[q*3+1],NB[q*3+2]],dh=(x-v[q*3])*N[0]+(y-v[q*3+1])*N[1]+(z-v[q*3+2])*N[2];let dc=-1;
   for(const[P,G]of CG){G.um(x,y,z,.05,tm2);for(const j of tm2){const c=(P[j*3]-v[q*3])*N[0]+(P[j*3+1]-v[q*3+1])*N[1]+(P[j*3+2]-v[q*3+2])*N[2];if(c>dc&&c<.06)dc=c}}
   const m=dc+.011-dh;if(dc>0&&m>0){const w=1-sms(yN+.02,yN+.06,y);for(let c=0;c<3;c++)h[i*3+c]+=N[c]*m*w}}parts.hair.n=normals(h,parts.hair.t)}}
 if(d.sex=='f'){schoen(parts,vi);for(const k of['body','eyes','brows','lash'])if(parts[k])parts[k].n=normals(parts[k].p,k=='body'?parts.body.tAll:parts[k].t,k=='body'?vi:undefined)}
 const f=await Figur.make(c,parts,{sparsam:d.sparsam,skin:d.sex=='f'?'frau':'mann'+((b=>!b?0:b==1||b==9?1:2)(d.bart??1)),bart:d.bart??1,eye:d.augen||'eye1',brow:d.brauen||'brow1',hair:!!(HS||(NF&&NF.hair)),hairTex:NF?'proc':'haar_'+d.haare,fell:NF?NF.fell:0,hairc:hex(d.hairc||'#3a2a20'),tone:WAHL.haut[d.haut??1],
  // Muskelrelief der Haut (Sixpack): nur so stark wie Muskeln da sind, unter Fett fast weg
  // Adern: viel Muskeln = deutlich, wenig = keine; Fett verdeckt sie
  vene:((m,f)=>m*m*(3-2*m)*(1-f*f*(3-2*f))*(d.sex=='f'?.4:1))(Math.min(1,Math.max(0,((d.muscle??.5)-.3)/.7)),Math.min(1,Math.max(0,((d.weight??.5)-.5)/.4))),
  relief:(f=>Math.min(1.2+2*Math.max(0,(d.muscle??.5)-.83),.18+1.64*(d.muscle??.5))*(1-.8*f*f*(3-2*f)))(Math.min(1,Math.max(0,((d.weight??.5)-.5)*2)))*(d.sex=='f'?.32:1),bartc:d.bartc});
 f.skin.userData.u.uSweat.value=d.glanz??.25;f.d=d;f.sole=ZU.schuhe?1:0;return f}
