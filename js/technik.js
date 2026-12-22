// Techniken (Schaden, Ziel, Kraft) und Reichweiten

// Techniken: d Schaden, z Ziel, F Richtung der Kraft (vorn, hoch, quer), kb Rueckstoss, kd Chance auf Niederschlag, r Tempo
const A={
 jab:{n:'Führhand',d:5,z:'head',F:[1,.1,.1],kb:.9,r:1.2,nx:.12},
 cross:{n:'Gerade',d:8,z:'head',F:[1.1,.05,-.3],kb:1.4,r:1.2,nx:.13},
 hook:{n:'Haken',d:11,z:'head',F:[.45,.1,1.15],kb:1.5,hv:1,r:1.15,kd:.12},
 over:{n:'Schwinger',d:13,z:'head',F:[.8,-.35,-.8],kb:2,hv:1,r:1.15,kd:.22},
 upper:{n:'Aufwärtshaken',d:14,z:'head',F:[.45,1.25,0],kb:1.2,hv:1,r:1.25,kd:.42},
 bolo:{n:'Leberhaken',d:13,z:'torso',F:[.8,.35,-.5],kb:1.6,hv:1,r:1.2},
 low:{n:'Körpertreffer',d:8,z:'torso',F:[1,0,0],kb:1.1,r:1.2,low:1},
 kick:{n:'Tritt',d:10,z:'torso',F:[1.2,.1,-.2],kb:2,r:1.15,ft:1},
 push:{n:'Stoßtritt',d:12,z:'torso',F:[1.7,0,0],kb:4,hv:1,r:1.15,ft:1,kd:.18},
 high:{n:'Kopftritt',d:17,z:'head',F:[.7,.15,-1.35],kb:2,hv:1,r:1.2,ft:1,kd:.5},
 side:{n:'Seittritt',d:15,z:'torso',F:[1.9,0,.2],kb:4.4,hv:1,r:1.2,ft:1,kd:.3},
 feger:{n:'Feger',d:7,z:'leg',F:[.5,.25,-.9],kb:.5,r:1,ft:1,low:1,kd:.92},
 lowk:{n:'Beintritt',d:8,z:'leg',F:[.8,0,-.6],kb:.7,r:1.2,ft:1,low:1,kd:.14}};
// Waffen-Techniken baut stil.js (je Waffe ein eigener Satz)
// Reichweite je Technik in Beinlaengen; fehlt ein Stueck, rutscht der Koerper beim Schlag mit nach vorn
const RE={jab:.97,cross:1.05,hook:.71,over:.89,upper:.66,bolo:.89,low:1.05,kick:1.28,push:1.27,high:1.3,side:1.5,lowk:.95,feger:1.2};
export{A,RE};
