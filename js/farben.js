// Farben je Kleidungsstück: nur, was es so wirklich gibt und was zum Stoff passt. c = Hauptfarbe, c2 = Streifen/Gürtel/Sohle.
const F=s=>s.split(' ').map(x=>'#'+x);
const SCHWARZ='17181b',WEISS='e8e5df',GRAU='85878c',ANTH='3a3d42',NAVY='1e2a44',BORDO='5e191e',OLIV='464c34',SAND='b4a285',ROT='9c211c',BLAU='23468c',GOLD='b08a2e',GRUEN='1f5236',LILA='44245a';
const jersey=F([SCHWARZ,WEISS,GRAU,ANTH,NAVY,BORDO,OLIV,SAND,ROT,BLAU].join(' ')),satin=F([SCHWARZ,WEISS,ROT,BLAU,GOLD,GRUEN,LILA].join(' ')),
 sweat=F([SCHWARZ,GRAU,ANTH,NAVY,BORDO,OLIV,SAND].join(' ')),sport=F([SCHWARZ,ANTH,GRAU,NAVY,BORDO,OLIV,LILA].join(' ')),
 leder=F('16130f 2b2b2f 37231a 653a20 451a16'),gi=F('e8e5df 17181b 22407a'),guertel=F('ece9e2 d4ad24 cc6a1c 2f6b3a 23468c 58381f 141414'),
 streifen=F([WEISS,SCHWARZ,GOLD,ROT,BLAU].join(' '));
export const FARBEN={
 jeans:{c:F('1b2439 2b3f5e 46638a 7d96b0 17181c 55585e')},
 cargo:{c:F([OLIV,'8a7a58',SCHWARZ,ANTH,'283043','54422f'].join(' '))},
 jogger:{c:sweat,c2:F([WEISS,SCHWARZ,GRAU].join(' '))},
 gihose:{c:gi},gijacke:{c:gi,c2:guertel},
 boxer:{c:satin,c2:streifen},muay:{c:satin,c2:streifen},mma:{c:F([SCHWARZ,ANTH,WEISS,NAVY,ROT].join(' ')),c2:streifen},
 bball:{c:F([SCHWARZ,WEISS,ROT,BLAU,LILA,ANTH].join(' ')),c2:streifen},
 leggings:{c:sport},fshort:{c:sport},
 tank:{c:jersey},stringer:{c:jersey},shirt:{c:jersey},langarm:{c:jersey},crop:{c:jersey},bh:{c:sport.concat(F(WEISS+' '+ROT))},
 hoodie:{c:sweat},tjacke:{c:F([SCHWARZ,NAVY,ROT,BLAU,ANTH,GRUEN].join(' ')),c2:streifen},
 leder:{c:leder},weste:{c:leder},robe:{c:satin,c2:streifen},
 schuhe:{c:F([SCHWARZ,WEISS,ROT,NAVY,ANTH].join(' ')),c2:F('e8e5df 17181b 9a6a3c')},
 handschuh:{c:F([SCHWARZ,ROT,BLAU,WEISS,GOLD].join(' ')),c2:streifen},
 bandage:{c:F([WEISS,SCHWARZ,ROT,BLAU,'d4ad24'].join(' '))}};
FARBEN.tjacke_o=FARBEN.tjacke;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// nächste passende Farbe
export function passend(t,k,f){const L=FARBEN[t]&&FARBEN[t][k];if(!L||!f||L.includes(f))return f;const a=rgb(f),d=h=>rgb(h).reduce((s,x,i)=>s+(x-a[i])**2,0);return L.reduce((b,x)=>d(x)<d(b)?x:b)}
export const farbig=o=>{if(!o||!o.t)return o;const n={...o};for(const k of['c','c2'])if(n[k])n[k]=passend(n.t,k,n[k]);return n};
