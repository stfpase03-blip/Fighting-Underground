// Kampflogik: Angriff, Steuerung der Figur, Treffer, Block, K.o., Takt je Kämpfer
import{kontakt,kontaktWeg}from'./kontakt.js';import{tattoos}from'./tattoo.js';import{Kaempfer}from'./kaempfer.js';import{WAFFEN}from'./waffen.js';import{Wunden}from'./wunden.js';import*as snd from'./ton.js';import{R,S}from'./bild.js';import{$,AKRO,G,V,W,clamp,cs,rnd}from'./kern.js';import{mzKo}from'./massaker.js';import{wegKo}from'./weg.js';import{hud}from'./menue.js';import{A,RE}from'./technik.js';import{drip,spray}from'./teilchen.js';import{sw}from'./zeigen.js';import{E}from'./einst.js';import{wahlStil,KOMBOS,STIL,FAUST}from'./stil.js';import{LV}from'./ki.js';
// Ausdauer: mud(f) = 1 frisch, sinkt unter 30 Ausdauer; Kombos: Folgen gelandeter Treffer (längste zuerst), Bonus auf den letzten Schlag
const mud=f=>clamp((f.sta??100)/30,0,1);
const KOMBO=[[['jab','cross','hook'],'Eins-Zwei-Haken',1.5],[['jab','cross','upper'],'Eins-Zwei-Aufwärts',1.5],[['jab','high'],'Jab-Kopftritt',1.4],[['lowk','high'],'Bein-Kopf',1.45],[['low','upper'],'Körper-Kopf',1.35],[['bolo','hook'],'Leber-Haken',1.4],[['hook','over'],'Doppelhaken',1.35],[['cross','kick'],'Gerade-Tritt',1.3],[['jab','cross'],'Eins-Zwei',1.2]];KOMBO.unshift(...KOMBOS);
// GD: Schaden für beide Seiten (Kämpfe sollen 30-60 s dauern, durch Abwehr statt riesiger Lebensbalken)
// Stärken/Schwächen der Gegner (liga.js st/sw): Schwäche getroffen -> mehr Schaden, einmal Meldung "Schwachstelle!"
const GD=.7;function schwach(d,m){const w=d.o.sw,s=d.o.st;let k=1;if(w=='tief'&&m.z=='leg'||w=='bein'&&m.z=='leg')k=1.25;else if(w=='koerper'&&m.z=='torso')k=1.3;else if(w=='kinn'&&m.z=='head')k=1.15;if(k>1&&d.o.ai&&!d.swt){d.swt=1;tag(W.P1,'Schwachstelle!')}if(s=='zaeh'&&m.z=='torso')k*=.8;return k}
const pan=f=>clamp((f.hip.x-cs.x)/2.6,-1,1)*.7,VO=f=>f===W.P1?1.06:.9;
function doAtt(f,m,T_){const e=f.tg||(f===W.P1?W.P2:W.P1),r=(!A[m].ft&&f.waffe?WAFFEN[f.waffe].r||0:0)+RE[m]*f.f.leg+(A[m].z=='head'?.1:A[m].z=='leg'?.12:.15);f.go('att',A[m].c||m,T_,A[m].r*(wfn(f,A[m])?.sp||1)*(f.tempo||1)*(f.o.st=='tempo'?1.1:1)*(f.o.sw=='traege'&&A[m].ft?.85:1)*(f===W.P1&&A[m].ft?1.22:1)*(.62+.38*mud(f))*rnd(.96,1.04));f.spam=(f.spam||0)+1;f.sta=Math.max(0,(f.sta??100)-((A[m].hv?7:4.5)+(A[m].ft?2:0))*(1+.35*Math.max(0,f.spam-2)));if(f===W.P1&&f.sta<8&&!f.ers){f.ers=1;tag(f,'Erschöpft')}if(f.sta>40)f.ers=0;f.cn=m;f.wz=A[m].w||null;{const w=Math.max(0,(f.clip.hit/f.rate-.15)/G.slow),k=A[m].hv?1:.7;snd.whoosh(k*(A[m].ft?1.15:1),pan(f),w,A[m].ft?null:f.waffe,A[m].ft);if(Math.random()<.75)snd.breath(VO(f),k,pan(f))}f.ser=(f.ser||0)+1;f.zi=null;const g=Math.abs(e.x-f.x)-r;f.lun=e.rag?0:g>.55?.12:clamp(g+.03,-.12,.5)}
function attack(f,k,i){if(f.rag)return;const fw=i.x*f.dir;let m;
 // Waffe: eigener Kampfstil (stil.js), gleiche Steuerung; sonst Faustschläge
 const ws=k=='p'&&f.waffe?wahlStil(f,i,fw):null;
 if(ws)m=ws;
 else if(k=='p'){if(i.y<-.5)m='low';else if(i.y>.5)m='upper';else if(fw>.5)m='over';else if(fw<-.5)m='bolo';else m=f.cn=='jab'&&f.busy?'cross':f.cn=='cross'&&f.busy?'hook':'jab'}
 else m=i.y<-.5?(fw>.5||!AKRO?'lowk':'feger'):i.y>.5?'high':fw>.5?'push':fw<-.5?'side':'kick';
 doAtt(f,m,f.busy?.11:.1);f.bt=0}
function control(f,e,dt){const i=f.in;{const back=i.x*f.dir<-.35;if(back&&!f.wb)f.zb=0;f.wb=back;f.zb+=dt}
 if(f.wob>0){if(f.buf){if(!f.o.ai)f.wob-=.12;f.buf=null}if(!f.o.ai&&(i.x||i.y)&&!f.wi)f.wob-=.08;f.wi=!!(i.x||i.y);return}if(f.buf&&(f.buf.t-=dt)<0)f.buf=null;
 if(f.buf){const a=f.st=='att'?A[f.cn]:null,can=!f.busy||a&&f.t>f.clip.hit+(a.nx||.24)||f.st=='akro'&&f.t<.1&&!f.luft;if(can){attack(f,f.buf.k,f.buf.d);f.buf=null;return}}
 if(f.ak&&(f.ak.t-=dt)<0)f.ak=null;
 if(f.busy)return;
 if(f.ak){const a=f.ak;f.ak=null;if(AKRO){akro(f,a);return}}
 const want=e.x>=f.x?1:-1;if(want!=f.dir&&Math.abs(e.x-f.x)>.2){f.snap(.3);f.dir=want}
 if(f.dash){f.kb=f.dash*3.4;f.dash=0;f.bt=0}
 const cr=i.y<-.5;f.cr+=((cr?1:0)-f.cr)*Math.min(1,dt*13);
 let fw=Math.abs(i.x)>.35&&!cr?i.x*f.dir:0;
 // die KI wechselt die Richtung nicht im Zittertakt: nach einer Umkehr kurz stehen
 if(f.o.ai){f.rt=(f.rt||0)+dt;const v=Math.sign(fw);if(v&&v!=f.rv){if(f.rv&&f.rt<.28)fw=0;else{f.rv=v;f.rt=0}}}
 const t=fw>0?1.15:fw<0?-.95:0;f.mv+=(t-f.mv)*Math.min(1,dt*9);if(Math.abs(f.mv)<.03)f.mv=0;f.x+=f.mv*f.dir*dt*(f.tempo||1)*(f.lahm>0?.7:1)*(.8+.2*mud(f))}
// Sprung (a.d = Richtung in der Welt, 0 = auf der Stelle) und Rolle (vor oder zurück)
function akro(f,a){if(f.rag)return;f.mv=0;f.bt=0;f.cr=0;if(a.k=='sprung'){f.go('akro','sprung',.08,f.tempo||1);f.vx=a.d*1.9;snd.breath(VO(f),.6,pan(f))}
 else{f.go('akro',a.d*f.dir>0?'rolle':'rolleR',.1,f.tempo||1);snd.whoosh(.5,pan(f),.1,null,1)}}
const blocks=(f,a)=>!f.busy&&!(f.wob>0)&&!(f.in.x*f.dir>.35)&&(f.o.ai?f.ab:true)&&(!a||(a.x-f.x)*f.dir>0);
const wfn=(f,m)=>!m.ft&&f.waffe?WAFFEN[f.waffe]:null;
// Mehrere Gegner: man bleibt bei seinem; das Steuerkreuz zur anderen Seite dreht zu dem, der dort steht
function zielWahl(p,live){let t=p.zt;if(t&&!live.includes(t))t=null;
 const d=e=>Math.abs(e.x-p.x),nah=L=>L.reduce((a,b)=>!a||d(b)<d(a)?b:a,null),frei=!p.busy||p.st=='att'&&p.clip&&p.t>p.clip.hit+.2;
 if(frei||!t){const w=Math.abs(p.in.x)>.35?Math.sign(p.in.x):0,q=w?nah(live.filter(e=>(e.x-p.x)*w>0)):null;
  if(q&&d(q)<3.4&&(!t||(t.x-p.x)*w<=0||d(q)<d(t)-.4))t=q;
  else{const n=nah(live);if(!t)t=nah(live.filter(e=>(e.x-p.x)*p.dir>=0&&d(e)<d(n)+.5))||n;else if(!w&&d(t)>1.8&&d(n)<d(t)-.9)t=n}}
 // gleich umdrehen, damit auch der nächste Schlag schon in die richtige Richtung geht
 if(t&&!p.rag&&(!p.busy||frei&&p.buf)&&Math.abs(t.x-p.x)>.2){const s=t.x>p.x?1:-1;if(s!=p.dir){p.x+=(p.root||0)*p.dir;p.root=0;p.snap(.22);p.dir=s}}
 return p.zt=t}
// Zielpunkt am Gegner
function target(a,d){const m=A[a.cn];if(d.rag||d.st=='getup')return null;if(m.z=='leg'&&d.luft)return null;if(d.st=='akro'&&d.clip&&d.clip.lie&&d.t>.08&&d.t<.8&&m.z!='leg')return null;const s=a.dir;if(m.z=='head'){if(d.cr>.5&&a.cn!='over')return null;const h=d.head,o=V(h.x-s*.055,h.y-.015,h.z+(m.F[2]>.5?-.03:m.F[2]<-.5?.03:0));
  // Stelle im Gesicht wählen (js/wunden.js) und genau dorthin zielen: die Wunde sitzt, wo Faust, Fuß oder Waffe sichtbar treffen
  if(d.wd&&d.wd.waehle){if(a.zi==null||a.zd!==d.wd){a.zd=d.wd;a.zi=d.wd.waehle({k:m.c||a.cn,w:m.w,wf:m.wf},V(m.F[0]*s,m.F[1],m.F[2]))}const p=d.wd.welt(a.zi).addScaledVector(V(m.F[0]*s,m.F[1],m.F[2]).normalize(),m.w?0:-.04).sub(o);if(p.length()>.1)p.setLength(.1);o.add(p)}return o}
 if(m.z=='leg'){if(a.cn=='feger'){const k=d.pos[d.dir>0?12:20];return V(k.x-s*.05,k.y+.04,k.z+.03)}const k=d.pos[d.dir>0?11:19];return V(k.x-s*.06,k.y+.12,k.z+.03)}const b=d.belly;return V(b.x-s*.13,b.y+(m.ft?-.02:.06),b.z+.02)}
// Treffer-Effekt je Waffe (stil.js fx): Messer/Machete bluten nach, Schlagstock macht Glieder taub, Holzschläger wirft weit,
// Alu klingelt im Kopf, Eisenrohr lässt taumeln, Brechstange zieht heran, Schlagring macht Platzwunden, Kette schürft auf
const wfx=a=>a.waffe?(STIL[a.waffe]||FAUST[a.waffe]||{}).fx:null;
function effekt(a,d,m,pt,dm){const fx=m.ft?null:wfx(a),s=a.dir,F=()=>V(m.F[0]*s,m.F[1],m.F[2]);if(!fx||d.rag)return;
 if(fx=='blutung')d.blt=Math.max(d.blt||0,3.5);
 else if(fx=='tiefschnitt'){d.blt=Math.max(d.blt||0,2.5);if(m.z=='head')d.wak+=dm*.4}
 else if(fx=='taub'){if(m.z=='leg')d.lahm=4;else if(m.z=='torso')d.sta=Math.max(0,(d.sta??100)-12);else d.wak+=dm*.3}
 else if(fx=='wucht')d.kb*=1.3;
 else if(fx=='klingeln'){if(m.z=='head')d.wak+=dm*.8}
 else if(fx=='bruch'){if(!d.busy){d.go('stun',null,.1);d.stun=.4}}
 else if(fx=='haken'){if(m.zieh&&!d.busy){d.go('stun',null,.1);d.stun=.5;tag(a,'Herangezogen')}}
 else if(fx=='platz'){if(m.z=='head'&&Math.random()<.45)d.wd.schnitt('head',pt,F(),dm*.5,false)}
 else if(fx=='schuerf'){d.kb*=1.2;if(Math.random()<.4)d.wd.schnitt(m.z,pt,F(),dm*.4,false)}}
// Schlagfläche gegen Zielpunkt, auch zwischen zwei Takten (schnelle Waffen überspringen sonst das Ziel)
function waffeTrifft(a,alt){const weit=alt&&alt.c==a.cn&&a.t>alt.t&&a.t-alt.t<.05,n=weit?6:1;for(let i=1;i<=n;i++){const x=i/n,p0=weit?V().copy(alt.s[0]).lerp(a.wseg[0],x):a.wseg[0],p1=weit?V().copy(alt.s[1]).lerp(a.wseg[1],x):a.wseg[1],u=V().copy(p1).sub(p0),k=clamp(V().copy(a.aim).sub(p0).dot(u)/u.lengthSq());if(V().copy(p0).addScaledVector(u,k).distanceTo(a.aim)<=.17)return true}return false}
function strike(a,d){if(a.st!='att'||a.rag)return;const m=A[a.cn],h=a.clip.hit;if(a.t<h+.02||a.lim)a.aim=target(a,d);if(!a.aim)return;if(m.w&&a.wseg){const alt=a.walt;a.walt={s:a.wseg,c:a.cn,t:a.t};if(a.hit||a.t<h-.06||a.t>h+.09)return;if(!waffeTrifft(a,alt))return;a.hit=true;land(a,d,m,a.aim.clone());return}
 if(a.hit||a.t<h-.015||a.t>h+.075)return;
 const e=a.end(a.limb()),D=e.distanceTo(a.aim);if(D>(m.ft?.25:.23)+(wfn(a,m)?.r||0))return;a.hit=true;land(a,d,m,a.aim.clone())}
function land(a,d,m,pt){const s=a.dir,wf=wfn(a,m),mz=G.mode=='horde'&&!W.weg,q=m.d*a.pw*(a===W.P1?(m.ft?1.3:1):LV().dm*.8)*(wf?wf.dm:1)*(.55+.45*mud(a))*GD,F=V(m.F[0]*s,m.F[1],m.F[2]).multiplyScalar(.45+q*.075);cs.sh=Math.min(1,q/15);const wi={i:m.z=='head'&&a.zd===d.wd?a.zi:null,k:m.c||a.cn,ft:m.ft,ring:wf&&a.waffe=='ring',gross:a.waffe=='machete'?1.5:1};if(wf&&wf.art=='hieb'&&!wf.cut){wi.stumpf=1;wi.breit={holz:.026,alu:.026,rohr:.017,stock:.012,brech:.013}[a.waffe]||.016;if(a.wseg)wi.quer=V().copy(a.wseg[1]).sub(a.wseg[0])}
 // Parade: kurz vor dem Treffer zurück gedrückt (KI: d.pary) -> kein Schaden, Angreifer taumelt, Konter-Fenster
 if(m.z!='leg'&&G.mode!='show'&&!d.busy&&!d.rag&&!(d.wob>0)&&(d.o.ai?d.pary:d.wb&&d.zb<.22)){d.pary=false;d.zb=9;snd.hit('block',.9,pan(d),0,0,wf?a.waffe:null);spray(pt,s,5,1.6);a.go('stun',null,.08);a.stun=.6;a.kb=-s*1.8;a.buf=null;a.combo=0;a.kette=[];d.kon=.8;d.guard=Math.min(100,d.guard+8);G.stop=.09;cs.sh=.35;tag(d,'Parade');return}
 if(blocks(d,a)&&m.z!='leg'&&!(m.low&&d.cr<.4&&Math.random()<.35)){snd.hit('block',q/15,pan(d),0,0,wf?a.waffe:null);d.wd.hit(m.z,pt,F,q*(wf&&wf.stumpf||1),1,wi);a.gbl=(a.gbl||0)+1;if(wf&&wf.cut&&Math.random()<.7){d.wd.schnitt('arm',pt,F,q*.6,m.wn=='stich',wi);spray(pt,s,8,1.6,1,F)}d.guard-=q*2.3*(a.o.st=='wucht'?1.4:1)*((d.sta??100)<20?1.4:1)*(wf&&!m.ft?{wucht:1.6,bruch:2}[wfx(a)]||1:1);d.sta=Math.max(0,(d.sta??100)-q*.4);d.hp-=q*.1;d.kb=s*m.kb*.7;d.bt=.42;d.bz=m.z;d.push('torso',pt,F.multiplyScalar(.5));spray(pt,s,3,1.4);G.stop=.035;if(d.guard<=0){d.guard=60;d.bt=0;d.push(m.z,pt,F.multiplyScalar(2.2));d.go('stun',null,.12);d.kb=s*2.4;tag(d,'Deckung gebrochen')}if(d.hp<=0)ko(a,d,m,pt);return}
 const crit=m.z=='head'&&m.hv&&Math.random()<.28,kn=a.kon>0;let dm=q*(m.z=='head'?1.15:m.z=='leg'?.85:1)*(crit?1.5:1)*(kn?1.6:1)*(d.wob>0?1.15:1);a.kon=0;dm*=schwach(d,m);
 {const k=a.kette||(a.kette=[]);k.push(a.cn);if(k.length>4)k.shift();a.kn=null;for(const[z,n,b]of KOMBO)if(k.length>=z.length&&z.every((c,j)=>k[k.length-z.length+j]==c)){a.kn=n;dm*=b;if(z.length>2)d.wak+=6;k.length=0;break}if(!a.kn)dm*=1+.06*Math.min(a.combo,4)}
 if(m.z=='head')d.wak+=dm*(m.hv?1.25:.9)*(crit||kn?1.5:1)*(d.o.sw=='kinn'?1.5:1);else if(m.z=='leg'){d.lahm=d.o.sw=='bein'?4:2.5;d.sta=Math.max(0,d.sta-dm*.6)}else d.sta=Math.max(0,d.sta-dm*1.8);d.hp-=dm*(d.abw||1);a.combo++;{let b=wf&&m.wn?0:d.wd.hit(m.z,pt,F,dm*(wf&&wf.stumpf||1),0,wi);if(wf&&wf.cut)b=Math.max(b,d.wd.schnitt(m.z,pt,F,dm,m.wn=='stich',wi));const bk=(mz?2.2:1)*(wf?wf.bl||1:1);if(mz&&dm>5)spray(pt,s,(6*bk)|0,2,1,F);snd.hit(m.ft&&m.z=='leg'?'leg':m.z,dm/15,pan(d),crit,b,wf?a.waffe:null);if(b)spray(pt,s,((b>1?20:10)*bk)|0,1.6+(wf&&wf.cut?.8:0),1,F);if(m.z=='head'&&blut(d)>.01)spray(pt,s,Math.min(18,4+blut(d)*120)|0,2.4,1,F);if(b||d.wd.bleeding&&m.z=='head'&&Math.random()<.6)a.wd.smear(m.ft?'foot':'fist',a.end(a.limb()));if(dm>9&&Math.random()<.6)snd.grunt(VO(d),Math.min(1,dm/14),pan(d))}a.ct=1.2;d.hurt=1;d.weh=d.wehG=m.hv?.45:.3;d.wehS=m.hv?1:.7;d.wehZ=m.z;d.bt=0;d.buf=null;
 if(m.z=='head')d.f.skin.userData.u.uSweat.value=Math.min(1,d.f.skin.userData.u.uSweat.value+.02);
 spray(pt,s,m.hv?16:7,m.hv?3.4:2.2);G.stop=(m.hv?.085:.05)*(wf&&wf.hs||1)*(m.fin?1.6:1);if(kn)tag(a,'Konter');else if(a.kn)tag(a,a.kn);else if(crit)tag(a,'Volltreffer');else if(a.combo>2)tag(a,a.combo+' Treffer');
 d.push(m.z,pt,F);if(d.hp<=0){ko(a,d,m,pt);return}
 d.kb=s*m.kb*(wf&&wf.kb||1);effekt(a,d,m,pt,dm);if(G.mode!='show'&&!(d.kds>0)&&Math.random()<(m.kd||0)*.35+(d.hp/d.max<.3?.03:0)+(d.wob>0?.12:0)){d.wob=0;d.kds=9;drop(a,d,m,.8);return}
 // Wackeln: viele Kopftreffer -> weiche Knie, Deckung hängt
 if(G.mode!='show'&&d.wak>30&&!(d.wob>0)&&d.wimm<=0){d.wob=1.7;d.wak=0;d.wimm=6;d.buf=null;tag(d,'Wackelt')}
 d.go('stun',null,.12);d.stun=m.hv?.5:.27;
 // keine endlosen Kombos: ab dem 3. Treffer kurz hintereinander kürzer betäubt und weiter weggestoßen
 d.htk=(d.htk||0)+1;if(d.htk>2.5){d.stun=.08;d.kb*=1.8}else if(d.htk>1.5){d.stun=Math.min(d.stun,.16);d.kb*=1.35}}
function drop(a,d,m,k){const s=a.dir,v=(1.1+m.kb*.42)*k,h=m.z=='head',u=m.F[1]>1?1.6:.45,z=m.F[2]*.7;const im=[[0,V(s*v*1.1,u,z*.5)],[1,V(s*v*(h?1.5:1),u+(m.F[1]>1?1.6:0),z*1.6)],[2,V(s*v,u,z*.5)],[3,V(s*v,u,z*.5)],[8,V(s*v*(h?.35:1.2),.25,0)],[9,V(s*v*(h?.35:1.2),.25,0)]];if(m.z=='leg')im.push([12,V(s*2.2,.8,0)],[13,V(s*2.2,.8,0)]);d.fall(im,d.dtl||1/60);d.kb=0}
function ko(a,d,m,pt){d.hp=0;drop(a,d,m,1.15);spray(pt,a.dir,26,4);if(blut(d)>.008)spray(pt,a.dir,22,3.4,1,V(m.F[0]*a.dir,m.F[1]+.25,m.F[2]));if(G.mode=='show')return;if(G.mode=='horde'){if(W.weg)wegKo(a,d);else mzKo(a,d,pt);return}{const bl=blut(d);if(bl>.012)setTimeout(()=>{if(!d.rag)return;const h=d.head;W.BD.lache(h.x+rnd(-.04,.04),h.z+rnd(-.02,.06),Math.min(.55,.16+bl*2.6),6)},1500)}G.slow=.2;G.stop=.13;cs.sh=1;msg('K.O.');snd.clang(3);G.mode='ko';G.t=0;G.win=a;hud()}
const tt={};function tag(f,s){const e=$(f===W.P1?'t1':'t2');e.textContent=s;e.classList.add('on');clearTimeout(tt[e.id]);tt[e.id]=setTimeout(()=>e.classList.remove('on'),1000)}
function msg(s){const e=$('msg');e.textContent=s;e.classList.remove('s');void e.offsetWidth;e.classList.add('s')}
// wie stark jemand blutet (Schnitte + Nase)
const blut=f=>{const w=f.wd;if(!w)return 0;let r=w.nb?w.nb.rate:0;for(const k of w.cuts)r+=k.rate;return r};
function stepF(f,e,dt){kontakt(f);f.dtl=dt;f.lag+=(f.hp-f.lag)*Math.min(1,dt*2.5);f.bt=Math.max(0,f.bt-dt);if(f.bt<=0)f.guard=Math.min(100,f.guard+dt*9*(f.regen||1));if(f.ct>0&&(f.ct-=dt)<=0){f.combo=0;f.kette=[]}
 f.kon=Math.max(0,(f.kon||0)-dt);if(f.blt>0&&!f.rag){f.blt-=dt;if(f.hp>1)f.hp=Math.max(1,f.hp-dt*.8)}f.lahm=Math.max(0,(f.lahm||0)-dt);f.wimm=Math.max(0,(f.wimm||0)-dt);if(!f.rag&&f.st!='getup')f.kds=Math.max(0,(f.kds||0)-dt);f.wak=Math.max(0,(f.wak||0)-dt*5);
 f.spam=Math.max(0,(f.spam||0)-dt*1.1);f.htk=Math.max(0,(f.htk||0)-dt*1.4);if(!f.rag)f.sta=Math.min(100,(f.sta??100)+dt*(f.busy?2:Math.abs(f.mv)<.1?19:9)*(f.regen||1)*(f.o.sw=='puste'?.6:1));
 const sw=f.f.skin.userData.u.uSweat;sw.value=Math.min(1,sw.value+dt*.008);
 if(f.rag){f.remember();f.ragStep(dt);f.pose(dt);if(f.hp>0&&(f.rag.calm>.12&&f.rag.t>.9||f.rag.t>2.4)){f.rise()}return}
 f.remember();if(G.mode=='fight'||G.mode=='horde')control(f,e,dt);else if(!f.busy){f.mv*=Math.exp(-9*dt);f.cr*=Math.exp(-9*dt)}
 if(f.wob>0&&!f.rag){f.wob-=dt;f.wt=(f.wt||0)+dt;f.mv=0;f.cr=.28+.14*Math.sin(f.wt*5.5);f.x+=Math.sin(f.wt*3.3)*dt*.35;if(f.wob<=0){f.wob=0;f.cr=0}}
 if(f.kb){f.x+=f.kb*dt;f.kb*=Math.exp(-6*dt);if(Math.abs(f.kb)<.03)f.kb=0}
 if(f.st=='stun'){f.t+=dt;f.mv=0;if(f.t>(f.stun||.35))f.st='idle'}
 if(f.st=='akro'){const l=f.luft;if(l)f.x+=(f.vx||0)*dt;else if(f.wl)snd.step(pan(f));f.wl=l}
 if(f.st=='att'&&f.t<f.clip.hit)f.x+=f.dir*f.lun*dt*f.rate/f.clip.hit;
 if(f.clip){f.t+=dt*f.rate;if(f.t>=f.clip.T-.02&&f.st!='win'){f.go('idle',null,f.st=='getup'?.3:.26);f.mv=0}}
 f.pose(dt)}
// Kämpfer laufen nicht durcheinander durch, auch nicht durch Liegende oder Aufstehende (dann weicht nur, wer steht)
function collide(){const a=W.P1,b=W.P2;if(a.rag&&b.rag)return;const d=b.hip.x-a.hip.x,fa=a.rag||a.st=='getup',fb=b.rag||b.st=='getup',m=a.rag||b.rag?.5:.62;if(Math.abs(d)>=m||a.luft||b.luft)return;const p=(m-Math.abs(d))*(d>=0?1:-1);if(fa&&!fb)b.x+=p*.25;else if(fb&&!fa)a.x-=p*.25;else{a.x-=p*.5;b.x+=p*.5}}
const bound=(f,L=4.1)=>{if(!f.rag){const h=f.hip.x;if(h>L)f.x-=h-L;if(h<-L)f.x+=-L-h}};
const heal=()=>{W.P1.wd.clear();W.P2.wd.clear();W.BD.clear()};
function hook(f){f.land=q=>{cs.sh=Math.max(cs.sh,.6);spray(V(q.pos[4].x,.05,q.pos[4].z),0,14,1.2);snd.fall(1,pan(q));if(q.hp>0)setTimeout(()=>snd.grunt(VO(q),.6,pan(q)),400)};f.step=q=>snd.step(pan(q))}
function setFig(i,fig){const o=i?W.P2:W.P1;const k=new Kaempfer(fig,W.CL,o.x,o.dir,i?W.FOE:{});S.add(fig.root);try{k.wd=new Wunden(R,fig);hook(k);tattoos(R,fig,fig.d.tat)}catch(e){fig.dispose();if(k.wd)k.wd.dispose();throw e}kontaktWeg(o);o.f.dispose();o.wd.dispose();if(i)W.P2=k;else W.P1=k;Object.assign(window,{P1:W.P1,P2:W.P2});return k}
export{VO,akro,attack,blocks,bound,collide,control,doAtt,drop,heal,hook,ko,land,msg,pan,setFig,stepF,strike,tag,target,tt,wfn,zielWahl};
