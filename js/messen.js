// Messung direkt am Handy: auf die FPS-Zeile tippen. Der Kampf steht still, nacheinander
// wird je ein Teil abgeschaltet und gezählt, wie viele Bilder pro Sekunde dann gehen.
import * as T from '../lib/three.module.js';
import {$,W} from './kern.js';
import {blank} from './figur.js';
export function messen(R,S,anzeige){
 if(window.MESS)return;const M=window.MESS={leer:false},zurueck=[],pr=R.getPixelRatio();
 const weg=f=>{const L=[];S.traverse(o=>{if(o.visible&&f(o)){o.visible=false;L.push(o)}});zurueck.push(()=>L.forEach(o=>o.visible=true))};
 const stil=ids=>{for(const id of ids){const e=$(id);if(!e)continue;const v=e.style.visibility;e.style.visibility='hidden';zurueck.push(()=>e.style.visibility=v)}};
 // nur die eigene Figur zerlegen (sie ist die aufwendigste)
 const P=W.P1.f,meins=f=>weg(o=>o.isSkinnedMesh&&ist(o,P.root)&&f(o));
 const ist=(o,w)=>{for(;o;o=o.parent)if(o===w)return true;return false};
 const haare=['hair','bart','kurz','flaum',''],haut=['body','eyes','brows','lash'];
 const FAELLE=[
  ['normal',()=>{}],
  ['ohne deine Tattoos',()=>{const u=P.skin.userData.u.uTat,a=u.value;u.value=blank;zurueck.push(()=>u.value=a)}],
  ['ohne deine Haare und Bart',()=>meins(o=>haare.includes(o.name))],
  ['ohne deine Kleidung',()=>meins(o=>![...haare,...haut].includes(o.name))],
  ['ohne deine Haut',()=>meins(o=>haut.includes(o.name))],
  ['ohne deinen Schatten',()=>{const L=[];P.root.traverse(o=>{if(o.castShadow){o.castShadow=false;L.push(o)}});zurueck.push(()=>L.forEach(o=>o.castShadow=true))}],
  ['ohne dich selbst',()=>weg(o=>o===P.root)],
  ['normal nochmal',()=>{}]];
 const box=document.createElement('div');box.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:200;font:13px monospace;white-space:pre;color:#0f0;background:#000e;padding:10px 14px;border:1px solid #0f0';
 document.body.appendChild(box);const zeilen=[];let i=0,t0=0,n=0;
 const ende=()=>{box.remove();window.MESS=null};
 const zeig=t=>box.textContent='Messung'+(anzeige?' '+anzeige:'')+' (Kampf steht still)\n'+zeilen.join('\n')+(t?'\n'+t:'');
 const schritt=t=>{
  if(!t0){FAELLE[i][1]();t0=t;n=0;zeig(FAELLE[i][0]+' …')}
  else if(t-t0>1000){n++;if(!M.ab)M.ab=t}// erste Sekunde zum Einschwingen nicht zählen
  if(M.ab&&t-M.ab>=2000){zeilen.push(Math.round((n-1)*1000/(t-M.ab))+' fps  '+Math.round(R.info.render.triangles/1000)+'k  '+FAELLE[i][0]);while(zurueck.length)zurueck.pop()();M.ab=0;t0=0;
   if(++i==FAELLE.length){zeig('Bitte Screenshot machen, dann hier tippen');box.onclick=ende;return}}
  requestAnimationFrame(schritt)};
 requestAnimationFrame(schritt)}
