// Karriere je Slot (Mann/Frau): Geld (kauft Kleidung und Waffen), XP (kauft Upgrades), Story, Turniere, Trophäen; Gekauftes gilt für beide
import{E}from'./einst.js';import{aktiv}from'./slots.js';
const K0=()=>({geld:0,xp:0,xpAus:0,werte:{kraft:0,ausdauer:0,tempo:0,abwehr:0},kap:0,kampf:0,siege:0,turniere:0,trophaeen:[]});
const KEY=s=>'fu-karriere-'+(s||aktiv());
export function karriere(s){try{const d=JSON.parse(localStorage.getItem(KEY(s)));if(d)return{...K0(),...d,werte:{...K0().werte,...d.werte}}}catch(_){}return K0()}
export function sichernK(k,s){try{localStorage.setItem(KEY(s),JSON.stringify(k))}catch(_){}}
// Stufe aus XP: 60 XP Stufe 2, 240 Stufe 3, 540 Stufe 4 ...
export const stufe=xp=>1+Math.floor(Math.sqrt(xp/60)),xpFuer=l=>60*(l-1)*(l-1);
export const WERTE=[['kraft','Schlagkraft','Mehr Schaden pro Treffer'],['ausdauer','Ausdauer','Mehr Leben, Deckung erholt sich schneller'],['tempo','Geschwindigkeit','Schnellere Schläge und Schritte'],['abwehr','Abwehr','Weniger Schaden']];
export const preis=n=>50+n*35,WMAX=10; // XP je Ausbaustufe
export const freiXP=(k=karriere())=>Math.max(0,k.xp-k.xpAus);
// Wert ausbauen: kostet XP
export function kaufen(w){const k=karriere(),n=k.werte[w];if(n>=WMAX)return'Maximum erreicht';if(freiXP(k)<preis(n))return'Zu wenig XP';k.xpAus+=preis(n);k.werte[w]++;sichernK(k);return''}
// Werte auf den Spieler legen (an = Liga/Story/Turnier), sonst neutral
export function anwenden(f,an){if(!an){Object.assign(f,{pw:1,max:100,tempo:1,abw:1,regen:1});return}const w=karriere().werte;
 Object.assign(f,{pw:1+.07*w.kraft,max:Math.round(100*(1+.08*w.ausdauer)),tempo:1+.035*w.tempo,abw:1-.05*w.abwehr,regen:1+.12*w.ausdauer})}

// ---------- Laden: Kleidung und Waffen für Geld ----------
// Was hier nicht steht, ist kostenlos (Boxershorts, MMA-Shorts, Tanktop, T-Shirt, Sport-BH, Bandagen, Fäuste, Tattoos)
export const WAREN={'kleid:stringer':120,'kleid:langarm':150,'kleid:crop':120,'kleid:tjacke':300,'kleid:hoodie':350,'kleid:weste':450,'kleid:gijacke':500,'kleid:robe':600,'kleid:leder':700,
 'kleid:muay':150,'kleid:bball':150,'kleid:leggings':150,'kleid:jogger':200,'kleid:cargo':300,'kleid:gihose':300,'kleid:jeans':350,'kleid:schuhe':250,'kleid:handschuh':300,
 'waffe:ring':300,'waffe:kette':400,'waffe:messer':500,'waffe:stock':600,'waffe:holz':700,'waffe:rohr':800,'waffe:alu':900,'waffe:brech':900,'waffe:machete':1200};
const ware=id=>id=='kleid:tjacke_o'?'kleid:tjacke':id;
const fr=()=>{try{return new Set(JSON.parse(localStorage.getItem('fu-frei')||'[]'))}catch(_){return new Set()}};
const merken=s=>{try{localStorage.setItem('fu-frei',JSON.stringify([...s]))}catch(_){}};
// Alte Spielstände: was die Kämpfer gerade tragen, gehört ihnen
try{if(!localStorage.getItem('fu-shop')){const s=fr();for(const k of['bf3d-figur-m','bf3d-figur-f','bf3d-figur']){const d=JSON.parse(localStorage.getItem(k)||'null');if(d)for(const p of['oben','unten','haende','fuesse'])if(d[p]&&d[p].t)s.add(ware('kleid:'+d[p].t));if(d&&d.oben&&d.oben.alt)s.add(ware('kleid:'+d.oben.alt))}merken(s);localStorage.setItem('fu-shop','1')}}catch(_){}
export const kostet=id=>WAREN[ware(id)]||0;
// Testphase (Wunsch des Nutzers): true = alles dieser Art ist kostenlos. Vor einer Veröffentlichung wieder auf false stellen.
export const GRATIS={kleid:true,waffe:false};
export function frei(id){id=ware(id);return!!GRATIS[id.split(':')[0]]||!WAREN[id]||fr().has(id)}
export function kaufeTeil(id,slot){id=ware(id);if(frei(id))return true;const k=karriere(slot);if(k.geld<WAREN[id])return false;k.geld-=WAREN[id];sichernK(k,slot);const s=fr();s.add(id);merken(s);return true}
// Belohnung nach einem Kampf: Geld und XP; gibt Zusammenfassung zurück
export function belohnen(geld,xp,sieg){{const f=[.8,1,1.3,1.6][E.diff]??1;geld=Math.round(geld*f);xp=Math.round(xp*f)}// schwerere Stufe = mehr Geld und XP
 const k=karriere(),l0=stufe(k.xp);k.geld+=geld;k.xp+=xp;if(sieg)k.siege++;sichernK(k);return{geld,xp,stufe:stufe(k.xp),auf:stufe(k.xp)>l0}}
export function trophae(n){const k=karriere();k.trophaeen.push(n);sichernK(k)}
