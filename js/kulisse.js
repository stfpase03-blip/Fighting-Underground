// Was alle Arenen verbindet: abgenutzter Kampfkreis am Boden, das Logo (Graffiti oder Banner), Feuertonnen.
// Alles selbst gezeichnet (Canvas), nichts Fremdes. kulisse(name, gruppe) gibt einen Takt für das Feuer zurück (oder null).
import * as T from '../lib/three.module.js';
const rnd=(a,b)=>a+Math.random()*(b-a),SCHRIFT='Teko,"Arial Narrow",Impact,sans-serif';
function bild(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Farbe abschaben: viele kleine Löcher
function abnutzen(g,w,h,n,a=.8){g.globalCompositeOperation='destination-out';for(let i=0;i<n;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*a})`;const r=Math.random()**3*7+.6;g.beginPath();g.arc(Math.random()*w,Math.random()*h,r,0,7);g.fill()}g.globalCompositeOperation='source-over'}
function logo(g,w,h){g.textAlign='center';g.textBaseline='middle';
 const zeile=(text,y,px,farbe)=>{g.font=`bold ${px}px ${SCHRIFT}`;const b=Math.min(w*.92,g.measureText(text).width);g.lineJoin='round';g.lineWidth=px*.12;g.strokeStyle='#14100e';g.strokeText(text,w/2,y,b);g.fillStyle=farbe;g.fillText(text,w/2,y,b)};
 zeile('FIGHTING',h*.34,h*.42,'#e9e2d4');zeile('UNDERGROUND',h*.7,h*.3,'#ff5e1a')}
// gesprühtes Logo direkt auf die Wand: weicher Sprühnebel, Läufer, abgeschabt
function graffiti(w){const t=bild(1024,384,(g,W,H)=>{g.shadowColor='rgba(20,12,8,.85)';g.shadowBlur=22;logo(g,W,H);g.shadowBlur=0;
  g.fillStyle='rgba(255,94,26,.75)';for(let i=0;i<14;i++){const x=rnd(W*.18,W*.82),y=H*.8,l=rnd(14,60);g.fillRect(x,y,3,l);g.beginPath();g.arc(x+1.5,y+l,3,0,7);g.fill()}abnutzen(g,W,H,2600)});
 return new T.Mesh(new T.PlaneGeometry(w,w*.375),new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.85,opacity:.92}))}
// Stoffbanner mit Falten und Ösen
function banner(w){const t=bild(1024,384,(g,W,H)=>{g.fillStyle='#1b1a1c';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=4){g.fillStyle=`rgba(${Math.sin(x*.035)>0?'255,255,255':'0,0,0'},${Math.abs(Math.sin(x*.035))*.07})`;g.fillRect(x,0,4,H)}
  logo(g,W,H);g.strokeStyle='#ff5e1a';g.lineWidth=8;g.strokeRect(14,14,W-28,H-28);g.fillStyle='#b8b4ac';for(const x of[34,W-34])for(const y of[34,H-34]){g.beginPath();g.arc(x,y,9,0,7);g.fill()}
  for(let i=0;i<500;i++){g.fillStyle=`rgba(90,70,50,${Math.random()*.12})`;g.fillRect(Math.random()*W,H*Math.random()**.4,rnd(2,9),rnd(2,9))}});
 const geo=new T.PlaneGeometry(w,w*.375,24,4),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*5.5)*.025);geo.computeVertexNormals();
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({map:t,roughness:.95,side:T.DoubleSide}));m.receiveShadow=true;return m}
// Kampfkreis: abgetretene Farbe, liegt unter Blut und Schatten
function kreis(deck){const t=bild(1024,1024,(g,W)=>{const c=W/2;g.translate(c,c);
  const ring=(r,b,farbe)=>{g.strokeStyle=farbe;g.lineWidth=b;g.beginPath();g.arc(0,0,r,0,7);g.stroke()};ring(470,26,'#ff6a2a');ring(436,7,'#e9e2d4');
  g.strokeStyle='#e9e2d4';g.lineWidth=14;for(const x of[-120,120]){g.beginPath();g.moveTo(x,-50);g.lineTo(x,50);g.stroke()}
  g.textAlign='center';g.textBaseline='middle';g.font=`bold 150px ${SCHRIFT}`;g.fillStyle='rgba(233,226,212,.3)';g.fillText('FU',0,6);g.setTransform(1,0,0,1,0,0);abnutzen(g,W,W,9000,1)});
 const m=new T.Mesh(new T.PlaneGeometry(6.4,6.4).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,transparent:true,opacity:deck,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-3}));
 m.position.y=.002;m.renderOrder=-2;m.receiveShadow=true;return m}
// brennende Tonne mit Flammen, Schein und flackerndem Licht
function tonne(g,x,z,y=0){const rost=new T.MeshStandardMaterial({map:bild(256,256,(c,W,H)=>{c.fillStyle='#4a2a1a';c.fillRect(0,0,W,H);for(let i=0;i<1400;i++){c.fillStyle=`hsla(${rnd(8,30)},${rnd(20,55)}%,${rnd(8,32)}%,.6)`;c.beginPath();c.arc(Math.random()*W,Math.random()*H,rnd(1,7),0,7);c.fill()}c.fillStyle='#ffb050';for(let i=0;i<7;i++){c.beginPath();c.ellipse(18+i*36,H*.8,7,13,0,0,7);c.fill()}}),roughness:.75,metalness:.45,side:T.DoubleSide});
 const f=new T.Mesh(new T.CylinderGeometry(.3,.29,.9,20,1,true),rost);f.position.set(x,y+.45,z);f.castShadow=true;g.add(f);
 const fl=bild(128,192,(c,W,H)=>{const r=c.createRadialGradient(W/2,H*.78,4,W/2,H*.66,H*.5);r.addColorStop(0,'rgba(255,240,180,1)');r.addColorStop(.35,'rgba(255,150,40,.85)');r.addColorStop(1,'rgba(200,40,0,0)');c.fillStyle=r;c.beginPath();c.moveTo(W/2,4);c.bezierCurveTo(W*.62,H*.4,W,H*.55,W*.82,H*.84);c.quadraticCurveTo(W/2,H*1.04,W*.18,H*.84);c.bezierCurveTo(0,H*.55,W*.38,H*.4,W/2,4);c.fill()});
 const sm=new T.SpriteMaterial({map:fl,blending:T.AdditiveBlending,depthWrite:false,fog:false}),F=[0,1,2].map(i=>{const s=new T.Sprite(sm);s.center.set(.5,.12);s.position.set(x+(i-1)*.1,y+.82,z);g.add(s);return s});
 const l=new T.PointLight(0xff8a30,9,7,1.7);l.position.set(x,y+1.3,z+.3);g.add(l);
 return t=>{F.forEach((s,i)=>{const k=1+Math.sin(t*(9+i*2.3)+i*2)*.16+Math.sin(t*(17+i*3.1))*.1;s.scale.set(.34*(2-k),.6*k*(i==1?1.25:.85),1)});l.intensity=9*(1+Math.sin(t*11+x)*.12+Math.sin(t*23)*.08)}}
const pfosten=(g,xs,z,h)=>{const m=new T.MeshStandardMaterial({color:0x3a2a1c,roughness:.95});for(const x of xs){const p=new T.Mesh(new T.CylinderGeometry(.06,.08,h,10),m);p.position.set(x,h/2,z);p.castShadow=true;g.add(p)}};
export function kulisse(n,g){const leg=(o,x,y,z)=>{o.position.set(x,y,z);g.add(o)},takte=[];
 g.add(kreis(n=='wiese'?.36:n=='bar'?.42:.52));
 if(n=='keller'){leg(graffiti(3.3),0,2.15,-5.02);takte.push(tonne(g,-6.6,-3.6))}
 if(n=='rooftop'){leg(banner(3),0,2.2,-5.22);takte.push(tonne(g,-4.7,-4.6))}
 if(n=='wiese'){pfosten(g,[-1.75,1.75],-6.62,2.6);leg(banner(3.4),0,1.95,-6.55);takte.push(tonne(g,-4.1,-4.9),tonne(g,4.1,-4.9))}
 if(n=='ubahn'){leg(graffiti(3.6),-.5,1.75,-7.57);takte.push(tonne(g,2.9,-2.75))}
 return takte.length?t=>{for(const f of takte)f(t)}:null}
