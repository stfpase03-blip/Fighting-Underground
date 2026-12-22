// Kamera folgt dem Kampf
import*as ED from'./editor.js';import{cam,cv}from'./bild.js';import{G,W,clamp,cs}from'./kern.js';import{MZ}from'./massaker.js';import{sw}from'./zeigen.js';import{E}from'./einst.js';
function camera(dt){const a=cv.width/cv.height,x1=W.P1.rag?W.P1.pos[0].x:W.P1.hip.x,x2=W.P2.rag?W.P2.pos[0].x:W.P2.hip.x,s=Math.abs(x1-x2),tf=Math.tan(cam.fov*Math.PI/360);let h,y=1.0,x=(x1+x2)/2,yaw=0,cy=1.28;
 if(a>1)h=Math.max(2.3,(s+2)/a);else{h=Math.max((s+1.15)/a,2.6);y=1-(h-2.2)*.17}
 if(!W.weg&&!W.P1.rag&&!W.P2.rag){const t=Math.max(W.P1.head.y,W.P2.head.y)+.42;if(a>1&&t>y+h/2)h=(t-y)*2}
 if(MZ.on){x=W.P1.rag?W.P1.pos[0].x:W.P1.hip.x;h=a>1?2.7:Math.max(5.4/a,2.6);y=a>1?1.0:1-(h-2.2)*.17;cy=1.28}
 // Story-Weg: unterwegs ein Stück voraus schauen, im Kampf beide ins Bild
 if(W.weg){const q=W.weg.akt&&W.weg.tg,p=x1;if(q){const e=q.rag?q.pos[0].x:q.hip.x,u=Math.abs(p-e);x=(p+e)/2;h=a>1?Math.max(2.4,(u+2)/a):Math.max((u+1.15)/a,2.6)}else{x=p+.7*W.P1.dir;h=a>1?2.7:Math.max(5.4/a,2.6)}y=a>1?1.05:1-(h-2.2)*.17;cy=1.28}
 if(G.mode=='menu'){h=a>1?2.35:4.1;y=a>1?1.0:.55;yaw=Math.sin(W.time*.16)*.2+.1;x=a>1?-1.05:0;cy=1.2+Math.sin(W.time*.23)*.05}
 // Editor: Bereich (ganz, Gesicht, Oberkörper, Beine) weich anfahren; Finger zoomen (ed.zoom) und schieben (ed.dy)
 if(G.mode=='edit'){const e=ED.ed,hy=W.P1.head.y,F={ganz:[2.15,1.0],gesicht:[.62,hy+.02],oben:[1.1,hy-.4],beine:[1.3,.6]}[e.fokus]||[2.15,1],zf=1-.6*(e.zoom||0);yaw=0;
  if(a>1){h=F[0]*zf;y=F[1]+(e.dy||0)*h;x=h*a*.21;cy=1+h*.05}else{h=F[0]*1.45*zf;y=F[1]-h*.24+(e.dy||0)*h;x=0;cy=1.02}}
 if(G.mode=='show'){yaw=sw.yaw;y-=a>1?.16:.15;h*=1.1}
 if(G.mode=='ko'){h=a>1?Math.max(2.25,(s+1.5)/a):h;cy=1;yaw=G.win===W.P1?-.3:.3;y*=.97}
 const D=h/2/tf,k=dt?1-Math.exp(-(G.mode=='ko'?2.4:5)*dt):1;cs.x+=(clamp(x,W.weg?-1.2:MZ.on?-6.5:-3.3,W.weg?38:MZ.on?6.5:3.3)-cs.x)*k;cs.y+=(y-cs.y)*k;cs.d+=(D-cs.d)*k;cs.yaw+=(yaw-cs.yaw)*(dt?1-Math.exp(-3*dt):1);cs.cy+=(cy-cs.cy)*k;cs.sh*=Math.exp(-9*dt);
 const j=cs.sh*.035*(E.shake?1:0),t=W.time;cam.aspect=a;cam.position.set(cs.x+Math.sin(cs.yaw)*cs.d+Math.sin(t*71)*j+Math.sin(t*.7)*.018,cs.cy+(cs.y-1)+Math.sin(t*83)*j+Math.sin(t*.9)*.012,Math.cos(cs.yaw)*cs.d);cam.lookAt(cs.x+Math.sin(t*67)*j,cs.y,0);cam.updateProjectionMatrix()}
// ist der Kämpfer (ungefähr) zu sehen? Was außerhalb ist, wird nicht gezeichnet
const imBild=f=>Math.abs((f.rag?f.pos[0].x:f.hip.x)-cs.x)<cs.d*Math.tan(cam.fov*Math.PI/360)*cam.aspect+1.1;
export{camera,imBild};
