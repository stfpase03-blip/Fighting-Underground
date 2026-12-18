// Grafik: "echt" malt direkt; "comic" malt erst in ein Bild und legt dann Umrisse und Farbstufen darüber (nur das Aussehen ändert sich)
import * as T from '../lib/three.module.js';
export function grafik(R){
 const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:2});rt.depthTexture=new T.DepthTexture(4,4);
 const m=new T.ShaderMaterial({uniforms:{tC:{value:rt.texture},tD:{value:rt.depthTexture},px:{value:new T.Vector2()},cn:{value:new T.Vector2(.1,60)}},depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tC,tD;uniform vec2 px,cn;varying vec2 vU;
float lin(vec2 u){float z=texture2D(tD,u).r*2.-1.;return 2.*cn.x*cn.y/(cn.y+cn.x-z*(cn.y-cn.x));}
void main(){vec3 c=texture2D(tC,vU).rgb;float d0=lin(vU),e=0.;
 for(int i=0;i<8;i++){float a=float(i)*.7854;e=max(e,(lin(vU+vec2(cos(a),sin(a))*px)-d0)/d0);}
 float ln=smoothstep(.025,.09,e)*(1.-smoothstep(12.,30.,d0));
 float l=max(dot(c,vec3(.2126,.7152,.0722)),1e-5),s=pow(l,.4545)*5.,q=floor(s)+smoothstep(.3,.7,fract(s));q=pow(max(q,.3)/5.,2.2);
 c*=mix(1.,q/l,.8);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.25);
 gl_FragColor=vec4(c*(1.-.88*ln),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 const sc=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);
 let on=false;try{on=localStorage.getItem('bf3d-grafik')=='comic'}catch(_){}
 return{get comic(){return on},set comic(v){on=v;try{localStorage.setItem('bf3d-grafik',v?'comic':'echt')}catch(_){}},
  render(S,cam){if(!on){R.render(S,cam);return}const w=R.domElement.width,h=R.domElement.height;if(rt.width!=w||rt.height!=h)rt.setSize(w,h);
   const k=Math.max(1,h/600);m.uniforms.px.value.set(k/w,k/h);m.uniforms.cn.value.set(cam.near,cam.far);R.setRenderTarget(rt);R.render(S,cam);R.setRenderTarget(null);R.render(sc,oc)}}}
