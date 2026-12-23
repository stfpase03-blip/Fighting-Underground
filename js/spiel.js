// Start und Hauptschleife: lädt alles, update() je Takt, Bildgröße
import{messen}from'./messen.js';import{akro}from'./akro.js';import{wegHud,wegStep,wegStart,WEG}from'./weg.js';import{stile}from'./stil.js';import{loadClips}from'./figur.js';import{bau}from'./mensch.js';import{baukasten}from'./mensch.js';import*as ED from'./editor.js';import{tattoos}from'./tattoo.js';import{Kaempfer}from'./kaempfer.js';import{halle}from'./halle.js';import{Wunden}from'./wunden.js';import{Boden}from'./wunden.js';import*as snd from'./ton.js';import{GR,R,S,cam,cv}from'./bild.js';import{camera}from'./kamera.js';import{bound,collide,hook,msg,stepF,strike}from'./kampf.js';import{$,G,W,cs}from'./kern.js';import{ai}from'./ki.js';import{meiner}from'./liga.js';import{MZ,mzBau,mzHud,mzLevel,mzStart,mzStep}from'./massaker.js';import{edit,fight,hud,liga,menu,roundEnd,training}from'./menue.js';import{inp,press,resetInput}from'./steuerung.js';import{A}from'./technik.js';import{drip,punkte,stepP}from'./teilchen.js';import{SH,showRun,stepShow,sw}from'./zeigen.js';import{bootFertig,bootFehler}from'./laden.js';import{optStart}from'./optionen.js';import{E,QS}from'./einst.js';
function update(dt){if(G.mode=='pause')return;W.time+=dt;G.t+=dt;if(G.stop>0&&!E.stop&&G.mode!='ko'&&G.mode!='mzko')G.stop=0;if(G.stop>0){G.stop-=dt;camera(dt);return}const d=dt*G.slow;
 if(G.mode=='horde'||G.mode=='mzko'){if(W.weg){wegStep(d,dt);camera(dt);wegHud();return}mzStep(d,dt);camera(dt);mzHud();return}
 if(G.mode=='menu'){stepF(W.P1,W.P2,d);W.H.tick(W.time);if(W.P1.f.feder)W.P1.f.feder.tick(d);camera(dt);return}
 if(G.mode!='pause'&&G.mode!='edit'){if(G.mode=='fight'){W.P1.in=inp();ai(W.P2,W.P1,d);if(G.train){W.P1.hp=W.P1.max;W.P2.hp=W.P2.max}else G.tm-=d;if(G.tm<=0){G.tm=0;G.win=W.P1.hp/W.P1.max>=W.P2.hp/W.P2.max?W.P1:W.P2;G.mode='ko';G.t=0;msg('Zeit!');snd.clang(2)}}
  stepF(W.P1,W.P2,d);stepF(W.P2,W.P1,d);if(G.mode=='fight'){strike(W.P1,W.P2);if(G.mode=='fight')strike(W.P2,W.P1)}else if(G.mode=='show'){strike(W.P1,W.P2);strike(W.P2,W.P1)}collide();bound(W.P1);bound(W.P2);stepP(d);W.H.tick(W.time);for(const f of[W.P1,W.P2]){f.wd.tick(d,drip);if(f.f.feder)f.f.feder.tick(d)}}
 if(G.mode=='edit'){W.P1.amp=.06;{const e=ED.ed,k=Math.min(1,d*5);W.P1.locker=(W.P1.locker||0)+((e.pose?1:0)-(W.P1.locker||0))*k;if(e.ziel!=null){e.yaw+=(e.ziel-e.yaw)*k;if(Math.abs(e.ziel-e.yaw)<.003)e.ziel=null}}stepF(W.P1,W.P2,d);W.P1.f.root.rotation.y=-Math.PI/2+ED.ed.yaw;W.P1.f.root.updateMatrixWorld(true);if(W.P1.f.feder)W.P1.f.feder.tick(d);W.H.tick(W.time)}
 if(G.mode=='show')stepShow(d);
 if(G.mode=='intro'&&G.t>1.25){G.mode='fight';msg('Kampf!');snd.clang(1);W.P2.th=.5}
 if(G.mode=='ko'){if(G.t>1.1)G.slow=Math.min(1,G.slow+dt*1.5);const w=G.win;if(G.t>2.1&&w.st!='win'&&!w.busy&&!w.rag)w.go('win','win',.5);if(G.t>5)roundEnd()}
 camera(dt);if(G.mode=='fight'||G.mode=='ko'||G.mode=='intro')hud()}
const mobil=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let qual=1,lw=0,lh=0,lq=0;
function size(){
 const w=R.domElement.clientWidth,h=R.domElement.clientHeight;if(!w||!h)return false;
 const menuModus=G.mode==='menu',pixelBudget=mobil?(menuModus?1200000:1800000):4000000;
 const maxPr=Math.min(devicePixelRatio||1,QS[E.q].pr,mobil?2:3,Math.sqrt(pixelBudget/(w*h)));
 const d=Math.min(maxPr,Math.max(.5,maxPr*qual));
 if(Math.abs(d-lq)>.015){lq=d;R.setPixelRatio(d)}
 if(w!==lw||h!==lh){lw=w;lh=h;R.setSize(w,h,false)}
 return true
}
// versteckte FPS-Anzeige: Adresse mit #fps oder mit 3 Fingern tippen (an/aus, wird gemerkt)
let FPS=null;const fpsAn=a=>{try{localStorage.setItem('fu-fps',a?1:0)}catch(_){}if(a&&!FPS){FPS=document.createElement('div');FPS.style.cssText='position:fixed;left:6px;top:6px;z-index:99;font:12px monospace;white-space:pre;color:#0f0;background:#0008;padding:2px 5px;pointer-events:auto';FPS.onclick=()=>messen(R,S,'v9');document.body.appendChild(FPS)}else if(!a&&FPS){FPS.remove();FPS=null}};
addEventListener('load',()=>{let an=location.hash=='#fps';try{an=an||localStorage.getItem('fu-fps')=='1'}catch(_){}fpsAn(an)});addEventListener('touchstart',e=>{if(e.touches.length==3)fpsAn(!FPS)},{passive:true});
// Auswahl, VS-Karte und Pause brauchen kein ständig neu gerendertes 3D-Bild.
// Im übersichtlichen Hauptmenü reichen 30 Bilder/s, Kampf bleibt auf bis zu 60 Bilder/s.
let lt=0,sl=0,fc=0,tu=0,tz=0,lastDraw=0,lastMode='',frozen=false,fehler=false;
const resetFrame=()=>{lt=0;sl=0;fc=0;tu=tz=0;lastDraw=0;frozen=false};
document.addEventListener('visibilitychange',resetFrame);
function spielFehler(e){
 if(fehler)return;fehler=true;console.error('Grafik/Spiel unterbrochen',e);resetInput();G.mode='pause';$('ctl').hidden=true;
 const o=document.createElement('div');o.id='spiel-fehler';o.setAttribute('role','alertdialog');o.style.cssText='position:fixed;inset:0;z-index:1000;background:#111e;color:#fff;display:grid;place-content:center;text-align:center;padding:24px;gap:14px';
 const h=document.createElement('h2');h.textContent='Spiel unterbrochen';const p=document.createElement('p');p.textContent='Das Spiel konnte nicht weiterlaufen. Deine gespeicherten Figuren und dein Fortschritt bleiben erhalten.';const b=document.createElement('button');b.className='btn';b.textContent='Spiel neu starten';b.onclick=()=>location.reload();o.append(h,p,b);document.body.append(o)
}
function frame(t){
 if(fehler)return;
 if(!window.TEST)requestAnimationFrame(frame);
 if(document.hidden){resetFrame();return}
 const mode=G.mode,overlay=G.busy||!!$('kw')||!!$('opt')||mode==='pause'||mode==='end'||(!$('vs').hidden&&!$('vs').classList.contains('weg'));
 if(overlay){lt=0;sl=0;fc=0;if(!frozen){frozen=true;lastDraw=0}return}
 if(frozen||mode!==lastMode){if(mode!==lastMode&&mode==='horde')qual=1;resetFrame();lastMode=mode}
 // Menü und am Handy Massaker/Gasse: feste 30 Bilder (gleichmäßig statt Springen, iPhone bleibt kühler); beim Messen ohne Grenze
 const dreissig=mode==='horde'&&mobil&&!window.MESS,limit=mode==='menu'||dreissig?1000/30:0;if(limit&&lastDraw&&t-lastDraw<limit-2)return;
 try{
  if(!size()){resetFrame();return}
  const dt=lt?Math.min((t-lt)/1000,.05):0;
  if(lt&&mode!=='menu'&&!window.MESS){
   sl+=Math.min(t-lt,100);if(++fc>=45){const a=sl/fc;
    // gegen mehrere Gegner: lieber etwas weicher als ruckelig
    const min=G.mode==='horde'?.75:.85,zaeh=dreissig?37:22;// ms je Bild, ab denen die Auflösung sinkt
    if(a>zaeh&&qual>min)qual=Math.max(min,qual*.94);
    else if(a<15.5&&qual<1)qual=Math.min(1,qual/.96);
    if(FPS)FPS.textContent=Math.round(1000/a)+' fps · '+Math.round(qual*100)+'% · '+R.info.render.calls+' dc · v9 · hier tippen: messen\nRechnen '+(tu/fc).toFixed(1)+' ms · Zeichnen '+(tz/fc).toFixed(1)+' ms';tu=tz=0;fc=0;sl=0
   }
  }
  lt=t;lastDraw=t;
  const uhr=()=>globalThis.performance?.now()??0,t0=uhr();for(let r=window.MESS?0:dt;r>1e-5;r-=1/60)update(Math.min(r,1/60));
  const t1=uhr();if(!window.MESS?.leer)GR.render(S,cam);tu+=t1-t0;tz+=uhr()-t1
 }catch(e){spielFehler(e)}
}
(async()=>{try{let n=0;const tick=p=>p.then(v=>{$('ld').firstChild.style.transform=`scaleX(${++n/5})`;return v});
 const[c,a,b,h,bk]=await Promise.all([loadClips(),bau(meiner()),bau(W.FOE.d),halle(S,R),baukasten()].map(tick));W.CL=akro(c);W.CS=stile(W.CL);W.BKI=bk.I;h.arena(localStorage.getItem('fu-arena')||'keller');
 W.H=h;S.add(a.root,b.root);W.P1=new Kaempfer(a,c,-.72,1);W.P2=new Kaempfer(b,c,.72,-1,W.FOE);W.BD=new Boden(S);for(const f of[W.P1,W.P2]){f.wd=new Wunden(R,f.f);hook(f);tattoos(R,f.f,f.f.d.tat)}punkte();
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();spielFehler(new Error('WebGL-Kontext verloren'))});size();menu();liga();$('n2').textContent=W.FOE.n;camera(0);optStart();window.vorbereiten=async()=>{try{if(R.compileAsync)await R.compileAsync(S,cam)}catch(e){console.warn('Grafik-Vorbereitung',e)}};await window.vorbereiten();bootFertig();Object.assign(window,{wegStart,WEG,edit,training,roundEnd,MZ,mzStart,mzBau,mzLevel,ED,BD:W.BD,snd,P1:W.P1,P2:W.P2,G,update,R,S,cam,A,sw,SH,showRun,fight,cs,render:()=>GR.render(S,cam),GR,touchIn:t=>W.touch=t,press,READY:1});if(!window.TEST)requestAnimationFrame(frame)
}catch(e){console.error(e);bootFehler('<p>Die Grafik lässt sich hier nicht starten. Öffne das Spiel in einem aktuellen Browser wie Safari oder Chrome.</p>')}})();
