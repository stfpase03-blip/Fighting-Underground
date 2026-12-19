// Turnier: 8 Kämpfer im K.-o.-Baum (Viertelfinale, Halbfinale, Finale), Gegner gleichen Geschlechts, Leben erholt sich nur teilweise
import{$,G,W}from'./kern.js';import{gegner,ligaL}from'./liga.js';import{kampfMatch,menu}from'./menue.js';import{kaempferWahl}from'./auswahl.js';
import{karriere,sichernK,belohnen,pruefen,trophae}from'./karriere.js';import{msg}from'./kampf.js';
const RUNDE=['Viertelfinale','Halbfinale','Finale'];
let TU=null;// {sp:[8 Teilnehmer], r:[[Sieger je Spiel] je Runde], st:Runde des Spielers, hp, aus}
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k)if(x!=null)e.append(x);return e};
// Teilnehmer: Spieler + 7 Gegner aus der Liga, nach Stärke; mit jedem Turniersieg staerker
function neu(){const k=karriere().turniere,n=ligaL().length,ix=[...Array(n).keys()].sort(()=>Math.random()-.5).slice(0,7).sort((a,b)=>a-b);
 const o=ix.map(i=>({...gegner(i+n*k),stark:i}));
 // Spieler trifft im Viertelfinale den Schwächsten, die Stärksten erst im Finale
 const sp=[{ich:1,n:W.P1.f.d.name||'Du'},o[0],o[1],o[2],o[3],o[6],o[4],o[5]];
 TU={sp,r:[[],[],[]],st:0,hp:1,aus:0}}
const staerker=(a,b)=>a.ich?null:b.ich?null:(Math.random()<.7?(a.stark>b.stark?a:b):(a.stark>b.stark?b:a));
// andere Spiele der Runde auswürfeln
function simuliere(r,sieg){const L=r?TU.r[r-1]:TU.sp,w=[];for(let i=0;i<L.length;i+=2){const a=L[i],b=L[i+1];w.push(a.ich||b.ich?(sieg?(a.ich?a:b):(a.ich?b:a)):staerker(a,b))}TU.r[r]=w}
function gegnerVon(r){const L=r?TU.r[r-1]:TU.sp,i=L.findIndex(x=>x.ich);return L[i^1]}
// Baum zeichnen
function baum(){const b=el('div','tbaum');const sp=[TU.sp,...TU.r];
 for(let r=0;r<4;r++){const c=el('div','tsp');c.append(el('h4',null,r<3?RUNDE[r]:'Sieger'));const L=sp[r]||[];const n=r<3?8>>r:1;
  for(let i=0;i<n;i+=r<3?2:1){const box=el('div','tbox');for(let j=0;j<(r<3?2:1);j++){const x=L[i+j],d=el('div','tn');d.textContent=x?x.n:'–';if(x&&x.ich)d.classList.add('ich');const nx=sp[r+1];if(x&&nx&&nx.length){if(nx.includes(x))d.classList.add('weiter');else d.classList.add('raus')}box.append(d)}c.append(box)}
  b.append(c)}return b}
function zeige(text,knoepfe){let o=$('tu');if(!o){o=el('div','pane');o.id='tu';document.body.append(o)}o.hidden=false;o.innerHTML='';
 const k=el('div','pk');knoepfe.forEach(([t,f,m])=>{const b=el('button',m?'bt2':'bt3');b.textContent=t;b.onclick=f;k.append(b)});
 o.append(el('div','pin',el('header','ph',el('h2',null,'Turnier'),el('p','pm',text)),baum(),k))}
const weg=()=>{const o=$('tu');if(o)o.hidden=true};
function runde(){const g=gegnerVon(TU.st),r=RUNDE[TU.st];
 zeige(TU.st?`${r}: du gehst mit ${Math.round(TU.hp*100)} % Leben in den Kampf.`:'8 Kämpfer, nur einer gewinnt. Leben erholt sich zwischen den Kämpfen nur teilweise.',[['Kampf: '+g.n,()=>{weg();kampfMatch(g,{need:1,hp:TU.hp,werte:true,titel:'Turnier · '+r,unter:r,ende:ende})},1],['Aufgeben',()=>{TU=null;weg();menu()}]])}
function ende(sieg,rest){simuliere(TU.st,sieg);const r=TU.st;
 if(!sieg){const b=belohnen(40,20,0);TU.aus=1;zeige(`Ausgeschieden im ${RUNDE[r]}. +${b.geld} $, +${b.xp} XP.`,[['Menü',()=>{TU=null;weg();menu()},1]]);return}
 if(r<2){TU.st++;TU.hp=Math.min(1,rest+.35);const b=belohnen(150,60,1);const nu=pruefen();zeige(`Sieg im ${RUNDE[r]}! +${b.geld} $, +${b.xp} XP. Leben jetzt ${Math.round(TU.hp*100)} %.`+(nu.length?' Neu frei: '+nu.join(', '):''),[['Weiter',runde,1]]);return}
 const k=karriere();k.turniere++;sichernK(k);trophae('Turniersieg');const b=belohnen(700,220,1),nu=pruefen();msg('Turniersieger!');
 zeige(`Turniersieger! Trophäe gewonnen. +${b.geld} $, +${b.xp} XP.`+(nu.length?' Neu frei: '+nu.join(', '):''),[['Menü',()=>{TU=null;weg();menu()},1]])}
// Start aus dem Menü
export async function turnier(){if(G.busy)return;if(!(await kaempferWahl('Turnier')))return;$('menu').hidden=true;neu();runde()}
