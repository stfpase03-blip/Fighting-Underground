// Töne: echte CC0-Aufnahmen aus assets/sfx (Kenney Impact/Interface Sounds, Free SFX Library; siehe LIZENZEN.txt)
// Keine Oszillator-Stimmen. Nur Aufnahmen, dazu gefiltertes Rauschen für Atem und Nässe.
// Mischpult: M Gesamt, FX Schläge/Treffer, AMB Atmosphäre (Hallen-Aufnahme + Raumrauschen), UI Menü-Klicks
let C=null,M,FX,AMB,UI,RV,N,on=true,ambSrc=null;const MX={vol:.9,volOn:1,fx:1,fxOn:1,amb:.7,ambOn:1};
const setG=(g,v)=>{if(g&&C)g.gain.setTargetAtTime(v,C.currentTime,.05)};
export function mix(m){Object.assign(MX,m);on=!!(MX.volOn&&MX.fxOn);setG(M,MX.volOn?MX.vol:0);setG(FX,MX.fxOn?MX.fx:0);setG(AMB,MX.ambOn?MX.amb:0)}
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];

// Dateien (alle .mp3, läuft auch in Safari auf dem iPhone)
const n=(s,k)=>Array.from({length:k},(_,i)=>s+i);
const SETS={punsch:n('punsch_',5),punschL:n('punsch_m',3),koerper:n('koerper_',3),metall:n('metall_',3),metallH:n('metall_h',2),holz:n('holz_',3),klinge:n('klinge_',3),schritt:n('schritt_',3),
 wuschL:['wusch_fast-hard','wusch_fast-medium','wusch_fast-soft'],wuschM:['wusch_medium-hard'],wuschS:['wusch_slow-hard','wusch_slow-medium']};
const EINZEL=['glocke','schnitt','zischen','wucht','sub','bass','riser','ko_metall','halle','ui_klick','ui_wahl','ui_ok','ui_zurueck'];
const B={};let laden=null;
function holen(){if(laden)return laden;const alle=[...Object.values(SETS).flat(),...EINZEL];
 laden=Promise.all(alle.map(async k=>{try{const r=await fetch('assets/sfx/'+k+'.mp3');const a=await r.arrayBuffer();B[k]=await new Promise((ok,no)=>{const p=C.decodeAudioData(a,ok,no);if(p&&p.then)p.then(ok,no)})}catch(_){}}))
  .then(()=>{if(B.halle&&!ambSrc){ambSrc=C.createBufferSource();ambSrc.buffer=B.halle;ambSrc.loop=true;ambSrc.loopStart=.06;ambSrc.loopEnd=B.halle.duration-.06;const g=C.createGain();g.gain.value=.55;ambSrc.connect(g).connect(AMB);ambSrc.start()}});return laden}

// Der Browser erlaubt Ton erst nach einer Berührung (iPhone: beim ersten Touch entsperren)
export function unlock(){try{if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}C=new A();build();holen()}
 if(C.state!='running'){C.resume();const s=C.createBufferSource();s.buffer=C.createBuffer(1,1,22050);s.connect(C.destination);s.start(0)}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(C&&!document.hidden&&C.state!='running')C.resume()});
function build(){M=C.createGain();M.gain.value=MX.volOn?MX.vol:0;FX=C.createGain();FX.gain.value=MX.fxOn?MX.fx:0;AMB=C.createGain();AMB.gain.value=MX.ambOn?MX.amb:0;UI=C.createGain();UI.gain.value=.5;
 FX.connect(M);AMB.connect(M);UI.connect(M);const cp=C.createDynamicsCompressor();cp.threshold.value=-12;cp.knee.value=8;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.15;M.connect(cp).connect(C.destination);
 // Hall der leeren Halle (Impulsantwort aus Rauschen)
 const sr=C.sampleRate,len=sr*2.2|0,ir=C.createBuffer(2,len,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/sr;lp+=(Math.random()*2-1-lp)*(.6*Math.exp(-t*2.2)+.04);d[i]=lp*Math.exp(-t*2.6)*Math.min(1,t/.015)}}
 RV=C.createConvolver();RV.buffer=ir;const wet=C.createGain();wet.gain.value=.4;RV.connect(wet).connect(FX);
 N=C.createBuffer(1,sr*2,sr);const d=N.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 // tiefes Raumrauschen unter der Hallen-Aufnahme
 const b=C.createBuffer(1,sr*4,sr),bd=b.getChannelData(0);let l=0;for(let i=0;i<bd.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;bd[i]=l*3.5}
 const s=C.createBufferSource();s.buffer=b;s.loop=true;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=200;const g=C.createGain();g.gain.value=.03;s.connect(f).connect(g).connect(AMB);s.start()}
// Ausgang mit Richtung links/rechts und Hallanteil
function out(pan,wet,bus){const g=C.createGain();let o=g;if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));g.connect(p);o=p}o.connect(bus||FX);if(wet){const w=C.createGain();w.gain.value=wet;o.connect(w).connect(RV)}return g}
// Aufnahme abspielen: Tonhöhe leicht zufällig (0.90-1.10), damit kein Schlag gleich klingt
function sp(k,dst,o={}){const b=B[Array.isArray(k)?pick(k):k];if(!b)return;const t=C.currentTime+(o.at||0),s=C.createBufferSource();s.buffer=b;s.playbackRate.value=(o.r||1)*rnd(o.r0||.9,o.r1||1.1);let x=s;
 if(o.lp||o.hp){const f=C.createBiquadFilter();f.type=o.lp?'lowpass':'highpass';f.frequency.value=o.lp||o.hp;x=x.connect(f)}const g=C.createGain();g.gain.value=o.g??1;x.connect(g).connect(dst);s.start(t);if(o.d)s.stop(t+o.d)}
// gefiltertes Rauschen (Atem, Nässe)
function noise(o,dst){const t=C.currentTime+(o.at||0),s=C.createBufferSource();s.buffer=N;const f=C.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.d);f.Q.value=o.q||1;
 const g=C.createGain(),a=o.a||.002;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.g,t+a);g.gain.setTargetAtTime(0,t+a+(o.h||0),o.d/3);s.connect(f).connect(g).connect(dst);s.start(t,Math.random()*1.5);s.stop(t+a+(o.h||0)+o.d*2.5)}
const ok=()=>C&&on&&C.state=='running';
// Waffen-Gruppen: scharf (Schnitt), schwer (tiefer Schwung), Material beim Aufprall
const SCHARF={messer:1,machete:1},SCHWER={machete:1,holz:1,alu:1,rohr:1,brech:1},HOLZ={holz:1},METALL={alu:1,rohr:1,brech:1,stock:1,kette:1,ring:1};

// Luft beim Ausholen; waffe = Schlüssel aus WAFFEN (oder leer für Fäuste/Tritte), tritt = Fußtechnik
export function whoosh(k,pan,at=0,waffe,tritt){if(!ok())return;const o=out(pan,.12);
 if(waffe&&SCHWER[waffe]){sp(SETS.wuschS,o,{at:Math.max(0,at-.12),g:.9*k,r:.85});if(SCHARF[waffe])sp('zischen',o,{at,g:.22,r0:1.1,r1:1.3,d:.35})}
 else if(tritt)sp(SETS.wuschM,o,{at:Math.max(0,at-.05),g:.75*k});
 else{sp(SETS.wuschL,o,{at,g:.7*k,r0:.95,r1:1.2});if(waffe=='messer')sp('zischen',o,{at,g:.18,r0:1.3,r1:1.5,d:.25})}}
// Treffer: z = 'head' | 'torso' | 'leg' | 'block', k = Stärke 0..1, waffe = Schlüssel des Angreifers
export function hit(z,k,pan,crit,wet,waffe){if(!ok())return;const o=out(pan,.25);k=Math.min(1.3,.45+k*.6);
 if(z=='block'){if(waffe&&(METALL[waffe]||SCHARF[waffe]))sp(SETS.metall,o,{g:.8*k});else if(waffe&&HOLZ[waffe])sp(SETS.holz,o,{g:.8*k});sp(SETS.punschL,o,{g:.45*k,lp:1800,r:.85});return}
 const sub=g=>sp('bass',o,{g,r0:.95,r1:1.05,d:.25});
 if(waffe&&SCHARF[waffe]){sp(SETS.klinge,o,{g:.9*k});sp('schnitt',o,{g:.6*k,r0:1,r1:1.2});sp(SETS.koerper,o,{g:.4*k,at:.01});sub(.25*k)}
 else if(waffe&&HOLZ[waffe]){sp(SETS.holz,o,{g:.95*k,r:.9});sp(SETS.koerper,o,{g:.7*k});sub(.5*k)}
 else if(waffe&&METALL[waffe]&&waffe!='ring'){sp(SETS.metallH,o,{g:.8*k,r:.85});sp(SETS.punsch,o,{g:.6*k});sub(.5*k)}
 else{// Faust, Schlagring, Tritte
  if(z=='leg')sp(SETS.punschL,o,{g:.9*k});else sp(k>.75?SETS.punsch:SETS.punschL,o,{g:1*k});
  if(z!='head')sp(SETS.koerper,o,{g:.55*k,at:.005});sub(.35*k);if(waffe=='ring')sp(SETS.metall,o,{g:.25*k,r:1.3})}
 if(crit){sp('wucht',o,{g:.7});sub(.5)}
 if(wet){noise({f:rnd(700,1000),q:3,d:.05,g:.28,at:.01},o);noise({f:rnd(1600,2400),q:5,d:.03,g:.15,at:.03},o)}}
// Körper schlägt auf den Boden
export function fall(k,pan){if(!ok())return;const o=out(pan,.5);sp(SETS.koerper,o,{g:1*k,r:.8});sp('sub',o,{g:.55*k,r0:.9,r1:1});sp(SETS.schritt,o,{g:.5*k,at:rnd(.09,.14),r:.7})}
// leiser Schritt
export function step(pan){if(!ok())return;sp(SETS.schritt,out(pan,.1),{g:rnd(.25,.4)})}
// Atem beim Schlagen: nur gefiltertes Rauschen (ausatmen), keine Stimme; v = Stimmlage
export function breath(v,k,pan){if(!ok())return;const o=out(pan,.1),d=rnd(.09,.14);noise({ft:'bandpass',f:900*v,f2:600*v,q:.9,d,g:.32*k,a:.012},o);noise({ft:'highpass',f:2400,d:d*.7,g:.08*k,a:.01},o)}
// schwerer Treffer / Aufstehen: dumpfer Stoß + gepresster Atem (keine Stimme)
export function grunt(v,k,pan){if(!ok())return;const o=out(pan,.15);sp('bass',o,{g:.35*k,r:.8,d:.25});noise({ft:'bandpass',f:500*v,f2:320*v,q:1.2,d:.2,g:.4*k,a:.02,h:.04},o);noise({ft:'lowpass',f:300,d:.12,g:.3*k,a:.005},o)}
// Glocke: Rundenbeginn (1), Level (2), K.o. (3)
export function clang(n=1){if(!ok())return;const o=out(0,.5);for(let r=0;r<n;r++)sp('glocke',o,{at:r*.28,g:.75,r0:.98,r1:1.02});if(n>=3)sp('ko_metall',o,{g:.5,r0:.95,r1:1})}
// Spannung vor dem Kampf (VS-Karte)
export function riser(){if(!ok())return;sp('riser',out(0,.2),{g:.45,r0:.97,r1:1.03})}
// Menü-Töne: 'klick' | 'wahl' | 'ok' | 'zurueck' (laufen über den Gesamtregler, nicht über "Schläge")
export function ui(a='klick'){if(!C||!MX.volOn||C.state!='running')return;sp('ui_'+a,UI,{g:a=='klick'?.8:.6,r0:.98,r1:1.02})}
export const geladen=()=>Object.keys(B).length+'/'+(Object.values(SETS).flat().length+EINZEL.length)+' '+(C&&C.state);
