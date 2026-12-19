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
 lowk:{n:'Beintritt',d:8,z:'leg',F:[.8,0,-.6],kb:.7,r:1.2,ft:1,low:1,kd:.14},
 // Waffen-Techniken: c = Körperbewegung (Clip), w = Bahn der Waffenhand (kaempfer.js waffenArm), wn = Wunde (stich/schnitt)
 stich:{n:'Stich',c:'cross',d:8,z:'torso',F:[1.2,0,0],kb:.6,r:1.3,nx:.14,w:'stich',wn:'stich'},
 stichH:{n:'Aufwärtsstich',c:'upper',d:10,z:'torso',F:[.6,1,0],kb:.7,r:1.2,w:'stichH',wn:'stich',kd:.1},
 stichT:{n:'Tiefer Stich',c:'low',d:8,z:'torso',F:[1,0,0],kb:.6,r:1.25,w:'stich',wn:'stich',low:1},
 schnitt:{n:'Schnitt',c:'over',d:7,z:'head',F:[.5,-.2,.9],kb:.5,r:1.25,nx:.16,w:'schnitt',wn:'schnitt'},
 schnittB:{n:'Bauchschnitt',c:'bolo',d:8,z:'torso',F:[.5,0,-.9],kb:.5,r:1.25,w:'schnittB',wn:'schnitt'},
 hiebS:{n:'Seitlicher Schwung',c:'cross',d:11,z:'head',F:[.5,0,1.2],kb:2.2,hv:1,r:.95,nx:.2,kd:.18,w:'seite'},
 hiebO:{n:'Hieb von oben',c:'over',d:13,z:'head',F:[.5,-1.1,0],kb:1.6,hv:1,r:.9,kd:.3,w:'oben'},
 hiebB:{n:'Körperschwung',c:'bolo',d:11,z:'torso',F:[.7,.1,-1],kb:2.4,hv:1,r:.95,kd:.15,w:'seiteT'},
 hiebT:{n:'Tiefer Schwung',c:'low',d:9,z:'leg',F:[.6,0,-1],kb:1,hv:1,r:1,kd:.35,low:1,w:'tief'},
 wucht:{n:'Wuchtschlag',c:'over',d:19,z:'head',F:[.6,-1.4,0],kb:3,hv:1,r:.68,kd:.65,w:'oben',fin:1}};
// Reichweite je Technik in Beinlaengen; fehlt ein Stueck, rutscht der Koerper beim Schlag mit nach vorn
const RE={jab:.97,cross:1.05,hook:.71,over:.89,upper:.66,bolo:.89,low:1.05,kick:1.28,push:1.27,high:1.3,side:1.5,lowk:.95,feger:1.2,stich:1.05,stichH:.75,stichT:1.05,schnitt:.9,schnittB:.9,hiebS:1.05,hiebO:.95,hiebB:.95,hiebT:1,wucht:.95};
export{A,RE};
