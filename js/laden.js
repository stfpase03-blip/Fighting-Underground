// Ladebildschirme: Start (Logo, Balken, Tipps) und VS-Karte vor dem Kampf
import{$}from'./kern.js';import{t}from'./sprache.js';import{E}from'./einst.js';import*as snd from'./ton.js';
const TIPS={de:['Blocke im richtigen Moment und schlag sofort zurück: Konter treffen am härtesten.','Ist der schmale Balken unter deinem Leben leer, bricht deine Deckung.','Zweimal kurz vor oder zurück: schneller Schritt.','Runter + Tritt trifft das Bein und geht unter der Deckung durch.','Ducken lässt hohe Schläge ins Leere gehen.','Tippe Schlag mehrmals: Führhand, Gerade, Haken.','Im Massaker zuerst den nächsten Gegner, dann umdrehen.','Der Kopftritt ist langsam, aber er schickt Gegner zu Boden.'],
 en:['Block at the right moment and hit back at once: counters hit hardest.','When the thin bar under your health is empty, your guard breaks.','Tap forward or back twice: quick step.','Down + kick hits the leg and gets under the guard.','Ducking makes high punches miss.','Tap punch several times: jab, cross, hook.','In Massacre, take out the closest enemy first, then turn around.','The head kick is slow, but it drops opponents.']};
let ti=Math.random()*8|0,tt=0;
function tipp(){const L=TIPS[E.lang]||TIPS.de,e=$('tip');if(!e)return;e.style.opacity=0;setTimeout(()=>{e.innerHTML='';const i=document.createElement('i');i.textContent=t('Tipp');e.append(i,L[ti++%L.length]);e.style.opacity=1},300)}
tipp();tt=setInterval(tipp,3200);
// Start fertig: Ladebildschirm ausblenden, Menü zeigen
export function bootFertig(){const b=$('boot');$('menu').hidden=false;b.classList.add('weg');clearInterval(tt);setTimeout(()=>b.hidden=true,550)}
export function bootFehler(html){const b=$('boot');clearInterval(tt);b.querySelector('#ld').hidden=true;$('tip').innerHTML=html}
// VS-Karte: zeigt Namen und Modus, mindestens ms lang; gibt Promise, dann weg() für den Übergang in die Arena
export function vs(n1,n2,sub2,modus,ms=1700){const v=$('vs');$('vs1').textContent=n1;$('vs2').textContent=n2;$('vs1s').textContent='Spieler';$('vs2s').textContent=sub2||'';$('vsm').textContent=modus;snd.riser();
 v.classList.remove('weg');v.hidden=false;for(const e of v.querySelectorAll('.sd,.vv')){e.style.animation='none';void e.offsetWidth;e.style.animation=''}
 const t0=performance.now();return{warte:()=>new Promise(r=>setTimeout(r,Math.max(0,ms-(performance.now()-t0)))),weg:()=>{v.classList.add('weg');setTimeout(()=>{v.hidden=true},480)}}}
