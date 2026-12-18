# Szenen schrittweise rechnen und nur einzelne Bilder zeichnen
import sys,json,base64,cv2,numpy as np
from playwright.sync_api import sync_playwright
def go(steps,out,size=(844,390),cols=4,scale=.6):
    """steps: Liste (js vorher, Sekunden bis Bild)"""
    ims=[];lg=[]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page(viewport=dict(width=size[0],height=size[1]))
        g.on('console',lambda m:lg.append(m.text[:500]) if 'GPU stall' not in m.text else 0);g.on('pageerror',lambda e:lg.append('ERR '+str(e)[:900]));g.add_init_script('window.TEST=1');g.goto('http://localhost:8123/index.html')
        try: g.wait_for_function('window.READY',timeout=60000)
        except Exception as e: print(lg);raise
        for js,t in steps:
            r=g.evaluate('([js,t])=>{const r=js?(0,eval)(js):0;for(let i=0;i<Math.round(t*60);i++)update(1/60);render();return r}',[js,t])
            if r is not None and r!=0 and not isinstance(r,(dict,)) : print(js[:40],'=>',r)
            ims.append(cv2.imdecode(np.frombuffer(g.screenshot(type='jpeg',quality=90),np.uint8),1))
        b.close()
    for l in dict.fromkeys(lg): print('LOG',l)
    if scale!=1: ims=[cv2.resize(i,None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA) for i in ims]
    while len(ims)%cols: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(out,np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]))
