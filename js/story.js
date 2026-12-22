// Story: ein Weg durch die Stadt. Erster Ort ist die Gasse (js/weg.js + js/gasse.js), weitere folgen.
import{$,G}from'./kern.js';import{menu}from'./menue.js';import{kaempferBereit}from'./auswahl.js';
import{karriere,stufe,freiXP}from'./karriere.js';import{werteListe}from'./upgrades.js';import{STATIONEN,fortschritt,wegStart}from'./weg.js';
const ORTE=['Die Gasse','Hinterhof','Verlassene Fabrik','Hafen-Dock','U-Bahn','Underground-Arena'];
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k)if(x!=null)e.append(typeof x=='string'?document.createTextNode(x):x);return e};
{const s=document.createElement('style');s.textContent='#so .kaps{gap:5px}#so .kap{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;min-height:0}';document.head.append(s)}
function pane(){let o=$('so');if(!o){o=el('div','pane');o.id='so';document.body.append(o)}o.hidden=false;o.innerHTML='';return o}
const weg=()=>{const o=$('so');if(o)o.hidden=true};
let info='';export const storyInfo=t=>{info=t};
// Übersicht: Stufe, XP, Geld, der Weg, Werte
function uebersicht(){const k=karriere(),l=stufe(k.xp),o=pane(),n=fortschritt(),fertig=n>=STATIONEN.length;
 const kopf=el('header','ph',el('h2',null,'Story'),el('div','sk',el('b',null,'Stufe '+l),el('b',null,freiXP(k)+' XP'),el('b','geld',k.geld+' $')));
 const kl=el('div','kaps');ORTE.forEach((c,i)=>{const jetzt=i==0&&!fertig,zu=i>0;kl.append(el('div','kap'+(i==0&&fertig?' fertig':jetzt?' jetzt':' zu'),el('b',null,(i+1)+'. '+c),el('span',null,zu?'Folgt bald':fertig?'Geschafft':'Abschnitt '+(n+1)+' von '+STATIONEN.length)))});
 const go=el('button','bt2');go.textContent=fertig?'Gasse noch einmal':n?'Weitergehen':'Losgehen';go.onclick=()=>{info='';weg();wegStart()};
 const zu=el('button','bt3');zu.textContent='Menü';zu.onclick=()=>{info='';weg();menu()};const kn=el('div','pk',zu,go);
 o.append(el('div','pin',kopf,info?el('p','pm',info):null,el('div','sgrid',kl,el('div',null,el('h4',null,'Upgrades für XP'),werteListe(uebersicht))),kn))}
export async function story(){if(G.busy)return;if(!(await kaempferBereit()))return;$('menu').hidden=true;uebersicht()}
