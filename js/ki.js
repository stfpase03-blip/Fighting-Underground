// Gegner-KI: jeder Gegner hat einen Stil (boxer, kicker, konter, wild), merkt sich deine Lieblingsangriffe,
// haushaltet mit Ausdauer, pariert, kontert, schlägt Serien und nutzt es, wenn du wackelst.
import{AKRO,rnd}from'./kern.js';import{E}from'./einst.js';import{A}from'./technik.js';import{tag}from'./kampf.js';import{STIL as STW,FAUST as FW}from'./stil.js';// mit Waffe: Abstand und Angriffe des Waffenstils

// Schwierigkeit aus den Einstellungen: 0 leicht, 1 normal, 2 schwer
const DF=[{re:1.4,ag:.75,bl:.6,sk:.6},{re:1,ag:1,bl:1,sk:1},{re:.75,ag:1.15,bl:1.25,sk:1.25}];
const stark=a=>{const d=DF[E.diff]||DF[1];return{...a,re:a.re*d.re,ag:Math.min(.95,a.ag*d.ag),bl:Math.min(.92,a.bl*d.bl),sk:Math.min(.95,a.sk*d.sk)}};
// Richtungen: m Mitte, u hoch, d runter, v vor, z zurück. P = Schläge, K = Tritte (Anteile)
// ab Wunschabstand, kick Anteil Tritte, se Hang zu Serien, pa Parade, ag Angriffslust (Faktor)
const STIL={
 boxer:{ab:1.0,kick:.12,se:.8,pa:.2,ag:1,P:[['m',.45],['d',.15],['u',.15],['v',.12],['z',.13]],K:[['m',.6],['d',.4]]},
 kicker:{ab:1.45,kick:.75,se:.55,pa:.12,ag:1,P:[['m',.8],['z',.2]],K:[['m',.3],['u',.25],['v',.2],['z',.1],['d',.15]]},
 konter:{ab:1.3,kick:.3,se:.5,pa:.45,ag:.45,P:[['m',.5],['u',.2],['z',.15],['v',.15]],K:[['m',.5],['d',.5]]},
 wild:{ab:.9,kick:.25,se:.65,pa:.05,ag:1.25,P:[['v',.35],['z',.25],['u',.2],['m',.2]],K:[['v',.5],['u',.5]]}};
// Folge-Angriffe nach einem Treffer (Serien), je Stil
const FOLGE={boxer:{jab:['p','m'],cross:['p','m'],low:['p','u']},kicker:{jab:['k','u'],lowk:['k','u'],cross:['k','m']},konter:{jab:['p','m'],cross:['p','u']},wild:{hook:['p','v'],over:['p','z'],bolo:['p','u']}};
const stil=f=>{const a=f.o.ai;return f.o.stil||(a.kick>=.5?'kicker':a.bl>=.5?'konter':a.ag>=.58?'wild':'boxer')};
const dir=(k,tw)=>k=='u'?{x:0,y:1}:k=='d'?{x:0,y:-1}:k=='v'?{x:tw,y:0}:k=='z'?{x:-tw,y:0}:{x:0,y:0};
const wahl=L=>{let r=Math.random();for(const[k,p]of L){if((r-=p)<0)return k}return L[0][0]};
// merkt sich, womit du angreifst; gibt zurück, wie gut die KI deinen Angriff schon kennt (0..0.4)
function lerne(f,cn){const m=f.mem||(f.mem={});let s=0;for(const k in m){m[k]*=.94;s+=m[k]}m[cn]=(m[cn]||0)+1;s+=1;const b=m[cn]>=4?Math.min(.4,m[cn]/s-.25):0;
 if(b>.15&&!(f.ds||(f.ds={}))[cn]){f.ds[cn]=1;tag(f,'Durchschaut')}return Math.max(0,b)}
function ai(f,e,dt){const c=stark(f.o.ai),d=Math.abs(e.x-f.x),tw=f.dir,s=stil(f),WS=f.waffe&&(STW[f.waffe]||FW[f.waffe]),S=WS?{...STIL[s],...WS.ki,kick:.1}:STIL[s];f.th=(f.th||0)-dt;if(f.rag)return;
 if(f.wait){f.buf=null;f.in={x:d<1.6?-tw:d>2.2?tw:0,y:0};return}
 // Angriff des Gegners gesehen: blocken, parieren oder ausweichen
 if(e.st=='att'&&e.t<.12&&e.cn+e.ser!=f.seen){f.seen=e.cn+e.ser;const b=lerne(f,e.cn);f.ab=Math.random()<Math.min(.95,c.bl+b);f.pary=f.ab&&Math.random()<c.sk*S.pa*(1+b*2);
  if(!f.busy){if(A[e.cn].z=='leg'&&b>.15&&Math.random()<.6)f.dash=-tw;else if(AKRO&&A[e.cn].z=='leg'&&Math.random()<c.sk*.55)f.ak={k:'sprung',d:0,t:.2};else if(A[e.cn].hv&&Math.random()<c.sk*.2)f.dash=-tw}}
 // Serie: nach einem Treffer passend weiterschlagen
 if(f.st!='att')f.fo=0;else if(f.hit&&!f.buf&&!f.fo){f.fo=1;const n=FOLGE[s][f.cn];if(n&&Math.random()<c.sk*S.se*1.3)f.buf={k:n[0],t:.3,d:dir(n[1],tw)}}
 // nach einer Parade sofort kontern
 if(f.kon>0&&!f.busy&&!f.buf)f.buf={k:'p',t:.3,d:dir(Math.random()<.5?'u':'m',tw)};
 if(f.th>0)return;f.th=c.re*rnd(.6,1.5)*(s=='konter'?1.2:1);const r=Math.random(),i={x:0,y:0},mude=(f.sta??100)<(s=='wild'?10:24);
 if(e.rag||e.st=='getup')i.x=d<1.7?-tw:0;
 // Gegner wackelt: nachsetzen
 else if(e.wob>0&&d<2.4){if(d>1.15)i.x=tw;if(Math.random()<.4+c.sk*.5){const k=Math.random()<(d>1.25?.8:S.kick);f.buf={k:k?'k':'p',t:.3,d:dir(wahl(k?S.K:S.P),tw)}}}
 // erschöpft: Abstand halten und Luft holen
 else if(mude)i.x=d<2.2?-tw:0;
 else if(d>S.ab+.45){i.x=tw;if(d>2.3&&r<.15)f.dash=tw}
 else{const pun=e.st=='att'&&e.t>e.clip.hit+.05,ag=Math.min(.95,c.ag*S.ag);
  if(r<ag||pun&&Math.random()<c.sk*(s=='konter'?1.4:1)){const k=Math.random()<(d>1.25?.85:S.kick*(.6+(c.kick??.35)));f.buf={k:k?'k':'p',t:.25,d:dir(wahl(k?S.K:S.P),tw)};if(d>1.25)i.x=tw}
  else if(r<ag+.18)i.x=-tw;else if(d>S.ab+.1)i.x=tw;else if(s=='kicker'&&d<S.ab-.3)i.x=-tw}
 f.in=i}
export{ai};
