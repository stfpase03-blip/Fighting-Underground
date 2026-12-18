from play import go
# 4 Minuten Kampf KI gegen KI: auf Fehler, Ausreisser und Dauer pruefen
js="""(()=>{let bad=0,kos=0,dn=0,mx=0,hits=0;const jmp=[];fight();for(const i of[0,1]);let lm='';const Y={},K={};let prev=null;for(let i=0;i<60*240;i++){if(G.mode=='end'){kos++;fight()}
 if(G.mode=='fight'){const c=P1;if(!P1.buf&&Math.random()<.035){P1.buf={k:Math.random()<.6?'p':'k',t:.3,d:{x:[-1,0,0,1][Math.random()*4|0],y:[-1,0,0,0,1][Math.random()*5|0]}}}touchIn({x:Math.abs(P1.x-P2.x)>1.3?P1.dir:(Math.random()<.1?-P1.dir:0),y:0})}
 const wasRag=[!!P1.rag,!!P2.rag];update(1/60);if(G.mode!=lm){if(G.mode=='ko')kos++;lm=G.mode;prev=null}
 const all=[...P1.pos,...P2.pos].map(p=>p.clone());for(const p of all){if(!isFinite(p.x+p.y+p.z))bad++;}for(let k=0;k<44;k++){const p=all[k],f=k<22?P1:P2;if(p.y<-.06){mx=Math.max(mx,-p.y);const s='Y '+(k%22)+' '+f.st+' '+f.cn+' rag'+!!f.rag;Y[s]=Math.max(Y[s]||0,+(-p.y).toFixed(2))}}
 if(prev)for(let k=0;k<44;k++){const d=prev[k].distanceTo(all[k]);if(d>.42)K[(k%22)+(k<22?P1:P2).st]=(K[(k%22)+(k<22?P1:P2).st]||0)+1,jmp.push((k<22?'P1 ':'P2 ')+(k%22)+' '+(k<22?P1:P2).st+' '+(k<22?P1:P2).cn+' '+d.toFixed(2))}prev=all;
 if(P2.rag&&!wasRag[1]||P1.rag&&!wasRag[0])dn++}
 return JSON.stringify({bad,kos,dn,mx,jumps:jmp.length,j:jmp.slice(0,5),Y,K})})()"""
go([(js,0)],'r.png',cols=1)
