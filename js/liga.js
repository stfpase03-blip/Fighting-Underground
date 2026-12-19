// Gegner der Reihe nach (LIGA), Stärke-Stufen, eigener Kämpfer
import{SPIELER}from'./mensch.js';import{W}from'./kern.js';import{ai}from'./ki.js';
const meiner=()=>{try{const d=JSON.parse(localStorage.getItem('bf3d-figur'));if(d&&d.sex)return{...SPIELER,...d}}catch(_){}return structuredClone(SPIELER)};
// Gegner der Reihe nach, jeder stärker. re Reaktionszeit, ag Angriffslust, bl Blocken, sk Können (Konter, Kombos), kick Anteil Tritte
const K=(t,c,c2='#202020')=>({t,c,c2}),O0={haende:K('bandage','#ded6c6'),fuesse:K('',''),tat:{},cup:.5,b:{}};
const LIGA=[
 {n:'Bruno',ai:{re:.46,ag:.42,bl:.22,sk:.3,kick:.25},hp:90,pw:.75,d:{...O0,sex:'m',muscle:.45,weight:.72,height:.45,face:2,haut:1,bart:1,haare:'short04',hairc:'#6a4a2a',brauen:'brow5',augen:'eye4',unten:K('jogger','#3a3d44','#cfc8b8'),oben:K('tank','#9c9686')}},
 {n:'Mira',ai:{re:.4,ag:.5,bl:.32,sk:.4,kick:.5},hp:90,pw:.8,d:{...O0,sex:'f',muscle:.6,weight:.4,height:.45,cup:.45,face:1,haut:2,haare:'zopf',hairc:'#1d1512',brauen:'brow6',augen:'eye2',unten:K('gihose','#f2efe8'),oben:K('gijacke','#f2efe8','#1b1b1d')}},
 {n:'Amboss',ai:{re:.32,ag:.6,bl:.42,sk:.52,kick:.35},hp:105,pw:.88,d:{...O0,sex:'m',muscle:.95,weight:.66,height:.6,face:1,haut:4,bart:2,haare:'',hairc:'#15100e',brauen:'brow2',augen:'eye2',unten:K('boxer','#7d1512','#14110f'),oben:K('',''),haende:K('bandage','#96201e')}},
 {n:'Viper',ai:{re:.27,ag:.66,bl:.5,sk:.62,kick:.6},hp:100,pw:.92,d:{...O0,sex:'f',muscle:.75,weight:.35,height:.55,cup:.4,face:3,haut:3,haare:'flecht',hairc:'#0e0b0a',brauen:'brow4',augen:'eye6',unten:K('mma','#1f6b3a','#0d0d0d'),oben:K('bh','#1f6b3a'),haende:K('handschuh','#151515')}},
 {n:'Kalle',ai:{re:.27,ag:.56,bl:.55,sk:.6,kick:.2},hp:125,pw:1,d:{...O0,sex:'m',muscle:.7,weight:.95,height:.7,face:4,haut:0,bart:2,haare:'messy',hairc:'#8a6a3a',brauen:'brow7',augen:'eye1',unten:K('jeans','#2b3c5c'),oben:K('leder','#2a1d16'),fuesse:K('schuhe','#151515','#151515'),b:{schulter:.8,arme:.8}}},
 {n:'Rika',ai:{re:.22,ag:.7,bl:.58,sk:.72,kick:.55},hp:110,pw:1,d:{...O0,sex:'f',muscle:.85,weight:.45,height:.6,cup:.55,face:0,haut:1,haare:'bobpony',hairc:'#a3341c',brauen:'brow3',augen:'eye3',unten:K('jogger','#141414','#b3261e'),oben:K('tank','#b3261e'),fuesse:K('schuhe','#efefef','#b3261e')}},
 {n:'Hammer',ai:{re:.2,ag:.72,bl:.62,sk:.78,kick:.3},hp:135,pw:1.1,d:{...O0,sex:'m',muscle:1,weight:.8,height:.66,face:5,haut:5,bart:1,haare:'',hairc:'#111',brauen:'brow2',augen:'eye2',unten:K('mma','#111','#c9a227'),oben:K('',''),haende:K('handschuh','#c9a227'),b:{schulter:.9,brustm:.9,arme:.95,schenkel:.8}}},
 {n:'Schatten',ai:{re:.16,ag:.78,bl:.7,sk:.86,kick:.5},hp:140,pw:1.18,d:{...O0,sex:'m',muscle:.9,weight:.5,height:.65,face:6,haut:2,bart:0,haare:'zopf',hairc:'#0b0909',brauen:'brow1',augen:'eye4',unten:K('gihose','#151517'),oben:K('gijacke','#151517','#b3261e'),haende:K('bandage','#151517')}}];
// ab dem Ende geht es von vorn los, jedes Mal stärker
const stufe=()=>{try{return Math.max(0,+localStorage.getItem('bf3d-liga')||0)}catch(_){return 0}};
function gegner(L=stufe()){const g=LIGA[L%LIGA.length],k=Math.floor(L/LIGA.length),m=1+.14*k,ai={};for(const q in g.ai)ai[q]=q=='re'?g.ai.re/m:q=='kick'?g.ai.kick:Math.min(.95,g.ai[q]*m);
 return{n:g.n+(k?' '+'I'.repeat(k+1):''),ai,hp:Math.round(g.hp*m),pw:g.pw*(1+.1*k),d:{...g.d,name:g.n},L}}
W.FOE=gegner();
export{K,LIGA,O0,gegner,meiner,stufe};
