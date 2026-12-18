import sys,json,asyncio,subprocess,time
from playwright.sync_api import sync_playwright
def run(url,js,out,size=(1400,900),wait='window.READY',after=0,log=True):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page(viewport=dict(width=size[0],height=size[1]))
        if log: g.on('console',lambda m:print('LOG',m.text[:600]));g.on('pageerror',lambda e:print('ERR',str(e)[:800]))
        g.goto(url);g.wait_for_function(wait,timeout=90000);r=g.evaluate(js);time.sleep(after)
        e=g.query_selector('#c');s=e.bounding_box();g.set_viewport_size(dict(width=int(max(size[0],s['width'])),height=int(max(size[1],s['height']))));g.screenshot(path=out);b.close();return r
if __name__=='__main__': run(sys.argv[1],sys.argv[2],sys.argv[3])
