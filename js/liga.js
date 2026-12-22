// Gegner der Reihe nach (LIGEN m/f), Stärke-Stufen, eigener Kämpfer
import{aktiv,slot}from'./slots.js';import{W}from'./kern.js';
// eigener Kämpfer = aktiver Slot
const meiner=()=>slot(aktiv());
// Gegner der Reihe nach, jeder stärker. re Reaktionszeit, ag Angriffslust, bl Blocken, sk Können (Konter, Kombos), kick Anteil Tritte
const K=(t,c,c2='#202020')=>({t,c,c2}),O0={haende:K('bandage','#ded6c6'),fuesse:K('',''),tat:{},cup:.5,b:{}};
// zwei Ligen: Männer kämpfen nur gegen Männer, Frauen nur gegen Frauen (Massaker gemischt)
const LIGEN={
 m:[
  {n:'Bruno',ai:{re:.45,ag:.45,bl:.25,sk:.25,kick:.25},hp:95,pw:.78,d:{...O0,sex:'m',muscle:.45,weight:.72,height:.45,face:2,haut:1,bart:1,haare:'short04',hairc:'#6a4a2a',brauen:'brow5',augen:'eye4',unten:K('jogger','#3a3d44','#cfc8b8'),oben:K('tank','#9c9686')}},
  {n:'Rocco',ai:{re:.4,ag:.5,bl:.32,sk:.36,kick:.5},hp:95,pw:.81,d:{...O0,sex:'m',muscle:.6,weight:.55,height:.5,face:3,haut:2,bart:1,haare:'short01',hairc:'#15100e',brauen:'brow3',augen:'eye1',unten:K('mma','#2b3c5c','#efefef'),oben:K('shirt','#d8d2c4'),haende:K('handschuh','#b3261e')}},
  {n:'Amboss',ai:{re:.35,ag:.55,bl:.38,sk:.45,kick:.35},hp:100,pw:.84,d:{...O0,sex:'m',muscle:.95,weight:.66,height:.6,face:1,haut:4,bart:2,haare:'',hairc:'#15100e',brauen:'brow2',augen:'eye2',unten:K('boxer','#7d1512','#14110f'),oben:K('',''),haende:K('bandage','#96201e')}},
  {n:'Igor',ai:{re:.31,ag:.6,bl:.43,sk:.52,kick:.6},hp:100,pw:.87,d:{...O0,sex:'m',muscle:.85,weight:.75,height:.62,face:0,haut:0,bart:2,haare:'short03',hairc:'#d8c49a',brauen:'brow5',augen:'eye3',unten:K('jogger','#1f2a1f','#cfc8b8'),oben:K('tank','#efefef'),b:{schulter:.75,arme:.7}}},
  {n:'Kalle',ai:{re:.28,ag:.62,bl:.46,sk:.55,kick:.2},hp:105,pw:.88,d:{...O0,sex:'m',muscle:.7,weight:.95,height:.7,face:4,haut:0,bart:2,haare:'messy',hairc:'#8a6a3a',brauen:'brow7',augen:'eye1',unten:K('jeans','#2b3c5c'),oben:K('leder','#2a1d16'),fuesse:K('schuhe','#151515','#151515'),b:{schulter:.8,arme:.8}}},
  {n:'Dante',ai:{re:.25,ag:.66,bl:.49,sk:.59,kick:.55},hp:105,pw:.9,d:{...O0,sex:'m',muscle:.8,weight:.45,height:.55,face:2,haut:3,bart:0,haare:'afro',hairc:'#15100e',brauen:'brow1',augen:'eye2',unten:K('boxer','#c9a227','#151515'),oben:K('',''),haende:K('handschuh','#151515')}},
  {n:'Hammer',ai:{re:.23,ag:.7,bl:.53,sk:.65,kick:.3},hp:115,pw:.93,d:{...O0,sex:'m',muscle:1,weight:.8,height:.66,face:5,haut:5,bart:1,haare:'',hairc:'#111',brauen:'brow2',augen:'eye2',unten:K('mma','#111','#c9a227'),oben:K('',''),haende:K('handschuh','#c9a227'),b:{schulter:.9,brustm:.9,arme:.95,schenkel:.8}}},
  {n:'Schatten',ai:{re:.2,ag:.74,bl:.59,sk:.73,kick:.5},hp:120,pw:.97,d:{...O0,sex:'m',muscle:.9,weight:.5,height:.65,face:6,haut:2,bart:0,haare:'zopf',hairc:'#0b0909',brauen:'brow1',augen:'eye4',unten:K('gihose','#151517'),oben:K('gijacke','#151517','#b3261e'),haende:K('bandage','#151517')}}],
 f:[
  {n:'Sina',ai:{re:.45,ag:.45,bl:.25,sk:.25,kick:.25},hp:95,pw:.78,d:{...O0,sex:'f',muscle:.45,weight:.45,height:.45,cup:.5,face:2,haut:1,haare:'bob1',hairc:'#6a4a2a',brauen:'brow5',augen:'eye4',unten:K('leggings','#3a3d44','#cfc8b8'),oben:K('tank','#9c9686'),b:{schulter:.35,huefte:.6}}},
  {n:'Mira',ai:{re:.4,ag:.5,bl:.32,sk:.36,kick:.5},hp:95,pw:.81,d:{...O0,sex:'f',muscle:.6,weight:.4,height:.45,cup:.45,face:1,haut:2,haare:'zopf',hairc:'#1d1512',brauen:'brow6',augen:'eye2',unten:K('gihose','#f2efe8'),oben:K('gijacke','#f2efe8','#1b1b1d')}},
  {n:'Nadja',ai:{re:.35,ag:.55,bl:.38,sk:.45,kick:.35},hp:100,pw:.84,d:{...O0,sex:'f',muscle:.7,weight:.5,height:.55,cup:.55,face:4,haut:0,haare:'lang',hairc:'#d8c49a',brauen:'brow3',augen:'eye3',unten:K('boxer','#7d1512','#14110f'),oben:K('bh','#7d1512'),haende:K('bandage','#96201e'),b:{schulter:.4}}},
  {n:'Viper',ai:{re:.31,ag:.6,bl:.43,sk:.52,kick:.6},hp:100,pw:.87,d:{...O0,sex:'f',muscle:.75,weight:.35,height:.55,cup:.4,face:3,haut:3,haare:'flecht',hairc:'#0e0b0a',brauen:'brow4',augen:'eye6',unten:K('mma','#1f6b3a','#0d0d0d'),oben:K('bh','#1f6b3a'),haende:K('handschuh','#151515')}},
  {n:'Kira',ai:{re:.28,ag:.62,bl:.46,sk:.55,kick:.2},hp:105,pw:.88,d:{...O0,sex:'f',muscle:.8,weight:.4,height:.5,cup:.45,face:5,haut:4,haare:'messy',hairc:'#15100e',brauen:'brow2',augen:'eye2',unten:K('mma','#151515','#c9a227'),oben:K('bh','#151515'),haende:K('handschuh','#c9a227'),b:{schulter:.38}}},
  {n:'Rika',ai:{re:.25,ag:.66,bl:.49,sk:.59,kick:.55},hp:105,pw:.9,d:{...O0,sex:'f',muscle:.85,weight:.45,height:.6,cup:.55,face:0,haut:1,haare:'bobpony',hairc:'#a3341c',brauen:'brow3',augen:'eye3',unten:K('leggings','#141414','#b3261e'),oben:K('tank','#b3261e'),fuesse:K('schuhe','#efefef','#b3261e')}},
  {n:'Tora',ai:{re:.23,ag:.7,bl:.53,sk:.65,kick:.3},hp:115,pw:.93,d:{...O0,sex:'f',muscle:.9,weight:.55,height:.62,cup:.5,face:6,haut:5,haare:'flecht',hairc:'#0e0b0a',brauen:'brow4',augen:'eye6',unten:K('gihose','#151517'),oben:K('gijacke','#151517','#c9a227'),haende:K('bandage','#151517'),b:{schulter:.45,arme:.6}}},
  {n:'Valka',ai:{re:.2,ag:.74,bl:.59,sk:.73,kick:.5},hp:120,pw:.97,d:{...O0,sex:'f',muscle:1,weight:.5,height:.66,cup:.45,face:3,haut:2,haare:'zopf',hairc:'#a3341c',brauen:'brow1',augen:'eye1',unten:K('mma','#5a0f0c','#0d0d0d'),oben:K('bh','#5a0f0c'),haende:K('handschuh','#111'),b:{schulter:.48,arme:.7,schenkel:.7}}}]};
// Tattoos der Gegner: [Motiv-Nummer in tattoo.js, Stelle, Größe]
const TAT={Bruno:[[1,'oarmL'],[13,'uarmR']],Rocco:[[44,'armL']],Amboss:[[20,'brust',1.2],[45,'armR']],Igor:[[30,'oarmR'],[41,'uarmL']],Kalle:[[33,'hals']],Dante:[[42,'armR'],[19,'rueckenG']],Hammer:[[37,'brust',1.15],[48,'armL'],[11,'rueckenG']],Schatten:[[43,'armL'],[43,'armR'],[16,'rueckenG']],
 Sina:[[2,'oarmL']],Nadja:[[4,'schulterL'],[24,'uarmR']],Viper:[[32,'schulterR'],[46,'armL']],Kira:[[45,'armR'],[31,'oschenkelL']],Rika:[[43,'armR']],Valka:[[47,'armL'],[44,'armR'],[25,'rueckenG']]};
for(const L of Object.values(LIGEN))for(const g of L)if(TAT[g.n])g.d.tat=TAT[g.n].map(([m,o,s=1])=>({m,o,x:0,y:0,s,r:0,a:1}));
// Liga des aktiven Kämpfers (Slot)
const ligaL=()=>LIGEN[aktiv()];
// ab dem Ende geht es von vorn los, jedes Mal stärker
// Fortschritt je Liga: 'bf3d-liga' (Männer), 'bf3d-liga-f' (Frauen)
const LK=()=>aktiv()=='f'?'bf3d-liga-f':'bf3d-liga';
const stufe=()=>{try{return Math.max(0,+localStorage.getItem(LK())||0)}catch(_){return 0}};
const stufeSetzen=v=>{try{localStorage.setItem(LK(),v)}catch(_){}};
// Stärke (st) und Schwäche (sw) je Platz in der Liga (Männer und Frauen gleich); Endgegner (boss) wechseln unter 40 % Leben den Stil
// zaeh: Körpertreffer schwächer | tief: verteidigt keine Tritte zum Bein | tritte: lange Beine | traege: nach Tritten langsam zurück
// wucht: bricht die Deckung | puste: Ausdauer erholt sich langsam | konter: pariert viel | koerper: Körpertreffer kaum geblockt
// deckung: blockt viel | bein: Beintritte machen lange lahm | tempo: schnell | kinn: Kopftreffer lassen schnell wackeln | lernt: durchschaut schnell | offen: nach Kombos offen
const SS=[['zaeh','tief'],['tritte','traege'],['wucht','puste'],['konter','koerper'],['deckung','bein'],['tempo','kinn'],['lernt','offen'],['alles','']];
const TIPP={tief:'Tritte zum Bein',traege:'nach seinen Tritten kontern',puste:'lange Kämpfe, er wird müde',koerper:'Schläge zum Körper',bein:'Beintritte',kinn:'Kopftreffer',offen:'nach seinen Kombos zuschlagen',zaeh:'',tritte:''};
function gegner(L=stufe()){const LIGA=ligaL(),g=LIGA[L%LIGA.length],k=Math.floor(L/LIGA.length),m=1+.14*k,ai={};for(const q in g.ai)ai[q]=q=='re'?g.ai.re/m:q=='kick'?g.ai.kick:Math.min(.95,g.ai[q]*m);
 const ix=L%LIGA.length,[st,sw]=SS[ix]||['',''];
 return{n:g.n+(k?' '+'I'.repeat(k+1):''),st,sw,boss:ix==7?(aktiv()=='f'?'kicker':'wild'):null,ai,hp:Math.round(g.hp*m),pw:g.pw*(1+.1*k),d:{...g.d,name:g.n},L}}
W.FOE=gegner();
export{TIPP,K,LIGEN,O0,gegner,ligaL,meiner,stufe,stufeSetzen};
