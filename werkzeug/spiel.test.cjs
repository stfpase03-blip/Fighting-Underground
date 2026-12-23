const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/spiel.js'),'utf8');
function setup(){
 const doc=new EventTarget();doc.hidden=false;
 const canvas={clientWidth:844,clientHeight:390};
 const ratios=[],sizes=[],updates=[],renders=[];
 const G={mode:'fight'},ui={vs:{hidden:true}};
 const c={G,mobil:false,$:id=>ui[id]||null,document:doc,devicePixelRatio:2,QS:{hoch:{pr:2}},E:{q:'hoch'},R:{domElement:canvas,setPixelRatio:q=>ratios.push(q),setSize:(...s)=>sizes.push(s),info:{render:{calls:1}}},GR:{render:()=>renders.push(1)},S:{},cam:{},window:{TEST:true},FPS:null,update:d=>updates.push(d),requestAnimationFrame:()=>{}};
 vm.createContext(c);
 const size=source.slice(source.indexOf('let qual='),source.indexOf('// versteckte FPS-Anzeige'));
 const frame=source.slice(source.indexOf('let lt='),source.indexOf('(async()=>'));
 vm.runInContext(size+'\n'+frame,c);
 return{c,G,ui,doc,canvas,ratios,sizes,updates,renders,frame:t=>vm.runInContext('frame('+t+')',c),quality:()=>vm.runInContext('qual',c)};
}
test('Erster Frame simuliert nicht plötzlich 50 ms',()=>{const s=setup();s.frame(1000);assert.equal(s.updates.length,0);s.frame(1016);assert.ok(Math.abs(s.updates.reduce((a,b)=>a+b,0)-.016)<1e-8)});
test('Unsichtbare Seite rendert und simuliert nicht',()=>{const s=setup();s.frame(1000);s.doc.hidden=true;s.frame(1100);assert.equal(s.renders.length,1);assert.equal(s.updates.length,0)});
test('Rückkehr zur App verfälscht weder Spielzeit noch Qualitätsmessung',()=>{const s=setup();s.frame(1000);for(let i=1;i<=30;i++)s.frame(1000+16*i);s.doc.hidden=true;s.doc.dispatchEvent(new Event('visibilitychange'));s.doc.hidden=false;s.doc.dispatchEvent(new Event('visibilitychange'));const n=s.updates.length;s.frame(90000);assert.equal(s.updates.length,n);for(let i=1;i<=60;i++)s.frame(90000+16*i);assert.equal(s.quality(),1)});
test('Keine wiederholte Renderer-Größenänderung ohne Änderung',()=>{const s=setup();s.frame(1000);s.frame(1016);assert.equal(s.ratios.length,1);assert.equal(s.sizes.length,1);s.canvas.clientWidth=900;s.frame(1032);assert.equal(s.ratios.length,1);assert.equal(s.sizes.length,2)});
test('Nullgroße Fläche rendert nicht',()=>{const s=setup();s.canvas.clientWidth=0;s.frame(1000);assert.equal(s.renders.length,0);assert.equal(s.sizes.length,0)});
test('Spielpause friert Zeit und Trefferpause ein',()=>{const W={time:2},G={mode:'pause',t:3,stop:.1},c={W,G};vm.createContext(c);const update=source.slice(source.indexOf('function update('),source.indexOf('const mobil='));vm.runInContext(update+'\nupdate(.05)',c);assert.equal(W.time,2);assert.equal(G.t,3);assert.equal(G.stop,.1)});

test('Auswahl unterbindet 3D-Arbeit bis zur Bestätigung',()=>{const s=setup();s.frame(1000);s.ui.kw={};s.frame(1016);s.frame(1032);assert.equal(s.renders.length,1);assert.equal(s.updates.length,0);delete s.ui.kw;s.frame(1048);assert.equal(s.renders.length,2);assert.equal(s.updates.length,0)});
test('Massaker am Handy zeichnet 30 Bilder und bleibt scharf, Spielzeit läuft voll',()=>{const s=setup();s.c.mobil=true;s.G.mode='horde';for(let i=0;i<=120;i++)s.frame(1000+i*1000/60);assert.equal(s.renders.length,61);assert.ok(Math.abs(s.updates.reduce((a,b)=>a+b,0)-2)<.04);assert.equal(s.quality(),1)});
test('Menü rendert weniger häufig als der Kampf',()=>{const s=setup();s.G.mode='menu';s.frame(1000);s.frame(1016);s.frame(1034);assert.equal(s.renders.length,2);s.G.mode='fight';s.frame(1050);s.frame(1066);assert.equal(s.renders.length,4)});
