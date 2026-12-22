// Menü, Anzeigen (HUD), Runden, Editor-Start, Kampf/Training-Start, Knöpfe
import{bau}from'./mensch.js';import*as ED from'./editor.js';import*as snd from'./ton.js';import{GR,cv,R}from'./bild.js';import{tattoos}from'./tattoo.js';import{bartFarbe}from'./figur.js';import{heal,msg,setFig}from'./kampf.js';import{$,G,W,clamp}from'./kern.js';import{gegner,ligaL,stufeSetzen}from'./liga.js';import{kaempferBereit,zufallsArena}from'./auswahl.js';import{MZ,mzAus,mzStart}from'./massaker.js';import{optOpen}from'./optionen.js';import{vs}from'./laden.js';import{anwenden,belohnen}from'./karriere.js';import{upgrades}from'./upgrades.js';import{story}from'./story.js';import{turnier}from'./turnier.js';import{resetInput}from'./steuerung.js';import{kontakt}from'./kontakt.js';
const sc=(e,v)=>{const a=`scaleX(${clamp(v)})`;if(e.style.transform!==a)e.style.transform=a};
function hud(){for(const[f,i]of[[W.P1,1],[W.P2,2]]){const b=$('b'+i).children;sc(b[0],f.lag/f.max);sc(b[1],f.hp/f.max);sc($('g'+i).firstChild,f.guard/100);const s=$('s'+i);sc(s.firstChild,(f.sta??100)/100);s.classList.toggle('lo',(f.sta??100)<25)}{const e=$('tm'),n=String(Math.ceil(G.tm));if(e.textContent!==n)e.textContent=n}}
const dots=()=>['d1','d2'].forEach((d,i)=>[...$(d).children].forEach((e,j)=>e.className=j<G.w[i]?'on':''));
function roundEnd(){const i=G.win===W.P1?0:1;G.w[i]++;dots();
 // Story/Turnier: eigener Abschluss (G.match.ende), Runden bis need Siege
 if(G.match){if(G.w[i]>=G.match.need){G.mode='end';$('ctl').hidden=true;$('hud').hidden=true;const m=G.match;G.match=null;m.ende(!i,W.P1.hp/W.P1.max)}else{G.round++;start()}return}
 if(G.w[i]>=2){G.mode='end';$('ctl').hidden=true;$('end').hidden=false;const lo=belohnen(i?20:80,i?10:40,!i);if(!i){stufeSetzen(W.FOE.L+1)}const nx=gegner();const zeit=(i?W.P1:W.P2).hp>0;$('et').textContent=zeit?(i?'Nach Punkten verloren.':'Nach Punkten gewonnen.'):i?'Du liegst.':W.FOE.n+' liegt.';$('ep').textContent=i?(zeit?'Die Zeit ist um. Versuch es noch mal.':'Steh auf und versuch es noch mal.'):W.FOE.L+1==ligaL().length?'Du hast alle geschlagen. Ab jetzt werden sie noch stärker. Nächster Gegner: '+nx.n:'Nächster Gegner: '+nx.n+' ('+(nx.L%ligaL().length+1)+' von '+ligaL().length+')';$('ep').textContent+=' · +'+lo.geld+' $, +'+lo.xp+' XP';$('en').textContent=i?'Noch mal':'Weiter'}else{G.round++;start()}}
function start(){resetInput();anwenden(W.P1,G.match?G.match.werte:!G.train);W.P2.ph2=null;W.P1.reset(-.95,1);W.P2.reset(.95,-1);if(G.match&&G.match.hp!=null&&G.round==1)W.P1.hp=W.P1.lag=Math.max(1,Math.round(W.P1.max*G.match.hp));G.slow=1;G.stop=0;G.tm=90;G.mode='intro';G.t=0;if(!G.train)msg('Runde '+G.round);dots();hud()}
// Editor
function edit(){heal();G.mode='edit';$('menu').hidden=true;W.P2.f.root.visible=false;W.P1.reset(0,1);ED.open({canvas:cv,faces:s=>W.BKI.faces[s],rebuild:async d=>{const f=await bau(d);if(G.mode=='edit'){setFig(0,f).reset(0,1)}else f.dispose()},tattoo:d=>{const f=W.P1.f;f.d={...f.d,tat:d.tat,narbe:d.narbe};tattoos(R,f,d.tat)},bart:c=>bartFarbe(W.P1.f,c),glanz:v=>{W.P1.f.skin.userData.u.uSweat.value=v},done:()=>{W.P1.f.root.rotation.y=0;W.P1.locker=0;W.P1.amp=undefined;W.P2.f.root.visible=true;menu()}},W.P1.f.d)}
// richtigen Gegner aufstellen (neu bauen, wenn er wechselt)
async function aufstellen(g=gegner()){zufallsArena();if(W.P2.f.d.name!=g.d.name){$('lg').textContent='Lade '+g.n+' ...';const f=await bau(g.d);W.FOE=g;setFig(1,f).reset(.72,-1)}else{W.FOE=g;W.P2.o=g;W.P2.max=g.hp;W.P2.pw=g.pw;W.P2.mem=null;W.P2.ds=null;W.P2.swt=0}$('n2').textContent=W.FOE.n;liga()}
// Kampf für Story/Turnier: g Gegner, opt {need, hp, werte, ende(sieg,hpRest), titel, unter}
async function kampfMatch(g,opt){if(G.busy)return;G.busy=1;const v=vs(spName(),g.n,opt.unter||'',opt.titel||'');try{await v.bereit();await aufstellen(g);opt.licht?.();W.P2.f.root.visible=true;await v.warte();G.train=0;fight2(opt)}catch(e){ladeFehler(e)}finally{G.busy=0;v.weg()}}
const liga=()=>{const g=gegner();$('lg').textContent='Gegner '+(g.L+1)+': '+g.n}
// Name des Spielers (Editor) für HUD und VS-Karte
const spName=()=>W.P1.f.d.name||'Du';
// Kampf: erst VS-Karte (mind. 1,7 s, Gegner lädt solange), dann Übergang in die Arena
async function fight(wahl){if(G.busy)return;if(wahl===1&&!(await kaempferBereit()))return;G.match=null;G.busy=1;const g=gegner(),v=vs(spName(),g.n,'Gegner '+(g.L%ligaL().length+1)+' von '+ligaL().length,'1 gegen 1 · Liga');try{await v.bereit();await aufstellen();W.P2.f.root.visible=true;await v.warte();G.train=0;fight2()}catch(e){ladeFehler(e)}finally{G.busy=0;v.weg()}}
async function training(wahl){if(G.busy)return;if(wahl===1&&!(await kaempferBereit()))return;G.busy=1;const g=gegner(),v=vs(spName(),g.n,'Sparringspartner','Training');try{await v.bereit();await aufstellen();W.P2.f.root.visible=true;await v.warte();G.train=1;fight2();$('hud').hidden=true;msg('Training')}catch(e){ladeFehler(e)}finally{G.busy=0;v.weg()}}
function ladeFehler(e){console.error('Kampfstart fehlgeschlagen',e);G.match=null;G.train=0;menu();$('lg').textContent='Kampf konnte nicht geladen werden. Erneut versuchen.'}
function fight2(opt=null){G.match=opt;heal();W.P2.f.root.visible=true;$('n1').textContent=spName();G.round=1;G.w=[0,0];for(const e of['menu','end','help','shw'])$(e).hidden=true;$('hud').hidden=$('ctl').hidden=false;start()}
function menu(){resetInput();mzAus();heal();G.mode='menu';G.slow=1;G.stop=0;$('msg').classList.remove('s');for(const e of['hud','ctl','end','help','shw'])$(e).hidden=true;$('menu').hidden=false;{const k=W.H.key;if(k&&k.userData.c!=null)k.color.setHex(k.userData.c)}W.P1.reset(0,-1);W.P2.reset(.72,-1);W.P2.f.root.visible=false;kontakt(W.P2);liga()}
// Einstellungen: Zahnrad oben rechts, Link unten, Knopf in der Pause
for(const i of['st','st2','st3'])$(i).onclick=optOpen;
for(const n of['touchstart','touchend','pointerdown','keydown'])addEventListener(n,snd.unlock,{capture:true,passive:true});
// Menü-Klicks: Kacheln = wählen, rote Knöpfe = bestätigen, Zurück/Menü = zurück
addEventListener('click',e=>{const b=e.target.closest('button,.tile,.kk');if(!b||b.closest('#ctl'))return;const t=b.textContent.trim();snd.ui(/^(Zurück|Menü|Aufgeben|Abbrechen|Schließen|Back|Menu)/.test(t)||b.id=='mzx'?'zurueck':b.classList.contains('tile')||b.classList.contains('kk')?'wahl':b.classList.contains('bt2')||b.classList.contains('big')?'ok':'klick')},{capture:true});
$('go').onclick=()=>fight(1);$('sy').onclick=story;$('tu1').onclick=turnier;$('tr').onclick=()=>training(1);$('kf').onclick=edit;$('hw').onclick=()=>{$('hx').textContent='Zurück';$('hm').hidden=true;$('help').hidden=false;$('menu').hidden=true};
$('hx').onclick=()=>{$('help').hidden=true;if(G.pm){G.mode=G.pm;G.pm=null;resetInput();$('ctl').hidden=false}else $('menu').hidden=false};$('en').onclick=()=>MZ.on?mzStart(MZ.w):fight();$('lr').onclick=()=>{stufeSetzen(0);liga()};$('em').onclick=menu;$('hm').onclick=()=>{G.pm=null;menu()};
$('pz').onclick=()=>{if(G.mode=='fight'||G.mode=='intro'||G.mode=='horde'){resetInput();G.pm=G.mode;G.mode='pause';$('help').hidden=false;$('ctl').hidden=true;$('hx').textContent='Weiter';$('hm').hidden=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(G.mode=='fight'||G.mode=='intro'||G.mode=='horde'))$('pz').onclick()});
export{kampfMatch,aufstellen,dots,edit,fight,fight2,hud,liga,menu,roundEnd,sc,spName,start,training};

$('upb').onclick=()=>upgrades();
