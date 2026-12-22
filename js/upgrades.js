// Upgrades: Schlagkraft, Ausdauer, Tempo, Abwehr für gesammelte XP
import{karriere,freiXP,preis,kaufen,WERTE,WMAX}from'./karriere.js';
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k)if(x!=null)e.append(x);return e};
export function werteListe(nach){const k=karriere(),wl=el('div','werte');for(const[w,n,t]of WERTE){const v=k.werte[w],b=el('button','plus');b.textContent=v>=WMAX?'Max':'+ '+preis(v)+' XP';b.disabled=v>=WMAX||freiXP(k)<preis(v);
  b.onclick=()=>{const f=kaufen(w);nach(f||n+' verbessert')};const bar=el('div','wb');for(let j=0;j<WMAX;j++)bar.append(el('i',j<v?'an':null));wl.append(el('div','wz',el('div','wn',el('b',null,n),el('span',null,t)),bar,b))}
 return wl}
export function upgrades(info){let o=document.getElementById('up');if(!o){o=el('div','pane');o.id='up';document.body.append(o)}o.hidden=false;o.innerHTML='';const k=karriere();
 const zu=el('button','bt3','Menü');zu.onclick=()=>{o.hidden=true};
 o.append(el('div','pin',el('header','ph',el('h2',null,'Upgrades'),el('div','sk',el('b',null,freiXP(k)+' XP'),el('b','geld',k.geld+' $'))),info?el('p','pm',info):null,werteListe(upgrades),el('p','pm','XP und Geld gibt es in Liga, Massaker, Story und Turnier.'),el('div','pk',zu)))}
