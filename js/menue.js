// Menü, Anzeigen (HUD), Runden, Editor-Start, Kampf/Training-Start, Knöpfe
import{bau}from'./mensch.js';import*as ED from'./editor.js';import*as snd from'./ton.js';import{GR,cv}from'./bild.js';import{heal,msg,setFig}from'./kampf.js';import{$,G,W,clamp}from'./kern.js';import{LIGA,gegner}from'./liga.js';import{MZ,mzAus,mzStart}from'./massaker.js';
const sc=(e,v)=>e.style.transform=`scaleX(${clamp(v)})`;
function hud(){for(const[f,i]of[[W.P1,1],[W.P2,2]]){const b=$('b'+i).children;sc(b[0],f.lag/f.max);sc(b[1],f.hp/f.max);sc($('g'+i).firstChild,f.guard/100)}$('tm').textContent=Math.ceil(G.tm)}
const dots=()=>['d1','d2'].forEach((d,i)=>[...$(d).children].forEach((e,j)=>e.className=j<G.w[i]?'on':''));
function roundEnd(){const i=G.win===W.P1?0:1;G.w[i]++;dots();if(G.w[i]>=2){G.mode='end';$('ctl').hidden=true;$('end').hidden=false;if(!i){localStorage.setItem('bf3d-liga',W.FOE.L+1)}const nx=gegner();$('et').textContent=i?'Du liegst.':W.FOE.n+' liegt.';$('ep').textContent=i?'Steh auf und versuch es noch mal.':W.FOE.L+1==LIGA.length?'Du hast alle geschlagen. Ab jetzt werden sie noch stärker. Nächster Gegner: '+nx.n:'Nächster Gegner: '+nx.n+' ('+(nx.L%LIGA.length+1)+' von '+LIGA.length+')';$('en').textContent=i?'Noch mal':'Weiter'}else{G.round++;start()}}
function start(){W.P1.reset(-.95,1);W.P2.reset(.95,-1);G.slow=1;G.stop=0;G.tm=90;G.mode='intro';G.t=0;if(!G.train)msg('Runde '+G.round);dots();hud()}
// Editor
function edit(){heal();G.mode='edit';$('menu').hidden=true;W.P2.f.root.visible=false;W.P1.reset(0,1);ED.open({canvas:cv,faces:s=>W.BKI.faces[s],rebuild:async d=>{const f=await bau(d);if(G.mode=='edit'){setFig(0,f).reset(0,1)}else f.dispose()},done:()=>{W.P1.f.root.rotation.y=0;W.P1.amp=undefined;W.P2.f.root.visible=true;menu()}},W.P1.f.d)}
// richtigen Gegner aufstellen (neu bauen, wenn er wechselt)
async function aufstellen(){const g=gegner();if(W.P2.f.d.name!=g.d.name){$('lg').textContent='Lade '+g.n+' ...';const f=await bau(g.d);W.FOE=g;setFig(1,f).reset(.72,-1)}else{W.FOE=g;W.P2.o=g;W.P2.max=g.hp;W.P2.pw=g.pw}$('n2').textContent=W.FOE.n;liga()}
const liga=()=>{const g=gegner();$('lg').textContent='Gegner '+(g.L+1)+': '+g.n}
async function fight(){if(G.busy)return;G.busy=1;try{await aufstellen()}finally{G.busy=0}G.train=0;fight2()}
async function training(){if(G.busy)return;G.busy=1;try{await aufstellen()}finally{G.busy=0}G.train=1;fight2();$('hud').hidden=true;msg('Training')}
function fight2(){heal();G.round=1;G.w=[0,0];for(const e of['menu','end','help','shw'])$(e).hidden=true;$('hud').hidden=$('ctl').hidden=false;start()}
function menu(){mzAus();heal();G.mode='menu';G.slow=1;G.stop=0;$('msg').classList.remove('s');for(const e of['hud','ctl','end','help','shw'])$(e).hidden=true;$('menu').hidden=false;W.P1.reset(-.72,1);W.P2.reset(.72,-1);liga()}
const gl=()=>$('gf').textContent=GR.comic?'Grafik: Comic':'Grafik: Echt';gl();$('gf').onclick=()=>{GR.comic=!GR.comic;gl()};
const tl=()=>{for(const i of['ts','ts2'])$(i).textContent=snd.ton.on?'Ton: an':'Ton: aus'};tl();for(const i of['ts','ts2'])$(i).onclick=()=>{snd.ton.on=!snd.ton.on;snd.unlock();tl()};
for(const n of['pointerdown','keydown'])addEventListener(n,snd.unlock,{capture:true});
$('go').onclick=fight;$('tr').onclick=training;$('kf').onclick=edit;$('hw').onclick=()=>{$('hx').textContent='Zurück';$('hm').hidden=true;$('help').hidden=false;$('menu').hidden=true};
$('hx').onclick=()=>{$('help').hidden=true;if(G.pm){G.mode=G.pm;G.pm=null;$('ctl').hidden=false}else $('menu').hidden=false};$('en').onclick=()=>MZ.on?mzStart(MZ.w):fight();$('lr').onclick=()=>{localStorage.setItem('bf3d-liga',0);liga()};$('em').onclick=menu;$('hm').onclick=()=>{G.pm=null;menu()};
$('pz').onclick=()=>{if(G.mode=='fight'||G.mode=='intro'||G.mode=='horde'){G.pm=G.mode;G.mode='pause';$('help').hidden=false;$('ctl').hidden=true;$('hx').textContent='Weiter';$('hm').hidden=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(G.mode=='fight'||G.mode=='horde'))$('pz').onclick()});
export{aufstellen,dots,edit,fight,fight2,gl,hud,liga,menu,roundEnd,sc,start,tl,training};
