// Vor dem Kampf: Kämpfer aus dem Editor einsetzen, Arena auswürfeln
import{G,W}from'./kern.js';import{bau}from'./mensch.js';import{setFig}from'./kampf.js';import{slot,aktiv,setAktiv}from'./slots.js';import{ARENEN}from'./arena.js';
// Kämpfer des Slots s als Spieler einsetzen (neu bauen, wenn er wechselt)
export async function einsetzen(s){if(W.P1.f.d.sex!=s){const f=await bau(slot(s));setFig(0,f).reset(0,-1)}setAktiv(s)}
// vor jedem Modus: es kämpft, wer zuletzt im Editor offen war (aktiver Slot)
export async function kaempferBereit(){if(G.busy)return false;G.busy=1;try{await einsetzen(aktiv());return true}catch(e){console.error('Kämpfer konnte nicht geladen werden',e);return false}finally{G.busy=0}}
// jeder Kampf an einem zufälligen Ort, nie zweimal hintereinander derselbe
export function zufallsArena(){const l=ARENEN.map(a=>a[0]).filter(k=>k!=W.H.name),n=W.H.arena(l[Math.random()*l.length|0]);if(W.H.key)delete W.H.key.userData.c;// neue Arena, neue Grundfarbe
 try{localStorage.setItem('fu-arena',n)}catch(_){}return n}
