// Vor dem Kampf: mit welchem Kämpfer (Slot 1 Mann / Slot 2 Frau) trete ich an?
import{E,setze}from'./einst.js';import{$,G,W}from'./kern.js';import{bau}from'./mensch.js';import{setFig}from'./kampf.js';import{slot,aktiv,setAktiv}from'./slots.js';import{ARENEN}from'./arena.js';
const MANN='<svg viewBox="0 0 100 120" aria-hidden="true"><circle cx="50" cy="22" r="13"/><path d="M22 118l4-44-10-14 8-22c3-8 10-10 18-10h16c8 0 15 2 18 10l8 22-10 14 4 44z"/></svg>';
const FRAU='<svg viewBox="0 0 100 120" aria-hidden="true"><circle cx="50" cy="22" r="12"/><path d="M50 10c10 0 16 8 16 18 0 6 4 10 6 18" fill="none" stroke="currentColor" stroke-width="5"/><path d="M28 118l5-40-8-14 8-20c3-7 9-9 16-9h2c7 0 13 2 16 9l8 20-8 14 5 40z"/></svg>';
// Kämpfer des Slots s als Spieler einsetzen (neu bauen, wenn er wechselt)
export async function einsetzen(s){setAktiv(s);if(W.P1.f.d.sex==s)return;const f=await bau(slot(s));setFig(0,f).reset(0,-1)}
// zeigt die Auswahl; gibt true (gewählt, Kämpfer steht) oder false (zurück)
export function kaempferWahl(modus){return new Promise(fertig=>{
 const o=document.createElement('div');o.id='kw';
 const karte=(s,svg,z,n)=>{const d=slot(s);return`<button class="kk${aktiv()==s?' an':''}" data-s="${s}">${svg}<small>${z}</small><b>${d.name&&d.name!='Du'?d.name:n}</b><span>${s=='m'?'Gegner: nur Männer':'Gegner: nur Frauen'}</span></button>`};
 o.innerHTML=`<div class="kwi"><h2>Wähle deinen Kämpfer</h2><p class="kwm">${modus||''}</p><div class="kwr">${karte('m',MANN,'Slot 1','Kämpfer')}${karte('f',FRAU,'Slot 2','Kämpferin')}</div><div class="kwa"><small>Arena</small><div>${ARENEN.map(([k,n])=>`<button data-a="${k}" aria-pressed="${(W.H&&W.H.name)==k}">${n}</button>`).join('')}</div></div><div class="kwa kwd"><small>Stufe</small><div>${['Leicht','Normal','Schwer','Albtraum'].map((n,i)=>`<button data-d="${i}" aria-pressed="${E.diff==i}">${n}</button>`).join('')}</div></div><button class="kwx">Zurück</button></div>`;
 if(modus=='Massaker')for(const e of o.querySelectorAll('.kk span'))e.textContent='Gegner: Männer und Frauen gemischt';
 document.body.append(o);
 // Arena wählen: sofort umschalten (auch Hintergrund im Menü), gemerkt in 'fu-arena'
 // Stufe wählen (gilt für Liga, Karriere, Turnier, Massaker; mehr Geld/XP bei schwer)
 for(const b of o.querySelectorAll('.kwd button'))b.onclick=()=>{setze('diff',+b.dataset.d);for(const c of o.querySelectorAll('.kwd button'))c.setAttribute('aria-pressed',String(c.dataset.d==b.dataset.d))};
 for(const b of o.querySelectorAll('.kwa:not(.kwd) button'))b.onclick=()=>{const n=W.H.arena(b.dataset.a);localStorage.setItem('fu-arena',n);for(const c of o.querySelectorAll('.kwa button'))c.setAttribute('aria-pressed',String(c.dataset.a==n))};
 o.querySelector('.kwx').onclick=()=>{o.remove();fertig(false)};
 for(const b of o.querySelectorAll('.kk'))b.onclick=async()=>{if(G.busy)return;G.busy=1;b.classList.add('lade');try{await einsetzen(b.dataset.s)}finally{G.busy=0}o.remove();fertig(true)}})}
