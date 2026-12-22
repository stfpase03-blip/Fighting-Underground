// Einstellungen: Overlay mit Tabs (Ton, Grafik, Steuerung, Sprache) und Anwenden auf Spiel, Ton und Grafik
import{E,QS,setze,beiAenderung}from'./einst.js';import{W}from'./kern.js';import{GR}from'./bild.js';import*as snd from'./ton.js';import{uebersetzen}from'./sprache.js';

// ---------- Anwenden ----------
let schattenGr=-1;
function grafik(){const q=QS[E.q],k=W.H&&W.H.key;if(!k)return;
 const mobil=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0,sh=mobil&&E.q==='hoch'?1024:q.sh;
 if(sh!=schattenGr){schattenGr=sh;k.castShadow=sh>0;if(sh){k.shadow.mapSize.set(sh,sh);if(k.shadow.map){k.shadow.map.dispose();k.shadow.map=null}}}
 if(W.H.dust){W.H.dust.userData.fx=!!q.fx;W.H.dust.visible=!!q.fx&&W.H.dust.userData.an!==false}}
function anwenden(e,k){snd.mix(e);const r=document.documentElement.style;r.setProperty('--ks',e.ks);r.setProperty('--ko',e.ko);if(!k||k=='q')grafik()}
// beim Start (nach dem Laden der Halle) einmal alles setzen
export function optStart(){beiAenderung(anwenden)}

// ---------- Bausteine ----------
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a)n=='on'?Object.entries(a[n]).forEach(([x,f])=>e.addEventListener(x,f)):e.setAttribute(n,a[n]);for(const c of k)if(c!=null)e.append(c);return e};
const pz=v=>Math.round(v*100)+' %';
function regler(k,lo=0,hi=1,an){const w=h('span',{class:'wert'},pz(E[k])),i=h('input',{class:'rg',type:'range',min:lo,max:hi,step:.01,value:E[k],'aria-label':k});
 const p=()=>i.style.setProperty('--p',((i.value-lo)/(hi-lo)*100)+'%');p();
 i.addEventListener('input',()=>{p();w.textContent=pz(+i.value);setze(k,+i.value)});if(an)i.disabled=!E[an];i._an=an;return[i,w]}
function schalter(k,ziel){const b=h('button',{class:'sw2',role:'switch','aria-checked':!!E[k]});b.onclick=()=>{setze(k,E[k]?0:1);b.setAttribute('aria-checked',!!E[k]);if(ziel)ziel.disabled=!E[k]};return b}
function wahl(k,opts,f){const s=h('div',{class:'seg',role:'group'});for(const[v,n]of opts){const b=h('button',{'aria-pressed':E[k]===v},n);b.onclick=()=>{f?f(v):setze(k,v);for(const c of s.children)c.setAttribute('aria-pressed',c===b)};s.append(b)}return s}
const zeile=(n,sub,...c)=>h('div',{class:'zeile'+(c.length<2?' z2':'')},h('div',{class:'nm2'},n,sub?h('em',{},sub):null),...c);
function lautZeile(n,k,an){const[i,w]=regler(k,0,1,an);const z=zeile(n,null,i,h('div',{style:'display:flex;gap:10px;align-items:center'},w,schalter(an,i)));return z}

// ---------- Seiten ----------
const SEITEN={
 Ton:()=>[lautZeile('Gesamtlautstärke','vol','volOn'),lautZeile('Schläge und Treffer','fx','fxOn'),lautZeile('Musik und Atmosphäre','amb','ambOn')],
 Grafik:()=>[zeile('Qualität','Niedrig: schnell, ohne Schatten. Ultra: volle Schärfe, braucht ein neues Handy.',wahl('q',[['niedrig','Niedrig'],['mittel','Mittel'],['hoch','Hoch'],['ultra','Ultra']])),
  zeile('Stil',null,wahl('_st',[[0,'Echt'],[1,'Comic']].map(([v,n])=>[v,n]),v=>{GR.comic=!!v})),
  zeile('Kamera-Wackeln','Bildschirm wackelt bei Treffern',schalter('shake')),zeile('Treffer-Pause','Kurzes Einfrieren bei harten Treffern',schalter('stop'))],
 Blut:()=>[zeile('Blut und Verletzungen','Aus: keine Wunden, kein Blut. Viel: mehr Blut, schneller Platzwunden, größere Blutlachen. Gilt ab dem nächsten Treffer.',wahl('blut',[[0,'Aus'],[1,'Wenig'],[2,'Normal'],[3,'Viel']]))],
 Steuerung:()=>{const[a,wa]=regler('ks',.7,1.4),[b,wb]=regler('ko',.3,1);return[zeile('Tasten-Größe',null,a,wa),zeile('Tasten-Sichtbarkeit',null,b,wb)]},
 Spiel:()=>[zeile('Schwierigkeit',null,wahl('diff',[[0,'Leicht'],[1,'Normal'],[2,'Schwer'],[3,'Albtraum']]))],
 Sprache:()=>[zeile('Sprache',null,wahl('lang',[['de','Deutsch'],['en','English']]))]};
let tab='Ton';
export function optOpen(){if(document.getElementById('opt'))return;E._st=GR.comic?1:0;
 const bd=h('div',{class:'bd'}),tabs=h('div',{class:'tabs2',role:'tablist'});
 const zeig=n=>{tab=n;E._st=GR.comic?1:0;bd.replaceChildren(...SEITEN[n]());for(const b of tabs.children)b.setAttribute('aria-selected',b.dataset.t==n)};
 for(const n in SEITEN){const b=h('button',{role:'tab','data-t':n},n);b.onclick=()=>zeig(n);tabs.append(b)}
 const zu=h('button',{class:'bt2'},'Fertig'),x=h('button',{class:'ib','aria-label':'Zurück'});x.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
 const o=h('div',{id:'opt',role:'dialog','aria-modal':'true'},h('div',{class:'opt'},h('header',{},h('h2',{},'Einstellungen'),x),tabs,bd,h('footer',{},h('span',{},'Wird automatisch gespeichert.'),zu)));
 const weg=()=>o.remove();zu.onclick=weg;x.onclick=weg;o.addEventListener('pointerdown',e=>{if(e.target===o)weg()});
 document.body.append(o);zeig(tab);uebersetzen()}
