// Story-Weg: eine durchlaufende Gasse. Man läuft, Gegner stellen sich in den Weg, am Ende wartet der Boss, dahinter das Tor.
// Läuft im Spielmodus 'horde'/'mzko' (Steuerung, Pause, Ton wie im Massaker), W.weg ist dann gesetzt.
import{bau}from'./mensch.js';import{tattoos}from'./tattoo.js';import{Kaempfer}from'./kaempfer.js';import{Wunden}from'./wunden.js';import{kontaktWeg}from'./kontakt.js';import{loadClips}from'./figur.js';
import*as snd from'./ton.js';import{GR,R,S,cam}from'./bild.js';import{heal,hook,msg,stepF,strike}from'./kampf.js';import{$,G,W,clamp,cs}from'./kern.js';import{ai}from'./ki.js';import{K,O0,gegner}from'./liga.js';
import{menu,sc}from'./menue.js';import{inp}from'./steuerung.js';import{drip,stepP}from'./teilchen.js';import{vs}from'./laden.js';import{E}from'./einst.js';import{anwenden,belohnen,karriere,sichernK}from'./karriere.js';
import{GA,GE}from'./gasse.js';import{story,storyInfo}from'./story.js';
// Stationen: wo man gestellt wird, was gesagt wird
export const STATIONEN=[{x:9,t:'„He! Das hier ist unsere Gasse.“'},{x:20.5,t:'„Zwei gegen einen. Pech gehabt.“'},{x:32,t:'„Du hast meine Leute umgehauen? Komm her.“'}];
const ZIEL=38.6;// kurz vor dem Tor
const AI=(re,ag,bl,sk,kick)=>({re,ag,bl,sk,kick});
// Schläger der Gasse (feste Gesichter und Kleidung, je Geschlecht)
const LEUTE={m:[
 {n:'Fetzer',hp:55,ai:AI(.45,.45,.14,.24,.25),d:{...O0,sex:'m',muscle:.45,weight:.5,height:.5,face:2,haut:1,bart:1,haare:'short01',hairc:'#3a2a20',brauen:'brow5',augen:'eye4',unten:K('jeans','#2b3c5c'),oben:K('hoodie','#3a3d44'),fuesse:K('schuhe','#151515','#d0d0d0')}},
 {n:'Knox',hp:45,ai:AI(.42,.5,.18,.3,.4),d:{...O0,sex:'m',muscle:.6,weight:.75,height:.6,face:4,haut:4,bart:2,haare:'',hairc:'#15100e',brauen:'brow2',augen:'eye2',unten:K('jogger','#1c1c1f'),oben:K('leder','#2a1c14'),fuesse:K('schuhe','#151515','#404040')}},
 {n:'Maks',hp:45,ai:AI(.4,.55,.2,.32,.45),d:{...O0,sex:'m',muscle:.7,weight:.35,height:.45,face:5,haut:0,bart:0,haare:'short02',hairc:'#8a6a3a',brauen:'brow3',augen:'eye1',unten:K('jeans','#1c1c1f'),oben:K('tank','#d8d4ca'),fuesse:K('schuhe','#7d1512','#d0d0d0'),tat:[{m:1,o:'oarmL',x:0,y:0,s:1,r:0,a:1}]}}],
 f:[
 {n:'Jule',hp:55,ai:AI(.45,.45,.14,.24,.25),d:{...O0,sex:'f',muscle:.45,weight:.45,height:.45,cup:.45,face:1,haut:1,haare:'zopf',hairc:'#3a2a20',brauen:'brow3',augen:'eye4',unten:K('jeans','#2b3c5c'),oben:K('hoodie','#3a3d44'),fuesse:K('schuhe','#151515','#d0d0d0')}},
 {n:'Dana',hp:45,ai:AI(.42,.5,.18,.3,.4),d:{...O0,sex:'f',muscle:.65,weight:.55,height:.55,cup:.5,face:4,haut:4,haare:'messy',hairc:'#15100e',brauen:'brow2',augen:'eye2',unten:K('jogger','#1c1c1f'),oben:K('leder','#2a1c14'),fuesse:K('schuhe','#151515','#404040')}},
 {n:'Lou',hp:45,ai:AI(.4,.55,.2,.32,.45),d:{...O0,sex:'f',muscle:.55,weight:.35,height:.5,cup:.4,face:5,haut:0,haare:'bob1',hairc:'#a3341c',brauen:'brow3',augen:'eye1',unten:K('leggings','#1c1c1f'),oben:K('tank','#d8d4ca'),fuesse:K('schuhe','#7d1512','#d0d0d0'),tat:[{m:2,o:'oarmL',x:0,y:0,s:1,r:0,a:1}]}}]};
export const WEG={on:0,E:[],st:0,akt:null,tg:null,pause:0,ko:0,arena:null,paid:0};
// Gegner einer Station bauen (alle vorab, mitten im Gehen würde das Spiel hängen)
function besetzung(i,sex){if(i<2){const L=LEUTE[sex];return(i?[L[1],L[2]]:[L[0]]).map(o=>({...o,pw:.6,L:0}))}
 const g=gegner(2);return[{...g,hp:120,pw:.85,boss:null}]}
function figurenWeg(){for(const k of WEG.E){kontaktWeg(k);k.f.dispose();k.wd.dispose()}WEG.E=[];WEG.tg=null}
function wegAus(){if(!WEG.on)return;WEG.on=0;W.weg=null;figurenWeg();W.P1.gehen=false;W.P1.tg=null;W.P2.f.root.visible=true;
 $('hud').classList.remove('weg','allein');for(const e of['wgi','wgt','wgp'])$(e).hidden=true;
 if(WEG.arena){W.H.arena(WEG.arena);W.H.key.target.position.set(0,.6,0);delete W.H.key.userData.c;WEG.arena=null}}
const fortschritt=()=>Math.max(0,Math.min(STATIONEN.length,karriere().weg|0));
async function wegStart(){if(G.busy)return;G.busy=1;const sex=W.P1.f.d.sex=='f'?'f':'m',boss=gegner(2),v=vs(W.P1.f.d.name||'Du',boss.n,'Boss der Gasse','Story · Die Gasse');
 for(const e of['menu','end','help','shw','so'])if($(e))$(e).hidden=true;
 const alt=WEG.on?WEG.arena:W.H.name;if(WEG.on){WEG.arena=null;wegAus()}
 let n=fortschritt();if(n>=STATIONEN.length)n=0;// geschafft: noch einmal von vorn
 WEG.on=1;WEG.arena=alt;WEG.st=n;WEG.akt=null;WEG.pause=0;WEG.ko=0;W.P2.f.root.visible=false;G.mode='mzko';G.t=-99;G.slow=1;
 try{await v.bereit();if(!W.CL.gehen)W.CL.gehen=(await loadClips('gehen')).gehen;
  W.H.arena('gasse');heal();anwenden(W.P1,true);const x0=n?STATIONEN[n-1].x:0;W.P1.reset(x0,1);W.P1.C=W.CL;
  for(let i=n;i<STATIONEN.length;i++){const B=besetzung(i,sex),figs=await Promise.all(B.map(o=>bau(o.d)));
   figs.forEach((fig,j)=>{const o=B[j],k=new Kaempfer(fig,W.CL,STATIONEN[i].x+.6+j*1.15,-1,o);S.add(fig.root);k.wd=new Wunden(R,fig);hook(k);tattoos(R,fig,o.d.tat||{});k.sta0=i;k.boss=i==STATIONEN.length-1;WEG.E.push(k)})}
  W.weg=WEG;cs.x=x0+.8;
  // einmal alles zeichnen, damit unterwegs nichts nachgeladen werden muss
  for(const k of WEG.E){k.x0=k.x;k.reset(x0+1.5,-1);k.f.root.updateMatrixWorld(true)}await window.vorbereiten?.();GR.render(S,cam);for(const k of WEG.E)k.reset(k.x0,-1);
  await v.warte()}catch(e){console.error(e);v.weg();G.busy=0;wegAus();menu();return}
 G.busy=0;v.weg();if(!WEG.on||!W.weg)return;
 G.mode='horde';G.t=0;G.slow=1;G.stop=0;$('hud').hidden=false;$('ctl').hidden=false;$('hud').classList.add('weg','allein');$('n1').textContent=W.P1.f.d.name||'Du';$('wgi').hidden=false;
 msg(n?'Weiter geht’s':'Die Gasse');snd.clang(1);satz(n?'Weiter nach rechts. Irgendwo da vorne wartet der Nächste.':'Steuerkreuz nach rechts: lauf los.',3.5)}
let satzZeit=0;
function satz(t,s=3){const e=$('wgt');e.textContent=t;e.hidden=false;satzZeit=s}
// Station erreicht: Gegner greifen an
function stellen(){const a=WEG.akt=WEG.E.filter(k=>k.sta0==WEG.st);W.P1.gehen=false;W.P1.snap(.3);$('wgp').hidden=true;
 const s=STATIONEN[WEG.st];WEG.von=s.x-5;WEG.bis=s.x+3.6;satz(a[0].boss?a[0].o.n+': '+s.t:s.t,3);if(a[0].boss){msg('Boss: '+a[0].o.n);snd.riser?.()}else msg('Kampf!');snd.clang(1)}
// alle Gegner der Station am Boden
function geschafft(){const i=WEG.st,neu=i>=fortschritt(),boss=i==STATIONEN.length-1,l=belohnen(neu?(boss?200:60+30*i):20,neu?(boss?90:30+15*i):10,true);
 if(neu){const k=karriere();k.weg=i+1;sichernK(k)}WEG.akt=null;WEG.tg=null;WEG.st++;WEG.pause=1.6;
 W.P1.hp=W.P1.lag=Math.min(W.P1.max,W.P1.hp+(boss?100:35));W.P1.sta=100;W.P1.spam=0;
 msg(boss?'Boss besiegt!':'Weg frei');snd.clang(2);satz(`+${l.geld} $ · +${l.xp} XP`,3)}
function wegKo(a,d){if(d===W.P1){G.mode='mzko';G.t=0;G.slow=.25;G.stop=.13;cs.sh=1;msg('K.O.');snd.clang(3);return}
 G.stop=.11;cs.sh=.9;snd.clang(2);if(WEG.akt&&WEG.akt.every(k=>k.hp<=0)){G.slow=.3;WEG.ko=1.1}}
function fertig(){wegAus();menu();storyInfo('Gasse geschafft! Das Tor zum Hinterhof steht offen. Der nächste Ort folgt bald.');story()}
function wegStep(d,dt){const p=W.P1;
 if(satzZeit>0&&(satzZeit-=dt)<=0)$('wgt').hidden=true;
 if(G.mode=='horde'){if(WEG.ko>0&&(WEG.ko-=dt)<=0)G.slow=1;
  const a=WEG.akt;
  if(a){// Kampf an der Station
   p.in=inp();const live=a.filter(e=>e.hp>0&&!e.dead);let tg=null,bd=1e9;for(const e of live){const q=Math.abs(e.x-p.x)-((e.x-p.x)*p.dir>0?.5:0);if(q<bd){bd=q;tg=e}}WEG.tg=tg||WEG.tg;p.tg=tg||{x:p.x+p.dir*3};
   if(!p.rag)p.sta=clamp((p.sta??100)+d*4,0,100);
   const max=E.diff>=3?2:1;[...live].sort((x,y)=>Math.abs(x.x-p.x)-Math.abs(y.x-p.x)).forEach((e,i)=>{e.wait=i>=max;e.tg=p;ai(e,p,d)});
   stepF(p,tg||{x:p.x+p.dir},d);for(const e of WEG.E)stepF(e,p,d);if(tg)strike(p,tg);for(const e of live)if(G.mode=='horde')strike(e,p);
   if(!live.length&&WEG.ko<=0&&G.mode=='horde')geschafft()}
  else{// unterwegs
   const i=inp(),w=Math.abs(i.x)>.35?Math.sign(i.x):0;p.buf=null;p.dash=0;p.in={x:0,y:0};if(WEG.pause>0)WEG.pause-=dt;
   const frei=!p.busy&&!p.rag;
   if(frei&&w&&WEG.pause<=0){if(p.dir!=w){p.snap(.3);p.dir=w}if(!p.gehen){p.snap(.25);p.gehen=true}p.x+=p.geheSchritt(d*1.12)*p.dir}
   else if(p.gehen){p.snap(.3);p.gehen=false}
   stepF(p,{x:p.x+p.dir*3},d);for(const e of WEG.E)if(e.f.root.visible)stepF(e,p,d);
   const s=STATIONEN[WEG.st];
   $('wgp').hidden=!(WEG.pause<=0&&!w&&G.t>1);
   if(s&&p.x>s.x-3.4&&WEG.pause<=0)stellen();
   else if(!s&&p.x>ZIEL){fertig();return}}}
 else{stepF(p,p,d);for(const e of WEG.E){e.wait=1;stepF(e,p,d)}
  if(G.t>3.5&&$('end').hidden){$('ctl').hidden=true;$('end').hidden=false;$('et').textContent='Du liegst.';$('ep').textContent='Deine besiegten Gegner bleiben besiegt. Du startest beim letzten geschafften Abschnitt.';$('en').textContent='Noch mal'}}
 // Gegner und man selbst schieben sich auseinander
 const L=[p,...WEG.E].filter(f=>!f.rag&&f.st!='getup');for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const x=L[i],y=L[j],q=y.hip.x-x.hip.x,m=.6;if(Math.abs(q)<m){const s=(m-Math.abs(q))*.5*(q>=0?1:-1);x.x-=s;y.x+=s}}
 // Grenzen: beim Kampf der Abschnitt, sonst die ganze Gasse
 const grenze=(f,a,b)=>{if(!f.rag){const h=f.hip.x;if(h<a)f.x+=a-h;if(h>b)f.x-=h-b}};
 grenze(p,WEG.akt?WEG.von:GA+1.2,WEG.akt?WEG.bis:GE-1.6);if(WEG.akt)for(const e of WEG.akt)if(e.hp>0)grenze(e,WEG.von,WEG.bis);
 stepP(d);
 // Gasse: Lampenlichter und Schatten wandern mit, was weit weg ist wird nicht gezeichnet
 const k=W.H.key;k.position.x=cs.x+1.2;k.target.position.x=cs.x;const g=W.H.gruppe;if(g)g.userData.x=cs.x;W.H.tick(W.time);
 for(const e of WEG.E)e.f.root.visible=Math.abs((e.rag?e.pos[0].x:e.hip.x)-cs.x)<9;
 for(const f of[p,...WEG.E])if(f.f.root.visible){f.wd.tick(d,drip);if(f.f.feder)f.f.feder.tick(d)}}
function wegHud(){const p=W.P1,b=(i,f)=>{const c=$('b'+i).children;f.lag+=(f.hp-f.lag)*.05;sc(c[0],f.lag/f.max);sc(c[1],f.hp/f.max);sc($('g'+i).firstChild,f.guard/100);const s=$('s'+i);sc(s.firstChild,(f.sta??100)/100);s.classList.toggle('lo',(f.sta??100)<25)};
 b(1,p);const e=WEG.akt&&WEG.tg;$('hud').classList.toggle('allein',!e);if(e){b(2,e);if($('n2').textContent!==e.o.n)$('n2').textContent=e.o.n}
 const t='Die Gasse · '+(WEG.st>=STATIONEN.length?'zum Tor':'Abschnitt '+(WEG.st+1)+' von '+STATIONEN.length);const w=$('wgi');w.hidden=!!WEG.akt;if(w.de!==t){w.de=t;w.textContent=t}}
{const st=document.createElement('style');st.textContent=`#hud.weg>#tm,#hud.weg .dots{visibility:hidden}#hud.weg.allein>div:last-child{visibility:hidden}
#wgi,#wgt,#wgp{position:fixed;left:0;right:0;text-align:center;pointer-events:none;text-shadow:0 2px 6px #000}#hud.weg~#wz{display:none}#wgi{top:98px;font:900 13px var(--stencil,sans-serif);letter-spacing:.06em;color:#efe7d8}
#wgt{bottom:max(14px,env(safe-area-inset-bottom));padding:0 190px;font:17px var(--marker,cursive);color:#efe7d8}#wgp{top:42%;left:auto;right:max(18px,env(safe-area-inset-right));font:900 26px var(--stencil,sans-serif);color:#efe7d8;animation:wgp 1s ease-in-out infinite alternate}@keyframes wgp{to{transform:translateX(9px);opacity:.55}}
#wgi[hidden],#wgt[hidden],#wgp[hidden]{display:none}#hud[hidden]~#wgi{display:none}`;document.head.append(st);
 for(const[id,t]of[['wgi',''],['wgt',''],['wgp','Weiter ▶']]){const e=document.createElement('div');e.id=id;e.textContent=t;e.hidden=true;document.body.append(e)}}
export{fortschritt,wegAus,wegHud,wegKo,wegStart,wegStep};
