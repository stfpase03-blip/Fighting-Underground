// Tattoos: eigene Motive (im Browser gezeichnet) werden auf die Haut gemalt, genau wie die Wunden in einer eigenen Bildschicht
import * as T from '../lib/three.module.js';import{blank}from'./figur.js';
const INK='#11161d',RED='#9c1b17',GRN='#2f5a33',BLU='#1f3a6a',ORG='#c8561c',GLD='#b8862b',HELL='#efe2c8';
const star=(g,cx,cy,r1,r2,n,rot=-Math.PI/2)=>{g.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=rot+i*Math.PI/n;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath()};
// Motive: Zeichnen auf 256x256, durchsichtiger Grund. band = rundherum (Armband). Reihenfolge nie ändern (gespeicherte Kämpfer merken sich die Nummer)
export const TATS=[
 {n:'Stern',d:g=>{star(g,128,132,112,46,5);g.fillStyle=INK;g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.fillStyle='#0000';for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5,b=a+Math.PI/5;g.beginPath();g.moveTo(128,132);g.lineTo(128+Math.cos(a)*112,132+Math.sin(a)*112);g.lineTo(128+Math.cos(b)*46,132+Math.sin(b)*46);g.closePath();g.fillStyle=RED;g.fill()}}},
 {n:'Anker',d:g=>{g.strokeStyle=INK;g.lineWidth=16;g.lineCap='round';g.beginPath();g.arc(128,40,18,0,7);g.stroke();g.beginPath();g.moveTo(128,58);g.lineTo(128,220);g.moveTo(84,86);g.lineTo(172,86);g.stroke();g.beginPath();g.arc(128,150,72,.25,Math.PI-.25);g.stroke();
  for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*70,170);g.lineTo(128+s*82,146);g.lineTo(128+s*52,158);g.fillStyle=INK;g.fill();g.stroke()}g.lineWidth=5;g.beginPath();for(let t=0;t<1;t+=.02)g.lineTo(128+Math.sin(t*18)*22,70+t*140);g.stroke()}},
 {n:'Rose',d:g=>{g.fillStyle=GRN;for(const[x,y,a]of[[70,190,-.6],[186,186,.6]]){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,46,20,0,0,7);g.fill();g.restore()}
  g.fillStyle=RED;g.beginPath();g.arc(128,118,78,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=6;for(let i=0;i<5;i++){g.beginPath();g.arc(128+Math.cos(i*1.3)*8,118+Math.sin(i*1.3)*8,70-i*14,i*1.2,i*1.2+4.2);g.stroke()}g.beginPath();g.arc(128,118,78,0,7);g.stroke()}},
 {n:'Totenkopf',d:g=>{g.fillStyle=INK;g.beginPath();g.ellipse(128,108,82,86,0,0,7);g.fill();g.fillRect(84,160,88,58);g.fillStyle='#0000';g.globalCompositeOperation='destination-out';
  g.beginPath();g.ellipse(96,116,24,28,0,0,7);g.ellipse(160,116,24,28,0,0,7);g.fill();g.beginPath();g.moveTo(128,140);g.lineTo(114,170);g.lineTo(142,170);g.fill();for(let i=0;i<5;i++)g.fillRect(92+i*16,196,8,24);g.globalCompositeOperation='source-over'}},
 {n:'Herz',d:g=>{g.fillStyle=RED;g.beginPath();g.moveTo(128,214);g.bezierCurveTo(10,130,40,30,128,80);g.bezierCurveTo(216,30,246,130,128,214);g.fill();g.lineWidth=8;g.strokeStyle=INK;g.stroke();
  g.fillStyle='#efe2c8';g.fillRect(24,112,208,46);g.strokeRect(24,112,208,46);g.fillStyle=INK;g.font='italic bold 38px Georgia,serif';g.textAlign='center';g.fillText('Mama',128,148)}},
 {n:'Schrift',d:g=>{g.fillStyle=INK;g.font='italic bold 64px Georgia,serif';g.textAlign='center';g.fillText('Familie',128,150);g.fillRect(40,166,176,5)}},
 {n:'Mandala',d:g=>{g.strokeStyle=INK;g.lineWidth=5;for(const r of[22,50,80,112]){g.beginPath();g.arc(128,128,r,0,7);g.stroke()}for(let i=0;i<16;i++){const a=i*Math.PI/8;g.beginPath();g.ellipse(128+Math.cos(a)*96,128+Math.sin(a)*96,16,8,a,0,7);g.stroke();g.beginPath();g.moveTo(128+Math.cos(a)*22,128+Math.sin(a)*22);g.lineTo(128+Math.cos(a)*80,128+Math.sin(a)*80);g.stroke()}g.fillStyle=INK;g.beginPath();g.arc(128,128,12,0,7);g.fill()}},
 {n:'Flammen',d:g=>{g.fillStyle=INK;for(let i=0;i<7;i++){const x=24+i*35,hh=120+Math.sin(i*1.7)*50;g.beginPath();g.moveTo(x-22,236);g.quadraticCurveTo(x-30,236-hh*.5,x+6,236-hh);g.quadraticCurveTo(x-4,236-hh*.45,x+24,236);g.fill()}}},
 {n:'Tribal-Band',band:1,d:g=>{g.fillStyle=INK;g.fillRect(0,96,256,14);g.fillRect(0,150,256,14);for(let i=0;i<4;i++){const x=i*64;g.beginPath();g.moveTo(x,110);g.quadraticCurveTo(x+40,112,x+62,60);g.quadraticCurveTo(x+40,130,x+6,150);g.quadraticCurveTo(x+40,150,x+62,200);g.quadraticCurveTo(x+30,150,x,150);g.fill()}}},
 {n:'Stacheldraht',band:1,d:g=>{g.strokeStyle=INK;g.lineWidth=7;for(const o of[0,Math.PI]){g.beginPath();for(let x=0;x<=256;x+=4)g.lineTo(x,128+Math.sin(x/256*Math.PI*6+o)*16);g.stroke()}for(let i=0;i<6;i++){const x=21+i*42.6;g.beginPath();g.moveTo(x-12,110);g.lineTo(x+12,146);g.moveTo(x+12,110);g.lineTo(x-12,146);g.stroke()}}},
 {n:'Schwalbe',d:g=>{g.fillStyle=BLU;g.beginPath();g.moveTo(40,90);g.quadraticCurveTo(110,96,128,126);g.quadraticCurveTo(160,80,236,70);g.quadraticCurveTo(170,120,160,150);g.lineTo(210,220);g.lineTo(140,170);g.lineTo(96,214);g.lineTo(112,150);g.quadraticCurveTo(80,120,40,90);g.fill();g.strokeStyle=INK;g.lineWidth=6;g.stroke();g.fillStyle=RED;g.beginPath();g.arc(124,140,12,0,7);g.fill()}},
 {n:'Dolch',d:g=>{g.fillStyle=INK;g.beginPath();g.moveTo(128,250);g.lineTo(108,110);g.lineTo(148,110);g.closePath();g.fill();g.fillRect(70,96,116,16);g.fillRect(118,28,20,70);g.beginPath();g.arc(128,24,14,0,7);g.fill();g.strokeStyle='#efe2c8';g.lineWidth=3;g.beginPath();g.moveTo(128,120);g.lineTo(128,230);g.stroke()}},
 {n:'Welle',d:g=>{g.strokeStyle=BLU;g.lineWidth=9;for(let k=0;k<4;k++){g.beginPath();for(let x=0;x<=256;x+=4){const y=70+k*42+Math.sin(x/40+k)*14;g.lineTo(x,y)}g.stroke()}g.fillStyle=INK;g.beginPath();g.arc(196,54,28,0,7);g.fill()}},
 {n:'Kompass',d:g=>{g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.arc(128,128,96,0,7);g.stroke();star(g,128,128,118,22,4);g.fillStyle=INK;g.fill();star(g,128,128,70,16,4,-Math.PI/4);g.fillStyle=RED;g.fill()}},
 {n:'XIII',d:g=>{g.fillStyle=INK;g.font='bold 104px Georgia,serif';g.textAlign='center';g.fillText('XIII',128,166)}},
 // Kampfnarben: helle, wulstige Linien mit Stichspuren (kein Tattoo, sieht verheilt aus)
 {n:'Kampfnarben',d:g=>{g.lineCap='round';for(const[x0,y0,x1,y1,w]of[[40,60,200,120,14],[70,170,190,210,10],[150,30,120,110,8]]){g.strokeStyle='rgba(205,140,130,.9)';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+10,(y0+y1)/2-12,x1,y1);g.stroke();
  g.strokeStyle='rgba(240,200,190,.8)';g.lineWidth=w*.35;g.stroke();g.strokeStyle='rgba(170,100,95,.8)';g.lineWidth=3;for(let t=.1;t<.95;t+=.12){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,dx=-(y1-y0),dy=x1-x0,l=Math.hypot(dx,dy);g.beginPath();g.moveTo(x-dx/l*w*.9,y-dy/l*w*.9);g.lineTo(x+dx/l*w*.9,y+dy/l*w*.9);g.stroke()}}}},
 // ab hier: große Motive (Runde 3 des Editors)
 {n:'Drache',d:g=>{const P=[];for(let t=0;t<=1.0001;t+=.025)P.push([28+t*170+Math.sin(t*9)*12,226-t*140+Math.sin(t*7.5)*34]);const W=i=>5+26*Math.sin(Math.min(1,i/P.length*1.15)*Math.PI*.55);g.lineCap='round';
  for(const[c,f]of[[INK,0],[GRN,.5]])for(let i=1;i<P.length;i++){g.strokeStyle=c;g.lineWidth=W(i)*(f||1)+(f?0:4);g.beginPath();g.moveTo(...P[i-1]);g.lineTo(...P[i]);g.stroke()}
  g.strokeStyle=INK;g.lineWidth=2;for(let i=3;i<P.length-2;i+=2){const[x,y]=P[i];g.beginPath();g.arc(x,y,W(i)*.3,.2,Math.PI-.2);g.stroke()}
  for(let i=4;i<P.length-3;i+=3){const[x0,y0]=P[i-1],[x1,y1]=P[i+1],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=W(i)/2+1,[x,y]=P[i];g.fillStyle=RED;g.beginPath();g.moveTo(x+nx*w-dx*.4,y+ny*w-dy*.4);g.lineTo(x+nx*(w+13)+dx*.3,y+ny*(w+13)+dy*.3);g.lineTo(x+nx*w+dx*.4,y+ny*w+dy*.4);g.fill()}
  for(const i of[12,26]){const[x,y]=P[i];g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y+22);g.lineTo(x+20,y+26);g.moveTo(x+10,y+22);g.lineTo(x+8,y+32);g.stroke()}
  const[hx,hy]=P[P.length-1];g.save();g.translate(hx,hy);g.rotate(-.35);g.fillStyle=INK;g.beginPath();g.moveTo(-16,-16);g.quadraticCurveTo(22,-28,46,-8);g.lineTo(30,0);g.lineTo(48,8);g.quadraticCurveTo(12,24,-16,16);g.closePath();g.fill();
  g.fillStyle=RED;g.beginPath();g.arc(10,-9,4.5,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(-4,-17);g.quadraticCurveTo(-18,-40,-36,-44);g.moveTo(6,-20);g.quadraticCurveTo(0,-38,-10,-50);g.stroke();
  g.lineWidth=2;g.beginPath();g.moveTo(42,8);g.bezierCurveTo(60,18,46,38,64,46);g.moveTo(40,-6);g.bezierCurveTo(58,-20,52,-34,62,-44);g.stroke();g.fillStyle=HELL;for(let k=0;k<3;k++){g.beginPath();g.moveTo(30+k*5,1);g.lineTo(32+k*5,7);g.lineTo(34+k*5,1);g.fill()}g.restore()}},
 {n:'Oni-Maske',d:g=>{g.lineJoin='round';g.fillStyle=RED;g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.moveTo(128,44);g.bezierCurveTo(212,44,226,122,200,180);g.quadraticCurveTo(170,236,128,240);g.quadraticCurveTo(86,236,56,180);g.bezierCurveTo(30,122,44,44,128,44);g.fill();g.stroke();
  for(const s of[-1,1]){g.fillStyle=HELL;g.beginPath();g.moveTo(128+s*48,62);g.quadraticCurveTo(128+s*100,34,128+s*98,6);g.quadraticCurveTo(128+s*80,38,128+s*28,54);g.closePath();g.fill();g.stroke()}
  g.fillStyle=INK;for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*10,106);g.lineTo(128+s*80,78);g.lineTo(128+s*82,98);g.lineTo(128+s*16,118);g.fill()}
  for(const s of[-1,1]){g.fillStyle=GLD;g.beginPath();g.ellipse(128+s*44,126,21,11,s*.25,0,7);g.fill();g.lineWidth=4;g.stroke();g.fillStyle=INK;g.beginPath();g.arc(128+s*44,126,5,0,7);g.fill()}
  g.lineWidth=4;g.beginPath();g.moveTo(128,128);g.quadraticCurveTo(114,160,110,166);g.quadraticCurveTo(128,174,146,166);g.quadraticCurveTo(142,160,128,128);g.stroke();
  g.fillStyle=INK;g.beginPath();g.moveTo(72,186);g.quadraticCurveTo(128,168,184,186);g.quadraticCurveTo(128,230,72,186);g.fill();g.fillStyle=HELL;
  for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*38,182);g.lineTo(128+s*30,208);g.lineTo(128+s*22,180);g.fill();g.beginPath();g.moveTo(128+s*44,202);g.lineTo(128+s*36,176);g.lineTo(128+s*28,200);g.fill()}
  g.strokeStyle=INK;g.lineWidth=3;for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*64,148);g.quadraticCurveTo(128+s*78,170,128+s*68,194);g.moveTo(128+s*30,70);g.quadraticCurveTo(128+s*40,84,128+s*56,84);g.stroke()}}},
 {n:'Koi',d:g=>{g.strokeStyle=BLU;g.lineWidth=5;for(let k=0;k<3;k++){g.beginPath();for(let x=0;x<=256;x+=6)g.lineTo(x,210+k*15+Math.sin(x/22+k*2)*6);g.stroke()}
  g.save();g.translate(128,120);g.rotate(-.6);g.strokeStyle=INK;g.lineJoin='round';g.fillStyle=ORG;g.lineWidth=4;g.beginPath();g.moveTo(-60,0);g.quadraticCurveTo(-96,-42,-122,-46);g.quadraticCurveTo(-98,0,-122,46);g.quadraticCurveTo(-96,42,-60,0);g.fill();g.stroke();
  g.lineWidth=2;for(const s of[-1,1])for(let k=1;k<4;k++){g.beginPath();g.moveTo(-66,0);g.quadraticCurveTo(-90,s*k*9,-112,s*k*13);g.stroke()}
  g.fillStyle=RED;for(const s of[-1,1]){g.beginPath();g.moveTo(38,s*30);g.quadraticCurveTo(28,s*62,6,s*64);g.quadraticCurveTo(18,s*42,18,s*32);g.fill();g.lineWidth=3;g.stroke()}
  g.fillStyle=ORG;g.lineWidth=5;g.beginPath();g.moveTo(-64,0);g.bezierCurveTo(-30,-46,60,-48,98,-8);g.quadraticCurveTo(106,0,98,8);g.bezierCurveTo(60,48,-30,46,-64,0);g.fill();g.stroke();
  g.fillStyle=HELL;g.beginPath();g.ellipse(22,-14,24,12,.2,0,7);g.ellipse(-30,10,14,8,-.3,0,7);g.fill();
  g.lineWidth=2;for(let x=-44;x<72;x+=12)for(let y=-26;y<=26;y+=11){if(Math.abs(y)>34-Math.abs(x-14)*.3)continue;g.beginPath();g.arc(x,y,6.5,-1.2,1.2);g.stroke()}
  g.fillStyle=INK;g.beginPath();g.arc(80,-9,4.5,0,7);g.fill();g.lineWidth=3;g.beginPath();g.moveTo(100,4);g.quadraticCurveTo(116,14,110,32);g.moveTo(100,-4);g.quadraticCurveTo(118,-12,114,-28);g.stroke();g.restore()}},
 {n:'Flügel',d:g=>{g.lineJoin='round';for(const s of[-1,1]){g.save();g.translate(128+s*8,74);g.scale(s,1);
   for(const[n,a0,a1,L0,L1,x0,y0]of[[9,-.5,1.15,120,70,4,10],[7,-.35,.95,80,50,8,8],[6,-.25,.7,48,30,10,6]])for(let i=0;i<n;i++){const t=i/(n-1),a=a0+(a1-a0)*t,L=L0+(L1-L0)*t;g.save();g.translate(x0+t*14,y0+t*20);g.rotate(a);g.beginPath();g.moveTo(0,-5);g.quadraticCurveTo(L*.55,-14,L,0);g.quadraticCurveTo(L*.55,9,0,5);g.closePath();g.fillStyle='rgba(17,22,29,.38)';g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke();g.beginPath();g.moveTo(4,0);g.lineTo(L*.9,0);g.lineWidth=1.2;g.stroke();g.restore()}
   g.restore()}g.fillStyle=INK;g.beginPath();g.ellipse(128,92,10,26,0,0,7);g.fill()}},
 {n:'Tribal',d:g=>{g.fillStyle=INK;for(const s of[-1,1]){g.save();g.translate(128,128);g.scale(s,1);g.beginPath();g.moveTo(5,-116);g.quadraticCurveTo(62,-64,30,-12);g.quadraticCurveTo(82,-32,120,-92);g.quadraticCurveTo(102,-12,42,14);g.quadraticCurveTo(102,30,122,102);g.quadraticCurveTo(72,52,22,42);g.quadraticCurveTo(42,82,6,122);g.quadraticCurveTo(16,62,4,22);g.quadraticCurveTo(22,-40,5,-116);g.fill();
  g.beginPath();g.moveTo(60,-40);g.quadraticCurveTo(84,-50,96,-70);g.quadraticCurveTo(90,-44,64,-34);g.fill();g.restore()}}},
 {n:'Runen',d:g=>{g.strokeStyle=INK;g.lineCap='square';g.lineWidth=6;g.beginPath();g.arc(128,128,114,0,7);g.stroke();g.beginPath();g.arc(128,128,72,0,7);g.stroke();
  const R=[[[0,-1,0,1],[0,-1,.6,-.4],[0,0,.6,.6]],[[0,-1,0,1],[0,-1,.7,-.2],[.7,-.2,.7,1]],[[-.5,-1,-.5,1],[.5,-1,.5,1],[-.5,-.4,.5,.4]],[[0,-1,0,1],[-.6,-.6,.6,.2]],[[-.5,1,0,-1],[0,-1,.5,1],[-.3,.3,.3,.3]],[[0,-1,0,1],[0,-.2,.6,-.7],[0,-.2,-.6,-.7]],[[-.5,-1,.5,1],[.5,-1,-.5,1]],[[0,-1,0,1],[0,-1,.6,-.5],[.6,-.5,0,0],[0,0,.6,1]],[[-.4,-1,-.4,1],[-.4,-1,.5,-.1],[.5,-.1,-.4,.6]],[[0,-1,0,1],[-.6,-.2,0,-.8],[.6,-.2,0,-.8]]];
  g.lineWidth=5;R.forEach((r,i)=>{const a=i/R.length*Math.PI*2-Math.PI/2;g.save();g.translate(128+Math.cos(a)*93,128+Math.sin(a)*93);g.rotate(a+Math.PI/2);g.beginPath();for(const[x0,y0,x1,y1]of r){g.moveTo(x0*9,y0*12);g.lineTo(x1*9,y1*12)}g.stroke();g.restore()});
  g.lineWidth=8;g.beginPath();g.moveTo(128,76);g.lineTo(162,118);g.lineTo(104,172);g.moveTo(128,76);g.lineTo(94,118);g.lineTo(152,172);g.stroke()}},
 {n:'Träne',d:g=>{g.fillStyle=INK;g.beginPath();g.moveTo(128,30);g.bezierCurveTo(140,86,192,128,192,170);g.arc(128,170,64,0,Math.PI);g.bezierCurveTo(64,128,116,86,128,30);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.ellipse(106,172,13,26,-.3,0,7);g.fill();g.globalCompositeOperation='source-over'}},
 {n:'Kriegslinien',d:g=>{g.fillStyle=INK;for(let i=0;i<3;i++){g.save();g.translate(128,64+i*50);g.rotate(-.12);g.beginPath();g.moveTo(-112,-8+i);g.lineTo(98,-14);g.lineTo(116,0);g.lineTo(98,14);g.lineTo(-112,8-i);g.closePath();g.fill();g.restore()}for(let i=0;i<5;i++){g.beginPath();g.arc(40+i*44,224,7,0,7);g.fill()}}},
 {n:'Spinnennetz',d:g=>{g.strokeStyle=INK;g.lineWidth=4;for(let i=0;i<10;i++){const a=i*Math.PI/5;g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.cos(a)*124,128+Math.sin(a)*124);g.stroke()}
  g.lineWidth=3;for(let r=20;r<125;r+=20){g.beginPath();for(let i=0;i<=10;i++){const a=i*Math.PI/5,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;if(!i)g.moveTo(x,y);else{const m=a-Math.PI/10,s=r*.8;g.quadraticCurveTo(128+Math.cos(m)*s,128+Math.sin(m)*s,x,y)}}g.stroke()}
  g.fillStyle=INK;g.beginPath();g.ellipse(178,78,9,13,.5,0,7);g.fill();g.beginPath();g.arc(171,90,6,0,7);g.fill();g.lineWidth=2;for(let k=0;k<4;k++)for(const s of[-1,1]){g.beginPath();g.moveTo(178,80);g.lineTo(178+s*18,70+k*7);g.lineTo(178+s*24,80+k*9);g.stroke()}}},
 {n:'Schlange',d:g=>{const P=[];for(let t=0;t<=1.0001;t+=.02)P.push([128+Math.sin(t*Math.PI*3)*70*(1-t*.35),238-t*186]);const W=i=>6+18*Math.sin(Math.min(1,i/P.length*1.2)*Math.PI*.9);g.lineCap='round';
  for(const[c,o]of[[INK,6],[GRN,-2]])for(let i=1;i<P.length;i++){g.strokeStyle=c;g.lineWidth=W(i)+o;g.beginPath();g.moveTo(...P[i-1]);g.lineTo(...P[i]);g.stroke()}
  g.strokeStyle=INK;g.lineWidth=2;for(let i=2;i<P.length-2;i+=2){const[x,y]=P[i];g.beginPath();g.moveTo(x-6,y+2);g.lineTo(x,y-4);g.lineTo(x+6,y+2);g.stroke()}
  const[hx,hy]=P[P.length-1];g.fillStyle=INK;g.beginPath();g.ellipse(hx,hy-6,16,22,0,0,7);g.fill();g.fillStyle=GLD;for(const s of[-1,1]){g.beginPath();g.ellipse(hx+s*7,hy-12,3,5,0,0,7);g.fill()}
  g.strokeStyle=RED;g.lineWidth=3;g.beginPath();g.moveTo(hx,hy-28);g.lineTo(hx,hy-40);g.lineTo(hx-6,hy-48);g.moveTo(hx,hy-40);g.lineTo(hx+6,hy-48);g.stroke()}},
 {n:'Kreuz',d:g=>{g.strokeStyle=INK;g.lineWidth=3;for(let i=0;i<24;i++){const a=i*Math.PI/12;g.beginPath();g.moveTo(128+Math.cos(a)*40,100+Math.sin(a)*40);g.lineTo(128+Math.cos(a)*(i%2?78:108),100+Math.sin(a)*(i%2?78:108));g.stroke()}
  g.fillStyle=INK;g.fillRect(112,18,32,226);g.fillRect(66,68,124,32);g.fillStyle=HELL;g.fillRect(123,28,10,206);g.fillRect(76,79,104,10)}},
 {n:'Krone',d:g=>{g.lineJoin='round';g.fillStyle=GLD;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(36,200);g.lineTo(26,84);g.lineTo(80,142);g.lineTo(128,60);g.lineTo(176,142);g.lineTo(230,84);g.lineTo(220,200);g.closePath();g.fill();g.stroke();
  g.fillStyle=INK;g.fillRect(32,196,192,28);for(const[x,y]of[[26,84],[128,60],[230,84]]){g.beginPath();g.arc(x,y,12,0,7);g.fill()}g.fillStyle=RED;for(const x of[80,128,176]){g.beginPath();g.arc(x,176,10,0,7);g.fill()}}},
 {n:'Ehre',d:g=>{g.fillStyle=INK;g.font='bold 84px UnifrakturMaguntia,"Old English Text MT",Georgia,serif';g.textAlign='center';g.fillText('Ehre',128,158);g.fillRect(34,174,188,4);g.beginPath();g.arc(128,196,6,0,7);g.fill()}},
 {n:'Narbe',d:g=>narbe(g,[[48,212,208,44,13]])}];
// Narben: helle, wulstige Linien mit Stichspuren
function narbe(g,L){g.lineCap='round';for(const[x0,y0,x1,y1,w]of L){g.strokeStyle='rgba(205,140,130,.9)';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+10,(y0+y1)/2-12,x1,y1);g.stroke();
 g.strokeStyle='rgba(240,200,190,.8)';g.lineWidth=w*.35;g.stroke();g.strokeStyle='rgba(170,100,95,.8)';g.lineWidth=3;for(let t=.1;t<.95;t+=.12){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,dx=-(y1-y0),dy=x1-x0,l=Math.hypot(dx,dy);g.beginPath();g.moveTo(x-dx/l*w*.9,y-dy/l*w*.9);g.lineTo(x+dx/l*w*.9,y+dy/l*w*.9);g.stroke()}}}

// Eigene Bilder (PNG/SVG) als Tattoo: Datei in assets/tattoos/ legen und hier eintragen, z. B.
//   {n:'Wolf',src:'assets/tattoos/wolf.svg'},  {n:'Armband',src:'assets/tattoos/band.png',band:1}
// Schwarz/farbig auf durchsichtigem Grund. Nur Bilder mit freier Lizenz nehmen und in LIZENZEN.txt eintragen
// (game-icons.net: CC BY 3.0, Urheber nennen; rawpixel: nur die als CC0/Public Domain markierten).
// Andere Server gehen nur, wenn sie CORS erlauben; am sichersten liegt die Datei im Spiel-Ordner.
export const TATTOO_LIBRARY=[];

// Alle Motive: eingebaute + Bibliothek (Bilder werden geladen, sobald der Atlas entsteht)
const GR=6,ZS=256;
export const MOTIVE=[...TATS,...TATTOO_LIBRARY.slice(0,GR*GR-TATS.length).map(e=>{const m={n:e.n,band:e.band?1:0,img:null,d:g=>{if(m.img)g.drawImage(m.img,8,8,240,240)}};m.src=e.src;return m})];
// Stellen am Körper: [Schlüssel, Name, Kamera-Blick]
export const ORTE=[['brust','Brust','oben'],['bauch','Bauch','oben'],['ruecken','Rücken','ruecken'],['kreuz','Unterer Rücken','ruecken'],['hals','Hals seitlich','gesicht'],['kehle','Kehle','gesicht'],['nacken','Nacken','ruecken'],['gesicht','Gesicht','gesicht'],
 ['schulterL','Schulter links','oben'],['schulterR','Schulter rechts','oben'],['oarmL','Oberarm links','oben'],['oarmR','Oberarm rechts','oben'],['uarmL','Unterarm links','oben'],['uarmR','Unterarm rechts','oben'],
 ['oschenkelL','Oberschenkel links','beine'],['oschenkelR','Oberschenkel rechts','beine'],['wadeL','Wade links','beine'],['wade','Wade rechts','beine']];
// Ebene: m Motiv, o Stelle, x/y Verschiebung (-1..1), s Größe, r Drehung (Grad), a Deckkraft
export const ebene=(m=16,o='brust')=>({m,o,x:0,y:0,s:1,r:0,a:1});
// alte Speicherform {stelle: motiv+1} -> Liste von Ebenen
export function liste(t){if(Array.isArray(t))return t;return Object.entries(t||{}).map(([o,v])=>({...ebene(v-1,o)}))}
// Gesichtsnarben (Editor "Gesicht"): fertige Ebenen mit dem Motiv "Narbe"
const NB=MOTIVE.findIndex(m=>m.n=='Narbe');
export const NARBEN=[['','Keine',[]],['braue','Augenbraue',[{o:'gesicht',x:-.5,y:.42,s:.3,r:-20,a:.9}]],['wange','Wange',[{o:'gesicht',x:.5,y:-.1,s:.42,r:30,a:.85}]],['lippe','Lippe',[{o:'gesicht',x:.18,y:-.58,s:.2,r:-75,a:.9}]],['kreuz','Nase quer',[{o:'gesicht',x:0,y:.1,s:.5,r:65,a:.8},{o:'gesicht',x:.05,y:.1,s:.45,r:-60,a:.7}]],['viele','Viele',[{o:'gesicht',x:-.5,y:.42,s:.3,r:-20,a:.9},{o:'gesicht',x:.5,y:-.1,s:.42,r:30,a:.85},{o:'gesicht',x:.18,y:-.58,s:.2,r:-75,a:.9}]]];
const narbenEbenen=k=>((NARBEN.find(n=>n[0]==k)||[])[2]||[]).map(e=>({...ebene(NB),...e}));

let ATL=null,ACV=null;
function slot(g,i){g.save();g.translate((i%GR)*ZS,(i/GR|0)*ZS);g.clearRect(0,0,ZS,ZS);g.beginPath();g.rect(2,2,ZS-4,ZS-4);g.clip();MOTIVE[i].d(g);g.restore()}
function atlas(){if(ATL)return ATL;const c=ACV=document.createElement('canvas');c.width=c.height=GR*ZS;const g=c.getContext('2d');MOTIVE.forEach((_,i)=>slot(g,i));ATL=new T.CanvasTexture(c);ATL.flipY=false;
 MOTIVE.forEach((m,i)=>{if(!m.src)return;const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{m.img=im;slot(g,i);ATL.needsUpdate=true;for(const f of warte)f()};im.src=m.src});return ATL}
const warte=new Set;export const beiBild=f=>warte.add(f);
// Vorschaubild für den Editor
export function bild(i,s=56){const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.scale(s/256,s/256);g.fillStyle='#d9b99a';g.fillRect(0,0,256,256);MOTIVE[i].d(g);return c}

// Projektion in die Hautkarte: eben (k=0) oder rund um ein Glied (k=1). uL = Lage (x, y, Größe, Drehung), uAl = Deckkraft
const PV=`uniform vec2 uOff;varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=vec4(uv*2.-1.+uOff,0.,1.);}`;
const PF=`precision highp float;uniform sampler2D uA;uniform int uK,uC,uBand;uniform vec3 uO,uN,uU,uX,uD;uniform vec4 uL;uniform float uW,uH,uT0,uT1,uL0,uS,uR,uAl;varying vec3 vP,vN;
void main(){vec3 q=vP-uO,n=normalize(vN);vec2 st;float ok;
 if(uK==0){st=vec2(dot(q,uX)/uW+.5,.5-dot(q,uU)/uH);ok=step(.3,dot(n,uN))*step(-.02,dot(q,uN));}
 else{float t=dot(q,uD)/uL0;vec3 r=q-uD*t*uL0;float a=atan(dot(r,cross(uD,uX)),dot(r,uX));st=vec2(uBand==1?fract(a/6.2832*2.):a/uS+.5,(uT1-t)/(uT1-uT0));ok=step(length(r),uR)*step(.2,dot(n,normalize(r)));}
 vec2 p=st-.5-vec2(uL.x,-uL.y)*.5;float cr=cos(uL.w),sr=sin(uL.w);p=mat2(cr,sr,-sr,cr)*p/uL.z;st=p+.5;if(uBand==1)st.x=fract(st.x);
 if(st.x<0.||st.x>1.||st.y<0.||st.y>1.||ok<.5)discard;
 vec2 c=vec2(float(uC%${GR}),float(uC/${GR}));vec4 s=texture2D(uA,(c+.008+st*.984)/${GR}.);float fd=1.-uAl;s.rgb=mix(s.rgb,vec3(.24,.31,.36),fd*.55);float al=s.a*uAl;gl_FragColor=vec4((1.-s.rgb)*al,al);}`;
let PM=null,CM=null,TMP=null;const QS=new T.Scene(),OC=new T.OrthographicCamera(-1,1,1,-1,0,1);
function mat(){if(PM)return PM;const v3=()=>({value:new T.Vector3()});PM=new T.ShaderMaterial({uniforms:{uA:{value:atlas()},uOff:{value:new T.Vector2()},uK:{value:0},uC:{value:0},uBand:{value:0},uO:v3(),uN:v3(),uU:v3(),uX:v3(),uD:v3(),uL:{value:new T.Vector4(0,0,1,0)},uW:{value:1},uH:{value:1},uT0:{value:0},uT1:{value:1},uL0:{value:1},uS:{value:1},uR:{value:.1},uAl:{value:1}},vertexShader:PV,fragmentShader:PF,side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.NoBlending});
 // Ebenen übereinander: Tinte deckt wie echte Farbe (vormultipliert, "über")
 CM=new T.ShaderMaterial({uniforms:{uM:{value:null}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D uM;varying vec2 vU;void main(){gl_FragColor=texture2D(uM,vU);}',depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),CM);q.frustumCulled=false;QS.add(q);return PM}
// Stelle -> Projektion aus den Gelenken (Ruhehaltung)
function ort(o,J){const V=(x,y,z)=>new T.Vector3(x,y,z),j=n=>J[n].clone(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),nX=V(-1,0,0),nZ=V(0,0,-1);
 const limb=(a,b,t0,t1,out,span,R)=>{const A=j(a),B=j(b),d=B.clone().sub(A),L=d.length();d.normalize();const e=out.clone().addScaledVector(d,-out.dot(d)).normalize();return{k:1,O:A,D:d,L,T0:t0,T1:t1,X:e,S:span,R}};
 const flach=(O,N,U,Xa,W,H)=>({k:0,O,N,U,X:Xa,W,H});
 switch(o){case'brust':return flach(j('spine_03').add(V(0,.11,0)),Z,Y,X,.25,.17);case'bauch':return flach(j('spine_01').add(V(0,.06,0)),Z,Y,X,.15,.17);
  case'ruecken':return flach(j('spine_03').add(V(0,.02,0)),nZ,Y,nX,.3,.3);case'kreuz':return flach(j('spine_01').add(V(0,.03,0)),nZ,Y,nX,.26,.14);
  case'hals':return flach(j('neck_01').add(V(0,.03,0)),X,Y,nZ,.07,.07);case'kehle':return flach(j('neck_01').add(V(0,.02,.02)),Z,Y,X,.08,.07);case'nacken':return flach(j('neck_01').add(V(0,.03,0)),nZ,Y,nX,.08,.08);
  case'gesicht':return flach(j('head').add(V(0,.035,0)),Z,Y,X,.13,.15);
  case'schulterL':return flach(j('upperarm_l').add(V(.01,.02,0)),X,Y,nZ,.13,.13);case'schulterR':return flach(j('upperarm_r').add(V(-.01,.02,0)),nX,Y,Z,.13,.13);
  case'oarmL':return limb('upperarm_l','lowerarm_l',.25,.72,X,1.6,.075);case'oarmR':return limb('upperarm_r','lowerarm_r',.25,.72,nX,1.6,.075);
  case'uarmL':return limb('lowerarm_l','hand_l',.15,.7,Z,1.5,.06);case'uarmR':return limb('lowerarm_r','hand_r',.15,.7,Z,1.5,.06);
  case'oschenkelL':return limb('thigh_l','calf_l',.15,.75,Z,1.5,.11);case'oschenkelR':return limb('thigh_r','calf_r',.15,.75,Z,1.5,.11);
  case'wadeL':return limb('calf_l','foot_l',.08,.55,nZ,1.7,.08);case'wade':return limb('calf_r','foot_r',.08,.55,nZ,1.7,.08)}}
// Alle Ebenen (und Gesichtsnarben) in die Tattoo-Schicht der Haut malen. Kostet einen Augenblick, darum nur beim Ändern
export function tattoos(R,fig,tat){const u=fig.skin.userData.u;if(!u.uTat)return;const L=[...liste(tat),...narbenEbenen(fig.d&&fig.d.narbe)].filter(e=>MOTIVE[e.m]);
 if(!L.length){u.uTat.value=blank;return}
 let rt=fig.tatRT;if(!rt)rt=fig.tatRT=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,generateMipmaps:false});u.uTat.value=rt.texture;
 if(!TMP)TMP=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,generateMipmaps:false});
 const body=fig.m.body,G=body.geometry,g=new T.BufferGeometry();g.setAttribute('position',G.attributes.position);g.setAttribute('normal',G.attributes.normal);g.setAttribute('uv',G.attributes.uv);g.setIndex(new T.BufferAttribute(fig.tAll||G.index.array,1));
 const m=mat(),me=new T.Mesh(g,m),sc=new T.Scene();me.frustumCulled=false;sc.add(me);const J=Object.fromEntries(fig.BN.map((b,i)=>[b,fig.J[i]]));
 const old=R.getRenderTarget(),ac=R.autoClear,cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.autoClear=false;R.setClearColor(0,0);R.setRenderTarget(rt);R.clear(true,false,false);
 for(const e of L){const p=ort(e.o,J),M=MOTIVE[e.m];if(!p)continue;const U=m.uniforms;U.uK.value=p.k;U.uC.value=e.m;U.uBand.value=M.band?1:0;U.uO.value.copy(p.O);U.uX.value.copy(p.X);
  U.uL.value.set(e.x||0,e.y||0,Math.max(.15,e.s||1),(e.r||0)*Math.PI/180);U.uAl.value=Math.min(1,Math.max(.1,e.a??1));
  if(p.k==0){U.uN.value.copy(p.N);U.uU.value.copy(p.U);U.uW.value=p.W;U.uH.value=p.H}else{U.uD.value.copy(p.D);U.uL0.value=p.L;U.uT0.value=p.T0;U.uT1.value=M.band?p.T0+(p.T1-p.T0)*.45:p.T1;U.uS.value=p.S;U.uR.value=p.R}
  // Ebene einzeln malen (Ränder 1 Pixel breiter gegen Nähte), dann über die bisherigen legen
  R.setRenderTarget(TMP);R.clear(true,false,false);for(const[x,y]of[[1,1],[-1,1],[1,-1],[-1,-1],[0,0]]){U.uOff.value.set(x/1024,y/1024);R.render(sc,OC)}
  CM.uniforms.uM.value=TMP.texture;R.setRenderTarget(rt);R.render(QS,OC)}
 R.setRenderTarget(old);R.autoClear=ac;R.setClearColor(cc,ca);g.dispose()}
