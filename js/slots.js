// Kämpfer-Slots: Slot 1 Mann ('bf3d-figur-m'), Slot 2 Frau ('bf3d-figur-f'), aktiver Slot in 'bf3d-slot'
import{SPIELER,hoehe}from'./mensch.js';
// Grundkämpferin: schmalere Schultern, breitere Hüfte, Sport-BH, MMA-Shorts, Bandagen, Zopf
export const SPIELERIN={...structuredClone(SPIELER),name:'Du',sex:'f',muscle:.62,weight:.42,height:hoehe('f',1.70),cup:.5,face:0,haut:1,bart:0,haare:'zopf',hairc:'#2a1d16',brauen:'brow3',augen:'eye3',
 unten:{t:'mma',c:'#151517',c2:'#b3261e'},oben:{t:'bh',c:'#151517',c2:'#b3261e'},haende:{t:'bandage',c:'#ded6c6',c2:'#202020'},fuesse:{t:'',c:'#202020',c2:'#e8e4dc'},tat:{},
 b:{schulter:.32,brustm:.4,arme:.42,taille:.38,huefte:.64,po:.6,schenkel:.55,beine:.55}};
const STD={m:SPIELER,f:SPIELERIN},KEY=s=>'bf3d-figur-'+s;
const lies=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}};
// alter Einzel-Kämpfer ('bf3d-figur') wandert einmalig in den Slot seines Geschlechts
{const alt=lies('bf3d-figur');if(alt&&alt.sex){const s=alt.sex=='f'?'f':'m';if(!lies(KEY(s)))try{localStorage.setItem(KEY(s),JSON.stringify(alt));localStorage.setItem('bf3d-slot',s)}catch(_){}}}
export const standard=s=>structuredClone(STD[s=='f'?'f':'m']);
export function slot(s){s=s=='f'?'f':'m';const d=lies(KEY(s));return d&&d.sex==s?{...standard(s),...d}:standard(s)}
export function sichern(d){const s=d.sex=='f'?'f':'m';try{localStorage.setItem(KEY(s),JSON.stringify(d))}catch(_){}}
export const aktiv=()=>{try{return localStorage.getItem('bf3d-slot')=='f'?'f':'m'}catch(_){return'm'}};
export const setAktiv=s=>{try{localStorage.setItem('bf3d-slot',s=='f'?'f':'m')}catch(_){}};
