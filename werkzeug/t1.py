from play import go
import sys
ks=['jab','cross','hook','over','upper','bolo','low','kick','push','high','side','lowk']
st=[]
for i,k in enumerate(ks):
    st.append((f"if(G.mode!='show')document.getElementById('bw').click();sw.slow=0;sw.i={i};showRun();0",.26))
    st+= [("P1.clip?P1.clip.name+' t'+P1.t.toFixed(2)+' hit'+P1.hit+' d'+(P1.aim?P1.end(P1.limb()).distanceTo(P1.aim).toFixed(2):'-'):0",.0)] if 0 else []
    st.append((f"while(P1.st!='att'||P1.t<P1.clip.hit+.015)update(1/60);while(G.stop>0)update(1/60);P1.cn+' Treffer '+P1.hit+' Abstand '+(P1.aim?P1.end(P1.limb()).distanceTo(P1.aim).toFixed(2):'-')",0))
    st.append(('',.1));st.append(('',.25))
go([s for s in st],sys.argv[1],size=(700,420),cols=4,scale=.62)
