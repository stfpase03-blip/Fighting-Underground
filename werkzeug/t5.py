from play import go
st=[]
for k,d in(('p','{x:1,y:0}'),('k','{x:0,y:1}'),('k','{x:1,y:0}')):
    st+=[(f"fight();for(let i=0;i<110;i++)update(1/60);P2.o.ai.re=99;P2.th=99;P2.in={{x:0,y:0}};P2.ab=false;P2.hp=3;P1.x=-.6;P2.x=.6;P1.buf={{k:'{k}',t:.3,d:{d}}};let n=0;while(G.mode!='ko'&&n++<90)update(1/60);while(G.stop>0)update(1/60);0",0)]+[('',.35),('',.5),('',.6),('',.5),('',.6),('',.8),('',1)]
go(st,'t5.png',size=(760,400),cols=4,scale=.6)
