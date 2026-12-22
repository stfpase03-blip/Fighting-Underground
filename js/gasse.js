// Die Gasse (Story-Weg): 45 m zum Durchlaufen, nachts, nasser Boden. Alles selbst erzeugt (Muster aus js/arena.js), nichts Fremdes.
// Gebaut wird sie wie eine Arena (BAU.gasse), aber sie steht nicht in der Zufalls-Auswahl. Teile gleichen Materials werden je
// Abschnitt zu einem Netz zusammengefasst, so zeichnet das Handy nur, was gerade zu sehen ist.
import * as T from '../lib/three.module.js';
import{BAU,M,betonT,bx,cuv,holzT,himmel,kegel,mal,neon,stahlT,std,tm,verbinde,wuv,ziegelT}from'./arena.js';
import{plakat,spruch,tonne}from'./kulisse.js';
export const GA=-4,GE=41;// linkes und rechtes Ende
const Z=-3,AB=7.5,LAMPEN=[1.5,8.5,15.5,22.5,30,37.5];
function gasse(){const g=new T.Group();let sd=7;const r=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(sd/2147483647)*(b-a)};// immer gleich aufgebaut
 // ---------- Stoffe ----------
 const zieg=M(ziegelT(1024,611,{putz:.18}),{s:2.6,color:0xc9a69a}),zieg2=M(ziegelT(512,622,{cols:11,rows:34,putz:.5}),{s:2.6,color:0x9a8c88}),
  putz=M(betonT(512,633,{farbe:[128,116,104],riss:14}),{s:3}),beton=M(betonT(512,644,{farbe:[96,94,92],riss:8}),{s:2}),
  boden=M(betonT(1024,655,{farbe:[74,72,74],pfuetzen:1,riss:16,kaugummi:90,rep:[14,3]}),{envMapIntensity:2.2}),
  eisen=M(stahlT(256,666,{farbe:[46,50,56],rost:.35}),{s:1,metalness:.55}),rost=M(stahlT(256,677,{farbe:[92,64,44],rost:.8}),{s:1,metalness:.35}),
  gruen=M(stahlT(256,688,{farbe:[42,78,58],rost:.45}),{s:1,metalness:.35}),holz=M(holzT(256,699,{farbe:[96,68,42],abn:.8,lack:.55,grau:.35}),{s:1}),
  pappe=std({color:0x76593a,roughness:.95}),sack=std({color:0x121316,roughness:.28,metalness:.15}),rahmen=std({color:0x1d1b1a,roughness:.7}),
  glasD=std({color:0x0b1018,roughness:.12,metalness:.6}),glasW=std({color:0x3a2a18,emissive:0xffb55e,emissiveIntensity:.75,roughness:.4}),glasK=std({color:0x16222c,emissive:0x6f9fc4,emissiveIntensity:.5,roughness:.3}),
  lampe=new T.MeshBasicMaterial({color:0xffe6bd,fog:false});
 const T_=new Map;// Material -> Abschnitt -> Teile
 const teil=(m,geo,x,y,z,ry=0,rz=0,rx=0)=>{const k=Math.floor((x-GA)/AB);let a=T_.get(m);if(!a)T_.set(m,a=new Map);let l=a.get(k);if(!l)a.set(k,l=[]);l.push({g:geo,m:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1))})};
 const box=(w,h,d,m,x,y,z,ry=0,rz=0,rx=0)=>teil(m,bx(w,h,d,m.userData.s),x,y,z,ry,rz,rx);
 const zyl=(r1,r2,h,m,x,y,z,seg=12,ry=0,rz=0,rx=0)=>{const c=new T.CylinderGeometry(r1,r2,h,seg);if(m.userData.s)cuv(c,Math.max(r1,r2),h,m.userData.s);teil(m,c,x,y,z,ry,rz,rx)};
 // ---------- Boden: nasse Straße, Rinne, Bordstein am Haus ----------
 const fl=new T.Mesh(new T.PlaneGeometry(56,13).rotateX(-Math.PI/2),boden);fl.position.set((GA+GE)/2,0,2.6);fl.receiveShadow=true;g.add(fl);
 for(let x=GA;x<GE;x+=3){box(2.97,.09,.55,beton,x+1.5,.045,Z+.3);box(2.9,.012,.16,rahmen,x+1.5,.004,Z+.68)}
 for(const x of[4,17,27,35]){zyl(.34,.34,.012,eisen,x+r(-.5,.5),.006,r(.7,1.5),24);for(let i=-2;i<3;i++)box(.035,.008,.44,rahmen,x+i*.09,.015,1.1)}
 // ---------- Häuser ----------
 const fenster=(x,y,z,w,h,licht,gitter)=>{box(w+.14,h+.14,.08,rahmen,x,y,z+.01);box(w,h,.04,licht,x,y,z+.045);box(.04,h,.03,rahmen,x,y,z+.075);box(w,.04,.03,rahmen,x,y+h*.12,z+.075);
  box(w+.24,.08,.16,beton,x,y-h/2-.09,z+.08);box(w+.2,.12,.08,beton,x,y+h/2+.12,z+.04);if(gitter)for(let i=0;i<=5;i++)box(.022,h+.1,.022,eisen,x-w/2+i*w/5,y,z+.14)};
 const tuer=(x,z,m)=>{box(1.14,2.28,.08,rahmen,x,1.14,z+.02);box(.96,2.16,.05,m,x,1.1,z+.065);for(const y of[.55,1.5]){box(.66,.62,.02,m,x,y,z+.1)}box(.05,.16,.05,eisen,x+.34,1.05,z+.12);box(1.3,.12,.34,beton,x,.06,z+.19);box(1.3,.1,.22,beton,x,2.38,z+.12)};
 const BREITEN=[5.6,4.4,6.2,5,4.6,6.4,5.2,4.8,6],WAND=[zieg,zieg2,zieg,putz,zieg,zieg2,putz,zieg,zieg2];
 let x0=GA;for(let h=0;x0<GE;h++){const w=Math.min(BREITEN[h%BREITEN.length],GE-x0),m=WAND[h%WAND.length],z=Z-(h%2)*.28,hoch=5.4+r(0,1.4),cx=x0+w/2;
  box(w,hoch,.4,m,cx,hoch/2,z-.2);box(w+.04,.45,.1,beton,cx,.22,z+.03);box(w+.1,.16,.26,beton,cx,3.05,z+.06);box(w+.1,.2,.34,beton,cx,hoch+.1,z+.02);
  // Fallrohr an der Hauskante
  zyl(.055,.055,hoch,rost,x0+.14,hoch/2,z+.1,8);for(const y of[.6,2.2,4])zyl(.07,.07,.07,eisen,x0+.14,y,z+.1,8);
  // obere Fenster
  for(let fx=x0+.9;fx<x0+w-.5;fx+=1.5){const l=r();fenster(fx,4.05,z,.82,1.15,l<.16?glasW:l<.22?glasK:glasD,false)}
  // Erdgeschoss: Tür und Fenster mit Gitter
  if(w>3.4){const tx=x0+w*(h%2?.28:.72);tuer(tx,z,h%3==0?rost:h%3==1?gruen:holz);const fx=x0+w*(h%2?.72:.28);fenster(fx,1.62,z,1.05,.9,h%4==1?glasW:glasD,true)}
  x0+=w}
 // Abschluss links (zugemauert) und dunkle Seitenwand
 box(.5,6,4,zieg2,GA-.25,3,Z+2);
 // ---------- Feuerleitern ----------
 for(const x of[6.2,25.8]){const z=Z+.42;box(2.5,.06,.85,eisen,x,3.12,z);for(let i=0;i<=8;i++)box(.025,.9,.025,eisen,x-1.22+i*.305,3.6,z+.4);box(2.5,.05,.05,eisen,x,4.05,z+.4);
  for(let i=0;i<10;i++)box(.34,.035,.5,eisen,x-1.1+i*.2,.95+i*.22,z+.12);for(const dz of[-.14,.38]){box(2.95,.05,.045,eisen,x-.2,1.95,z+dz,0,.83)}for(const d of[-1.2,1.2])box(.05,.05,.95,eisen,x+d,2.8,z-.02,0,0,.6)}
 // ---------- Kram ----------
 const container=(x,ry,m)=>{const z=Z+.62,c=Math.cos(ry),s=Math.sin(ry),at=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c];
  box(1.6,.9,.8,m,...at(0,.6,0),ry);box(1.68,.07,.86,eisen,...at(0,1.08,0),ry);box(1.66,.06,.9,rahmen,...at(0,1.15,-.03),ry,0,-.08);
  for(const u of[-.55,.55])box(.07,.8,.05,eisen,...at(u,.6,.42),ry);for(const u of[-.68,.68])for(const v of[-.3,.3])zyl(.09,.09,.07,rahmen,...at(u,.09,v),10,ry,0,Math.PI/2)};
 const saecke=(x,n)=>{for(let i=0;i<n;i++){const q=new T.SphereGeometry(1,12,9),p=q.attributes.position;for(let k=0;k<p.count;k++){const a=p.getX(k),b=p.getY(k),c=p.getZ(k),f=1+.13*Math.sin(a*7+i)*Math.sin(c*6+b*5);p.setXYZ(k,a*f,Math.max(-.55,b)*f,c*f)}q.computeVertexNormals();
   const s=r(.22,.34);q.scale(s,s*r(.8,1.05),s);const sx=x+(i-(n-1)/2)*.38+r(-.08,.08),sz=Z+.55+r(0,.35),y=s*.5+(i%3==2?.2:0);teil(sack,q,sx,y,sz,r(0,6));const k=new T.ConeGeometry(.06,.12,6);teil(sack,k,sx,y+s*.86,sz,0,r(-.4,.4))}};
 const kisten=x=>{const z=Z+.6;box(.7,.6,.6,holz,x,.3,z,r(-.2,.2));box(.56,.48,.5,holz,x+.08,.84,z,r(-.3,.3));box(.62,.5,.55,holz,x+.72,.25,z+.05,r(-.4,.4));
  for(const[u,y]of[[0,.3],[.08,.84]])for(const d of[-.2,.2])box(.73,.05,.02,rahmen,x+u,y+d,z+.31)};
 const palette=x=>{for(let i=0;i<5;i++)box(.18,1.15,.025,holz,x-.4+i*.21,.62,Z+.28,0,0,-.14);for(const y of[.14,.62,1.1])box(1.05,.09,.05,holz,x+.02,y,Z+.33-(y-.62)*.14,0,0,-.14)};
 const karton=x=>{for(let i=0;i<4;i++){const s=r(.28,.46);box(s,s*.7,s*.8,pappe,x+r(-.5,.5),s*.35+(i==3?.3:0),Z+.55+r(0,.3),r(-.5,.5))}};
 const fass=(x,m)=>{zyl(.29,.29,.9,m,x,.45,Z+.55,20);for(const y of[.2,.5,.8])zyl(.305,.305,.025,eisen,x,y,Z+.55,20)};
 container(-2.2,.06,gruen);saecke(-.9,3);kisten(3.3);saecke(6.6,4);karton(10.6);container(13,-.05,rost);saecke(14.4,3);fass(16.9,rost);fass(17.55,gruen);palette(19.4);
 container(23.6,.04,gruen);karton(24.9);saecke(27.6,3);kisten(29.2);fass(32.6,gruen);palette(34);saecke(35.4,4);container(36.8,-.07,rost);
 // Klimakästen, Kabel
 for(const x of[1.9,11.8,20.3,31.4]){box(.7,.5,.32,beton,x,2.62,Z+.12);for(let i=0;i<5;i++)box(.6,.025,.02,rahmen,x,2.46+i*.08,Z+.29)}
 for(let x=GA;x<GE;x+=1.4){box(1.42,.018,.018,rahmen,x+.7,2.93+Math.sin(x*1.7)*.05,Z+.14,0,Math.sin(x*2.3)*.06);box(1.42,.012,.012,rahmen,x+.7,3.32+Math.sin(x)*.07,Z+.2,0,Math.sin(x*1.1)*.08)}
 // ---------- Lampen an der Wand ----------
 const pt=mal(64,64,(c,w)=>{const l=c.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'rgba(255,255,255,1)');l.addColorStop(.3,'rgba(255,255,255,.35)');l.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=l;c.fillRect(0,0,w,w)});
 for(const x of LAMPEN){box(.14,.22,.06,eisen,x,3.0,Z+.08);box(.05,.05,.5,eisen,x,3.0,Z+.32);zyl(.09,.2,.18,eisen,x,2.93,Z+.56,16);zyl(.075,.075,.05,lampe,x,2.82,Z+.56,12);
  const s=new T.Sprite(new T.SpriteMaterial({map:pt,color:0xffc680,blending:T.AdditiveBlending,depthWrite:false,opacity:.5,fog:false}));s.position.set(x,2.8,Z+.6);s.scale.setScalar(1.1);g.add(s);
  const k=kegel(1.25,2.8,.075);k.position.set(x,2.82,Z+.56);g.add(k)}
 // ---------- Schilder, Plakate, Sprüche ----------
 const leg=(o,x,y,z=Z+.05)=>{o.position.set(x,y,z);g.add(o);return o};
 const bar=leg(neon('BAR','#ff3038',1.3,.5),10.4,2.55,Z+.2);box(1.45,.6,.07,rahmen,10.4,2.55,Z+.12);
 const auf=leg(neon('24H','#4ad8ff',.9,.4),28.2,2.5,Z+.2);box(1,.5,.07,rahmen,28.2,2.5,Z+.12);
 for(const[x,t,u,rot]of[[.2,'FIGHT NIGHT','keine Gnade',false],[.95,'NO RULES','nur Fäuste',true],[12,'FIGHT NIGHT','wer steht noch?',true],[21.4,'NO RULES','heute Nacht',false],[33.1,'FIGHT NIGHT','du oder er',false],[33.85,'FIGHT NIGHT','du oder er',false]])leg(plakat(.66,t,u,rot),x,1.62+r(-.1,.1),Z+.04);
 leg(spruch(2,'UNTEN BLEIBEN','#e3262e'),4.6,2.35);leg(spruch(1.7,'kein Zurück','#efe7d8'),18.1,2.1);leg(spruch(1.8,'STEH AUF!','#e3262e'),26,2.0,Z+.02);leg(spruch(2,'nur einer geht','#efe7d8'),35.2,2.35);
 // ---------- Tor am Ende: hier geht es zum Hinterhof ----------
 for(let z=Z+.1;z<1.7;z+=.17)box(.04,2.5,.04,rost,GE-.5,1.25,z);for(const y of[.15,1.3,2.45])box(.07,.08,4.7,rost,GE-.5,y,Z+2.4);box(.3,3.2,.3,beton,GE-.5,1.6,Z+4.8);box(.3,3.2,.3,beton,GE-.5,1.6,Z+.05);
 box(.6,6,1.4,zieg,GE+.3,3,Z+.5);
 const sm=mal(384,128,(c,w,h)=>{c.fillStyle='#15100e';c.fillRect(0,0,w,h);c.strokeStyle='#d92027';c.lineWidth=7;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#efe7d8';c.font='900 56px "Big Shoulders Stencil Display",Teko,Impact,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HINTERHOF →',w/2,h/2+4,w-40)});
 const sch=leg(new T.Mesh(new T.PlaneGeometry(1.7,.56),std({map:sm,emissive:0xffffff,emissiveMap:sm,emissiveIntensity:.35,roughness:.6})),GE-1.9,2.55,Z+.1);sch.castShadow=false;
 // ---------- zusammenfassen ----------
 for(const[m,a]of T_){m.vertexColors=false;for(const l of a.values()){const geo=verbinde(l),o=new T.Mesh(geo,m);o.castShadow=m!==beton&&m!==glasD;o.receiveShadow=true;g.add(o);for(const t of l)t.g.dispose()}}
 const takt=[tonne(g,31.2,-2.35),tonne(g,39.3,-2.2)];
 // ---------- Dampf aus dem Gully ----------
 const dm=new T.SpriteMaterial({map:pt,color:0x9aa4b4,transparent:true,depthWrite:false,opacity:.07}),dampf=[];
 for(const x of[4,17,35])for(let i=0;i<5;i++){const s=new T.Sprite(dm);g.add(s);dampf.push({s,x,i})}
 // ---------- Licht: drei Lampen-Lichter wandern mit (feste Zahl, sonst ruckelt das Handy) ----------
 g.add(new T.HemisphereLight(0x8c9ac0,0x241a15,.66));const mond=new T.DirectionalLight(0x6f8cc8,.9);mond.position.set(-3,6,4);g.add(mond);const rand=new T.DirectionalLight(0xff4038,1.5);rand.position.set(-4,3,-5);g.add(rand);
 const PL=[0,1,2].map(()=>{const p=new T.PointLight(0xffb368,16,9,1.7);g.add(p);return p});// jedes Licht kostet am Handy: Neon leuchtet nur selbst
 g.userData.x=0;
 const tick=t=>{const x=g.userData.x,n=LAMPEN.map(l=>[Math.abs(l-x),l]).sort((a,b)=>a[0]-b[0]);PL.forEach((p,i)=>{p.position.set(n[i][1],2.6,Z+.75)});
  for(const d of dampf){const u=(t*.16+d.i/5)%1;d.s.position.set(d.x+Math.sin(u*6+d.i)*.18*u,.1+u*1.5,1.1-u*.3);d.s.scale.setScalar(.3+u*1.1)}
  const f=Math.sin(t*2.3)>.97&&Math.sin(t*31)>0?.25:1;bar.material.opacity=f;for(const k of takt)k(t)};
 return{g,bg:himmel([['#05070f',0],['#111a30',.55],['#2a2436',1]],6),fog:[0x10121a,.034],env:.14,key:{c:0xffd0a0,i:80,p:[1.2,4.8,3]},dust:false,tick}}
BAU.gasse=gasse;
