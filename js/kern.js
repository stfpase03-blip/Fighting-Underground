// Gemeinsame Helfer und Zustand: $, clamp, rnd, V, W (Kämpfer, Halle, Zeit, Eingabe), G (Spielmodus), cs (Kamerawerte)
import * as T from '../lib/three.module.js';
const $=i=>document.getElementById(i),clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),V=(x,y,z)=>new T.Vector3(x,y,z);
// W: gemeinsamer Zustand, den mehrere Dateien ändern
const W={P1:null,P2:null,H:null,CL:null,BKI:null,BD:null,FOE:null,time:0,touch:{x:0,y:0}};
const cs={x:0,y:1,d:7,yaw:0,sh:0,cy:1.2};
const G={mode:'load',slow:1,stop:0,t:0,round:1,w:[0,0],tm:90};
// Sprung, Rolle, Feger vorerst aus (Wunsch des Nutzers). Wieder an: true setzen, siehe AKRO.md
const AKRO=false;
export{$,AKRO,G,V,W,clamp,cs,rnd};
