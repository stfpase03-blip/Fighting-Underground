import{FARBEN,passend}from'./farben.js';
// Editor: Kaempfer gestalten. Koerper, Gesicht, Haare, Tattoos, Kleidung. Speichert im Browser.
import{WAHL,meter,hoehe}from'./mensch.js';import{slot,sichern,standard,setAktiv}from'./slots.js';import{frei,kostet,kaufeTeil,karriere}from'./karriere.js';
// Laden: nicht gekaufte Kleidung zeigt den Preis; Antippen bietet sie zum Kauf an
let angebot='';const zu=(id,n)=>frei(id)?n:'🔒 '+n+' · '+kostet(id)+' $';
import{MOTIVE,ORTE,GRUPPEN,GANZ,bild,ebene,liste,NARBEN,beiBild}from'./tattoo.js';
const $=i=>document.getElementById(i),h=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a)n=='on'?Object.entries(a[n]).forEach(([x,f])=>e.addEventListener(x,f)):e.setAttribute(n,a[n]);for(const c of k)e.append(c);return e};
const HAARF=['#15100e','#3a2a20','#5a3f2c','#8a6242','#c09a7c','#d9c08a','#9a3b1c','#cfcfcf','#6b6b6b','#2f3f8f','#b0285a','#e8e2d6'];
const KLF=['#14110f','#e8e4dc','#1c2a44','#7d1512','#2e4a2c','#cf9b2a','#5a5f66','#3a2a20','#b03a6a','#2d6ea8'];
// Kamera im Editor: yaw = Drehung der Figur, zoom 0..1 (Finger/Mausrad), fokus = Bereich, dy = hoch/runter schieben, ziel = Drehung, zu der weich gedreht wird, pose 1 = Arme locker
export const ed={yaw:0,zoom:0,open:false,fokus:'ganz',dy:0,ziel:null,pose:0};
let D,ctx,tab='koerper',busy=false,again=false,tm=0,tt=0,ti=0;
const css=`#ed{position:fixed;top:0;bottom:0;right:0;width:min(46vw,470px);display:flex;flex-direction:column;background:linear-gradient(90deg,#08090b00,#08090be6 9%);padding:10px max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) 30px;gap:8px}
#ed .slots{display:grid;grid-template-columns:1fr 1fr;gap:6px;flex:none}#ed .slots button{min-height:46px;border-radius:10px;background:#efe6d814;border:1px solid #efe6d833;font:600 21px/1 Teko,sans-serif;text-transform:uppercase;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-top:3px}#ed .slots small{font:600 10px Inter,sans-serif;letter-spacing:.14em;color:#c9a227}#ed .slots button[aria-pressed=true]{background:#b3261e;border-color:#b3261e}#ed .slots button[aria-pressed=true] small{color:#fff}#ed .nmf{height:38px;border-radius:8px;border:1px solid #efe6d855;background:#0006;color:inherit;font:500 16px Inter,sans-serif;padding:0 10px;width:100%}
#ed .hw{background:#c9a22722;border:1px solid #c9a22766;border-radius:8px;padding:8px 10px;font:500 14px Inter,sans-serif;color:#f1ece4}#ed .tb.lk{opacity:.35}
#ed .tabs{display:flex;gap:4px;overflow-x:auto;flex:none}#ed .tabs button{flex:none;min-height:42px;padding:0 11px;font-weight:700;background:#efe6d81c}#ed .tabs button[aria-pressed=true]{background:var(--red)}
#ed .pn{flex:1;overflow-y:auto;display:grid;gap:12px;align-content:start;padding-right:4px;touch-action:pan-y}#ed h3{font-weight:700;font-size:17px;color:var(--dim);margin-bottom:-6px}
#ed .ch{display:flex;flex-wrap:wrap;gap:6px}#ed .ch button{min-height:40px;padding:0 11px;background:#efe6d81a;border:1px solid #efe6d833;font-weight:600}#ed .ch button[aria-pressed=true]{background:var(--red);border-color:var(--red)}
#ed .sw{width:38px;height:38px;border-radius:50%;padding:0!important;border:2px solid #efe6d855!important}#ed .sw[aria-pressed=true]{border:3px solid var(--bone)!important}
#ed .ch .tb{padding:2px!important;min-height:0}#ed .tb canvas{display:block;border-radius:4px}
#ed label.sl{display:grid;grid-template-columns:92px 1fr;align-items:center;gap:8px}#ed input[type=range]{width:100%;accent-color:var(--red);height:30px}
#ed input[type=color]{width:46px;height:38px;border:1px solid #efe6d855;background:none;padding:2px}
#ed .row{flex:none}#edz{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));display:flex;gap:8px}
@media(max-aspect-ratio:1/1){#ed{top:auto;left:0;width:auto;height:54vh;background:linear-gradient(0deg,#08090bf2 85%,#08090b00);padding-left:max(12px,env(safe-area-inset-left));padding-top:24px}#edz{bottom:calc(54vh + 8px)}}
#ed .tl{display:flex;flex-wrap:wrap;gap:6px}#ed .tl button{min-height:38px;padding:0 10px;background:#efe6d81a;border:1px solid #efe6d833;font:600 13px Inter,sans-serif;display:flex;align-items:center;gap:6px}#ed .tl button canvas{border-radius:3px}#ed .tl small{color:var(--dim);font-weight:500}#ed .tl button[aria-pressed=true]{background:var(--red);border-color:var(--red)}
#ed .mg{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:6px}#ed .mg button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 2px;min-height:0;background:#efe6d81a;border:1px solid #efe6d833;border-radius:8px;font:600 11px/1.1 Inter,sans-serif}#ed .mg button[aria-pressed=true]{background:var(--red);border-color:var(--red)}#ed .mg button.lk{opacity:.4}#ed .mg canvas{border-radius:5px}
#ed .seg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px}#ed .seg button{min-height:42px;font-weight:700;background:#efe6d814;border:1px solid #efe6d833}#ed .seg button[aria-pressed=true]{background:#c9a227;color:#111;border-color:#c9a227}#ed .tl .neu{background:#c9a22733;border-color:#c9a227}#ed .ch .weg{background:#7d151255;border-color:#b3261e}#ed .zn{display:flex;flex-wrap:wrap;gap:4px}#ed .zn button{min-height:34px;padding:0 8px;font-size:13px;background:#efe6d814;border:1px solid #efe6d82a}#ed .zn button[aria-pressed=true]{background:#c9a227;color:#111;border-color:#c9a227}
#ed .zn button.hat::after{content:" ●";color:#c9a227}#ed .zn button[aria-pressed=true].hat::after{color:#111}

#edz button[aria-pressed=true]{background:var(--red);border-color:var(--red)}`;
// Blick auf einen Bereich; Rücken: Figur dreht sich weich um (kürzester Weg)
function blick(f,w=0){ed.fokus=f;ed.zoom=0;ed.dy=0;const d=((w-ed.yaw)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;ed.ziel=ed.yaw+d}
const SEITE={armL:-1,armR:1,beinL:-1,beinR:1,schulterL:-1,oarmL:-1,uarmL:-1,oschenkelL:-1,wadeL:-1,hals:-1,schulterR:1,oarmR:1,uarmR:1,oschenkelR:1,wade:1};
function ortBlick(o){const z=ORTE.find(x=>x[0]==o);if(!z)return;blick(z[2]=='ruecken'?'oben':z[2],z[2]=='ruecken'?Math.PI:(SEITE[o]||0)*.9)}
function ui(){if($('ed'))return;document.head.append(h('style',{},css));
 document.body.append(h('div',{id:'ed',hidden:''},h('div',{class:'slots',id:'eds'}),h('div',{class:'tabs',id:'edt'}),h('div',{class:'pn',id:'edp'}),h('div',{class:'row'},h('button',{class:'btn',id:'edr'},'Zufall'),h('button',{class:'btn m',id:'edx'},'Fertig'))),
  h('div',{id:'edz',hidden:''},h('button',{class:'btn',id:'edpo',on:{click:()=>{ed.pose^=1;knoepfe()}}},'Pose'),h('button',{class:'btn',id:'edob',on:{click:()=>{if(tab=='tattoo'){ohne=!ohne;knoepfe();go()}else oberteil()}}},'Oberkörper frei'),h('button',{class:'btn',id:'edv',on:{click:()=>{blick('ganz',0)}}},'Ansicht')));
 $('edx').onclick=()=>close();$('edr').onclick=()=>{zufall();draw();go();tg(0)};
 // Finger: einer dreht (links/rechts) und schiebt (hoch/runter), zwei zoomen. Maus: ziehen, Rad zoomt
 const P=new Map;let pd=0;const cv=ctx.canvas;
 cv.addEventListener('pointerdown',e=>{if(!ed.open)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size==2){const[a,b]=[...P.values()];pd=Math.hypot(a.x-b.x,a.y-b.y)}});
 addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q||!ed.open)return;if(P.size==1){ed.ziel=null;ed.yaw+=(e.clientX-q.x)*.012;ed.dy=Math.max(-.7,Math.min(.7,ed.dy+(e.clientY-q.y)*.003*(1-ed.zoom*.6)))}
  q.x=e.clientX;q.y=e.clientY;if(P.size==2){const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pd)ed.zoom=Math.max(0,Math.min(1,ed.zoom+(d-pd)*.004));pd=d}});
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{P.delete(e.pointerId);if(P.size<2)pd=0});
 cv.addEventListener('wheel',e=>{if(!ed.open)return;e.preventDefault();ed.zoom=Math.max(0,Math.min(1,ed.zoom-e.deltaY*.0015))},{passive:false});
 beiBild(()=>{if(ed.open&&tab=='tattoo'){draw();tg(0)}})}
const TABS=[['koerper','Körper','ganz'],['gesicht','Gesicht','gesicht'],['haare','Haare','gesicht'],['tattoo','Tattoos','oben'],['kleid','Kleidung','ganz']];
// Auswahl-Knöpfe; nach = was danach passiert (Standard: Kämpfer neu bauen)
function choice(list,cur,set,cls='',nach=go){return h('div',{class:'ch'},...list.map(([v,n,st])=>h('button',{'aria-pressed':String(v===cur),class:cls,...(st?{style:st}:{}),'aria-label':n,on:{click:()=>{set(v);draw();nach()}}},cls?'':n)))}
const KF=[['schulter','Schulterbreite'],['brustm','Brustmuskel'],['arme','Armdicke'],['taille','Taille'],['huefte','Hüfte'],['po','Po'],['schenkel','Beindicke'],['beine','Beinlänge']];
// Größe in Metern: 1,60 m bis 2,00 m (intern bleibt D.height 0..1)
const gross=()=>Math.min(2,Math.max(1.6,meter(D.sex,D.height??.5))),mt=m=>m.toFixed(2).replace('.',',')+' m';
function groesse(){const t=h('span',{},'Größe '+mt(gross()));return h('label',{class:'sl'},t,h('input',{type:'range',min:1.6,max:2,step:.01,value:gross(),on:{input:e=>{const m=+e.target.value;D.height=hoehe(D.sex,m);t.textContent='Größe '+mt(m);go(160)}}}))}
// Regler; fx = schnelle Wirkung ohne Neubau (z. B. Tattoo, Glanz)
function slider(n,k,lo=0,hi=1,o=D,fx=null,st=.01,def=.5){return h('label',{class:'sl'},n,h('input',{type:'range',min:lo,max:hi,step:st,value:o[k]??def,on:{input:e=>{o[k]=+e.target.value;fx?fx(o[k]):go(160)}}}))}
function color(o,k,n){const L=FARBEN[o.t]&&FARBEN[o.t][k];if(!L)return'';o[k]=passend(o.t,k,o[k]||o.c);return h('label',{class:'sl'},n,h('div',{class:'ch'},...L.map(c=>h('button',{class:'sw',style:`background:${c}`,'aria-label':c,'aria-pressed':String(o[k]==c),on:{click:()=>{o[k]=c;draw();go()}}}))))}
// Slot 1 Kämpfer (Mann), Slot 2 Kämpferin (Frau): jeder mit eigenen Anpassungen; Wechsel sichert den alten Slot
function slots(){const e=$('eds');e.innerHTML='';for(const[s,n,z]of[['m','Kämpfer','Slot 1'],['f','Kämpferin','Slot 2']])e.append(h('button',{'aria-pressed':String(D.sex==s),on:{click:()=>{if(D.sex==s)return;sichern(D);set(slot(s))}}},h('small',{},z),n))}
// Oberkörper frei: Oberteil aus (Frauen behalten Sport-BH/Bikini), zweiter Druck zieht es wieder an
const nackt=()=>D.sex=='f'?D.oben.t=='bh':!D.oben.t;
function oberteil(){const o=D.oben;if(nackt()){if(o.alt){o.t=o.alt;delete o.alt}}else{o.alt=o.t;o.t=D.sex=='f'?'bh':''}draw();go()}
function knoepfe(){const p=$('edpo'),o=$('edob');if(p){p.textContent=ed.pose?'Pose: locker':'Pose: Kampf';p.setAttribute('aria-pressed',String(!!ed.pose))}if(o&&tab=='tattoo'){o.textContent=ohne?'Oberteil zeigen':'Oberteil ausblenden';o.setAttribute('aria-pressed',String(!ohne))}else if(o){o.textContent=nackt()?(D.oben.alt?'Oberteil an':'Oberkörper frei'):'Oberkörper frei';o.setAttribute('aria-pressed',String(nackt()))}}
// Tattoos: Ebenen. Ändern malt nur die Tattoo-Schicht neu (schnell), baut den Kämpfer nicht neu
const tg=(w=70)=>{clearTimeout(tt);tt=setTimeout(()=>ctx.tattoo(D),w)};
// Tattoo-Reiter: oben die Ebenen (Tattoos), darunter drei kurze Seiten: Motiv, Stelle, Lage. Kein Rollen in Rollen
let ts='motiv',ohne=true;
const spg=o=>o.endsWith('L')?o.slice(0,-1)+'R':o.endsWith('R')?o.slice(0,-1)+'L':o=='wade'?'wadeL':o=='wadeL'?'wade':o;
// Motive nach Gruppen. Sleeves springen gleich auf den ganzen Arm (bzw. bleiben auf dem Bein), normale Motive von dort auf die Brust
let tgr='Sleeves';
const sleeveOrt=o=>GANZ[o]?o:/^(oschenkel|wade)/.test(o)?(/R$|^wade$/.test(o)?'beinR':'beinL'):/R$/.test(o)?'armR':'armL';
function motivWahl(e){const T=D.tat,G=GRUPPEN.includes(tgr)?tgr:GRUPPEN[0];
 setTimeout(()=>{const a=document.querySelector('#ed .tgr [aria-pressed=true]'),b=a&&a.parentNode;if(b)b.scrollLeft=a.offsetLeft-b.offsetLeft-(b.clientWidth-a.offsetWidth)/2},0);
 return h('div',{},h('div',{class:'zn tgr'},...GRUPPEN.map(g=>h('button',{'aria-pressed':String(g==G),on:{click:()=>{tgr=g;draw()}}},g))),
 h('div',{class:'mg'},...MOTIVE.map((t,i)=>[t,i]).filter(([t])=>t.g==G).map(([t,i])=>{const b=h('button',{class:'tb','aria-pressed':String(!!e&&e.m==i),'aria-label':t.n,title:t.n,on:{click:()=>{
  let x=e;if(x)x.m=i;else{x=ebene(i,'brust');T.push(x);ti=T.length-1}
  if(t.s&&!GANZ[x.o]){x.o=sleeveOrt(x.o);Object.assign(x,{x:0,y:0,s:1,r:0});ortBlick(x.o)}else if(!t.s&&GANZ[x.o]){x.o='brust';ortBlick(x.o)}else if(!e)ortBlick(x.o);draw();tg(0)}}});b.append(bild(i,58),h('span',{},t.n.replace(/^Sleeve /,'')));return b})))}
function tattooTab(p){const T=D.tat;if(ti>=T.length)ti=T.length-1;const e=T[ti];
 // Ebenen
 const L=h('div',{class:'tl'},...T.map((x,i)=>{const b=h('button',{'aria-pressed':String(i==ti),on:{click:()=>{ti=i;tgr=(MOTIVE[x.m]||{}).g||tgr;ortBlick(x.o);draw()}}});b.append(bild(x.m,30),h('span',{},(MOTIVE[x.m]||{n:'?'}).n),h('small',{},(ORTE.find(o=>o[0]==x.o)||[])[1]||''));return b}));
 if(T.length<20)L.prepend(h('button',{class:'neu',on:{click:()=>{const z=e?(GANZ[e.o]?spg(e.o):e.o):'brust';T.push(ebene(e?e.m:16,z));ti=T.length-1;ts='motiv';ortBlick(z);draw();tg(0)}}},'+ Neues Tattoo'));
 p.append(h('h3',{},'Deine Tattoos ('+T.length+'/20)'),L);
 if(!e){p.append(h('p',{class:'hw'},'Sleeves kommen auf den Arm, andere Motive auf die Brust. Die Stelle kannst du danach ändern.'),motivWahl(null));return}
 p.append(h('div',{class:'seg'},...[['motiv','Motiv'],['stelle','Stelle'],['lage','Lage']].map(([k,n])=>h('button',{'aria-pressed':String(ts==k),on:{click:()=>{ts=k;draw()}}},n))));
 if(ts=='motiv')p.append(motivWahl(e));
 if(ts=='stelle')p.append(h('div',{class:'zn'},...ORTE.map(([o,n])=>h('button',{'aria-pressed':String(o==e.o),class:T.some(x=>x.o==o)?'hat':'',on:{click:()=>{e.o=o;ortBlick(o);draw();tg(0)}}},n))));
 if(ts=='lage')p.append(slider('Links/Rechts','x',-1,1,e,()=>tg(),.01,0),slider('Hoch/Runter','y',-1,1,e,()=>tg(),.01,0),slider('Größe','s',.3,2.5,e,()=>tg(),.01,1),slider('Drehung','r',-180,180,e,()=>tg(),1,0),slider('Deckkraft','a',.15,1,e,()=>tg(),.01,1),
  h('div',{class:'ch'},h('button',{on:{click:()=>{Object.assign(e,{x:0,y:0,s:1,r:0,a:1});draw();tg(0)}}},'Mitte'),...(T.length<20?[h('button',{on:{click:()=>{T.push({...e,o:spg(e.o),x:-e.x,r:-e.r});ti=T.length-1;ortBlick(T[ti].o);draw();tg(0)}}},'Spiegeln'),h('button',{on:{click:()=>{T.push({...e,x:Math.max(-1,e.x-.3)});ti=T.length-1;draw();tg(0)}}},'Kopie')]:[]),
   h('button',{on:{click:()=>{if(ti>0){[T[ti-1],T[ti]]=[T[ti],T[ti-1]];ti--;draw();tg(0)}}}},'Nach hinten')));
 p.append(h('div',{class:'ch'},h('button',{class:'weg',on:{click:()=>{T.splice(ti,1);ti=Math.max(0,ti-1);draw();tg(0)}}},'Tattoo löschen')))}
function draw(){slots();$('eds').style.display=tab=='tattoo'?'none':'';knoepfe();const t=$('edt'),p=$('edp');t.innerHTML='';for(const[k,n,f]of TABS)t.append(h('button',{'aria-pressed':String(k==tab),on:{click:()=>{const vor=JSON.stringify(bauD().oben);tab=k;if(k=='tattoo')ed.pose=1;if(JSON.stringify(bauD().oben)!=vor)go();if(k=='tattoo'&&D.tat[ti])ortBlick(D.tat[ti].o);else blick(f,0);draw()}}},n));p.innerHTML='';
 if(tab=='koerper'){p.append(h('label',{class:'sl'},'Name',h('input',{class:'nmf',type:'text',maxlength:14,value:D.name&&D.name!='Du'?D.name:'',placeholder:'Du',on:{input:e=>{D.name=e.target.value.trim()||'Du'}}})),slider('Muskeln','muscle'),slider('Gewicht','weight'),groesse());if(D.sex=='f')p.append(slider('Brust','cup'));
  p.append(slider('Hautglanz','glanz',0,1,D,v=>ctx.glanz(v),.01,.25),h('h3',{},'Hautfarbe'),choice(WAHL.haut.map((c,i)=>[i,'Hautton '+(i+1),`background:rgb(${c.map((x,i)=>Math.min(255,x*[214,162,134][i])|0)})`]),D.haut,v=>D.haut=v,'sw'),h('h3',{},'Form'));for(const[k,n]of KF)p.append(slider(n,k,0,1,D.b||(D.b={})))}
 if(tab=='gesicht'){const g=D.g||(D.g={});p.append(h('h3',{},'Gesicht'),choice(ctx.faces(D.sex).map((f,i)=>[i,f.n]),D.face,v=>D.face=v),slider('Kieferbreite','kiefer',0,1,g),slider('Kinn','kinn',0,1,g),
  h('h3',{},'Augenfarbe'),choice(WAHL.augen,D.augen,v=>D.augen=v),h('h3',{},'Augenbrauen'),choice(WAHL.brauen,D.brauen,v=>D.brauen=v),h('h3',{},'Narben'),choice(NARBEN.map(([k,n])=>[k,n]),D.narbe||'',v=>D.narbe=v,'',()=>tg(0)));
  if(D.sex!='f'){p.append(h('h3',{},'Bart'),choice(WAHL.bart,D.bart??1,v=>D.bart=v));if((D.bart??1)>0)p.append(h('h3',{},'Bartfarbe'),choice([[null,'Wie die Haare','background:'+D.hairc],...HAARF.map(c=>[c,c,`background:${c}`])],D.bartc??null,v=>D.bartc=v,'sw',()=>ctx.bart(D.bartc??D.hairc)),h('div',{class:'ch'},h('input',{type:'color',value:D.bartc||D.hairc,'aria-label':'Eigene Bartfarbe',on:{input:e=>{D.bartc=e.target.value;ctx.bart(D.bartc)}}})))}}
 if(tab=='haare'){p.append(h('h3',{},'Frisur'),choice(WAHL.haare,D.haare,v=>D.haare=v),h('h3',{},'Haarfarbe'),choice(HAARF.map(c=>[c,c,`background:${c}`]),D.hairc,v=>D.hairc=v,'sw'),h('input',{type:'color',value:D.hairc,'aria-label':'Eigene Haarfarbe',on:{input:e=>{D.hairc=e.target.value;go(200)}}}))}
 if(tab=='tattoo')tattooTab(p);
 if(tab=='kleid'){p.append(h('h3',{class:'geld'},karriere(D.sex).geld+' $'),h('div',{class:'ch'},h('button',{'aria-pressed':String(nackt()),on:{click:oberteil}},nackt()&&D.oben.alt?'Oberteil an':'Oberkörper frei')));
  for(const[s,n]of[['oben','Oben'],['unten','Unten'],['haende','Hände'],['fuesse','Füße']]){const o=D[s];if(o.t=='bikini')o.t='bh';if(o.t=='slip'||o.t=='tanga')o.t=D.sex=='f'?'mma':'boxer';let L=WAHL[s];if(s=='oben'){L=L.filter(([k])=>D.sex=='f'?k:k!='bh');if(D.sex=='f'&&!o.t)o.t='bh'}if(s=='oben'&&D.sex=='m'&&o.t=='bh')o.t='';p.append(h('h3',{},n),choice(L.map(([k,nn])=>[k,zu('kleid:'+k,nn)]),o.t,v=>{if(frei('kleid:'+v)){angebot='';o.t=v;if(s=='oben')delete o.alt}else angebot=s+':'+v}));
   if(angebot.startsWith(s+':')){const v=angebot.slice(s.length+1),pr=kostet('kleid:'+v),g=karriere(D.sex).geld,nn=(L.find(x=>x[0]==v)||[])[1];const b=h('button',{class:'kauf',on:{click:()=>{if(kaufeTeil('kleid:'+v,D.sex)){o.t=v;if(s=='oben')delete o.alt;angebot='';draw();go()}}}},g>=pr?'Kaufen für '+pr+' $':'Zu wenig Geld: '+g+' von '+pr+' $');if(g<pr)b.disabled=true;p.append(h('div',{class:'hw'},h('span',{},nn),' ',b))}
   if(o.t){p.append(color(o,'c','Farbe'));if(FARBEN[o.t]&&FARBEN[o.t].c2)p.append(color(o,'c2',o.t=='gijacke'||o.t=='robe'?'Gürtel':o.t=='schuhe'?'Sohle':'Streifen'))}}
}}
// Neu bauen: kurz warten, bis Regler still stehen
function go(w=0){clearTimeout(tm);tm=setTimeout(run,w)}
function bauD(){const d=structuredClone(D);if(tab=='tattoo'&&ohne)d.oben={...d.oben,t:d.sex=='f'?'bh':''};return d}
async function run(){if(busy){again=true;return}busy=true;try{await ctx.rebuild(bauD())}catch(e){console.error(e)}busy=false;if(again){again=false;run()}}
const pick=a=>a[Math.random()*a.length|0],rc=()=>pick(KLF),rr=(a,b)=>a+Math.random()*(b-a);
function zufall(){const f=D.sex=='f';D.muscle=Math.random()*.7+.3;D.weight=Math.random()*.7+.15;D.height=hoehe(D.sex,f?1.6+Math.random()*.25:1.68+Math.random()*.27);D.cup=Math.random();D.face=Math.random()*ctx.faces(D.sex).length|0;D.haut=Math.random()*WAHL.haut.length|0;
 D.haare=pick(WAHL.haare)[0];D.hairc=pick(HAARF);D.augen=pick(WAHL.augen)[0];D.brauen=pick(WAHL.brauen)[0];D.bart=pick(WAHL.bart)[0];D.bartc=Math.random()<.5?null:D.hairc;D.g={kiefer:rr(.25,.75),kinn:rr(.3,.7)};D.glanz=rr(.1,.5);D.narbe=Math.random()<.25?pick(NARBEN)[0]:'';
 for(const s of['unten','oben','haende','fuesse']){const t=pick(WAHL[s].filter(([k])=>!k||frei('kleid:'+k)))[0],F=FARBEN[t];D[s]={t,c:F?pick(F.c):rc(),c2:F&&F.c2?pick(F.c2):rc()}}if(!D.unten.t)D.unten.t='boxer';if(D.sex=='f'&&!D.oben.t)D.oben.t='bh';if(D.sex=='m'&&D.oben.t=='bh')D.oben.t='';
 D.b={};for(const[k]of KF)D.b[k]=.5+(Math.random()-.5)*.7;const FR=MOTIVE.map((_,i)=>i).filter(i=>!MOTIVE[i].s&&MOTIVE[i].g!='Narben');D.tat=[];ti=0;
 for(let n=Math.random()*4|0;n>0;n--){const o=pick(ORTE)[0];if(o=='gesicht'&&Math.random()<.7)continue;D.tat.push({...ebene(pick(FR),o),x:rr(-.2,.2),y:rr(-.2,.2),s:rr(.7,1.3),r:rr(-15,15),a:rr(.7,1)})}}
function neu(d){D=structuredClone(d);D.tat=liste(D.tat).map(e=>({...ebene(),...e}));ti=0}
export function set(d){neu(d);draw();run()}
export const cur=()=>D;
export function open(c,d){ctx=c;ui();neu(d);ed.open=true;ed.yaw=0;ed.pose=0;blick('ganz',0);$('ed').hidden=false;$('edz').hidden=false;draw()}
async function close(){const vor=tab=='tattoo'&&ohne;tab='koerper';clearTimeout(tm);if(vor){while(busy)await new Promise(r=>setTimeout(r,50));busy=true;try{await ctx.rebuild(structuredClone(D))}catch(e){console.error(e)}busy=false}ed.open=false;$('ed').hidden=true;$('edz').hidden=true;sichern(D);setAktiv(D.sex);ctx.done(D)}
