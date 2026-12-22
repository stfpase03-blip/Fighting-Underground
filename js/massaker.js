// Massaker: Gegner kommen in Wellen von links und rechts, Waffen, viel Blut
import{kontaktWeg}from'./kontakt.js';import{E}from'./einst.js';import{bau}from'./mensch.js';import{tattoos}from'./tattoo.js';import{Kaempfer}from'./kaempfer.js';import{WAFFEN}from'./waffen.js';import{bewaffnen}from'./waffen.js';import{Wunden}from'./wunden.js';import*as snd from'./ton.js';import{GR,R,S,cam}from'./bild.js';import{imBild}from'./kamera.js';import{bound,heal,hook,msg,stepF,strike,tag,zielWahl}from'./kampf.js';import{$,G,W,clamp,cs,rnd}from'./kern.js';import{ai}from'./ki.js';import{K,O0}from'./liga.js';import{sc}from'./menue.js';import{inp}from'./steuerung.js';import{drip,stepP}from'./teilchen.js';import{vs}from'./laden.js';import{kaempferBereit,zufallsArena}from'./auswahl.js';import{anwenden}from'./karriere.js';import{belohnen,frei,kostet,kaufeTeil,karriere}from'./karriere.js';
const MZ={on:0,lv:1,E:[],pool:[],left:0,kills:0,w:'faust',st:0,nt:0};
const ZU=a=>a[Math.random()*a.length|0],rf=()=>'#'+[0,0,0].map(()=>((25+Math.random()*170)|0).toString(16).padStart(2,'0')).join('');
const maxA=lv=>Math.min(3,1+Math.floor(lv/2)),zahl=lv=>3+2*lv;
const mzBest=()=>+(localStorage.getItem('bf3d-mbest')||0);
function strolch(){const f=Math.random()<.5;// gemischt: Männer und Frauen
 return{...O0,name:'s'+Math.random(),sex:f?'f':'m',muscle:rnd(.3,.95),weight:rnd(.2,.9),height:rnd(.35,.68),cup:rnd(.3,.7),face:rnd(0,7)|0,haut:rnd(0,6)|0,bart:f?0:rnd(0,3)|0,
  haare:ZU(f?['zopf','bob1','lang','flecht','messy','bobpony','bobrund']:['','short01','short02','short03','short04','messy','afro']),hairc:ZU(['#15100e','#3a2a20','#6a4a2a','#a3341c','#8a6a3a','#d8c49a']),
  brauen:ZU(['brow1','brow2','brow3','brow5','brow6']),augen:ZU(['eye1','eye2','eye3','eye4','eye6']),
  unten:K(ZU(f?['jeans','leggings','leggings','jogger','mma']:['jeans','jogger','jeans','mma','boxer']),rf(),rf()),oben:K(ZU(f?['tank','shirt','hoodie','bh']:['','tank','shirt','hoodie','leder']),rf(),rf()),haende:K(''),fuesse:K(ZU(['schuhe','schuhe','']),'#151515','#d0d0d0')}}
function mzWerte(lv){const k=lv-1;return{n:'',ai:{re:Math.max(.16,.5-.03*k),ag:Math.min(.88,.45+.04*k),bl:Math.min(.72,.12+.05*k),sk:Math.min(.9,.3+.05*k),kick:.35},hp:45+8*k,pw:.5+.05*k}}
// Gegner nur einmal beim Start bauen (hinter der Ladekarte) und dann wiederverwenden: sonst hängt das Spiel bei jedem Level
async function mzBau(){mzWeg();const figs=await Promise.all(Array.from({length:4},()=>bau({...strolch(),sparsam:true})));
 for(const fig of figs){const k=new Kaempfer(fig,W.CL,99,-1,mzWerte(1));S.add(fig.root);k.wd=new Wunden(R,fig);hook(k);tattoos(R,fig,{});k.aus=1;MZ.pool.push(k)}
 // einmal zeichnen, damit Bilder und Shader nicht erst beim ersten Auftritt laden
 for(const k of MZ.pool){k.reset(0,-1);k.f.root.updateMatrixWorld(true)}GR.render(S,cam);for(const k of MZ.pool){k.reset(99,-1);k.f.root.visible=false}}
// Werte und Waffe passend zum Level
function mzRuesten(k){const lv=MZ.lv,o=mzWerte(lv);k.o=o;k.max=o.hp;k.pw=o.pw;k.mem=null;k.ds=null;
 const w=lv>=3&&Math.random()<Math.min(.75,.18*(lv-2))?ZU(['ring','kette','messer','machete','stock','holz','alu','rohr','brech']):null;
 if(w!==(k.waffe||null)){bewaffnen(k.f,w);k.waffe=w}k.C=(w&&W.CS[w])||W.CL}
function mzWeg(){for(const k of MZ.pool){kontaktWeg(k);k.f.dispose();k.wd.dispose()}MZ.pool=[];MZ.E=[]}
function mzSpawn(){const k=MZ.pool.find(e=>e.aus);if(!k)return;let s=Math.random()<.5?-1:1;const n=MZ.E.filter(e=>!e.dead&&Math.sign(e.x-W.P1.x)==s).length,m=MZ.E.filter(e=>!e.dead&&Math.sign(e.x-W.P1.x)==-s).length;if(n>m+1)s=-s;
 mzRuesten(k);k.reset(clamp(W.P1.x+s*5,-9.5,9.5),-s);k.wd.clear();k.f.root.visible=true;k.aus=0;k.dead=0;k.wait=0;MZ.E.push(k);MZ.left--}
function mzKo(a,d,pt){if(d===W.P1){G.mode='mzko';G.t=0;G.slow=.25;G.stop=.13;cs.sh=1;const l=lohn();msg(l?'K.O. · +'+l.geld+' $ · +'+l.xp+' XP':'K.O.');snd.clang(3);const b=Math.max(mzBest(),MZ.lv);localStorage.setItem('bf3d-mbest',b);return}
 d.dead=1;d.dt=0;MZ.kills++;tag(W.P1,MZ.kills+' besiegt');G.stop=.1;cs.sh=.8;
 // Blutlache waechst unter dem Koerper
 setTimeout(()=>{if(!d.dead||d.aus)return;const p=d.belly,h=d.head;W.BD.lache(p.x,p.z,rnd(.45,.75),4);W.BD.lache(h.x,h.z,rnd(.2,.35),4)},1200)}
function mzStep(d,dt){const live=MZ.E.filter(e=>!e.dead);
 if(G.mode=='horde'){W.P1.in=inp();const tg=zielWahl(W.P1,live);W.P1.tg=tg||{x:W.P1.x+W.P1.dir*3};
  live.sort((a,b)=>Math.abs(a.x-W.P1.x)-Math.abs(b.x-W.P1.x));const K=(MZ.lv<3?1:2)+(E.diff>=3?1:0);// höchstens 2 greifen an (Albtraum 3), der Rest umkreist
  live.forEach((e,i)=>{e.wait=i>=K;e.tg=W.P1;ai(e,W.P1,d)});
  stepF(W.P1,tg||{x:W.P1.x+W.P1.dir},d);if(!W.P1.rag)W.P1.sta=clamp((W.P1.sta??100)+d*9,22,100);W.P1.spam=Math.min(W.P1.spam||0,3);for(const e of MZ.E)stepF(e,W.P1,d);if(tg)strike(W.P1,tg);for(const e of live)if(G.mode=='horde')strike(e,W.P1)}
 else{stepF(W.P1,W.P1,d);for(const e of MZ.E){e.wait=1;stepF(e,W.P1,d)}if(G.t>3.5&&$('end').hidden){$('ctl').hidden=true;$('end').hidden=false;$('et').textContent='Du liegst.';$('ep').textContent='Level '+MZ.lv+', '+MZ.kills+' besiegt. Bestes Level: '+mzBest()+'.';$('en').textContent='Noch mal'}}
 // alle schieben sich auseinander (nur wer steht)
 const L=[W.P1,...MZ.E.filter(e=>!e.dead)].filter(f=>!f.rag&&f.st!='getup');for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],q=b.hip.x-a.hip.x,m=.6;if(Math.abs(q)<m){const p=(m-Math.abs(q))*.5*(q>=0?1:-1);a.x-=p;b.x+=p}}
 bound(W.P1,6);for(const e of MZ.E)bound(e,10);stepP(d);W.H.tick(W.time);
 for(const e of MZ.E)e.f.root.visible=imBild(e);
 for(const f of[W.P1,...MZ.E])if(f.f.root.visible){f.wd.tick(d,drip);if(f.f.feder)f.f.feder.tick(d)}
 for(const e of MZ.E)if(e.dead&&(e.dt+=d)>5){e.f.root.visible=false;e.aus=1;e.x=99}MZ.E=MZ.E.filter(e=>!e.aus);
 if(G.mode!='horde')return;
 if(MZ.left>0&&live.length<maxA(MZ.lv)&&(MZ.st-=d)<0){mzSpawn();MZ.st=rnd(.5,1.5)}
 if(MZ.left<=0&&!live.length&&!MZ.nt){MZ.nt=2.6;msg('Level '+MZ.lv+' geschafft');snd.clang(2);W.P1.hp=W.P1.lag=Math.min(W.P1.max,W.P1.hp+35);W.P1.sta=100;W.P1.spam=0}
 if(MZ.nt>0&&(MZ.nt-=d)<=0){MZ.nt=0;MZ.lv++;localStorage.setItem('bf3d-mbest',Math.max(mzBest(),MZ.lv));mzLevel()}}
function mzLevel(){MZ.left=zahl(MZ.lv);MZ.st=1.2;MZ.nt=0;msg('Level '+MZ.lv);snd.clang(1)}
async function mzStart(w){if(G.busy)return;G.busy=1;const v=vs(W.P1.f.d.name||'Du','Wellen',WAFFEN[w].n,'Massaker · '+WAFFEN[w].n);for(const e of['menu','end','help','shw','mzw'])$(e).hidden=true;heal();MZ.on=1;MZ.w=w;MZ.lv=1;MZ.kills=0;MZ.paid=0;anwenden(W.P1,false);W.P1.waffe=w=='faust'?null:w;bewaffnen(W.P1.f,w);W.P1.C=W.CS[w]||W.CL;W.P2.f.root.visible=false;
 G.mode='mzko';G.t=-99;$('mzi').textContent='Lade ...';$('hud').hidden=false;$('hud').classList.add('mz');W.P1.reset(0,1);W.P1.sta=100;W.P1.spam=0;
 try{await v.bereit();zufallsArena();await mzBau();await v.warte()}finally{G.busy=0}v.weg();if(!MZ.on)return mzWeg();G.mode='horde';G.t=0;G.slow=1;G.stop=0;$('ctl').hidden=false;$('n1').textContent=W.P1.f.d.name||'Du';mzLevel()}
// Geld und XP je besiegtem Gegner, einmal ausgezahlt
function lohn(){const n=MZ.kills-MZ.paid;if(n<=0)return null;MZ.paid=MZ.kills;return belohnen(n*8,n*5,0)}
function mzAus(){if(!MZ.on)return;lohn();MZ.on=0;mzWeg();bewaffnen(W.P1.f,null);W.P1.waffe=null;W.P1.C=W.CL;W.P1.tg=null;W.P2.f.root.visible=true;$('hud').classList.remove('mz');$('en').textContent='Noch mal'}
function mzHud(){sc($('b1').children[0],W.P1.lag/W.P1.max);sc($('b1').children[1],W.P1.hp/W.P1.max);sc($('g1').firstChild,W.P1.guard/100);{const s=$('s1'),a=W.P1.sta??100;sc(s.firstChild,a/100);s.classList.toggle('lo',a<25)}W.P1.lag+=(W.P1.hp-W.P1.lag)*.05;$('tm').textContent=MZ.lv;if(MZ.on&&G.t>-50)$('mzi').textContent='Level '+MZ.lv+' · noch '+(MZ.left+MZ.E.filter(e=>!e.dead).length)+' · '+MZ.kills+' besiegt'}
$('mz').onclick=async()=>{if(!(await kaempferBereit()))return;$('menu').hidden=true;$('mzw').hidden=false;MZ.ang=null;mzListe()};
// Waffen: gekaufte starten sofort, die anderen kauft man mit zweimal Tippen
function mzListe(text){$('mzb').textContent=text||(karriere().geld+' $'+(mzBest()?' · Bestes Level: '+mzBest():''));$('mzl').innerHTML=Object.entries(WAFFEN).map(([k,w])=>frei('waffe:'+k)?`<button class="btn" data-w="${k}">${w.n}</button>`:`<button class="btn lk" data-l="${k}">🔒 ${w.n} · ${kostet('waffe:'+k)} $</button>`).join('')}
$('mzl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=b.dataset.l;if(l){const p=kostet('waffe:'+l),g=karriere().geld;if(g<p){MZ.ang=null;mzListe('Zu wenig Geld: '+g+' von '+p+' $')}else if(MZ.ang!=l){MZ.ang=l;mzListe('Kaufen für '+p+' $? Nochmal tippen.')}else{kaufeTeil('waffe:'+l);MZ.ang=null;mzListe()}return}const w=b.dataset.w;if(w)mzStart(w)};$('mzx').onclick=()=>{$('mzw').hidden=true;$('menu').hidden=false};
export{MZ,ZU,maxA,mzAus,mzBau,mzBest,mzHud,mzKo,mzLevel,mzSpawn,mzStart,mzStep,mzWeg,mzWerte,rf,strolch,zahl};
