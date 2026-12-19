// Toene: alles wird im Browser erzeugt (Web Audio), es gibt keine Tondateien
// Mischpult: M Gesamt, FX Schläge/Treffer/Stimmen, AMB Atmosphäre (Hallenrauschen, Brummen, dunkler Klangteppich)
let C=null,M,FX,AMB,RV,N,on=true;const MX={vol:.9,volOn:1,fx:1,fxOn:1,amb:.7,ambOn:1};
const setG=(g,v)=>{if(g&&C)g.gain.setTargetAtTime(v,C.currentTime,.05)};
// Lautstärken aus den Einstellungen (0..1, An/Aus)
export function mix(m){Object.assign(MX,m);on=!!(MX.volOn&&MX.fxOn);setG(M,MX.volOn?MX.vol:0);setG(FX,MX.fxOn?MX.fx:0);setG(AMB,MX.ambOn?MX.amb:0)}
const rnd=(a,b)=>a+Math.random()*(b-a);

// Der Browser erlaubt Ton erst nach einer Beruehrung
export function unlock(){try{if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();build()}if(C.state!='running')C.resume()}catch(_){}}
function build(){M=C.createGain();M.gain.value=MX.volOn?MX.vol:0;FX=C.createGain();FX.gain.value=MX.fxOn?MX.fx:0;AMB=C.createGain();AMB.gain.value=MX.ambOn?MX.amb:0;FX.connect(M);AMB.connect(M);const cp=C.createDynamicsCompressor();cp.threshold.value=-12;cp.knee.value=8;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.15;M.connect(cp).connect(C.destination);
 // Hall der leeren Fabrikhalle
 const sr=C.sampleRate,len=sr*2.4|0,ir=C.createBuffer(2,len,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/sr;lp+=(Math.random()*2-1-lp)*(.6*Math.exp(-t*2.2)+.04);d[i]=lp*Math.exp(-t*2.4)*Math.min(1,t/.015)*(t>.03&&t<.05&&c?1.6:1)}}
 RV=C.createConvolver();RV.buffer=ir;const wet=C.createGain();wet.gain.value=.5;RV.connect(wet).connect(FX);
 N=C.createBuffer(1,sr*2,sr);const d=N.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 // Raumrauschen und Brummen der Lampen
 const b=C.createBuffer(1,sr*4,sr),bd=b.getChannelData(0);let l=0;for(let i=0;i<bd.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;bd[i]=l*3.5}
 const s=C.createBufferSource();s.buffer=b;s.loop=true;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=220;const g=C.createGain();g.gain.value=.035;s.connect(f).connect(g).connect(AMB);s.start();
 const h=C.createOscillator();h.frequency.value=100;const hg=C.createGain();hg.gain.value=.004;h.connect(hg).connect(AMB);h.start();
 // dunkler Klangteppich: zwei tiefe, leicht verstimmte Töne, Filter atmet langsam
 const pf=C.createBiquadFilter();pf.type='lowpass';pf.frequency.value=260;pf.Q.value=2;const pg=C.createGain();pg.gain.value=.022;pf.connect(pg).connect(AMB);
 for(const[fq,dt]of[[55,-6],[82.4,5],[110,3]]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=fq;o.detune.value=dt;o.connect(pf);o.start()}
 const lf=C.createOscillator(),lg=C.createGain();lf.frequency.value=.05;lg.gain.value=140;lf.connect(lg).connect(pf.frequency);lf.start()}
// Ausgang mit Richtung links/rechts und Hallanteil
function out(pan,wet){const g=C.createGain();let n=g;if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));g.connect(p);n=p}n.connect(FX);if(wet){const w=C.createGain();w.gain.value=wet;n.connect(w).connect(RV)}return g}
// Rauschen durch einen Filter, kurz angeschlagen
function noise(o,dst){const t=C.currentTime+(o.at||0),s=C.createBufferSource();s.buffer=N;s.playbackRate.value=o.pr||1;const f=C.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+(o.ft2||o.d));f.Q.value=o.q||1;
 const g=C.createGain(),a=o.a||.002;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.g,t+a);g.gain.setTargetAtTime(0,t+a+(o.h||0),o.d/3);let n=s.connect(f);if(o.sh){const w=C.createWaveShaper();w.curve=crv;n=n.connect(w)}n.connect(g).connect(dst);s.start(t,Math.random()*1.5);s.stop(t+a+(o.h||0)+o.d*2.5)}
// Schwingung mit fallender Tonhoehe (dumpfer Aufprall)
function tone(o,dst){const t=C.currentTime+(o.at||0),s=C.createOscillator();s.type=o.w||'sine';s.frequency.setValueAtTime(o.f,t);s.frequency.exponentialRampToValueAtTime(o.f2||o.f,t+o.d);const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.g,t+(o.a||.003));g.gain.setTargetAtTime(0,t+(o.a||.003)+(o.h||0),o.d/3);s.connect(g).connect(dst);s.start(t);s.stop(t+o.d*2.5+(o.h||0))}
const crv=(()=>{const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/127.5-1;c[i]=Math.tanh(x*6)}return c})();
const ok=()=>C&&on&&C.state=='running';

// Luft beim Ausholen
export function whoosh(k,pan,at=0){if(!ok())return;const o=out(pan,.15),d=rnd(.13,.2);noise({f:rnd(350,500),f2:rnd(1300,1900),ft2:d*.5,d,q:1.4,g:.42*k,a:d*.45,at},o)}
// Treffer: z = 'head' | 'torso' | 'leg' | 'block', k = Staerke 0..1
export function hit(z,k,pan,crit,wet){if(!ok())return;const o=out(pan,.3);k=Math.min(1.3,.45+k*.6)*1.35;
 if(z=='block'){tone({f:rnd(190,230),f2:95,d:.07,g:.55*k},o);noise({f:900,q:.9,d:.05,g:.5*k},o);noise({ft:'highpass',f:2500,d:.012,g:.18*k},o);return}
 if(z=='head'){tone({f:rnd(140,165),f2:52,d:.13,g:.85*k},o);noise({f:rnd(1600,2200),q:.8,d:.045,g:.75*k},o);noise({ft:'lowpass',f:750,d:.09,g:.55*k},o);noise({ft:'highpass',f:3800,d:.008,g:.3*k},o)}
 else if(z=='leg'){noise({f:rnd(2200,2800),q:1.5,d:.035,g:.9*k},o);tone({f:120,f2:50,d:.12,g:.6*k},o);noise({ft:'lowpass',f:600,d:.08,g:.4*k},o)}
 else{tone({f:rnd(100,120),f2:40,d:.2,g:1*k},o);noise({ft:'lowpass',f:520,d:.14,g:.7*k},o);noise({f:1500,q:.8,d:.03,g:.3*k},o)}
 if(crit){noise({ft:'highpass',f:1400,d:.07,g:.35,sh:1},o);noise({f:3400,q:4,d:.012,g:.4,at:.004},o)}
 if(wet){noise({f:rnd(700,1000),q:3,d:.05,g:.32,at:.01},o);noise({f:rnd(1600,2400),q:5,d:.03,g:.18,at:.03},o)}}
// Koerper schlaegt auf den Boden
export function fall(k,pan){if(!ok())return;const o=out(pan,.55);tone({f:78,f2:32,d:.34,g:1.1*k},o);noise({ft:'lowpass',f:320,d:.26,g:.95*k},o);noise({f:1200,q:.7,d:.05,g:.45*k},o);noise({ft:'lowpass',f:500,d:.12,g:.4*k,at:rnd(.09,.14)},o)}
// leiser Schritt
export function step(pan){if(!ok())return;const o=out(pan,.12);noise({ft:'lowpass',f:rnd(220,320),d:.05,g:rnd(.55,.75)},o);if(Math.random()<.35)noise({ft:'highpass',f:2600,d:.07,g:.08,a:.02},o)}
// Atem: kurz ausstossen beim Schlagen; v = Stimmlage
export function breath(v,k,pan){if(!ok())return;const o=out(pan,.12),d=rnd(.08,.13);noise({f:1100*v,q:2.2,d,g:.7*k,a:.01},o);noise({f:2500*v,q:3,d,g:.4*k,a:.01},o)}
// Stoehnen bei schweren Treffern und beim Aufstehen
export function grunt(v,k,pan){if(!ok())return;const t=C.currentTime,o=out(pan,.2),f0=rnd(95,120)*v,d=rnd(.14,.24),s=C.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(f0*1.12,t);s.frequency.exponentialRampToValueAtTime(f0*.82,t+d);
 const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55*k,t+.02);g.gain.setTargetAtTime(0,t+d*.6,d/3);s.connect(g);
 for(const[f,q,a]of[[560,5,1],[1000,6,.6],[2500,8,.25]]){const b=C.createBiquadFilter();b.type='bandpass';b.frequency.value=f*v;b.Q.value=q;const ga=C.createGain();ga.gain.value=a;g.connect(b).connect(ga).connect(o)}
 s.start(t);s.stop(t+d*2.5);noise({f:900*v,q:1.5,d:d*.8,g:.16*k,a:.02},o)}
// Schlag auf ein Stahlrohr: Rundenbeginn und Ende
export function clang(n=1){if(!ok())return;const o=out(0,.6);for(let r=0;r<n;r++){const at=r*.2,b=rnd(410,430);for(const[m,d,g]of[[1,1.9,.12],[2.76,1.3,.075],[5.4,.8,.05],[8.93,.45,.03]])tone({f:b*m,d,g,a:.002,at},o);noise({ft:'highpass',f:3000,d:.01,g:.25,at},o)}}
