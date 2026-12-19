// Gegner-KI
import{AKRO,rnd}from'./kern.js';import{E}from'./einst.js';
// Schwierigkeit aus den Einstellungen: 0 leicht, 1 normal, 2 schwer
const DF=[{re:1.4,ag:.75,bl:.6,sk:.6},{re:1,ag:1,bl:1,sk:1},{re:.75,ag:1.15,bl:1.25,sk:1.25}];
const stark=a=>{const d=DF[E.diff]||DF[1];return{...a,re:a.re*d.re,ag:Math.min(.95,a.ag*d.ag),bl:Math.min(.92,a.bl*d.bl),sk:Math.min(.95,a.sk*d.sk)}};import{A}from'./technik.js';
function ai(f,e,dt){const c=stark(f.o.ai),d=Math.abs(e.x-f.x),tw=f.dir;f.th=(f.th||0)-dt;if(f.rag)return;
 if(f.wait){f.buf=null;f.in={x:d<1.6?-tw:d>2.2?tw:0,y:0};return}
 if(e.st=='att'&&e.t<.12&&e.cn+e.ser!=f.seen){f.seen=e.cn+e.ser;f.ab=Math.random()<c.bl;if(!f.busy){if(AKRO&&A[e.cn].z=='leg'&&Math.random()<c.sk*.55)f.ak={k:'sprung',d:0,t:.2};else if(A[e.cn].hv&&Math.random()<c.sk*.2)AKRO&&Math.random()<.4?f.ak={k:'rolle',d:-tw,t:.2}:f.dash=-tw}}
 if(f.st=='att'&&f.hit&&A[f.cn].nx&&!f.buf&&Math.random()<c.sk*dt*13)f.buf={k:'p',t:.3,d:{x:0,y:0}};
 if(f.th>0)return;f.th=c.re*rnd(.6,1.5);const r=Math.random(),i={x:0,y:0};
 if(e.rag||e.st=='getup')i.x=d<1.7?-tw:0;
 else if(d>1.5){i.x=tw;if(d>2.3&&r<.15)f.dash=tw}
 else{const pun=e.st=='att'&&e.t>e.clip.hit+.05;if(r<c.ag||pun&&Math.random()<c.sk){const k=d>1.2||Math.random()<c.kick,q=Math.random();let D;if(k)D=d<.9?{x:Math.random()<.4?tw:0,y:-1}:q<.34?{x:0,y:0}:q<.54?{x:tw,y:0}:q<.7?{x:0,y:1}:q<.88?{x:0,y:-1}:{x:-tw,y:0};else D=q<.58?{x:0,y:0}:q<.7?{x:0,y:1}:q<.82?{x:tw,y:0}:q<.92?{x:0,y:-1}:{x:-tw,y:0};f.buf={k:k?'k':'p',t:.25,d:D};if(d>1.25)i.x=tw}else if(r<c.ag+.18){i.x=-tw;if(Math.random()<.08)f.ak={k:'rolle',d:-tw,t:.2}}else if(d>1.15)i.x=tw}
 f.in=i}
export{ai};
