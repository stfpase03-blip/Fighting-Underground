// Einstellungen: Werte, Speichern in localStorage 'fu-einst', Benachrichtigung bei Änderung
const STD={vol:.9,volOn:1,fx:1,fxOn:1,amb:.7,ambOn:1,q:'hoch',shake:1,stop:1,ks:1,ko:.85,diff:1,blut:2,lang:'de'};
// Blut und Verletzungen: 0 aus, 1 wenig, 2 normal, 3 viel (Faktor für Wunden, Blutspritzer, Blutlachen)
export const BLUT=()=>[0,.5,1,1.8][E.blut??2]??1;
// Qualitätsstufen: pr = höchste Pixeldichte, sh = Schattengröße (0 = aus), fx = Staub/Teilchen
export const QS={niedrig:{pr:1,sh:0,fx:0},mittel:{pr:1.5,sh:1024,fx:1},hoch:{pr:2,sh:2048,fx:1},ultra:{pr:3,sh:4096,fx:1}};
const alt=()=>{try{return localStorage.getItem('bf3d-ton')==='0'?{volOn:0}:{}}catch(_){return{}}};
export const E=(()=>{try{return{...STD,...alt(),...JSON.parse(localStorage.getItem('fu-einst')||'{}')}}catch(_){return{...STD}}})();
if(!QS[E.q])E.q='hoch';
const LS=[];
export const beiAenderung=f=>{LS.push(f);f(E)};
export function setze(k,v){E[k]=v;try{localStorage.setItem('fu-einst',JSON.stringify(E))}catch(_){}for(const f of LS)f(E,k)}
