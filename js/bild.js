// Grafik: Renderer, Szene, Kamera-Objekt, Comic-Umschalter
import * as T from '../lib/three.module.js';import{grafik}from'./grafik.js';import{$}from'./kern.js';
const cv=$('c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;const GR=grafik(R);
const S=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.1,60);
export{GR,R,S,cam,cv};
