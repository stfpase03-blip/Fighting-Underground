const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/steuerung.js'),'utf8').replace(/^import.*$/m,'').replace(/^export\{[^}]*\};?$/m,'');
function setup(){
 const win=new EventTarget(),doc=new EventTarget(),els={};
 const timer=new Map();let now=1000,id=0;
 for(const n of ['pad','nub','bp','bk','ctl']){const e=new EventTarget(),classes=new Set(),captured=new Set();Object.assign(e,{style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},getBoundingClientRect:()=>({left:0,top:0,width:150,height:150}),setPointerCapture:p=>captured.add(p),hasPointerCapture:p=>captured.has(p),releasePointerCapture:p=>captured.delete(p)});els[n]=e}
 const W={touch:{x:0,y:0},P1:{buf:null,dash:0,ak:null}},G={mode:'fight'};
 const c={W,G,AKRO:false,$:n=>els[n],cv:new EventTarget(),document:doc,performance:{now:()=>now},addEventListener:win.addEventListener.bind(win),setTimeout:fn=>{timer.set(++id,fn);return id},clearTimeout:id=>timer.delete(id)};
 vm.createContext(c);vm.runInContext(source,c);
 const event=(el,type,props={})=>{const e=new Event(type,{cancelable:true});Object.assign(e,props);el.dispatchEvent(e)};
 const down=(p=1,x=140,y=75)=>event(els.pad,'pointerdown',{pointerId:p,clientX:x,clientY:y,button:0});
 const up=(p=1,type='pointerup')=>event(els.pad,type,{pointerId:p});
 return{win,doc,els,W,G,event,down,up,advance:ms=>now+=ms,runTimers:()=>{for(const [k,f] of [...timer]){timer.delete(k);f()}},inp:()=>vm.runInContext('JSON.stringify(inp())',c)};
}
test('App-Wechsel setzt Stick und ausstehende Aktionen zurück',()=>{const s=setup();s.down();s.event(s.els.bp,'pointerdown',{pointerId:2,button:0});s.event(s.win,'blur');assert.equal(s.inp(),'{"x":0,"y":0}');assert.equal(s.W.P1.buf,null);assert.equal(s.els.bp.classList.contains('dn'),false)});
test('Verlorene Pointer-Capture lässt den Stick los',()=>{const s=setup();s.down();s.up(1,'lostpointercapture');assert.equal(s.inp(),'{"x":0,"y":0}')});
test('Zweiter Finger übernimmt nicht den aktiven Steuerstick',()=>{const s=setup();s.down(1);s.down(2,10,75);assert.equal(s.inp(),'{"x":1,"y":0}');s.up(2);assert.equal(s.inp(),'{"x":1,"y":0}');s.up(1);assert.equal(s.inp(),'{"x":0,"y":0}')});
test('Versteckte Seite setzt Tastatur, Stick und Aktionen zurück',()=>{const s=setup();s.down();s.event(s.win,'keydown',{key:'w'});s.doc.hidden=true;s.event(s.doc,'visibilitychange');assert.equal(s.inp(),'{"x":0,"y":0}')});
test('Ein zweiter schneller Bufferschritt löscht nicht den neuen Dash',()=>{const s=setup();s.down();s.up();s.advance(100);s.down();s.up();const old=s.W.P1;assert.equal(old.dash,1);s.W.P1={dash:-1};s.runTimers();assert.equal(s.W.P1.dash,-1)});
test('Normales gleichzeitiges Steuern und Schlagen funktioniert',()=>{const s=setup();s.down();s.event(s.els.bp,'pointerdown',{pointerId:2,button:0});assert.equal(s.W.P1.buf.k,'p');assert.equal(s.W.P1.buf.d.x,1);s.up();assert.equal(s.inp(),'{"x":0,"y":0}')});
