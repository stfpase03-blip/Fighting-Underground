// Bewegungen ansehen
import{cv}from'./bild.js';import{akro,doAtt,heal}from'./kampf.js';import{$,AKRO,G,W,clamp}from'./kern.js';import{menu}from'./menue.js';import{A}from'./technik.js';
// Bewegungen ansehen
const SH=[...Object.keys(A).filter(k=>AKRO||k!='feger').map(k=>[A[k].n,k]),...(AKRO?[['Sprung','sprung',4],['Rolle','rolle',4]]:[]),['Block','cross',2],['K.o.','hook',3]],sw={i:0,slow:1,w:0,go:0,yaw:0};
function showUI(){$('sl').innerHTML=SH.map((s,i)=>`<button data-i="${i}" aria-pressed="${i==sw.i}">${s[0]}</button>`).join('');$('sz').textContent=sw.slow?'Zeitlupe an':'Zeitlupe aus'}
function showRun(){const k=SH[sw.i],d=k[2]==4?1.6:A[k[1]].ft?1.28:['hook','upper','bolo'].includes(k[1])?.9:1.08;W.P1.reset(-d/2,1);W.P2.reset(d/2,-1);W.P2.ab=k[2]==2;W.P2.o.ai.x=0;if(k[2]==3)W.P2.hp=1;G.slow=sw.slow?.3:1;sw.w=.25;sw.go=0}
function stepShow(d){if(!sw.go){W.P2.ab=SH[sw.i][2]==2;if((sw.w-=d)<0){sw.go=1;if(SH[sw.i][2]==4)akro(W.P1,{k:SH[sw.i][1],d:SH[sw.i][1]=='rolle'?W.P1.dir:0});else doAtt(W.P1,SH[sw.i][1],.1);sw.w=SH[sw.i][2]==3?1.9:.35}}else if(W.P1.st=='idle'&&(W.P2.st=='idle'||W.P2.rag)&&(sw.w-=d)<0)showRun()}
$('bw').onclick=()=>{heal();G.mode='show';sw.yaw=0;W.P2.f.root.visible=true;$('menu').hidden=true;$('shw').hidden=false;showUI();showRun()};
$('sl').onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;sw.i=+i;for(const b of $('sl').children)b.setAttribute('aria-pressed',b.dataset.i==i);showRun()};
$('sz').onclick=()=>{sw.slow^=1;showUI();G.slow=sw.slow?.3:1};$('sx').onclick=menu;
{let px=null;cv.addEventListener('pointerdown',e=>{if(G.mode=='show')px=e.clientX});addEventListener('pointermove',e=>{if(px!==null){sw.yaw=clamp(sw.yaw-(e.clientX-px)*.008,-1.2,1.2);px=e.clientX}});addEventListener('pointerup',()=>px=null)}
export{SH,showRun,showUI,stepShow,sw};
