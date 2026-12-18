// Figuren: laedt Koerper, Haut, Haare und Kleidung und bewegt das Skelett
import * as T from '../lib/three.module.js';
const tl=new T.TextureLoader();
export const tex=(u,srgb=true,rep=false)=>new Promise((ok,no)=>tl.load(u,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;ok(t)},undefined,()=>no(Error(u))));
// Datei mit Beschreibung und Messdaten (Base64)
const pack=async n=>{const r=await fetch(`a/${n}.daten.json`);if(!r.ok)throw Error(n);const j=await r.json(),s=atob(j.daten),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return[j.info,b.buffer]};
const ARR={float32:Float32Array,int8:Int8Array,uint8:Uint8Array,uint16:Uint16Array};

// Schwellung: die Haut woelbt sich an den Trefferstellen nach aussen (gilt auch fuer Brauen und Wimpern)
const SWV=n=>`uniform vec4 uSw[${n}];varying float vSw;\n`;
const swVert=(s,n)=>{s.vertexShader=SWV(n)+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 float swS=0.;vec3 swG=vec3(0.);for(int i=0;i<${n};i++){vec3 d=position-uSw[i].xyz;float e=uSw[i].w*exp(-dot(d,d)*1600.);swS+=e;swG-=e*3200.*d;}
 float swK=exp(-swS/.009);swS=.009*(1.-swK);swG*=swK;
 vec3 swN=objectNormal;objectNormal=normalize(objectNormal-(swG-objectNormal*dot(objectNormal,swG)));vSw=swS;`).replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=swN*swS;')};
export function swell(m,u){m.onBeforeCompile=s=>{s.uniforms.uSw=u.uSw;swVert(s,u.uSw.value.length);s.fragmentShader='varying float vSw;\n'+s.fragmentShader}}
const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;
// Haut: Licht dringt ein wenig ein und faerbt die Schattengrenze rot. Dazu Flecken, Wunden und Blut aus der Wundenschicht
export function skinMat(o){
 const m=new T.MeshStandardMaterial(o);m.userData.u={uSweat:{value:.25},uFl:{value:0},uDmg:{value:blank},uSw:{value:Array.from({length:8},()=>new T.Vector4(0,-9,0,0))}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u);swVert(s,8);
  s.fragmentShader=`uniform float uSweat,uFl;uniform sampler2D uDmg;varying float vSw;
vec3 pnA(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=normalize(dFdx(sp)),sy=normalize(dFdy(sp)),r1=cross(sy,sn),r2=cross(sn,sx);float de=dot(sx,r1)*fd;return normalize(abs(de)*sn-sign(de)*(dH.x*r1+dH.y*r2));}
`+s.fragmentShader
   .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
    'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n float rawL=dot(geometryNormal,directLight.direction);reflectedLight.directDiffuse += directLight.color*vec3(.42,.13,.07)*max(0.,clamp((rawL+.45)/1.45,0.,1.)-max(rawL,0.))*BRDF_Lambert(material.diffuseColor);'))
   .replace('#include <map_fragment>',`#include <map_fragment>
 vec4 dm=texture(uDmg,vMapUv);float swl=clamp(vSw*90.,0.,1.),br=dm.r,cu=dm.b,bd=smoothstep(.1,.5,dm.a),cc=smoothstep(.55,.85,cu);
 diffuseColor.rgb*=mix(vec3(1.),vec3(1.04,.8,.78),swl*.4);
 diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.86,.5,.5),vec3(.4,.24,.4),smoothstep(.3,.85,br)),smoothstep(0.,.45,br)*.92);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.88,.42,.4),smoothstep(.04,.5,cu));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.003,.003),cc);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*vec3(.55,.06,.05),vec3(.07,.003,.003),smoothstep(.3,.8,dm.a)),bd);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(mix(roughnessFactor,roughnessFactor*.58,uSweat),.2,1.);roughnessFactor=mix(roughnessFactor,roughnessFactor*.85,swl);roughnessFactor=mix(roughnessFactor,.16,max(bd,cc));')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n {float hh=-cc*1.4+bd*.25;normal=pnA(-vViewPosition,normal,vec2(dFdx(hh),dFdy(hh)),faceDirection);}')};
 return m}

const FI=['thumb','index','middle','ring','pinky'];
export class Figur{
 static async load(k,o){
  const f=new Figur(),[c,b]=await pack(k);
  f.c=c;f.BN=c.bones;f.ix=Object.fromEntries(c.bones.map((n,i)=>[n,i]));f.J=c.J.map(p=>new T.Vector3(...p));
  const A=n=>{const[a,l,d]=c.a[n];return new ARR[d](b,a,l)};
  f.root=new T.Group();f.bones=c.bones.map((n,i)=>{const q=new T.Bone();q.name=n;const p=c.par[i];q.position.copy(f.J[i]);if(p>=0)q.position.sub(f.J[p]);return q});
  c.par.forEach((p,i)=>(p<0?f.root:f.bones[p]).add(f.bones[i]));
  f.leg=f.J[f.ix.calf_l].distanceTo(f.J[f.ix.thigh_l])+f.J[f.ix.foot_l].distanceTo(f.J[f.ix.calf_l]);
  f.hipOff=f.J[f.ix.pelvis].clone().sub(f.J[f.ix.thigh_l].clone().add(f.J[f.ix.thigh_r]).multiplyScalar(.5));
  f.root.updateMatrixWorld(true);f.skel=new T.Skeleton(f.bones);
  const mesh=(key,mat,sh=true)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(A(key+'.p'),3));g.setAttribute('normal',new T.BufferAttribute(A(key+'.n'),3,true));g.setAttribute('uv',new T.BufferAttribute(A(key+'.uv'),2));g.setAttribute('skinIndex',new T.BufferAttribute(A(key+'.ji'),4));g.setAttribute('skinWeight',new T.BufferAttribute(A(key+'.jw'),4,true));g.setIndex(new T.BufferAttribute(A(key+'.t'),1));
   if(c.a[key+'.m.'+c.morphs[0]+'.i']){g.morphTargetsRelative=true;g.morphAttributes.position=c.morphs.map(n=>{const a=new Float32Array(g.attributes.position.count*3),i=A(`${key}.m.${n}.i`),d=A(`${key}.m.${n}.d`);i.forEach((v,q)=>{a[v*3]=d[q*3];a[v*3+1]=d[q*3+1];a[v*3+2]=d[q*3+2]});return new T.BufferAttribute(a,3)})}
   const m=new T.SkinnedMesh(g,mat);m.frustumCulled=false;m.castShadow=sh;m.receiveShadow=true;m.bind(f.skel,new T.Matrix4());m.name=key;f.root.add(m);(f.m||(f.m={}))[key]=m;return m};
  const[d,n,r,eye,brow,lash,hair,fab,fal]=await Promise.all([tex(`a/${k}_d.jpg`),tex(`a/${k}_n.jpg`,false),tex(`a/${k}_r.jpg`,false),tex(`a/${o.eye}.png`),tex(`a/${o.brow}.png`),tex('a/lash.png'),o.hair?tex(`a/${o.hair}.png`):null,tex('a/stoff.png',false,true),tex('a/falten.jpg',false,true)]);
  f.skin=skinMat({map:d,normalMap:n,roughnessMap:r,roughness:1,normalScale:new T.Vector2(1,1)});mesh('body',f.skin);
  mesh('eyes',new T.MeshStandardMaterial({map:eye,roughness:.12,envMapIntensity:1.3}),false);
  const bm=mesh('brows',new T.MeshStandardMaterial({map:brow,color:o.hairc,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}),false);swell(bm.material,f.skin.userData.u);
  swell(mesh('lash',new T.MeshStandardMaterial({map:lash,color:0x0a0706,transparent:true,depthWrite:false,roughness:.8,side:T.DoubleSide}),false).material,f.skin.userData.u);
  if(o.hair){const hm=mesh('hair',new T.MeshStandardMaterial({map:hair,bumpMap:hair,bumpScale:3,color:o.hairc,alphaTest:.6,roughness:.72,envMapIntensity:.5,side:T.DoubleSide})),h2=new T.SkinnedMesh(hm.geometry,new T.MeshStandardMaterial({map:hair,color:o.hairc,transparent:true,depthWrite:false,roughness:.8,envMapIntensity:.3,side:T.DoubleSide}));swell(hm.material,f.skin.userData.u);swell(h2.material,f.skin.userData.u);h2.frustumCulled=false;h2.bind(f.skel,new T.Matrix4());h2.renderOrder=2;f.root.add(h2)}
  f.cloth=new T.MeshStandardMaterial({color:o.shorts,normalMap:fal,normalScale:new T.Vector2(.9,.9),roughnessMap:fab,roughness:1,side:T.DoubleSide});f.cloth.defines={USE_UV:''};
  const cu={uC2:{value:new T.Color(o.shorts2)}};f.cloth.onBeforeCompile=s=>{Object.assign(s.uniforms,cu);
   s.vertexShader='varying vec2 vU;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvU=uv;');
   s.fragmentShader='uniform vec3 uC2;varying vec2 vU;\n'+s.fragmentShader.replace('#include <map_fragment>','float wb=smoothstep(.098,.092,vU.y);float st=smoothstep(.035,.03,abs(vU.x-.5))*step(fwidth(vU.x),.06);float hm=smoothstep(.955,.96,vU.y);diffuseColor.rgb=mix(diffuseColor.rgb,uC2,max(max(wb,hm),st));if(!gl_FrontFacing)diffuseColor.rgb*=.35;')};
  fab.repeat.set(12,6);fal.repeat.set(2,1);mesh('shorts',f.cloth);
  // Faust: Finger einrollen
  for(const s of['_l','_r']){const P=n=>f.J[f.ix[n+s]],pn=new T.Vector3().crossVectors(P('index_01').clone().sub(P('hand')),P('pinky_01').clone().sub(P('hand'))).normalize();if(s=='_l')pn.negate();
   for(const n of FI){const a=P(n+'_01'),b=P(n+'_02'),e=P(n+'_03'),tip=new T.Vector3(...c.T[f.ix[n+'_03'+s]]);const d1=b.clone().sub(a).normalize();let ax=new T.Vector3().crossVectors(d1,pn).normalize();
    const A_=n=='thumb'?[24,38,62]:[78,94,58];if(n=='thumb'){ax=new T.Vector3().crossVectors(d1,P('ring_01').clone().sub(a)).normalize()}
    [1,2,3].forEach(i=>f.bones[f.ix[n+'_0'+i+s]].quaternion.setFromAxisAngle(ax,A_[i-1]*Math.PI/180))}}
  f.q=Array.from({length:22},()=>new T.Quaternion());f.p=new T.Vector3(0,1,0);f.mo=Object.fromEntries(c.morphs.map(m=>[m,0]));f.k=k;return f}
 apply(){for(let i=0;i<22;i++)this.bones[i].quaternion.copy(this.q[i]);
  this.bones[0].position.copy(this.hipOff).applyQuaternion(this.q[0]).add(this.p);
  for(const k of['body','brows','lash'])this.c.morphs.forEach((m,i)=>{this.m[k].morphTargetInfluences[i]=this.mo[m]})}
}
// Bewegungen: Drehungen je Knochen, 60 Bilder je Sekunde
const qa=new T.Quaternion(),qb=new T.Quaternion();
export async function loadClips(n='clips'){const[j,b]=await pack(n),C={};
 for(const c of j){C[c.name]={...c,T:(c.n-1)/60,Q:new Int16Array(b,c.o,c.n*88),P:new Float32Array(b,c.po,c.n*3)}}return C}
export function sample(c,t,q,p,loop){let x=t*60;if(loop)x=((x%c.n)+c.n)%c.n;else x=Math.max(0,Math.min(c.n-1.0001,x));const i=Math.floor(x),j=loop?(i+1)%c.n:Math.min(c.n-1,i+1),w=x-i,Q=c.Q;
 for(let k=0;k<22;k++){const a=i*88+k*4,b=j*88+k*4;qa.set(Q[a]/32767,Q[a+1]/32767,Q[a+2]/32767,Q[a+3]/32767);qb.set(Q[b]/32767,Q[b+1]/32767,Q[b+2]/32767,Q[b+3]/32767);q[k].copy(qa).slerp(qb,w).normalize()}
 const a=i*3,b=j*3,P=c.P;if(loop&&j<i)p.set(P[a],P[a+1],P[a+2]);else p.set(P[a]+(P[b]-P[a])*w,P[a+1]+(P[b+1]-P[a+1])*w,P[a+2]+(P[b+2]-P[a+2])*w);return p}
