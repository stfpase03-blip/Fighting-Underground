from play import go
a="fight();for(let i=0;i<150;i++)update(1/60);P2.o.ai.re=99;P2.th=99;P2.o.ai.bl=0;P2.in={x:0,y:0};P2.ab=false;P1.x=-.6;P2.x=.6;P1.buf={k:'p',t:.3,d:{x:1,y:0}};let n=0;while(!P1.hit&&n++<90)update(1/60);while(G.stop>0)update(1/60);0"
go([('',1),(a,.05),("P1.buf={k:'k',t:.6,d:{x:0,y:1}};P1.hit=false;n=0;while(!(P1.cn=='high'&&P1.hit)&&n++<120)update(1/60);while(G.stop>0)update(1/60);0",0.05)],'t6.png',size=(1200,560),cols=1,scale=1)
go([('',1),(a,.05),("document.getElementById('pz').click();document.getElementById('hm').click();document.getElementById('bw').click();0",.5)],'t7.png',size=(390,760),cols=3,scale=1)
