// Waffen: hängen an den Handknochen; kleine in beiden Fäusten, große nur in der hinteren Schlaghand (Sichtbarkeit in kaempfer.js)
// dm: Schaden mal, r: mehr Reichweite (m), cut: schneidet (Blut an Kopf, Bauch, Armen), bl: mehr Blut
import * as T from '../lib/three.module.js';
// art: faust (Schläge), stich (Stiche und Schnitte), hieb (ausholende Schwünge); len: Länge ab Faust (m); sp: Tempo (schwer = langsam)
// hs: Treffer-Pause mal; zwei: in beiden Fäusten (sonst nur in der hinteren Schlaghand); stumpf: mehr Schwellung/Bluterguss; cut: schneidet
export const WAFFEN={
 faust:{n:'Fäuste',art:'faust',dm:1,zwei:1},
 ring:{n:'Schlagring',art:'faust',dm:1.4,bl:1.6,zwei:1,stumpf:1.4},
 kette:{n:'Kette',art:'faust',dm:1.35,bl:1.5,zwei:1,stumpf:1.3},
 messer:{n:'Kampfmesser',art:'stich',dm:1.35,r:.1,cut:1,bl:2.4,len:.2,sp:1.12},
 machete:{n:'Machete',art:'hieb',dm:1.5,r:.4,cut:1,bl:2.6,len:.5,sp:.92,hs:1.3,kb:1.2},
 stock:{n:'Teleskop-Schlagstock',art:'hieb',dm:1.35,r:.42,kb:1.35,bl:1.3,len:.52,sp:1.02,hs:1.2,stumpf:1.5},
 holz:{n:'Baseballschläger (Holz)',art:'hieb',dm:1.8,r:.55,kb:1.7,bl:1.4,len:.66,sp:.85,hs:1.5,stumpf:1.8},
 alu:{n:'Baseballschläger (Alu)',art:'hieb',dm:1.6,r:.55,kb:1.6,bl:1.4,len:.66,sp:.92,hs:1.4,stumpf:1.7},
 rohr:{n:'Eisenrohr',art:'hieb',dm:1.85,r:.48,kb:1.6,bl:1.5,len:.6,sp:.8,hs:1.6,stumpf:1.8},
 brech:{n:'Brechstange',art:'hieb',dm:1.9,r:.5,kb:1.7,bl:1.6,len:.62,sp:.78,hs:1.6,stumpf:1.6}};
// Holzmaserung und Rost als kleine gemalte Bilder (keine Dateien)
function bild(f){const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');f(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const holzB=bild(g=>{g.fillStyle='#a97e4f';g.fillRect(0,0,64,256);for(let i=0;i<40;i++){g.strokeStyle=`rgba(${70+Math.random()*30|0},${40+Math.random()*20|0},20,${.15+Math.random()*.3})`;g.lineWidth=.5+Math.random()*2;g.beginPath();const x=Math.random()*64;g.moveTo(x,0);for(let y=0;y<=256;y+=16)g.lineTo(x+Math.sin(y*.05+i)*3,y);g.stroke()}});
const rostB=bild(g=>{g.fillStyle='#6b6a66';g.fillRect(0,0,64,256);for(let i=0;i<500;i++){const r=Math.random();g.fillStyle=r<.5?`rgba(120,55,25,${Math.random()*.5})`:`rgba(40,30,25,${Math.random()*.4})`;g.beginPath();g.arc(Math.random()*64,Math.random()*256,1+Math.random()*5,0,7);g.fill()}});
const M={stahl:new T.MeshStandardMaterial({color:0xb8bcc2,metalness:1,roughness:.28}),dunkel:new T.MeshStandardMaterial({color:0x1b1c1f,metalness:.85,roughness:.35}),
 gummi:new T.MeshStandardMaterial({color:0x101010,roughness:.85}),klinge:new T.MeshStandardMaterial({color:0xdfe3e8,metalness:1,roughness:.18}),griff:new T.MeshStandardMaterial({color:0x1a1512,roughness:.7}),
 holz:new T.MeshStandardMaterial({map:holzB,color:0xffffff,roughness:.55}),alu:new T.MeshStandardMaterial({color:0x9aa3ad,metalness:1,roughness:.32}),
 rost:new T.MeshStandardMaterial({map:rostB,color:0xffffff,metalness:.7,roughness:.75}),rot:new T.MeshStandardMaterial({color:0x6e1410,metalness:.6,roughness:.45})};
// Achsen in der Hand: a zu den Knoecheln, b quer ueber die Finger (Zeigefinger-Seite), c Handflaeche
function achsen(fig,s){const J=fig.J,ix=fig.ix,h=J[ix['hand'+s]],a=J[ix['middle_01'+s]].clone().sub(h),L=a.length();a.normalize();
 const b=J[ix['index_01'+s]].clone().sub(J[ix['pinky_01'+s]]);b.addScaledVector(a,-b.dot(a)).normalize();const c=new T.Vector3().crossVectors(a,b);
 const th=J[ix['thumb_01'+s]].clone().sub(h);if(th.dot(c)<0)c.negate();return{a,b,c,L}}
const basis=(x,y,z)=>new T.Matrix4().makeBasis(x,y,z);
// Griff wie in echt: der Stiel liegt quer in der Faust (im Tunnel der gekrümmten Finger), die Spitze zeigt zur Daumenseite und kippt leicht zu den Knöcheln
export const griff=A=>({b:A.b.clone().addScaledVector(A.a,.35).normalize(),G:A.a.clone().multiplyScalar(A.L*.8).addScaledVector(A.c,.028)});
function teil(k,A){const g=new T.Group(),{a,c,L}=A,{b,G}=griff(A),a2=new T.Vector3().crossVectors(b,c);
 // Hilfe: Körper entlang der Waffen-Achse b, Griff in der Faust (von -gl/2 bis Länge l)
 const lang=(geo,mat,von)=>{const m=new T.Mesh(geo,mat);m.applyMatrix4(basis(a2,b,c));m.position.copy(G).addScaledVector(b,von);g.add(m);return m};
 const lathe=(pr,mat)=>{const pts=pr.map(([y,r])=>new T.Vector2(r,y));const m=new T.Mesh(new T.LatheGeometry(pts,14),mat);m.applyMatrix4(basis(a2,b,c));m.position.copy(G).addScaledVector(b,-.09);g.add(m);return m};
 if(k=='ring'){// Buegel quer ueber den Knoecheln, 4 Ringe
  const bar=new T.Mesh(new T.BoxGeometry(.095,.016,.022),M.stahl);bar.applyMatrix4(basis(A.b,a,c));bar.position.copy(a).multiplyScalar(L+.004).addScaledVector(c,.03);g.add(bar);
  for(let i=0;i<4;i++){const r=new T.Mesh(new T.TorusGeometry(.011,.0035,6,12),M.stahl);r.applyMatrix4(basis(c,a,A.b).multiply(new T.Matrix4().makeRotationY(Math.PI/2)));r.position.copy(a).multiplyScalar(L-.008).addScaledVector(A.b,(i-1.5)*.022).addScaledVector(c,.026);g.add(r)}}
 if(k=='stock'){// Griff in der Faust, langer Teil zeigt nach vorn ueber den Daumen hinaus
  for(const[r0,l0,o0]of[[.016,.22,.07],[.012,.2,.26],[.009,.18,.43]]){const st=new T.Mesh(new T.CylinderGeometry(r0*.9,r0,l0,10),M.dunkel);st.applyMatrix4(basis(a2,b,c));st.position.copy(G).addScaledVector(b,o0);g.add(st)}{const kp=new T.Mesh(new T.SphereGeometry(.012,8,6),M.dunkel);kp.position.copy(G).addScaledVector(b,.53);g.add(kp)}
  const gr=new T.Mesh(new T.CylinderGeometry(.018,.018,.12,10),M.gummi);gr.applyMatrix4(basis(a2,b,c));gr.position.copy(G);g.add(gr)}
 if(k=='messer'){lang(new T.BoxGeometry(.05,.008,.024),M.dunkel,.06);const gr=new T.Mesh(new T.BoxGeometry(.024,.12,.018),M.griff);gr.applyMatrix4(basis(a2,b,c));gr.position.copy(G);g.add(gr);
  const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.024,0);sh.quadraticCurveTo(.026,.15,0,.22);sh.lineTo(-.006,.2);sh.lineTo(-.004,.12);sh.lineTo(0,0);
  const bl=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.002,bevelEnabled:false}),M.klinge);bl.geometry.translate(-.009,0,-.001);bl.applyMatrix4(basis(a2,b,c));bl.position.copy(G).addScaledVector(b,.05);g.add(bl)}
 if(k=='kette'){// Kette mehrfach um die Faust gewickelt, Ende hängt herab
  for(let w=0;w<3;w++)for(let i=0;i<9;i++){const an=i/9*Math.PI*2,l=new T.Mesh(new T.TorusGeometry(.009,.0028,5,10),M.stahl),ce=a.clone().multiplyScalar(L*(.35+w*.2)),rr=.04;
   l.position.copy(ce).addScaledVector(A.b,Math.cos(an)*rr).addScaledVector(c,Math.sin(an)*rr*.8+.01);l.lookAt(l.position.clone().add(a));l.rotateZ(i%2?Math.PI/2:0);g.add(l)}
  for(let i=0;i<5;i++){const l=new T.Mesh(new T.TorusGeometry(.009,.0028,5,10),M.stahl);l.position.copy(a).multiplyScalar(L*.5).addScaledVector(c,-.045-i*.016).addScaledVector(A.b,-.03);l.lookAt(l.position.clone().add(c));l.rotateY(i%2?Math.PI/2:0);g.add(l)}}
 if(k=='machete'){lang(new T.BoxGeometry(.026,.13,.02),M.griff,0);const sh=new T.Shape();sh.moveTo(-.022,0);sh.lineTo(.02,0);sh.lineTo(.03,.36);sh.quadraticCurveTo(.03,.44,-.012,.45);sh.lineTo(-.024,.36);sh.lineTo(-.022,0);
  const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.003,bevelEnabled:true,bevelThickness:.001,bevelSize:.002,bevelSegments:1}),M.klinge);m.geometry.translate(0,0,-.0015);m.applyMatrix4(basis(a2,b,c));m.position.copy(G).addScaledVector(b,.065);g.add(m);
  const gd=lang(new T.BoxGeometry(.05,.008,.026),M.dunkel,.065)}
 if(k=='holz'||k=='alu'){const mt=k=='holz'?M.holz:M.alu;lathe([[0,.022],[.012,.026],[.02,.014],[.3,.015],[.5,.028],[.62,.034],[.74,.035],[.75,.03],[.752,0]],mt);if(k=='alu')lang(new T.CylinderGeometry(.0165,.0165,.2,12),M.gummi,0)}
 if(k=='rohr'){lang(new T.CylinderGeometry(.019,.019,.72,12,1,true),M.rost,.27);lang(new T.TorusGeometry(.019,.006,6,14).rotateX(Math.PI/2),M.rost,.63)}
 if(k=='brech'){const cu=new T.CatmullRomCurve3([new T.Vector3(0,-.08,0),new T.Vector3(0,.5,0),new T.Vector3(0,.6,.015),new T.Vector3(.04,.66,.05),new T.Vector3(.075,.64,.08)]);
  const m=new T.Mesh(new T.TubeGeometry(cu,30,.012,8),M.rot);m.applyMatrix4(basis(a2,b,c));m.position.copy(G);g.add(m)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
// an beide Haende haengen; gibt Funktion zum Abnehmen
export function bewaffnen(fig,k){if(fig.waffe){for(const g of fig.waffe)g.removeFromParent();fig.waffe=null}if(!k||k=='faust')return;
 fig.waffe=['_l','_r'].map(s=>{const A=achsen(fig,s),g=teil(k,A);g.userData.griff={...griff(A),a:A.a,c:A.c};fig.bones[fig.ix['hand'+s]].add(g);return g});fig.waffe.zwei=!!WAFFEN[k].zwei}
