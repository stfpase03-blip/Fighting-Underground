from play import go
import sys
hitw="let n=0;while((P1.st!='att'||P1.t<P1.clip.hit+.015)&&n++<400)update(1/60);n=0;while(G.stop>0&&n++<99)update(1/60);0"
st=[("fight();for(let i=0;i<90;i++)update(1/60);P2.o.ai.re=9;P2.th=9;P1.x=-.6;P2.x=.6;P2.hp=8;touchIn({x:1,y:0});P2.ab=false;press('p');"+hitw,0)]
st+=[('touchIn({x:0,y:0});0',.5),('',.7),('',.7),('',.5),('',.5),('',.8),('',1.2)]
st+=[("fight();for(let i=0;i<90;i++)update(1/60);P2.o.ai.re=9;P2.th=9;P1.x=-.6;P2.x=.6;A.upper.kd=1;touchIn({x:0,y:1});P2.ab=false;press('p');"+hitw,0)]
st+=[('touchIn({x:0,y:0});0',.15),('',.15),('',.2),('',.3),('',.4),('',.3),('',.2),('',.25),('',.25),('',.25),('',.4)]
st+=[("fight();for(let i=0;i<90;i++)update(1/60);P2.th=9;P1.x=-.6;P2.x=.6;touchIn({x:0,y:0});P2.ab=true;press('p');"+hitw,0),('',.06),('',.1),('',.3)]
go(st,sys.argv[1],size=(760,400),cols=4,scale=.6)
