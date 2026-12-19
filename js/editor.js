// Editor: Kaempfer gestalten. Koerper, Gesicht, Haare, Tattoos, Kleidung. Speichert im Browser.
import{WAHL,meter,hoehe}from'./mensch.js';import{slot,sichern,standard,setAktiv}from'./slots.js';import{frei,bedingung}from'./karriere.js';
// gesperrte Teile: Schloss davor; Antippen zeigt, was man dafür schaffen muss
let hinweis='';const zu=(id,n)=>frei(id)?n:'🔒 '+n,sperre=id=>{if(frei(id))return false;hinweis='Gesperrt: '+bedingung(id);return true};
import{TATS,ORTE,bild}from'./tattoo.js';
let ort='brust';
const $=i=>document.getElementById(i),h=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a)n=='on'?Object.entries(a[n]).forEach(([x,f])=>e.addEventListener(x,f)):e.setAttribute(n,a[n]);for(const c of k)e.append(c);return e};
const HAARF=['#15100e','#3a2a20','#5a3f2c','#8a6242','#c09a7c','#d9c08a','#9a3b1c','#cfcfcf','#6b6b6b','#2f3f8f','#b0285a','#e8e2d6'];
const KLF=['#14110f','#e8e4dc','#1c2a44','#7d1512','#2e4a2c','#cf9b2a','#5a5f66','#3a2a20','#b03a6a','#2d6ea8'];
export const ed={yaw:0,zoom:0,open:false};
let D,ctx,tab='koerper',busy=false,again=false,tm=0;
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
@media(max-aspect-ratio:1/1){#ed{top:auto;left:0;width:auto;height:54vh;background:linear-gradient(0deg,#08090bf2 85%,#08090b00);padding-left:max(12px,env(safe-area-inset-left));padding-top:24px}#edz{bottom:calc(54vh + 8px)}}`;
function ui(){if($('ed'))return;document.head.append(h('style',{},css));
 document.body.append(h('div',{id:'ed',hidden:''},h('div',{class:'slots',id:'eds'}),h('div',{class:'tabs',id:'edt'}),h('div',{class:'pn',id:'edp'}),h('div',{class:'row'},h('button',{class:'btn',id:'edr'},'Zufall'),h('button',{class:'btn',id:'edu'},'Zurücksetzen'),h('button',{class:'btn m',id:'edx'},'Fertig'))),
  h('div',{id:'edz',hidden:''},h('button',{class:'btn',id:'edg',on:{click:()=>{ed.zoom=ed.zoom?0:1;$('edg').textContent=ed.zoom?'Ganzer Körper':'Gesicht'}}},'Gesicht')));
 $('edx').onclick=()=>close();$('edr').onclick=()=>{zufall();draw();go()};$('edu').onclick=()=>{D=standard(D.sex);draw();go()};
 let px=null;ctx.canvas.addEventListener('pointerdown',e=>{if(ed.open)px=e.clientX});addEventListener('pointermove',e=>{if(px!==null){ed.yaw+=(e.clientX-px)*.012;px=e.clientX}});addEventListener('pointerup',()=>px=null)}
const TABS=[['koerper','Körper'],['gesicht','Gesicht'],['haare','Haare'],['tattoo','Tattoos'],['kleid','Kleidung']];
function choice(list,cur,set,cls=''){return h('div',{class:'ch'},...list.map(([v,n,st])=>{const b=h('button',{'aria-pressed':String(v===cur),class:cls,...(st?{style:st}:{}),'aria-label':n,on:{click:()=>{set(v);draw();go()}}},cls?'':n);return b}))}
const KF=[['schulter','Schultern'],['brustm','Brustmuskel'],['arme','Oberarme'],['taille','Taille'],['huefte','Hüfte'],['po','Po'],['schenkel','Oberschenkel'],['beine','Beinlänge']];
// Größe in Metern: 1,60 m bis 2,00 m (intern bleibt D.height 0..1)
const gross=()=>Math.min(2,Math.max(1.6,meter(D.sex,D.height??.5))),mt=m=>m.toFixed(2).replace('.',',')+' m';
function groesse(){const t=h('span',{},'Größe '+mt(gross()));return h('label',{class:'sl'},t,h('input',{type:'range',min:1.6,max:2,step:.01,value:gross(),on:{input:e=>{const m=+e.target.value;D.height=hoehe(D.sex,m);t.textContent='Größe '+mt(m);go(160)}}}))}
function slider(n,k,lo=0,hi=1,o=D){return h('label',{class:'sl'},n,h('input',{type:'range',min:lo,max:hi,step:.01,value:o[k]??.5,on:{input:e=>{o[k]=+e.target.value;go(160)}}}))}
function color(o,k,n){return h('label',{class:'sl'},n,h('div',{class:'ch'},...KLF.map(c=>h('button',{class:'sw',style:`background:${c}`,'aria-label':c,'aria-pressed':String(o[k]==c),on:{click:()=>{o[k]=c;draw();go()}}})),h('input',{type:'color',value:o[k],'aria-label':'Eigene Farbe',on:{input:e=>{o[k]=e.target.value;go(200)}}})))}
// Slot 1 Kämpfer (Mann), Slot 2 Kämpferin (Frau): jeder mit eigenen Anpassungen; Wechsel sichert den alten Slot
function slots(){const e=$('eds');e.innerHTML='';for(const[s,n,z]of[['m','Kämpfer','Slot 1'],['f','Kämpferin','Slot 2']])e.append(h('button',{'aria-pressed':String(D.sex==s),on:{click:()=>{if(D.sex==s)return;sichern(D);set(slot(s))}}},h('small',{},z),n))}
function draw(){slots();const t=$('edt'),p=$('edp');t.innerHTML='';for(const[k,n]of TABS)t.append(h('button',{'aria-pressed':String(k==tab),on:{click:()=>{tab=k;ed.zoom=k=='gesicht'||k=='haare'?1:0;draw()}}},n));p.innerHTML='';if(hinweis){p.append(h('p',{class:'hw'},hinweis));hinweis=''}
 if(tab=='koerper'){p.append(h('label',{class:'sl'},'Name',h('input',{class:'nmf',type:'text',maxlength:14,value:D.name&&D.name!='Du'?D.name:'',placeholder:'Du',on:{input:e=>{D.name=e.target.value.trim()||'Du'}}})),slider('Muskeln','muscle'),slider('Gewicht','weight'),groesse());if(D.sex=='f')p.append(slider('Brust','cup'));p.append(h('h3',{},'Form'));for(const[k,n]of KF)p.append(slider(n,k,0,1,D.b||(D.b={})))}
 if(tab=='gesicht'){p.append(h('h3',{},'Gesicht'),choice(ctx.faces(D.sex).map((f,i)=>[i,f.n]),D.face,v=>D.face=v),h('h3',{},'Hautfarbe'),choice(WAHL.haut.map((c,i)=>[i,'Hautton '+(i+1),`background:rgb(${c.map((x,i)=>Math.min(255,x*[214,162,134][i])|0)})`]),D.haut,v=>D.haut=v,'sw'),
  h('h3',{},'Augen'),choice(WAHL.augen,D.augen,v=>D.augen=v),h('h3',{},'Augenbrauen'),choice(WAHL.brauen,D.brauen,v=>D.brauen=v));if(D.sex!='f')p.append(h('h3',{},'Bart'),choice(WAHL.bart,D.bart??1,v=>D.bart=v))}
 if(tab=='haare'){p.append(h('h3',{},'Frisur'),choice(WAHL.haare,D.haare,v=>D.haare=v),h('h3',{},'Haarfarbe'),choice(HAARF.map(c=>[c,c,`background:${c}`]),D.hairc,v=>D.hairc=v,'sw'),h('input',{type:'color',value:D.hairc,'aria-label':'Eigene Haarfarbe',on:{input:e=>{D.hairc=e.target.value;go(200)}}}))}
 if(tab=='tattoo'){if(!ORTE.some(([o])=>o==ort))ort=ORTE[0][0];p.append(h('h3',{},'Stelle'),choice(ORTE.map(([o,n])=>[o,(D.tat[o]?'● ':'')+n]),ort,v=>ort=v),h('h3',{},'Motiv'),h('div',{class:'ch tg'},h('button',{'aria-pressed':String(!D.tat[ort]),'aria-label':'Keins',on:{click:()=>{delete D.tat[ort];draw();go()}}},'Keins'),...TATS.map((t,i)=>{const id=i==15?'tat:narben':i>=8?'tat:set':'',lk=id&&!frei(id);const b=h('button',{class:'tb'+(lk?' lk':''),'aria-pressed':String(D.tat[ort]==i+1),'aria-label':t.n,title:lk?bedingung(id):t.n,on:{click:()=>{if(id&&sperre(id)){draw();return}D.tat[ort]=i+1;draw();go()}}});b.append(bild(i,52));return b})))}
 if(tab=='kleid'){for(const[s,n]of[['oben','Oben'],['unten','Unten'],['haende','Hände'],['fuesse','Füße']]){const o=D[s];let L=WAHL[s];if(s=='oben'){L=L.filter(([k])=>D.sex=='f'?k:k!='bh'&&k!='bikini');if(D.sex=='f'&&!o.t)o.t='bh'}if(s=='oben'&&D.sex=='m'&&(o.t=='bh'||o.t=='bikini'))o.t='';p.append(h('h3',{},n),choice(L.map(([k,nn])=>[k,zu('kleid:'+k,nn)]),o.t,v=>{if(!sperre('kleid:'+v))o.t=v}));if(o.t){p.append(color(o,'c','Farbe'));if(['boxer','mma','jogger','gijacke','schuhe','handschuh'].includes(o.t))p.append(color(o,'c2',o.t=='gijacke'?'Gürtel':o.t=='schuhe'?'Sohle':'Streifen'))}}}}
// Neu bauen: kurz warten, bis Regler still stehen
function go(w=0){clearTimeout(tm);tm=setTimeout(run,w)}
async function run(){if(busy){again=true;return}busy=true;try{await ctx.rebuild(structuredClone(D))}catch(e){console.error(e)}busy=false;if(again){again=false;run()}}
const pick=a=>a[Math.random()*a.length|0],rc=()=>pick(KLF);
function zufall(){const f=D.sex=='f';D.muscle=Math.random()*.7+.3;D.weight=Math.random()*.7+.15;D.height=hoehe(D.sex,f?1.6+Math.random()*.25:1.68+Math.random()*.27);D.cup=Math.random();D.face=Math.random()*ctx.faces(D.sex).length|0;D.haut=Math.random()*WAHL.haut.length|0;
 D.haare=pick(WAHL.haare)[0];D.hairc=pick(HAARF);D.augen=pick(WAHL.augen)[0];D.brauen=pick(WAHL.brauen)[0];D.bart=pick(WAHL.bart)[0];
 for(const s of['unten','oben','haende','fuesse'])D[s]={t:pick(WAHL[s])[0],c:rc(),c2:rc()};if(!D.unten.t)D.unten.t='boxer';if(D.sex=='f'&&!D.oben.t)D.oben.t='bh';if(D.sex=='m'&&(D.oben.t=='bh'||D.oben.t=='bikini'))D.oben.t='';
 D.b={};for(const[k]of KF)D.b[k]=.5+(Math.random()-.5)*.7;D.tat={};for(const[o]of ORTE)if(Math.random()<.25)D.tat[o]=1+(Math.random()*TATS.length|0)}
export function set(d){D=structuredClone(d);draw();run()}
export const cur=()=>D;
export function open(c,d){ctx=c;ui();D=structuredClone(d);ed.open=true;ed.yaw=0;$('ed').hidden=false;$('edz').hidden=false;draw()}
function close(){ed.open=false;$('ed').hidden=true;$('edz').hidden=true;sichern(D);setAktiv(D.sex);ctx.done(D)}
