// Kontakt-Schatten: weiche dunkle Flecken unter Füßen und Becken (billig, auch ohne Schatten-Einstellung; Kämpfer "stehen" sichtbar auf dem Boden)
import * as T from '../lib/three.module.js';import{S}from'./bild.js';
let tex=null;const geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function fleck(){if(!tex){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.45,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);tex=new T.CanvasTexture(c)}
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,fog:true}));m.renderOrder=1;S.add(m);return m}
const sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
// FO = Fuß links (12), rechts 20, Becken 0
export function kontakt(f){if(!f.ks)f.ks=[fleck(),fleck(),fleck()];const P=f.pos,an=f.f.root.visible&&f.f.root.parent!=null;
 for(let k=0;k<3;k++){const m=f.ks[k];m.visible=an;if(!an)continue;const p=P[k==2?0:12+k*8],h=Math.max(0,p.y-(k==2?.1:.04));
  if(k<2){const a=.5*(1-sm(h/.3));m.material.opacity=a;m.position.set(p.x,.0025,p.z);m.scale.set(.32+h*.6,1,.2+h*.4)}
  else{const a=.38*(1-sm((h-.2)/.9));m.material.opacity=a;m.position.set(p.x,.0022,p.z);const s=.75+Math.max(0,.9-h)*.6;m.scale.set(s,1,s*.7)}}}

// Geometrie und Textur sind geteilt; nur die pro Kämpfer erzeugten Materialien entsorgen.
export function kontaktWeg(f){for(const m of f.ks||[]){m.removeFromParent();m.material.dispose()}f.ks=null}
