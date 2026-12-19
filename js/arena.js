// Weitere Kampfplätze neben dem Keller (js/halle.js): Rooftop-Gym, Bar, Wiese am Waldrand, U-Bahn-Station.
// Alles aus einfachen Formen und selbst gemalten Mustern (Canvas), nichts Fremdes. Jede Arena ist eine Gruppe mit eigenem Licht,
// dazu Werte für Himmel, Nebel, Spiegelungen und das Hauptlicht (key, wirft die Schatten).
import * as T from '../lib/three.module.js';
const rnd=(a,b)=>a+Math.random()*(b-a);
// Muster malen: f(g,w,h) zeichnet, r = Wiederholung
function mal(w,h,f,r=[1,1],srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...r);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const rausch=(g,w,h,n,cs,a=.08,s=[1,3])=>{for(let i=0;i<n;i++){g.fillStyle=cs[i%cs.length];g.globalAlpha=a*Math.random();const r=rnd(...s);g.fillRect(Math.random()*w,Math.random()*h,r,r)}g.globalAlpha=1};
// Himmel als Verlauf (oben -> Horizont)
const himmel=(o,u)=>{const t=mal(4,256,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,o);l.addColorStop(.75,u);l.addColorStop(1,u);g.fillStyle=l;g.fillRect(0,0,w,h)});t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t};
const std=(o)=>new T.MeshStandardMaterial(o);
function teile(g){const box=(w,h,d,m,x,y,z,ry=0,sh=true)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.y=ry;b.receiveShadow=true;b.castShadow=sh;g.add(b);return b};
 const zyl=(r1,r2,h,m,x,y,z,seg=16)=>{const b=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),m);b.position.set(x,y,z);b.receiveShadow=true;b.castShadow=true;g.add(b);return b};
 const boden=(w,d,m,z=0,y=0)=>{const f=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),m);f.position.set(0,y,z);f.receiveShadow=true;g.add(f);return f};return{box,zyl,boden}}
// Leuchtschrift (Neon) als Bild mit Schein
function neon(text,farbe,w=2,h=.7){const t=mal(512,180,(g,W,H)=>{g.font='bold 120px Teko, Arial Narrow, sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=farbe;g.shadowBlur=30;g.fillStyle=farbe;for(let i=0;i<3;i++)g.fillText(text,W/2,H/2+6);g.shadowBlur=0;g.fillStyle='#fff';g.globalAlpha=.85;g.fillText(text,W/2,H/2+6)});
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))}

// ---------- Rooftop-Gym bei Tag ----------
function rooftop(){const g=new T.Group(),{box,zyl,boden}=teile(g);
 const beton=mal(512,512,(c,w,h)=>{c.fillStyle='#c9c4bb';c.fillRect(0,0,w,h);rausch(c,w,h,9000,['#8f8a82','#e8e4dc','#a8a298'],.5,[1,3]);c.strokeStyle='rgba(90,85,78,.55)';c.lineWidth=3;c.strokeRect(0,0,w,h)},[10,7]);
 boden(36,24,std({map:beton,roughness:.92,color:0xb4afa8}),-1);
 const bet2=std({color:0xb5afa6,roughness:.9});box(40,1,.4,bet2,0,.5,-7.2);box(40,.12,.6,bet2,0,1.06,-7.2);
 // Boxring hinten: Pfosten und Seile
 const pf=std({color:0xb8202a,roughness:.5}),pf2=std({color:0x1e5bb8,roughness:.5}),seil=[std({color:0xf2f2f2,roughness:.6}),std({color:0xc4262e,roughness:.6}),std({color:0x1e5bb8,roughness:.6})];
 zyl(.09,.09,1.6,pf,-3.6,.8,-4.2);zyl(.09,.09,1.6,pf2,3.6,.8,-4.2);box(7.6,.25,.3,std({color:0x2a2d33,roughness:.7}),0,.12,-4.2);
 for(let i=0;i<3;i++){const s=new T.Mesh(new T.CylinderGeometry(.025,.025,7.2,8).rotateZ(Math.PI/2),seil[i]);s.position.set(0,.55+i*.38,-4.2);s.castShadow=true;g.add(s)}
 // Stahlträger mit Querträger, Boxsack daran
 const st=std({color:0x56616e,roughness:.45,metalness:.7});for(const x of[-8,8]){box(.32,5.4,.32,st,x,2.7,-5.4);box(.12,5.4,.42,st,x,2.7,-5.4)}box(16.4,.36,.36,st,0,5.3,-5.4);
 for(const s of[-1,1]){const d=new T.Mesh(new T.BoxGeometry(.16,3.2,.16),st);d.position.set(s*6.9,4.2,-5.4);d.rotation.z=s*.7;g.add(d)}
 zyl(.012,.012,2.2,st,5.6,4.2,-5.4,6);const sack=zyl(.22,.22,1.15,std({color:0x7a1c18,roughness:.55}),5.6,2.5,-5.4,20);const kp=new T.Mesh(new T.SphereGeometry(.22,20,10,0,Math.PI*2,0,Math.PI/2),sack.material);kp.position.set(5.6,3.07,-5.4);g.add(kp);
 // Hantelbank und Gewichte am Rand
 box(1.3,.12,.35,std({color:0x1c1c1e,roughness:.6}),-6.3,.5,-3.2);box(.1,.45,.3,st,-6.8,.22,-3.2);box(.1,.45,.3,st,-5.8,.22,-3.2);
 for(const[x,z]of[[-7.5,-4],[-7.2,-3.4]])zyl(.22,.22,.08,std({color:0x222225,roughness:.4,metalness:.5}),x,.04,z,20);
 // Skyline der Stadt
 const fen=mal(64,128,(c,w,h)=>{c.fillStyle='#7f93a8';c.fillRect(0,0,w,h);for(let y=6;y<h;y+=14)for(let x=5;x<w;x+=13){c.fillStyle=Math.random()<.3?'#dfe9f2':'#5f7389';c.fillRect(x,y,8,8)}},[1,1]);
 for(let i=0;i<70;i++){const z=-rnd(45,110),hh=rnd(6,26)*(-z/60),w=rnd(5,12),d=rnd(4,9),x=rnd(-110,110),m=std({map:fen.clone(),color:new T.Color().setHSL(.58,rnd(.05,.2),rnd(.55,.8)),roughness:.8});m.map.needsUpdate=true;m.map.repeat.set(Math.max(1,w/2.5),Math.max(1,hh/5));
  const b=new T.Mesh(new T.BoxGeometry(w,hh,d),m);b.position.set(x,hh/2-16,z);g.add(b)}
 // Licht: Sonne und heller Himmel
 g.add(new T.HemisphereLight(0xdcefff,0x8a8070,1.1));const s2=new T.DirectionalLight(0xfff3e0,1.4);s2.position.set(-6,9,8);g.add(s2);
 return{g,bg:himmel('#4f95e0','#d9ebf8'),fog:[0xcfe3f3,40,150],env:.45,key:{c:0xfff1dc,i:200,p:[3,9,6]},dust:false}}

// ---------- Hinterhof-Bar ----------
function bar(){const g=new T.Group(),{box,zyl,boden}=teile(g);
 const holz=mal(512,512,(c,w,h)=>{for(let y=0;y<h;y+=32){c.fillStyle=`hsl(${rnd(22,30)},${rnd(35,48)}%,${rnd(20,30)}%)`;c.fillRect(0,y,w,32);rausch(c,w,32,0,[]);for(let i=0;i<40;i++){c.strokeStyle='rgba(0,0,0,.18)';c.beginPath();const yy=y+rnd(2,30);c.moveTo(0,yy);c.bezierCurveTo(w/3,yy+rnd(-3,3),w*2/3,yy+rnd(-3,3),w,yy);c.stroke()}c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,y,w,2);const x=rnd(0,w);c.fillRect(x,y,2,32)}},[6,4]);
 boden(26,17,std({map:holz,roughness:.55,color:0xffffff}),1.2);
 // Fliesen hinter dem Tresen
 const fl=mal(256,256,(c,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle=(x+y)%2?'#e8e2d4':'#2b2b2e';c.fillRect(x*64,y*64,64,64)}},[10,3]);
 const fb=new T.Mesh(new T.PlaneGeometry(10,3).rotateX(-Math.PI/2),std({map:fl,roughness:.35}));fb.position.set(0,.004,-5.6);fb.receiveShadow=true;g.add(fb);
 const wand=mal(256,256,(c,w,h)=>{c.fillStyle='#3a241c';c.fillRect(0,0,w,h);rausch(c,w,h,4000,['#22140f','#4d3328'],.4,[1,4])},[8,3]);
 const wa=new T.Mesh(new T.PlaneGeometry(26,7),std({map:wand,roughness:.9}));wa.position.set(0,3.5,-7);wa.receiveShadow=true;g.add(wa);
 const paneel=std({color:0x2a1810,roughness:.6});box(26,1.2,.08,paneel,0,.6,-6.95,0,false);
 // Tresen mit Hockern
 const ho=std({color:0x5a3520,roughness:.45}),top=std({color:0x7a4a2a,roughness:.25,metalness:.1});box(8,1.05,.7,ho,0,.52,-5);box(8.2,.08,.85,top,0,1.08,-5);
 const me=std({color:0x8c8f94,roughness:.3,metalness:.8}),sitz=std({color:0x6e1414,roughness:.5});for(let i=-3;i<=3;i+=1.5){zyl(.025,.025,.75,me,i,.38,-4.25,8);zyl(.2,.2,.08,sitz,i,.79,-4.25,20)}
 // Regale mit Flaschen
 for(const y of[1.7,2.35]){box(7,.05,.25,ho,0,y,-6.85)}
 for(let i=0;i<34;i++){const x=-3.3+i*.2+rnd(-.03,.03),y=i%2?1.72:2.37,cs=[0x2f6b2a,0x8a4f16,0xc8d8d8,0x3a2a1a,0x1d4d6b][i%5],m=std({color:cs,roughness:.08,metalness:.1,transparent:true,opacity:.85,emissive:cs,emissiveIntensity:.15}),h=rnd(.22,.32);
  const b=new T.Mesh(new T.CylinderGeometry(.035,.04,h,10),m);b.position.set(x,y+h/2+.025,-6.82);g.add(b);const n=new T.Mesh(new T.CylinderGeometry(.012,.02,.09,8),m);n.position.set(x,y+h+.07,-6.82);g.add(n)}
 // Tische am Rand
 for(const x of[-7,7]){zyl(.55,.55,.05,top,x,.75,-2.6,24);zyl(.05,.05,.72,me,x,.37,-2.6,8);for(const s of[-1,1]){box(.4,.05,.4,ho,x+s*.8,.45,-2.6);box(.4,.5,.05,ho,x+s*.8,.7,-2.8);for(const a of[-1,1])for(const b of[-1,1])box(.04,.45,.04,ho,x+s*.8+a*.17,.22,-2.6+b*.17,0,false)}}
 // Neon
 const n1=neon('BAR','#ff3da8',2.4,.85);n1.position.set(-3.6,2.95,-6.9);g.add(n1);const n2=neon('OPEN','#38b6ff',1.6,.55);n2.position.set(-6.6,2.6,-6.9);g.add(n2);const n3=neon('★ 24/7','#ffd23d',1.8,.6);n3.position.set(5.6,2.8,-6.9);g.add(n3);
 for(const[c,x]of[[0xff3da8,-3.6],[0x38b6ff,-6.6],[0xffb23d,5.6]]){const p=new T.PointLight(c,14,7,1.8);p.position.set(x,3,-6.2);g.add(p)}
 // Hängelampen über dem Tresen
 for(const x of[-2.5,0,2.5]){const b=new T.Mesh(new T.SphereGeometry(.1,16,10),new T.MeshBasicMaterial({color:0xffd9a0}));b.position.set(x,2.7,-4.9);g.add(b);zyl(.008,.008,1.2,me,x,3.35,-4.9,4);const p=new T.PointLight(0xffa860,16,6,1.8);p.position.set(x,2.55,-4.9);g.add(p)}
 g.add(new T.HemisphereLight(0xffd2a8,0x3a2418,.85));
 return{g,bg:0x120c0a,fog:[0x1a1210,9,24],env:.18,key:{c:0xffc890,i:150,p:[1.2,5.2,2.9]},dust:true}}

// ---------- Wiese am Waldrand ----------
function wiese(){const g=new T.Group(),{box,zyl,boden}=teile(g);
 const gras=mal(512,512,(c,w,h)=>{c.fillStyle='#5f8a3a';c.fillRect(0,0,w,h);for(let i=0;i<14000;i++){c.strokeStyle=`hsla(${rnd(75,105)},${rnd(35,55)}%,${rnd(22,48)}%,.7)`;c.lineWidth=1;const x=Math.random()*w,y=Math.random()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(-2,2),y-rnd(3,8));c.stroke()}},[22,16]);
 boden(120,90,std({map:gras,roughness:.95,color:0xffffff}),-20);
 // Erdfleck, wo gekämpft wird
 const erde=mal(256,256,(c,w,h)=>{const l=c.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);l.addColorStop(0,'rgba(110,84,56,1)');l.addColorStop(.6,'rgba(110,84,56,.85)');l.addColorStop(1,'rgba(110,84,56,0)');c.fillStyle=l;c.fillRect(0,0,w,h);rausch(c,w,h,3000,['#4a3622','#8a6a48'],.6,[1,3])});
 const ef=new T.Mesh(new T.PlaneGeometry(10,5).rotateX(-Math.PI/2),std({map:erde,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));ef.position.set(0,.003,.2);ef.receiveShadow=true;g.add(ef);
 // Holzzaun
 const hz=std({color:0x7a5a3c,roughness:.9});for(let x=-16;x<=16;x+=2){box(.12,1.2,.12,hz,x,.6,-6)}for(const y of[.5,1])box(32.2,.08,.06,hz,0,y,-6);
 // Heuballen
 const heu=mal(256,128,(c,w,h)=>{c.fillStyle='#c9a85a';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.strokeStyle=`hsla(${rnd(38,48)},55%,${rnd(40,72)}%,.6)`;const x=rnd(0,w),y=rnd(0,h);c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(6,20),y+rnd(-2,2));c.stroke()}},[2,1]);
 const hm=std({map:heu,roughness:1});for(const[x,z,r]of[[-6.5,-4,0],[-5.2,-4.6,.6],[6.2,-4.2,-.3],[9,-3.2,1.2]]){const b=new T.Mesh(new T.CylinderGeometry(.6,.6,1.2,24).rotateZ(Math.PI/2),hm);b.position.set(x,.6,z);b.rotation.y=r;b.castShadow=b.receiveShadow=true;g.add(b)}
 // Bäume in der Ferne
 const st=std({color:0x4a3626,roughness:.95});for(let i=0;i<70;i++){const x=rnd(-70,70),z=-rnd(24,50),s=rnd(.9,1.8),k=[0x2e5a26,0x3c6b2c,0x254a22,0x4a7a34][i%4],lm=std({color:k,roughness:.9,flatShading:true});
  const tr=new T.Mesh(new T.CylinderGeometry(.15*s,.22*s,2.4*s,6),st);tr.position.set(x,1.2*s,z);g.add(tr);for(let j=0;j<3;j++){const b=new T.Mesh(new T.IcosahedronGeometry(rnd(1,1.6)*s,0),lm);b.position.set(x+rnd(-.6,.6)*s,(2.6+j*.8)*s,z+rnd(-.5,.5));g.add(b)}}
 // Hügel am Horizont
 for(let i=0;i<8;i++){const h=new T.Mesh(new T.SphereGeometry(rnd(18,30),16,8),std({color:0x5d7e45,roughness:1}));h.scale.y=.35;h.position.set(-80+i*23,-4,-62-rnd(0,15));g.add(h)}
 g.add(new T.HemisphereLight(0xcfe6ff,0x5a7a3a,1.6));const s2=new T.DirectionalLight(0xfff6e4,1.6);s2.position.set(-5,8,7);g.add(s2);
 return{g,bg:himmel('#3f8ad8','#e3eef2'),fog:[0xdbe8ee,30,110],env:.55,key:{c:0xfff4e0,i:280,p:[3.5,9,6]},dust:false}}

// ---------- U-Bahn-Station ----------
function ubahn(){const g=new T.Group(),{box,zyl,boden}=teile(g);
 const beton=mal(512,512,(c,w,h)=>{c.fillStyle='#8a8b8d';c.fillRect(0,0,w,h);rausch(c,w,h,8000,['#6c6d70','#a5a6a8','#56575a'],.55,[1,4]);c.fillStyle='rgba(40,40,44,.25)';for(let i=0;i<6;i++){c.beginPath();c.ellipse(rnd(0,w),rnd(0,h),rnd(20,60),rnd(10,30),rnd(0,3),0,7);c.fill()}},[6,4]);
 boden(30,12,std({map:beton,roughness:.6,color:0xffffff}),2.4);
 // Bahnsteigkante mit gelbem Streifen, dahinter Gleisbett
 box(30,.02,.35,std({color:0xe8c020,roughness:.5}),0,.01,-3.2,0,false);box(30,.1,.25,std({color:0xd8d8d8,roughness:.5}),0,-.05,-3.6,0,false);
 box(30,1.2,4,std({color:0x2a2622,roughness:1}),0,-.65,-5.6,0,false);for(const x of[-.72,.72])box(30,.12,.08,std({color:0x9a9fa6,roughness:.3,metalness:.9}),0,-.02,-5.6+x,0,false);
 for(let x=-15;x<15;x+=.7)box(.2,.06,2,std({color:0x3b2c22,roughness:1}),x,-.08,-5.6,0,false);
 // Fliesenwand mit Werbung und Stationsschild
 const fl=(farbe)=>mal(256,256,(c,w,h)=>{c.fillStyle='#8f9494';c.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<4;x++){c.fillStyle=farbe;c.fillRect(x*64+2,y*32+2,60,28)}},[8,4]);
 const wa=new T.Mesh(new T.PlaneGeometry(30,5),std({map:fl('#c9cbc4'),roughness:.3}));wa.position.set(0,1.6,-7.6);g.add(wa);
 const band=box(30,.3,.05,std({color:0x1d7a46,roughness:.4}),0,1.95,-7.55,0,false);
 const schild=mal(512,128,(c,w,h)=>{c.fillStyle='#1b3f8a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 78px Inter, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('UNTERGRUND',w/2,h/2+4)});
 const sc=new T.Mesh(new T.PlaneGeometry(3.6,.9),new T.MeshBasicMaterial({map:schild}));sc.position.set(0,2.6,-7.5);g.add(sc);
 for(const[x,c1,c2]of[[-7,'#ff5e1a','#181c24'],[7,'#1e88e5','#f2f2f2']]){const p=mal(256,384,(c,w,h)=>{c.fillStyle=c1;c.fillRect(0,0,w,h);c.fillStyle=c2;c.font='bold 64px Teko, Arial Narrow, sans-serif';c.fillText('FIGHT',20,120);c.fillText('NIGHT',20,190);c.fillRect(20,230,w-40,10)});const m=new T.Mesh(new T.PlaneGeometry(1.4,2.1),std({map:p,roughness:.4}));m.position.set(x,1.5,-7.55);g.add(m)}
 // Decke, Neonröhren, Säulen
 const de=new T.Mesh(new T.PlaneGeometry(30,12).rotateX(Math.PI/2),std({color:0x3a3c40,roughness:.9}));de.position.set(0,4.2,-1.5);g.add(de);
 const ro=new T.MeshBasicMaterial({color:0xeaf6ff});for(const z of[-1,-3.6])for(let x=-9;x<=9;x+=4.5){const r=new T.Mesh(new T.BoxGeometry(1.6,.05,.08),ro);r.position.set(x,4.1,z);g.add(r)}
 for(let x=-9;x<=9;x+=6){const p=new T.PointLight(0xdcefff,14,9,1.6);p.position.set(x,3.8,-1.8);g.add(p)}
 const sa=std({map:fl('#f1efe6'),roughness:.25});sa.map.repeat.set(1,4);for(const x of[-9,-3.8,3.8,9]){box(.6,4.2,.6,sa,x,2.1,-2.9)}
 // Absperrgitter rot-weiß
 const rw=mal(256,32,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#f2f2f2':'#d0202a';c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+32,0);c.lineTo(i*32+16,h);c.lineTo(i*32-16,h);c.fill()}},[1,1]);
 const gm=std({color:0xa6abb2,roughness:.35,metalness:.8});for(const x of[-6.6,6.6]){box(1.8,.22,.05,std({map:rw,roughness:.5}),x,.9,-2.2);for(const s of[-.85,.85]){box(.05,.95,.05,gm,x+s,.47,-2.2);box(.4,.04,.05,gm,x+s,.02,-2.2)}}
 g.add(new T.HemisphereLight(0xd8e6f0,0x4a4844,.6));
 return{g,bg:0x0d0f12,fog:[0x15181c,10,28],env:.2,key:{c:0xe8f2ff,i:130,p:[1.2,4,2.9]},dust:true}}

export const ARENEN=[['keller','Keller'],['rooftop','Rooftop-Gym'],['bar','Bar'],['wiese','Wiese'],['ubahn','U-Bahn']];
export const BAU={rooftop,bar,wiese,ubahn};
