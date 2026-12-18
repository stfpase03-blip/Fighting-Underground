// Waffen fuer den Massaker-Modus: liegen in beiden Faeusten (an den Handknochen), wirken nur bei Schlaegen
// dm: Schaden mal, r: mehr Reichweite (m), cut: schneidet (Blut an Kopf, Bauch, Armen), bl: mehr Blut
import * as T from '../lib/three.module.js';
export const WAFFEN={
 faust:{n:'Fäuste',dm:1},
 ring:{n:'Schlagring',dm:1.4,bl:1.6},
 stock:{n:'Schlagstock',dm:1.65,r:.3,kb:1.35,bl:1.3},
 messer:{n:'Messer',dm:1.3,r:.08,cut:1,bl:2.2}};
const M={stahl:new T.MeshStandardMaterial({color:0xb8bcc2,metalness:1,roughness:.28}),dunkel:new T.MeshStandardMaterial({color:0x17181a,metalness:.3,roughness:.6}),
 gummi:new T.MeshStandardMaterial({color:0x101010,roughness:.85}),klinge:new T.MeshStandardMaterial({color:0xe4e8ec,metalness:.55,roughness:.22}),holz:new T.MeshStandardMaterial({color:0x2a1b12,roughness:.7})};
// Achsen in der Hand: a zu den Knoecheln, b quer ueber die Finger (Zeigefinger-Seite), c Handflaeche
function achsen(fig,s){const J=fig.J,ix=fig.ix,h=J[ix['hand'+s]],a=J[ix['middle_01'+s]].clone().sub(h),L=a.length();a.normalize();
 const b=J[ix['index_01'+s]].clone().sub(J[ix['pinky_01'+s]]);b.addScaledVector(a,-b.dot(a)).normalize();const c=new T.Vector3().crossVectors(a,b);
 const th=J[ix['thumb_01'+s]].clone().sub(h);if(th.dot(c)<0)c.negate();return{a,b,c,L}}
const basis=(x,y,z)=>new T.Matrix4().makeBasis(x,y,z);
function teil(k,A){const g=new T.Group(),{a,c,L}=A,b=A.a.clone().addScaledVector(A.b,.25).normalize(),a2=new T.Vector3().crossVectors(b,c);
 if(k=='ring'){// Buegel quer ueber den Knoecheln, 4 Ringe
  const bar=new T.Mesh(new T.BoxGeometry(.095,.016,.022),M.stahl);bar.applyMatrix4(basis(A.b,a,c));bar.position.copy(a).multiplyScalar(L+.004).addScaledVector(c,.03);g.add(bar);
  for(let i=0;i<4;i++){const r=new T.Mesh(new T.TorusGeometry(.011,.0035,6,12),M.stahl);r.applyMatrix4(basis(c,a,A.b).multiply(new T.Matrix4().makeRotationY(Math.PI/2)));r.position.copy(a).multiplyScalar(L-.008).addScaledVector(A.b,(i-1.5)*.022).addScaledVector(c,.026);g.add(r)}}
 if(k=='stock'){// Griff in der Faust, langer Teil zeigt nach vorn ueber den Daumen hinaus
  const st=new T.Mesh(new T.CylinderGeometry(.013,.016,.62,10),M.dunkel);st.applyMatrix4(basis(a2,b,c));st.position.copy(a).multiplyScalar(L*.6).addScaledVector(c,.024).addScaledVector(b,.24);g.add(st);
  const gr=new T.Mesh(new T.CylinderGeometry(.018,.018,.12,10),M.gummi);gr.applyMatrix4(basis(a2,b,c));gr.position.copy(a).multiplyScalar(L*.6).addScaledVector(c,.022);g.add(gr)}
 if(k=='messer'){const gr=new T.Mesh(new T.BoxGeometry(.022,.11,.016),M.holz);gr.applyMatrix4(basis(a2,b,c));gr.position.copy(a).multiplyScalar(L*.6).addScaledVector(c,.022);g.add(gr);
  const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.018,0);sh.quadraticCurveTo(.02,.11,0,.17);sh.lineTo(-.004,.16);sh.lineTo(0,0);
  const bl=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.002,bevelEnabled:false}),M.klinge);bl.geometry.translate(-.009,0,-.001);bl.applyMatrix4(basis(a2,b,c));bl.position.copy(a).multiplyScalar(L*.6).addScaledVector(c,.024).addScaledVector(b,.05);g.add(bl)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
// an beide Haende haengen; gibt Funktion zum Abnehmen
export function bewaffnen(fig,k){if(fig.waffe){for(const g of fig.waffe)g.removeFromParent();fig.waffe=null}if(!k||k=='faust')return;
 fig.waffe=['_l','_r'].map(s=>{const g=teil(k,achsen(fig,s));fig.bones[fig.ix['hand'+s]].add(g);return g})}
