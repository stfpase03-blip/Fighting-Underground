# Saubere Hautbilder fuer den Editor (ohne aufgemalte Bandagen): Mann glatt, Mann mit Stoppeln, Mann mit Bart, Frau
# Dazu mehr Augenfarben. Aufruf: BF_MPFB=... BF_MH=<Ordner mit makehuman_system_assets/ und skins02/> python3 haut.py
import os,shutil,tempfile
from tex import *
import build as B_,tex as T_
ZIEL=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','a')+'/'
tmp=tempfile.mkdtemp()+'/';B_.OUT=tmp;T_.OUT=tmp
HAUT={'mann0':dict(skin=SY+'skins/young_caucasian_male2/young_lightskinned_male_diffuse2.png',ns=1.15,hc=[40,29,22],beard=0,tint=[.93,.96,1.0],gam=1.08),
 'mann1':dict(skin=SY+'skins/young_caucasian_male2/young_lightskinned_male_diffuse2.png',ns=1.15,hc=[16,12,10],beard=.5,tint=[.93,.96,1.0],gam=1.08),
 'mann2':dict(skin=SY+'skins/young_caucasian_male2/young_lightskinned_male_diffuse2.png',ns=1.15,hc=[10,8,7],beard=.95,tint=[.93,.96,1.0],gam=1.08),
 'frau':dict(skin=SY+'skins/young_caucasian_female/young_lightskinned_female_diffuse.png',ns=.8,hc=[40,29,22],beard=0,tint=[.95,.97,1.0],gam=1.05)}
if __name__=='__main__':
    v,J,m=char('ben',CH['ben'])
    mo=tgt('expression/units/caucasian/mouth-open');hy=J[BN.index('head')][1];I=np.arange(13380);I=I[(v[I,1]>hy-.9)&(np.abs(v[I,0])<.08)];zf=v[I,2].max();I=I[v[I,2]>zf-.55]
    up=[v[i,1] for i in I if mo[i,1]<-.12];mouth=max(up)*.1
    for k,o in HAUT.items():
        o['mouth']=mouth;textures(k,o,v,J,m)
        for e in('_d.jpg','_n.jpg','_r.jpg'): shutil.copy(tmp+k+e,ZIEL+k+e)
    for a,b in(('eye3','green_eye'),('eye4','grey_eye'),('eye5','lightblue_eye'),('eye6','brownlight_eye')):
        alpha(a+'.png',SY+f'eyes/materials/{b}.png',512);shutil.copy(tmp+a+'.png',ZIEL+a+'.png')
