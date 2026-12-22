// Kampfplatz: leere Fabrikhalle bei Nacht
import * as T from '../lib/three.module.js';
import{tex}from'./figur.js';import{RoomEnvironment}from'../lib/RoomEnvironment.js';import{BAU}from'./arena.js';import{kulisse}from'./kulisse.js';import'./gasse.js';
export async function halle(S0,R){
 // Keller als eigene Gruppe (die anderen Arenen kommen aus js/arena.js); S = Gruppe, S0 = Szene
 const S=new T.Group();S0.add(S);
 const[bd,bn,br,wd,wn,pt]=await Promise.all([tex('a/boden_d.jpg',true,true),tex('a/boden_n.jpg',false,true),tex('a/boden_r.jpg',false,true),tex('a/wand_d.jpg',true,true),tex('a/wand_n.jpg',false,true),tex('a/punkt.png')]);
 const KB={bg:new T.Color(0x0d0a0a),fog:[0x1a1011,9,24]};
 for(const t of[bd,bn,br])t.repeat.set(6,4);for(const t of[wd,wn])t.repeat.set(10,2.7);
 const box=(w,h,d,m,x,y,z,ry=0)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.y=ry;b.receiveShadow=true;S.add(b);return b};
 const fl=new T.Mesh(new T.PlaneGeometry(26,17).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:bd,normalMap:bn,roughnessMap:br,roughness:1,color:0xd8d2c8,normalScale:new T.Vector2(.7,.7)}));fl.position.z=1.2;fl.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=max(roughnessFactor,.3);')};fl.receiveShadow=true;S.add(fl);
 const wm=new T.MeshStandardMaterial({map:wd,normalMap:wn,roughness:.95,color:0xe6e0e4}),wall=new T.Mesh(new T.PlaneGeometry(26,7),wm);wall.position.set(0,3.5,-5.2);wall.receiveShadow=true;S.add(wall);
 const iron=new T.MeshStandardMaterial({color:0x2a2d31,roughness:.55,metalness:.75}),rust=new T.MeshStandardMaterial({color:0x4a2c1c,roughness:.85,metalness:.3}),wood=new T.MeshStandardMaterial({color:0x4b3a29,roughness:.9});
 // Stahltraeger, Rolltor, Fenster mit Mondlicht
 for(const x of[-8.2,-4.1,4.1,8.2]){box(.34,7,.3,iron,x,3.5,-5.02);box(.5,.06,.42,iron,x,.03,-5)}
 box(26,.36,.3,iron,0,5.3,-5);
 const gate=new T.Group();for(let i=0;i<17;i++){const b=new T.Mesh(new T.CylinderGeometry(.105,.105,3.5,8,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateX(-Math.PI/2),rust);b.position.set(0,.1+i*.2,0);gate.add(b)}gate.position.set(0,0,-5.16);S.add(gate);box(.16,3.6,.2,iron,-1.83,1.8,-5.1);box(.16,3.6,.2,iron,1.83,1.8,-5.1);box(3.9,.22,.28,iron,0,3.6,-5.08);
 const gl=new T.MeshBasicMaterial({color:0x7a2a2c,fog:false});for(const x of[-6.15,6.15]){const w=new T.Mesh(new T.PlaneGeometry(2.5,1.5),gl);w.position.set(x,3.6,-5.15);S.add(w);for(let i=-2;i<3;i++)box(.05,1.5,.06,iron,x+i*.5,3.6,-5.1);for(let i=-1;i<2;i++)box(2.5,.05,.06,iron,x,3.6+i*.5,-5.1);box(2.7,.1,.2,iron,x,2.82,-5.08)}
 // Kram am Rand
 box(1.1,.8,.9,wood,-5.4,.4,-4.1,.3);box(.8,.65,.7,wood,-5.2,1.13,-4.15,.1);box(1,.9,.8,wood,5.9,.45,-4.2,-.25);
 for(const[x,z,c]of[[3.1,-4.4,0x6e1417],[3.75,-4.15,0x5a2f1d],[-3.2,-4.35,0x3d3f35]]){const b=new T.Mesh(new T.CylinderGeometry(.3,.3,.92,20),new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.4}));b.position.set(x,.46,z);b.receiveShadow=true;S.add(b);for(const y of[.2,.5,.8]){const r=new T.Mesh(new T.TorusGeometry(.303,.012,6,24).rotateX(Math.PI/2),iron);r.position.set(x,y,z);S.add(r)}}
 // Lampen
 const lamp=(x,z,s=1)=>{const g=new T.Group(),c=new T.Mesh(new T.ConeGeometry(.42,.34,24,1,true),new T.MeshStandardMaterial({color:0x1d2422,roughness:.5,metalness:.5,side:T.DoubleSide})),b=new T.Mesh(new T.SphereGeometry(.12,16,12),new T.MeshBasicMaterial({color:0xfff0cf,fog:false}));b.position.y=-.12;g.add(c,b,new T.Mesh(new T.CylinderGeometry(.012,.012,3,5).translate(0,1.6,0),iron));
  const h=new T.Sprite(new T.SpriteMaterial({map:pt,color:0xffd9a0,blending:T.AdditiveBlending,depthWrite:false,opacity:.55*s,fog:false}));h.scale.setScalar(2.1);h.position.y=-.15;g.add(h);
  const cm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{o:{value:.085*s}},vertexShader:'varying vec3 n,v;varying float y;void main(){y=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;varying float y;uniform float o;void main(){float f=pow(abs(dot(n,v)),2.2);gl_FragColor=vec4(1.,.82,.56,f*o*pow(y,1.4));}'}),k=new T.Mesh(new T.ConeGeometry(2.1,3.7,40,1,true).translate(0,-1.95,0),cm);g.add(k);g.position.set(x,3.75,z);S.add(g);return g};
 lamp(-1.9,-.4);lamp(1.9,-.4);lamp(-6.6,-3.4,.6);lamp(6.6,-3.4,.6);
 const key=new T.SpotLight(0xffd6a4,120,14,.95,.75,1.7);key.position.set(1.2,5.2,2.9);key.target.position.set(0,.6,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=2;key.shadow.camera.far=9;key.shadow.bias=-.0012;key.shadow.normalBias=.045;key.shadow.radius=2.2;key.shadow.blurSamples=12;S0.add(key,key.target);
 const rim=new T.DirectionalLight(0xff3b36,2.6);rim.position.set(-4,4,-5);S.add(rim);const rim2=new T.DirectionalLight(0xffb070,1.2);rim2.position.set(5,3,-4);S.add(rim2);
 S.add(new T.HemisphereLight(0xb9b4bc,0x54332c,1.1));
 for(const x of[-5,5]){const p=new T.PointLight(0xffc88c,30,9,1.8);p.position.set(x,3.1,-3.2);S.add(p)}const pg=new T.PointLight(0xffc88c,20,8,1.8);pg.position.set(0,3.4,-3.2);S.add(pg);
 // Staub im Licht
 const n=90,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=Math.random()*9-4.5;a[i*3+1]=Math.random()*3.2;a[i*3+2]=Math.random()*5-3.5}const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(a,3));const dust=new T.Points(dg,new T.PointsMaterial({map:pt,size:.028,color:0xffdcb0,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));S0.add(dust);
 // Spiegelungen: Raum (RoomEnvironment) plus Abbild der Lampen in ihren Farben
 const E=new RoomEnvironment();E.background=new T.Color(0x0c0f15);const em=(c,i,w,h,p)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);E.add(m)};em(0xffdcae,14,2.4,1.2,[1.5,4.5,3]);em(0xff6a60,5,4,1.6,[-5,3,-5]);em(0xffb070,4,3,1,[5,2.5,-4]);em(0x6f6558,.6,12,12,[0,-4,0]);em(0xa89c9c,.5,8,5,[0,2,7]);
 zusammen(S);
 const pm=new T.PMREMGenerator(R);const envK=pm.fromScene(E,.03).texture;E.dispose();
 // Keller bleibt, ansonsten nur die gewählte Arena im Speicher (große Texturen schonen iOS).
 const kk=kulisse('keller',S);
 const A={keller:{tick:kk,g:S,bg:KB.bg,fog:KB.fog,env:.16,key:{c:0xffd6a4,i:120,p:[1.2,5.2,2.9]},dust:true,envT:envK}};let envH=null;
 const freigeben=a=>{const gs=new Set(),ms=new Set(),ts=new Set();a.g.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of(o.material?(Array.isArray(o.material)?o.material:[o.material]):[])){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v)}});if(a.bg?.isTexture)ts.add(a.bg);a.g.removeFromParent();for(const t of ts)t.dispose();for(const m of ms)m.dispose();for(const g of gs)g.dispose()};
 const H={dust,key,pt,name:'keller',get gruppe(){return A[this.name].g},tick(t){dust.rotation.y=Math.sin(t*.05)*.12;dust.position.y=Math.sin(t*.13)*.14;const a=A[H.name];if(a&&a.tick)a.tick(t)},
  arena(n){if(n!=='keller'&&!Object.hasOwn(BAU,n))n='keller';if(!A[n]){const a=A[n]=BAU[n](),k=kulisse(n,a.g),t0=a.tick;if(k)a.tick=t0?t=>{t0(t);k(t)}:k;S0.add(a.g);if(HANDY)wenigLicht(a.g);if(A[n].env>.3){if(!envH){const E2=new RoomEnvironment();envH=pm.fromScene(E2,.04).texture;E2.dispose()}A[n].envT=envH}else A[n].envT=envK}
   for(const k in A)A[k].g.visible=k==n;const a=A[n];S0.background=a.bg instanceof T.Texture?a.bg:new T.Color(a.bg);S0.fog=a.fog.length==2?new T.FogExp2(...a.fog):new T.Fog(...a.fog);S0.environment=a.envT;S0.environmentIntensity=a.env;
   key.color.setHex(a.key.c);key.userData.c=a.key.c;key.intensity=a.key.i;key.position.set(...a.key.p);key.distance=a.key.d||14;dust.userData.an=a.dust;dust.visible=a.dust&&dust.userData.fx!==false;H.name=n;for(const k of Object.keys(A))if(k!=='keller'&&k!==n){freigeben(A[k]);delete A[k]}return n}};
 if(HANDY)wenigLicht(S);H.arena('keller');return H}

// Handy: jede Lampe wird für jeden Bildpunkt neu berechnet. Höchstens 3 Punktlichter (die wichtigsten, nah am Kampfplatz), dafür etwas heller
const HANDY=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
function wenigLicht(g){const L=[],H=[];g.traverse(o=>{if(o.isPointLight)L.push(o);else if(o.isHemisphereLight)H.push(o)});if(L.length<=3)return;
 const w=p=>p.intensity/(1+Math.abs(p.position.x)*.15);L.sort((a,b)=>w(b)-w(a));L.forEach((p,i)=>{if(i<3)p.intensity*=1.3;else p.visible=false});for(const h of H)h.intensity*=1.2}

// gleiche Stoffe zu einem Netz zusammenfassen (weniger Zeichen-Aufrufe am Handy)
function zusammen(par){par.updateMatrixWorld(true);const grp=new Map;
 for(const o of par.children)if(o.isMesh&&!o.isSkinnedMesh&&!o.children.length&&o.geometry.attributes.uv&&o.geometry.attributes.normal&&!o.geometry.attributes.color){const k=o.material.uuid+'|'+o.castShadow+o.receiveShadow+o.renderOrder;if(!grp.has(k))grp.set(k,[]);grp.get(k).push(o)}
 for(const L of grp.values()){if(L.length<2)continue;const G=L.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);return g});
  const n=G.reduce((a,g)=>a+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;
  for(const g of G){const c=g.attributes.position.count;P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);U.set(g.attributes.uv.array,i*2);i+=c;g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.computeBoundingSphere();
  const m=new T.Mesh(g,L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=L[0].receiveShadow;m.renderOrder=L[0].renderOrder;for(const o of L){par.remove(o);o.geometry.dispose()}par.add(m)}}
