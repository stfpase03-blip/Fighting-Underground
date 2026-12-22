// Fighting Underground: Tonmischung, kurze Foley-Effekte und originaler Soundtrack.
// Kein Streaming, keine API, keine zusätzlichen Abhängigkeiten. Alle Dateien liegen im Spiel.
import{G}from'./kern.js';

let C=null,M,FX,AMB,UI,MUSIC,ROOM,loaded=null,clock=null,ambSrc=null;
const MX={vol:.9,volOn:1,fx:1,fxOn:1,amb:.7,ambOn:1};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const names=(stem,count)=>Array.from({length:count},(_,i)=>stem+i);
const SETS={
 head:names('fu_kopf',3), torso:names('fu_koerper',3), leg:names('fu_bein',2), block:names('fu_block',2),
 fall:names('fu_boden',2), step:names('fu_schritt',2), breath:names('fu_atem',2),
 metal:names('metall_',3), metalHeavy:names('metall_h',2), wood:names('holz_',3), blade:names('klinge_',3),
 air:['wusch_fast-hard','wusch_fast-medium','wusch_fast-soft'],
 airMedium:['wusch_medium-hard','wusch_fast-hard'],
 airHeavy:['wusch_slow-hard','wusch_slow-medium']
};
const SINGLE=['glocke','schnitt','zischen','halle','riser','ui_klick','ui_wahl','ui_ok','ui_zurueck'];
const TRACKS={
 menu:['fu_menu_nacht','fu_menu_lichter','fu_menu_tief'],
 fight:['fu_kampf_runde','fu_kampf_stahl','fu_kampf_druck']
};
const B=Object.create(null),lastPick=new Map();
const allSfx=[...new Set([...SINGLE.filter(k=>k.startsWith('ui_')),...Object.values(SETS).flat(),...SINGLE.filter(k=>!k.startsWith('ui_')&&k!=='halle'),'halle'])];
const gain=(node,value,time=.045)=>{if(!node||!C)return;node.gain.cancelScheduledValues(C.currentTime);node.gain.setTargetAtTime(value,C.currentTime,time)};
const hidden=()=>document.hidden===true;
const paused=()=>G.mode==='pause';
function levels(){
 if(!C)return;
 // Headroom prevents clipping when footsteps, effects and music overlap.
 gain(M,hidden()||!MX.volOn?0:clamp(Number(MX.vol)||0,0,1)*.84);
 gain(FX,hidden()||paused()||!MX.fxOn?0:clamp(Number(MX.fx)||0,0,1));
 gain(AMB,hidden()||!MX.ambOn?0:clamp(Number(MX.amb)||0,0,1));
 gain(MUSIC,paused()?.26:.62);
 gain(ROOM,paused()?0:.10);
}
export function mix(m){Object.assign(MX,m);levels();syncMusic()}
function choose(set){
 if(!Array.isArray(set))return set;
 const available=set.filter(k=>B[k]);if(!available.length)return null;
 const prev=lastPick.get(set),others=available.filter(k=>k!==prev);
 const a=others.length?others:available,k=a[Math.floor(Math.random()*a.length)];lastPick.set(set,k);return k;
}
const mitZeit=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('Zeit abgelaufen')),ms);p.then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})});
async function decode(k,normalize=false){
 // Zeitlimit: eine hängende Anfrage (schlechtes Netz, iPhone-Unterbrechung) darf die Musik nicht für immer blockieren
 const r=await mitZeit(fetch('assets/sfx/'+k+'.mp3'),20000);if(!r.ok)throw Error('Tondatei nicht verfügbar: '+k);
 const data=await mitZeit(r.arrayBuffer(),20000);
 const b=await mitZeit(new Promise((ok,no)=>{const p=C.decodeAudioData(data,ok,no);if(p&&p.then)p.then(ok,no)}),10000);
 if(normalize){let peak=0;for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch);for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]))}
  if(peak>.78){const factor=.78/peak;for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]*=factor}}}
 return b;
}
// fehlt nach einem Netz-Aussetzer ein Ton, wird er später nachgeladen
let fxRetry=0;
function loadEffects(){
 if(loaded)return loaded;
 const list=allSfx.filter(k=>!B[k]);let nextEffect=0;
 const worker=async()=>{while(nextEffect<list.length){const k=list[nextEffect++];try{
  B[k]=await decode(k,true);
  if(k==='halle')raum();
 }catch(e){console.warn('Tondatei nicht verfügbar: '+k)}}};
 loaded=Promise.allSettled(Array.from({length:4},worker)).then(()=>{if(allSfx.some(k=>!B[k])){loaded=null;fxRetry=Date.now()+5000}});return loaded;
}
function build(){
 M=C.createGain();M.gain.value=0;FX=C.createGain();AMB=C.createGain();UI=C.createGain();MUSIC=C.createGain();ROOM=C.createGain();
 FX.connect(M);UI.gain.value=.40;UI.connect(M);MUSIC.connect(AMB);ROOM.connect(AMB);AMB.connect(M);
 const cp=C.createDynamicsCompressor();cp.threshold.value=-7;cp.knee.value=12;cp.ratio.value=3;cp.attack.value=.003;cp.release.value=.11;
 M.connect(cp).connect(C.destination);levels();
}
const still=p=>{if(p&&p.catch)p.catch(()=>{})};
function resume(){if(C&&C.state!=='running'&&!hidden()){try{still(C.resume())}catch(_){}}}
// iPhone: nach Anruf, Sperre oder App-Wechsel bleibt der Ton manchmal stumm -> Ton-Gerät kurz neu anstoßen
let neuBauen=false,uhr=-1,steht=0;
function neustart(){try{still(C.suspend());still(C.resume())}catch(_){}}
function waechter(){
 if(hidden())return;
 if(C.state!=='running'){resume();return}
 if(C.currentTime===uhr){if(++steht>=4){steht=0;neuBauen=true;neustart()}}else steht=0;
 uhr=C.currentTime;
 if(fxRetry&&!loaded&&Date.now()>fxRetry){fxRetry=0;loadEffects()}
}
// Neues Ton-Gerät: nur so wird ein "stummes" iPhone sicher wieder laut. Geladene Töne (B) bleiben erhalten.
function neuesGeraet(){
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
 const alt=C;if(alt){generation++;pending=null;playing=null;ambSrc=null;wanted=null;retryAt=0;C=null;try{still(alt.close())}catch(_){}}
 try{if(navigator.audioSession){navigator.audioSession.type='auto';navigator.audioSession.type='playback'}}catch(_){}
 C=new A();build();raum();loadEffects();
 // Safari braucht eine Berührung. Der stille Puffer schaltet auch ältere iPhones frei.
 const s=C.createBufferSource();s.buffer=C.createBuffer(1,1,22050);s.connect(C.destination);s.onended=()=>s.disconnect();s.start();
 return true;
}
function raum(){
 if(ambSrc||!C||!B.halle)return;const s=C.createBufferSource();s.buffer=B.halle;s.loop=true;
 // Tiefe Anteile der Raum-Aufnahme waren zu laut
 const f=C.createBiquadFilter();f.type='highpass';f.frequency.value=95;s.connect(f).connect(ROOM);ambSrc=s;s.start();
}
export function unlock(e){
 if(hidden())return;
 try{
  // neu bauen erst beim Loslassen (touchend/pointerdown/keydown zählen beim iPhone als Berührung)
  if(!C||C.state==='closed'){if(!neuesGeraet())return}
  else if(neuBauen&&(!e||e.type!=='touchstart')){neuBauen=false;if(!neuesGeraet())return}
  if(!clock)clock=setInterval(()=>{if(C){waechter();syncMusic()}},300);
  resume();syncMusic();
 }catch(e){console.warn('Ton konnte nicht aktiviert werden',e)}
}
document.addEventListener('visibilitychange',()=>{
 if(!C)return;
 if(hidden()){neuBauen=true;M.gain.cancelScheduledValues(C.currentTime);M.gain.setValueAtTime(0,C.currentTime)}
 else{resume();levels();syncMusic()}
});
// Anruf, Siri, Sperre: beim nächsten Antippen neu aufbauen
addEventListener('pageshow',()=>{if(C)neuBauen=true});addEventListener('focus',()=>{if(C&&C.state!=='running')neuBauen=true});
// Music is selected by the actual game mode, with no change to gameplay logic.
// At most one track load per active mode; old asynchronous loads cannot start after switching.
let wanted=null,playing=null,pending=null,generation=0,retryAt=0,lastMode=null;
const next={menu:0,fight:0};
function group(){const mode=G.mode==='pause'?G.pm:G.mode;return ['intro','fight','ko','horde','mzko'].includes(mode)?'fight':'menu'}
function retire(track){
 if(!track)return;
 const t=C.currentTime;track.g.gain.cancelScheduledValues(t);track.g.gain.setTargetAtTime(0,t,.10);
 try{track.s.stop(t+.55)}catch(_){}
}
function syncMusic(){
 if(!C)return;
 if(lastMode!==G.mode){lastMode=G.mode;levels()}
 const g=group();
 if(wanted!==g){wanted=g;generation++;pending=null;retryAt=0;const old=playing;playing=null;retire(old)}
 if(hidden()||C.state!=='running'||!MX.volOn||!MX.ambOn||!MX.amb||!MX.vol||playing||pending||Date.now()<retryAt)return;
 const token=generation,id=TRACKS[g][next[g]++%TRACKS[g].length];pending=token;
 decode(id).then(b=>{
  if(token!==generation)return;
  pending=null;
  if(hidden()||C.state!=='running'||!MX.volOn||!MX.ambOn||!MX.amb||!MX.vol)return;
  const s=C.createBufferSource();s.buffer=b;const volume=C.createGain();volume.gain.value=0;s.connect(volume).connect(MUSIC);
  const tr={s,g:volume,id};playing=tr;s.onended=()=>{try{s.disconnect();volume.disconnect()}catch(_){}if(playing===tr){playing=null;syncMusic()}};
  volume.gain.setTargetAtTime(1,C.currentTime,.12);s.start();
 }).catch(()=>{if(token===generation){pending=null;retryAt=Date.now()+3500}});
}
// One sound source per layer. Short fades, mild pitch variation and moderate stereo positioning.
function sp(set,pan=0,o={},bus=FX){
 const k=choose(set),b=k&&B[k];if(!b||!C)return;
 const t=C.currentTime+Math.max(0,o.at||0),s=C.createBufferSource();s.buffer=b;
 const rate=(o.r||1)*rnd(.965,1.035);s.playbackRate.value=rate;
 const dur=Math.min(b.duration/rate,o.d||Infinity);if(!(dur>0))return;
 let x=s;const nodes=[s];
 if(o.hp||o.lp){const f=C.createBiquadFilter();f.type=o.hp?'highpass':'lowpass';f.frequency.value=o.hp||o.lp;x.connect(f);x=f;nodes.push(f)}
 const g=C.createGain(),v=clamp(o.g??.5,0,.92);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.0015,dur*.1));
 const tail=Math.min(.025,dur*.25);g.gain.setValueAtTime(v,t+dur-tail);g.gain.linearRampToValueAtTime(0,t+dur);
 x.connect(g);x=g;nodes.push(g);
 if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=clamp((Number(pan)||0)*.62,-.65,.65);x.connect(p);x=p;nodes.push(p)}
 x.connect(bus);s.onended=()=>{for(const n of nodes)try{n.disconnect()}catch(_){}};
 s.start(t);s.stop(t+dur);
}
const ok=()=>C&&MX.volOn&&MX.fxOn&&MX.fx>0&&MX.vol>0&&C.state==='running'&&!hidden()&&!paused();
const strength=k=>clamp(Number(k)||0,0,1);
const SCHARF={messer:1,machete:1},SCHWER={machete:1,holz:1,alu:1,rohr:1,brech:1},METALL={alu:1,rohr:1,brech:1,stock:1,kette:1,ring:1};
export function whoosh(k,pan,at=0,waffe,tritt){
 if(!ok())return;k=strength(k);
 if(waffe&&SCHWER[waffe])sp(SETS.airHeavy,pan,{at:Math.max(0,at-.075),g:.21+.22*k,d:.35,hp:150});
 else if(tritt)sp(SETS.airMedium,pan,{at:Math.max(0,at-.035),g:.20+.24*k,d:.26,hp:180});
 else sp(SETS.air,pan,{at,g:.16+.21*k,d:.18,hp:230});
}
export function hit(z,k,pan,crit,wet,waffe){
 if(!ok())return;k=strength(k);
 const power=clamp(.37+.48*k+(crit?.05:0),.37,.87);
 if(z==='block'){
  sp(SETS.block,pan,{g:power*.78});
  if(waffe&&SCHARF[waffe]||waffe&&METALL[waffe])sp(SETS.metal,pan,{g:.18+.12*k,d:.12,hp:320});
  else if(waffe==='holz')sp(SETS.wood,pan,{g:.22+.12*k,d:.14});
  return;
 }
 const body=z==='head'?SETS.head:z==='leg'?SETS.leg:SETS.torso;
 if(waffe&&SCHARF[waffe]){sp(SETS.blade,pan,{g:.32+.24*k,d:.15,hp:260});sp(body,pan,{g:power*.53})}
 else if(waffe==='holz'){sp(SETS.wood,pan,{g:.30+.24*k,d:.18});sp(body,pan,{g:power*.6})}
 else if(waffe&&METALL[waffe]&&waffe!=='ring'){sp(SETS.metalHeavy,pan,{g:.27+.22*k,d:.18,hp:190});sp(body,pan,{g:power*.58})}
 else{sp(body,pan,{g:power});if(waffe==='ring')sp(SETS.metal,pan,{g:.12+.08*k,d:.10,hp:500})}
 // No bass-808, pitched groan or wet noise on every hit.
}
export function fall(k,pan){if(!ok())return;sp(SETS.fall,pan,{g:.42+.42*strength(k)})}
export function step(pan){if(!ok())return;sp(SETS.step,pan,{g:rnd(.12,.22)})}
export function breath(v,k,pan){if(!ok())return;sp(SETS.breath,pan,{g:.055+.07*strength(k),d:.18,hp:280})}
// A very quiet unvoiced exhale rather than a distorted vocal sound.
export function grunt(v,k,pan){if(!ok())return;sp(SETS.breath,pan,{g:.08+.09*strength(k),d:.22,hp:210})}
export function clang(n=1){if(!ok())return;for(let i=0;i<Math.min(n,3);i++)sp('glocke',0,{at:i*.31,g:.38,d:.65})}
export function riser(){if(!ok())return;sp('riser',0,{g:.13,d:1.1,hp:180})}
export function ui(a='klick'){if(!C||!MX.volOn||C.state!=='running'||hidden())return;sp('ui_'+a,0,{g:a==='klick'?.46:.38,d:.24},UI)}
export const geladen=()=>Object.keys(B).length+'/'+allSfx.length+' '+(C&&C.state)+(playing?' · '+playing.id:'');
