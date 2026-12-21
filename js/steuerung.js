// Steuerung: Steuerkreuz links, Schlag und Tritt rechts, Tastatur
import{cv}from'./bild.js';import{$,AKRO,G,W}from'./kern.js';
let keys={};
const inp=()=>({x:(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0)||W.touch.x,y:(keys.ArrowUp||keys.w?1:0)-(keys.ArrowDown||keys.s?1:0)||W.touch.y});
const press=k=>{if(W.P1&&(G.mode=='fight'||G.mode=='horde'))W.P1.buf={k,t:.28,d:inp()}};
// Sprung = Stick nach oben (schräg = mit Weite), Rolle = schräg nach unten (vor oder zurück); nur beim Hineinschieben
let ly=0,lr=0;const akro=(x,y)=>{if(!AKRO||!W.P1||!(G.mode=='fight'||G.mode=='horde'))return;if(y>0&&ly<=0)W.P1.ak={k:'sprung',d:x,t:.25};const r=y<0&&x?x:0;if(r&&r!=lr)W.P1.ak={k:'rolle',d:r,t:.25};ly=y;lr=r};
const actionPointers=new Map();
const inKampf=()=>G.mode==='fight'||G.mode==='horde'||G.mode==='intro';
function releaseAction(p){const b=actionPointers.get(p);if(!b)return;actionPointers.delete(p);if(![...actionPointers.values()].includes(b))b.classList.remove('dn');try{if(b.hasPointerCapture(p))b.releasePointerCapture(p)}catch(_){}}
for(const[i,k]of[['bp','p'],['bk','k']]){const b=$(i);
 b.addEventListener('pointerdown',e=>{if(!inKampf()||e.button>0)return;e.preventDefault();if(actionPointers.has(e.pointerId))releaseAction(e.pointerId);actionPointers.set(e.pointerId,b);b.classList.add('dn');try{b.setPointerCapture(e.pointerId)}catch(_){}press(k)});
 for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>releaseAction(e.pointerId));
}
let last={d:0,t:0},pid=null,lx=0,dashTimer=null,dashOwner=null;
const tap=d=>{const n=performance.now();if(last.d==d&&n-last.t<290&&W.P1&&(G.mode=='fight'||G.mode=='horde')){if(dashTimer!==null)clearTimeout(dashTimer);dashOwner=W.P1;const f=dashOwner;f.dash=d;dashTimer=setTimeout(()=>{f.dash=0;dashTimer=null;dashOwner=null},250)}last={d,t:n}};
// Bei App-Wechsel, Pause oder Menü auch wartende Eingaben freigeben.
function releaseStick(){const p=pid;pid=null;W.touch={x:0,y:0};lx=0;ly=0;lr=0;$('nub').style.transform='';if(p!==null)try{if($('pad').hasPointerCapture(p))$('pad').releasePointerCapture(p)}catch(_){}}
function resetInput(){keys={};releaseStick();for(const p of [...actionPointers.keys()])releaseAction(p);last={d:0,t:0};if(dashTimer!==null)clearTimeout(dashTimer);dashTimer=null;if(dashOwner)dashOwner.dash=0;dashOwner=null;if(W.P1){W.P1.buf=null;W.P1.ak=null;W.P1.dash=0}for(const i of['bp','bk'])$(i).classList.remove('dn')}
function stick(e){const r=$('pad').getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const l=Math.hypot(x,y),m=52;if(l>m){x*=m/l;y*=m/l}$('nub').style.transform=`translate(${x}px,${y}px)`;let X=0,Y=0;if(l>16){const a=Math.round(Math.atan2(-y,x)/(Math.PI/4))*Math.PI/4;X=Math.round(Math.cos(a));Y=Math.round(Math.sin(a))}W.touch={x:X,y:Y};akro(X,Y);const h=Y?0:X;if(h&&h!=lx)tap(h);lx=h}
$('pad').addEventListener('pointerdown',e=>{if(!inKampf()||e.button>0)return;e.preventDefault();if(pid!==null&&pid!==e.pointerId)return;pid=e.pointerId;try{$('pad').setPointerCapture(pid)}catch(_){}stick(e)});$('pad').addEventListener('pointermove',e=>{if(e.pointerId===pid)stick(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])$('pad').addEventListener(n,e=>{if(e.pointerId===pid)releaseStick()});
// Fensterweit freigeben, auch wenn iOS das Ende außerhalb des Steuerkreuzes liefert.
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===pid)releaseStick();releaseAction(e.pointerId)},true);
addEventListener('touchcancel',resetInput,{passive:true});
addEventListener('keydown',e=>{if(!inKampf()||e.target?.matches?.('input,textarea,select,[contenteditable]'))return;const k=e.key.length==1?e.key.toLowerCase():e.key;if(e.repeat)return;keys[k]=1;if(k=='j')press('p');if(k=='k')press('k');if(k=='ArrowRight'||k=='d')tap(1);if(k=='ArrowLeft'||k=='a')tap(-1);if(k.startsWith('Arrow'))e.preventDefault();const i=inp();akro(i.x,i.y)});
addEventListener('keyup',e=>{keys[e.key.length==1?e.key.toLowerCase():e.key]=0;const i=inp();akro(i.x,i.y)});addEventListener('blur',resetInput);addEventListener('pagehide',resetInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()});addEventListener('contextmenu',e=>e.preventDefault());for(const e of[cv,$('ctl')])e.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
export{inp,last,lx,pid,press,stick,tap,resetInput};
