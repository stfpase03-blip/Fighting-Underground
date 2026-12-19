// Story: vom Straßenkämpfer zur Underground-Legende. 5 Kapitel (Bezirke), Intro-Karte vor jedem Kampf, Geld und XP, Werte kaufen
import{$,G,W}from'./kern.js';import{gegner,ligaL}from'./liga.js';import{kampfMatch,menu}from'./menue.js';import{kaempferWahl}from'./auswahl.js';
import{karriere,sichernK,belohnen,pruefen,trophae,stufe,xpFuer,WERTE,preis,kaufen,WMAX}from'./karriere.js';
// Kapitel: Bezirk, Lichtstimmung (Farbe der Hauptlampe), Kämpfe (L = Stärke in der Liga, t = Intro-Text)
export const KAP=[
 {n:'Hinterhof',licht:0x9fb8ff,k:[{L:0,t:'Nachts, hinter der Kneipe. Ein paar Leute stehen im Kreis. „Neu hier? Zeig, was du kannst.“'},{L:1,t:'Es hat sich herumgesprochen. Jemand will wissen, ob der erste Sieg nur Glück war.'},{L:2,t:'Der Platzhirsch vom Hinterhof wartet schon. Wer ihn schlägt, kommt in die Fabrik.'}]},
 {n:'Verlassene Fabrik',licht:0xffd6a4,k:[{L:2,t:'Rostige Hallen, laute Menge. Hier wird um Geld gekämpft, nicht um Ehre.'},{L:3,t:'Ein Veranstalter sieht zu. „Wenn du den hier schaffst, bist du im Geschäft.“'},{L:4,t:'Der Fabrik-Champion hat seit Monaten nicht verloren. Bis heute?'}]},
 {n:'Hafen-Dock',licht:0x7fe0d6,k:[{L:4,t:'Zwischen Containern, im Licht der Kräne. Die Leute vom Hafen schlagen härter.'},{L:5,t:'Wind, Regen, Salz in der Luft. Der Gegner ist ausgeruht, du nicht.'},{L:6,t:'Die Hafen-Bosse schicken ihren Besten. Ein Sieg öffnet die Tür zur Arena.'}]},
 {n:'Underground-Arena',licht:0xff7a6a,k:[{L:6,t:'Die Arena unter der Stadt. Käfiglicht, hunderte Stimmen. Hier wird man ein Name.'},{L:7,t:'Halbfinale der Arena. Wer jetzt verliert, fängt wieder im Hinterhof an.'},{L:8,t:'Der Herausforderer des Champions. Nur noch ein Kampf bis ganz oben.'}]},
 {n:'Champion-Kampf',licht:0xffd27a,k:[{L:11,t:'Der Champion des Untergrunds. Ungeschlagen. Heute Nacht entscheidet sich, wer die Legende ist.'}]}];
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k)if(x!=null)e.append(typeof x=='string'?document.createTextNode(x):x);return e};
let altLicht=null;
function licht(c){const k=W.H&&W.H.key;if(!k)return;if(k.userData.c==null)k.userData.c=k.color.getHex();k.color.setHex(c??k.userData.c)}
function pane(){let o=$('so');if(!o){o=el('div','pane');o.id='so';document.body.append(o)}o.hidden=false;o.innerHTML='';return o}
const weg=()=>{const o=$('so');if(o)o.hidden=true};
// Übersicht: Stufe, XP, Geld, Kapitel, Werte
function uebersicht(info){const k=karriere(),l=stufe(k.xp),o=pane(),x0=xpFuer(l),x1=xpFuer(l+1);
 const kopf=el('header','ph',el('h2',null,'Story'),el('div','sk',el('b',null,'Stufe '+l),el('div','xpb',el('i')),el('span',null,(k.xp-x0)+' / '+(x1-x0)+' XP'),el('b','geld',k.geld+' $')));
 kopf.querySelector('.xpb i').style.width=Math.round((k.xp-x0)/(x1-x0)*100)+'%';
 const kl=el('div','kaps');KAP.forEach((c,i)=>{const d=el('div','kap'+(i<k.kap?' fertig':i==k.kap?' jetzt':' zu'),el('small',null,'Kapitel '+(i+1)),el('b',null,c.n),el('span',null,i<k.kap?'Geschafft':i==k.kap?'Kampf '+(k.kampf+1)+' von '+c.k.length:'Gesperrt'));kl.append(d)});
 const wl=el('div','werte');for(const[w,n,t]of WERTE){const v=k.werte[w],b=el('button','plus');b.textContent=v>=WMAX?'Max':'+ '+preis(v)+' $';b.disabled=v>=WMAX;
  b.onclick=()=>{const f=kaufen(w);uebersicht(f||n+' verbessert')};const bar=el('div','wb');for(let j=0;j<WMAX;j++)bar.append(el('i',j<v?'an':null));wl.append(el('div','wz',el('div','wn',el('b',null,n),el('span',null,t)),bar,b))}
 const fertig=k.kap>=KAP.length,kn=el('div','pk');
 const go=el('button','bt2');go.textContent=fertig?'Champion-Kampf wiederholen':'Nächster Kampf';go.onclick=()=>intro(fertig?KAP.length-1:k.kap,fertig?0:k.kampf);
 const zu=el('button','bt3');zu.textContent='Menü';zu.onclick=()=>{weg();licht(null);menu()};kn.append(zu,go);
 o.append(el('div','pin',kopf,info?el('p','pm',info):null,el('div','sgrid',kl,el('div',null,el('h4',null,'Werte (höchstens bis zur Stufe)'),wl)),kn))}
// Intro-Karte: Bezirk, Gegner, Text
function intro(c,i){const K=KAP[c],f=K.k[i],g=gegner(f.L),o=pane();licht(K.licht);
 const go=el('button','bt2');go.textContent='Kämpfen';go.onclick=()=>{weg();kampfMatch(g,{need:2,werte:true,titel:'Story · '+K.n,unter:'Kapitel '+(c+1),ende:(s)=>nach(c,i,s)})};
 const zu=el('button','bt3');zu.textContent='Zurück';zu.onclick=()=>uebersicht();
 o.append(el('div','pin intro',el('small','kp','Kapitel '+(c+1)+' · '+K.n),el('h2',null,g.n),el('p','it',f.t),el('div','pk',zu,go)))}
// nach dem Kampf: Belohnung, Fortschritt, Freischaltungen
function nach(c,i,sieg){const k=karriere(),last=c==KAP.length-1&&i==KAP[c].k.length-1,b=belohnen(sieg?100+50*c:30,sieg?45+20*c:15,sieg);let t=(sieg?'Sieg! ':'Niederlage. ')+`+${b.geld} $, +${b.xp} XP.`;
 if(b.auf)t+=' Stufe '+b.stufe+' erreicht: Werte können weiter steigen.';
 if(sieg&&c==k.kap&&i==k.kampf){const z=karriere();z.kampf++;if(z.kampf>=KAP[c].k.length){z.kap++;z.kampf=0;z.geld+=200;t+=' Kapitel geschafft: +200 $.';if(last){t+=' Du bist die Legende des Untergrunds!';z.trophaeen.push('Champion')}}sichernK(z)}
 const nu=pruefen();if(nu.length)t+=' Neu frei: '+nu.join(', ')+'.';uebersicht(t)}
export async function story(){if(G.busy)return;if(!(await kaempferWahl('Story')))return;$('menu').hidden=true;uebersicht()}
