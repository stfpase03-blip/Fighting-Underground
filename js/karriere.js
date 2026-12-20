// Karriere je Slot (Mann/Frau): Geld, XP, Stufe, Werte, Story-Fortschritt, Turniere, Trophäen; Freischaltungen gelten für beide
import{E}from'./einst.js';import{aktiv}from'./slots.js';
const K0=()=>({geld:0,xp:0,werte:{kraft:0,ausdauer:0,tempo:0,abwehr:0},kap:0,kampf:0,siege:0,turniere:0,trophaeen:[]});
const KEY=s=>'fu-karriere-'+(s||aktiv());
export function karriere(s){try{const d=JSON.parse(localStorage.getItem(KEY(s)));if(d)return{...K0(),...d,werte:{...K0().werte,...d.werte}}}catch(_){}return K0()}
export function sichernK(k,s){try{localStorage.setItem(KEY(s),JSON.stringify(k))}catch(_){}}
// Stufe aus XP: 60 XP Stufe 2, 240 Stufe 3, 540 Stufe 4 ...
export const stufe=xp=>1+Math.floor(Math.sqrt(xp/60)),xpFuer=l=>60*(l-1)*(l-1);
export const WERTE=[['kraft','Schlagkraft','Mehr Schaden pro Treffer'],['ausdauer','Ausdauer','Mehr Leben, Deckung erholt sich schneller'],['tempo','Geschwindigkeit','Schnellere Schläge und Schritte'],['abwehr','Abwehr','Weniger Schaden']];
export const preis=n=>120+n*90,WMAX=10;
// Wert kaufen: kostet Geld, höchstens so hoch wie die Stufe
export function kaufen(w){const k=karriere(),n=k.werte[w];if(n>=WMAX)return'Maximum erreicht';if(n>=stufe(k.xp))return'Erst Stufe '+(n+1)+' erreichen';if(k.geld<preis(n))return'Zu wenig Geld';k.geld-=preis(n);k.werte[w]++;sichernK(k);return''}
// Werte auf den Spieler legen (an = Story/Turnier), sonst neutral
export function anwenden(f,an){if(!an){Object.assign(f,{pw:1,max:100,tempo:1,abw:1,regen:1});return}const w=karriere().werte;
 Object.assign(f,{pw:1+.07*w.kraft,max:Math.round(100*(1+.08*w.ausdauer)),tempo:1+.035*w.tempo,abw:1-.05*w.abwehr,regen:1+.12*w.ausdauer})}

// ---------- Freischaltungen ----------
// id: Art:Name; bed: was man dafür schaffen muss (Text) und Prüfung
const FREI=[
 ['kleid:hoodie','Story: Kapitel 1 (Hinterhof) schaffen',z=>z.kap>=1],
 ['waffe:kette','Story: Kapitel 1 (Hinterhof) schaffen',z=>z.kap>=1],
 ['kleid:leder','Story: Kapitel 2 (Fabrik) schaffen',z=>z.kap>=2],
 ['waffe:stock','Story: Kapitel 2 (Fabrik) schaffen',z=>z.kap>=2],
 ['tat:set','Story: Kapitel 3 (Hafen-Dock) schaffen',z=>z.kap>=3],
 ['waffe:holz','Story: Kapitel 3 (Hafen-Dock) schaffen',z=>z.kap>=3],
 ['tat:narben','Story: Kapitel 4 (Underground-Arena) schaffen',z=>z.kap>=4],
 ['waffe:machete','Story: Kapitel 4 (Underground-Arena) schaffen',z=>z.kap>=4],
 ['waffe:rohr','Story: Champion-Kampf gewinnen',z=>z.kap>=5],
 ['waffe:brech','Story: Champion-Kampf gewinnen',z=>z.kap>=5],
 ['kleid:gijacke','Ein Turnier gewinnen',z=>z.turniere>=1],
 ['kleid:gihose','Ein Turnier gewinnen',z=>z.turniere>=1],
 ['waffe:alu','Ein Turnier gewinnen',z=>z.turniere>=1],
 ['kleid:handschuh','Meilenstein: 10 Siege in Story oder Turnier',z=>z.siege>=10],
 ['kleid:schuhe','Meilenstein: Stufe 3 erreichen',z=>stufe(z.xp)>=3]];
const NAMEN={'kleid:hoodie':'Hoodie','waffe:kette':'Kette','kleid:leder':'Lederjacke','waffe:stock':'Teleskop-Schlagstock','tat:set':'Tattoo-Set „Underground“','waffe:holz':'Baseballschläger (Holz)','tat:narben':'Kampfnarben',
 'waffe:machete':'Machete','waffe:rohr':'Eisenrohr','waffe:brech':'Brechstange','kleid:gijacke':'Kampfsportjacke','kleid:gihose':'Kampfsporthose','waffe:alu':'Baseballschläger (Alu)','kleid:handschuh':'Handschuhe','kleid:schuhe':'Schuhe'};
const fr=()=>{try{return new Set(JSON.parse(localStorage.getItem('fu-frei')||'[]'))}catch(_){return new Set()}};
// ist ein Teil frei? Teile ohne Eintrag sind immer frei
export function frei(id){const e=FREI.find(f=>f[0]==id);return!e||fr().has(id)}
export const bedingung=id=>(FREI.find(f=>f[0]==id)||[])[1]||'';
// nach jedem Fortschritt prüfen; gibt neu freigeschaltete Namen zurück
export function pruefen(){const z=karriere(),s=fr(),neu=[];for(const[id,,ok]of FREI)if(!s.has(id)&&ok(z)){s.add(id);if(!neu.includes(NAMEN[id]))neu.push(NAMEN[id])}try{localStorage.setItem('fu-frei',JSON.stringify([...s]))}catch(_){}return neu}
// Belohnung nach einem Kampf: Geld und XP; gibt Zusammenfassung zurück
export function belohnen(geld,xp,sieg){{const f=[.8,1,1.3,1.6][E.diff]??1;geld=Math.round(geld*f);xp=Math.round(xp*f)}// schwerere Stufe = mehr Geld und XP
 const k=karriere(),l0=stufe(k.xp);k.geld+=geld;k.xp+=xp;if(sieg)k.siege++;sichernK(k);return{geld,xp,stufe:stufe(k.xp),auf:stufe(k.xp)>l0}}
export function trophae(n){const k=karriere();k.trophaeen.push(n);sichernK(k)}
