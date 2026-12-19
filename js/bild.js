// Grafik: Renderer, Szene, Kamera-Objekt, Comic-Umschalter
// Licht, Umgebung (RoomEnvironment) und Boden stehen in halle.js, Haut/Stoff-Materialien in figur.js
import * as T from '../lib/three.module.js';import{grafik}from'./grafik.js';import{$}from'./kern.js';
const cv=$('c');
// Kantenglättung an, starke Grafikeinheit bevorzugen (iPhone: wählt den schnellen Modus)
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
// weiche Schatten: PCFSoftShadowMap gibt es in three.js r187 nicht mehr, PCF mit Radius (halle.js) ist der Ersatz
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
// filmischer Farbverlauf, etwas heller
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const GR=grafik(R);
const S=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.1,60);
// Pixeldichte: höchstens 2 (spart Akku/Leistung auf dem iPhone), Größe und automatische Qualität in spiel.js size()
export{GR,R,S,cam,cv};
