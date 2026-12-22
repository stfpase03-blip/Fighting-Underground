// Tattoos: Bilder (a/tat/*.jpg, Tinte auf Weiß) werden auf die Haut gemalt, genau wie die Wunden in einer eigenen Bildschicht.
// Quellen: gemeinfreie Kupferstiche, Gemälde und Museumsfotos (CC0), Liste in LIZENZEN.txt. Werkzeug: werkzeug/tattoo/*.py
import * as T from '../lib/three.module.js';import{blank}from'./figur.js';
// Motive: n Name, f Datei, g Gruppe im Editor, a Breite/Höhe, c Farbe, s Sleeve (rundum, ganzer Arm/ganzes Bein), band rundherum, d im Code gezeichnet.
// Reihenfolge nie ändern, neue nur anhängen (gespeicherte Kämpfer merken sich die Nummer). 0-29 waren früher gezeichnete Motive, jetzt neue Bilder an gleicher Stelle
export const MOTIVE=[{n:'Taschenuhr',f:'uhr',g:'Symbole',a:0.837},
 {n:'Segelschiff',f:'schiff',g:'Meer',a:1.379},
 {n:'Rose',f:'rose',g:'Blumen',a:0.812,c:1},
 {n:'Totenkopf',f:'totenkopf',g:'Tod',a:0.845},
 {n:'Rosenstrauß',f:'blumen',g:'Blumen',a:0.775,c:1},
 {n:'Familie',f:'familie',g:'Schrift',a:2.363},
 {n:'Mandala',f:'mandala',g:'Ornament',a:1.029},
 {n:'Luzifer',f:'luzifer',g:'Himmel und Hölle',a:1.028},
 {n:'Ornament-Band',f:'ornament',g:'Ornament',a:7.918,band:1},
 {n:'Stacheldraht',f:'draht',g:'Ornament',a:3.938,band:1},
 {n:'Adler',f:'adler',g:'Vögel',a:0.638},
 {n:'Drachentöter',f:'georg',g:'Himmel und Hölle',a:0.676},
 {n:'Krake',f:'krake',g:'Meer',a:0.694},
 {n:'Kompass',f:'kompass',g:'Meer',a:1.0},
 {n:'XIII',f:'xiii',g:'Schrift',a:1.984},
 {n:'Kampfnarben',g:'Narben',d:g=>{g.lineCap='round';for(const[x0,y0,x1,y1,w]of[[40,60,200,120,14],[70,170,190,210,10],[150,30,120,110,8]]){g.strokeStyle='rgba(205,140,130,.9)';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+10,(y0+y1)/2-12,x1,y1);g.stroke();
  g.strokeStyle='rgba(240,200,190,.8)';g.lineWidth=w*.35;g.stroke();g.strokeStyle='rgba(170,100,95,.8)';g.lineWidth=3;for(let t=.1;t<.95;t+=.12){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,dx=-(y1-y0),dy=x1-x0,l=Math.hypot(dx,dy);g.beginPath();g.moveTo(x-dx/l*w*.9,y-dy/l*w*.9);g.lineTo(x+dx/l*w*.9,y+dy/l*w*.9);g.stroke()}}}},
 {n:'Japanischer Drache',f:'drache',g:'Japan',a:0.837},
 {n:'Oni-Maske',f:'oni',g:'Japan',a:0.742,c:1},
 {n:'Koi',f:'koi',g:'Japan',a:1.322,c:1},
 {n:'Erzengel Michael',f:'michael',g:'Himmel und Hölle',a:0.676},
 {n:'Löwe',f:'loewe',g:'Tiere',a:0.73},
 {n:'Medusa',f:'medusa',g:'Statuen',a:1.013},
 {n:'Spinne',f:'spinne',g:'Tiere',a:1.444},
 {n:'Tiger',f:'tiger',g:'Tiere',a:0.958},
 {n:'Eule',f:'eule',g:'Vögel',a:0.513},
 {n:'Greif',f:'greif',g:'Tiere',a:1.005},
 {n:'Madonna',f:'madonna',g:'Himmel und Hölle',a:0.891},
 {n:'Buddha',f:'buddha',g:'Statuen',a:0.815},
 {n:'Ehre',f:'ehre',g:'Schrift',a:1.627},
 {n:'Narbe',g:'Narben',d:g=>narbe(g,[[48,212,208,44,13]])},
 {n:'Wolf',f:'wolf',g:'Tiere',a:0.764},
 {n:'Leopard',f:'leopard',g:'Tiere',a:1.041},
 {n:'Drache',f:'drachenkopf',g:'Tiere',a:1.174},
 {n:'Gekreuzte Knochen',f:'knochen',g:'Tod',a:1.239},
 {n:'Tod zu Pferd',f:'tod',g:'Tod',a:0.85},
 {n:'Skelett im Rahmen',f:'skelett',g:'Tod',a:0.694},
 {n:'Krieger',f:'krieger',g:'Krieger',a:1.278},
 {n:'Römer',f:'imperator',g:'Statuen',a:0.802},
 {n:'Göttin',f:'aphrodite',g:'Statuen',a:0.763},
 {n:'Griechisches Band',f:'maeander',g:'Ornament',a:4.452,band:1},
 {n:'Unbesiegt',f:'unbesiegt',g:'Schrift',a:2.163},
 {n:'Loyalität',f:'loyal',g:'Schrift',a:2.866},
 {n:'Sleeve Götter',f:'s_goetter',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Japan',f:'s_japan',g:'Sleeves',a:0.5,c:1,s:1},
 {n:'Sleeve Tod und Rosen',f:'s_tod',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Raubtiere',f:'s_raubtiere',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Meer',f:'s_meer',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Himmel und Hölle',f:'s_himmel',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Ornament',f:'s_ornament',g:'Sleeves',a:0.5,s:1},
 {n:'Windhund',f:'windhund',g:'Tiere',a:1.652},
 {n:'Hirsch',f:'hirsch',g:'Tiere',a:0.986},
 {n:'Bär',f:'baer',g:'Tiere',a:1.384},
 {n:'Nashorn',f:'nashorn',g:'Tiere',a:1.741},
 {n:'Boa',f:'boa',g:'Schlangen und Echsen',a:1.352,c:1},
 {n:'Python',f:'python',g:'Schlangen und Echsen',a:1.191},
 {n:'Kaiman mit Schlange',f:'kaiman',g:'Schlangen und Echsen',a:1.536},
 {n:'Krokodil',f:'krokodil',g:'Schlangen und Echsen',a:2.116},
 {n:'Chamäleon',f:'chamaeleon',g:'Schlangen und Echsen',a:1.306},
 {n:'Basilisk',f:'basilisk',g:'Schlangen und Echsen',a:0.771,c:1},
 {n:'Hammerhai',f:'hai',g:'Meer',a:3.16},
 {n:'Haimaul',f:'haimaul',g:'Meer',a:0.751},
 {n:'Oktopus',f:'oktopus',g:'Meer',a:1.148},
 {n:'Kalmar',f:'kalmar',g:'Meer',a:0.337,c:1},
 {n:'Riesenkrake am Fenster',f:'riesenkalmar',g:'Meer',a:0.681},
 {n:'Krabbe',f:'krabbe',g:'Meer',a:1.354},
 {n:'Taschenkrebs',f:'krebs',g:'Meer',a:1.354,c:1},
 {n:'Schwertfisch',f:'schwertfisch',g:'Meer',a:3.491},
 {n:'Schiff im Sturm',f:'sturmschiff',g:'Meer',a:0.742},
 {n:'Ohreule',f:'ohreule',g:'Vögel',a:0.803},
 {n:'Steinkauz',f:'kauz',g:'Vögel',a:0.799},
 {n:'Krähe',f:'kraehe',g:'Vögel',a:1.491},
 {n:'Elster',f:'elster',g:'Vögel',a:1.324},
 {n:'Häher im Flug',f:'haeher',g:'Vögel',a:0.891},
 {n:'Seeadler',f:'seeadler',g:'Vögel',a:0.743},
 {n:'Pfau',f:'pfau',g:'Vögel',a:0.776,c:1},
 {n:'Goldfasan',f:'fasan',g:'Vögel',a:0.663},
 {n:'Phönix',f:'phoenix',g:'Vögel',a:0.841},
 {n:'Bulldogge',f:'bulldogge',g:'Tiere',a:0.585},
 {n:'Affen',f:'affe',g:'Tiere',a:0.832},
 {n:'Mandrill',f:'mandrill',g:'Tiere',a:0.785},
 {n:'Luchs',f:'luchs',g:'Tiere',a:0.924},
 {n:'Gepard',f:'gepard',g:'Tiere',a:1.158},
 {n:'Schwarzer Panther',f:'panther',g:'Tiere',a:0.967},
 {n:'Kröte',f:'kroete',g:'Tiere',a:1.324},
 {n:'Fledermaus',f:'fledermaus',g:'Tiere',a:1.527},
 {n:'Schwalbenschwanz',f:'schmetterling',g:'Tiere',a:1.364},
 {n:'Blauer Falter',f:'blaufalter',g:'Tiere',a:1.021,c:1},
 {n:'Katzen mit Schädel',f:'katzen',g:'Tod',a:0.927},
 {n:'Dino-Skelett',f:'dino',g:'Tod',a:0.654},
 {n:'Piraten-Schädel',f:'pirat',g:'Tod',a:0.953},
 {n:'Hexe',f:'hexe',g:'Tod',a:0.924},
 {n:'Todesengel',f:'todesengel',g:'Tod',a:0.802},
 {n:'Tod und Ritter',f:'todgraf',g:'Tod',a:0.741},
 {n:'Dunkles Gesicht',f:'auge',g:'Tod',a:0.901},
 {n:'Wikingerschiff',f:'wikinger',g:'Krieger',a:1.391},
 {n:'Schwertkämpfer',f:'siegfried',g:'Krieger',a:0.684},
 {n:'Ritter',f:'ritter',g:'Krieger',a:0.578},
 {n:'Boxer',f:'boxer',g:'Krieger',a:0.503},
 {n:'Fechter',f:'fechter',g:'Krieger',a:1.364},
 {n:'Ritterhelm',f:'helm1',g:'Krieger',a:0.566},
 {n:'Maskenhelm',f:'helm2',g:'Krieger',a:0.711},
 {n:'Griechischer Helm',f:'sparta',g:'Krieger',a:0.716},
 {n:'Himmelswächter',f:'samurai',g:'Japan',a:0.478},
 {n:'Flugdrache',f:'drachenflug',g:'Himmel und Hölle',a:0.68},
 {n:'Engelssturz',f:'sturz',g:'Himmel und Hölle',a:0.788},
 {n:'Ungeheuer',f:'monster',g:'Himmel und Hölle',a:0.758},
 {n:'Kreuz',f:'kreuz',g:'Himmel und Hölle',a:0.573},
 {n:'Christus',f:'christus',g:'Himmel und Hölle',a:0.839},
 {n:'Sonnenfinsternis',f:'sonne',g:'Symbole',a:1.082},
 {n:'Shiva',f:'shiva',g:'Statuen',a:0.876},
 {n:'Ganesha',f:'ganesha',g:'Statuen',a:0.633},
 {n:'Ganesha stehend',f:'ganesha2',g:'Statuen',a:0.531},
 {n:'Guanyin',f:'guanyin',g:'Statuen',a:0.595},
 {n:'Tara',f:'tara',g:'Statuen',a:0.706},
 {n:'Ägyptischer Pavian',f:'pavian',g:'Statuen',a:0.694},
 {n:'Lockenkopf',f:'mithras',g:'Statuen',a:0.648},
 {n:'Steinlöwe',f:'steinloewe',g:'Statuen',a:0.659},
 {n:'Wächterlöwe',f:'fudog',g:'Japan',a:0.755},
 {n:'Flügellöwe',f:'fluegelloewe',g:'Statuen',a:1.593},
 {n:'Amulett',f:'amulett',g:'Ornament',a:0.786},
 {n:'Sitzender Tiger',f:'sitztiger',g:'Japan',a:0.891},
 {n:'Lotus',f:'lotus',g:'Japan',a:0.832},
 {n:'Lilie',f:'lilie',g:'Blumen',a:1.512,c:1},
 {n:'Magnolie',f:'magnolie',g:'Blumen',a:0.842,c:1},
 {n:'Passionsblume',f:'passion',g:'Blumen',a:0.595,c:1},
 {n:'Schwertlilie',f:'iris',g:'Blumen',a:0.628},
 {n:'Nelke',f:'nelke',g:'Blumen',a:0.708},
 {n:'Kaiserkrone',f:'kaiserkrone',g:'Blumen',a:0.691},
 {n:'Weiße Lilien',f:'weisselilie',g:'Blumen',a:0.762},
 {n:'Feuerlilie',f:'rotelilie',g:'Blumen',a:0.513,c:1},
 {n:'Wildrose',f:'wildrose',g:'Blumen',a:0.822,c:1},
 {n:'Dahlie',f:'dahlie',g:'Blumen',a:1.103},
 {n:'Pfingstrose',f:'pfingstrose',g:'Blumen',a:0.793,c:1},
 {n:'Mohnstrauß',f:'mohn',g:'Blumen',a:0.672,c:1},
 {n:'Japanische Rose',f:'teerose',g:'Blumen',a:0.792,c:1},
 {n:'Kaktus',f:'kaktus',g:'Blumen',a:0.931},
 {n:'Orchidee',f:'orchidee',g:'Blumen',a:0.701,c:1},
 {n:'Orientalisch',f:'kachel',g:'Ornament',a:0.723},
 {n:'Anker',f:'anker',g:'Meer',a:0.938},
 {n:'Sanduhr',f:'sanduhr',g:'Symbole',a:0.717},
 {n:'Gekreuzte Schwerter',f:'schwerter',g:'Krieger',a:0.814},
 {n:'Dolch mit Rose',f:'dolch',g:'Symbole',a:0.559,c:1},
 {n:'Krone',f:'krone',g:'Symbole',a:1.436},
 {n:'Flammendes Herz',f:'herz',g:'Symbole',a:0.772},
 {n:'Mama',f:'mama',g:'Symbole',a:1.313},
 {n:'Pik-Ass',f:'ass',g:'Symbole',a:0.703},
 {n:'Würfel',f:'wuerfel',g:'Symbole',a:1.028},
 {n:'Blitz',f:'blitz',g:'Symbole',a:0.543},
 {n:'Auge im Dreieck',f:'auge3',g:'Symbole',a:1.021},
 {n:'Mond und Sterne',f:'mond',g:'Symbole',a:1.021},
 {n:'Kette',f:'kette',g:'Ornament',a:6.982,band:1},
 {n:'Flechtband',f:'zopf',g:'Ornament',a:5.908,band:1},
 {n:'Zackenband',f:'zacken',g:'Ornament',a:3.413,band:1},
 {n:'Lorbeerband',f:'lorbeer',g:'Ornament',a:5.486,band:1},
 {n:'Stärke',f:'w_staerke',g:'Schrift',a:2.378},
 {n:'Freiheit',f:'w_freiheit',g:'Schrift',a:2.341},
 {n:'Respekt',f:'w_respekt',g:'Schrift',a:2.518},
 {n:'Kämpfer',f:'w_kaempfer',g:'Schrift',a:2.685},
 {n:'Liebe',f:'w_liebe',g:'Schrift',a:1.412},
 {n:'Hoffnung',f:'w_hoffnung',g:'Schrift',a:2.462},
 {n:'Glaube',f:'w_glaube',g:'Schrift',a:1.558},
 {n:'Schicksal',f:'w_schicksal',g:'Schrift',a:2.909},
 {n:'Memento Mori',f:'w_memento',g:'Schrift',a:6.737},
 {n:'Carpe Diem',f:'w_carpe',g:'Schrift',a:2.898},
 {n:'Nur Mut',f:'w_mut',g:'Schrift',a:2.887},
 {n:'Furchtlos',f:'w_furchtlos',g:'Schrift',a:2.988},
 {n:'MMXXVI',f:'w_jahr',g:'Schrift',a:4.021},
 {n:'Für immer',f:'w_immer',g:'Schrift',a:3.012},
 {n:'Sleeve Blumen',f:'s_blumen',g:'Sleeves',a:0.5,c:1,s:1},
 {n:'Sleeve Krieger',f:'s_krieger',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Dschungel',f:'s_dschungel',g:'Sleeves',a:0.5,c:1,s:1},
 {n:'Sleeve Tiefsee',f:'s_tiefsee',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Tempel',f:'s_tempel',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Vögel',f:'s_voegel',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Dunkelheit',f:'s_dunkel',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Bänder',f:'s_baender',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Drachenhaut',f:'s_schuppen',g:'Sleeves',a:0.5,s:1},
 {n:'Geryon',f:'geryon',g:'Himmel und Hölle',a:0.909},
 {n:'Excalibur',f:'excalibur',g:'Krieger',a:0.863},
 {n:'Zauberin',f:'zauberin',g:'Krieger',a:0.707},
 {n:'Don Quijote',f:'quijote',g:'Krieger',a:0.754},
 {n:'Reiter mit Lanze',f:'lanze',g:'Krieger',a:0.797},
 {n:'Mumie',f:'mumie',g:'Tod',a:0.708},
 {n:'Abu Simbel',f:'abu',g:'Ägypten',a:1.076},
 {n:'Piratenkapitän',f:'kapitaen',g:'Krieger',a:0.615,c:1},
 {n:'Über die Planke',f:'planke',g:'Meer',a:0.88},
 {n:'Galeone',f:'galeone',g:'Meer',a:0.827},
 {n:'Schwarzer Riese',f:'riese',g:'Krieger',a:0.681},
 {n:'Hexe im Baum',f:'wurzelhexe',g:'Tod',a:0.841},
 {n:'Mann in der Kutte',f:'kutte',g:'Tod',a:0.803},
 {n:'Wal-Flosse',f:'wal',g:'Meer',a:0.703},
 {n:'Leuchtturm im Sturm',f:'leuchtturm',g:'Meer',a:0.762},
 {n:'Alter Leuchtturm',f:'turm2',g:'Meer',a:0.704},
 {n:'Reiter im Gewitter',f:'blitzreiter',g:'Krieger',a:1.231},
 {n:'Engel im Sturm',f:'sturmengel',g:'Himmel und Hölle',a:0.66},
 {n:'Gerfalke',f:'gerfalke',g:'Vögel',a:0.812},
 {n:'Baumfalke',f:'baumfalke',g:'Vögel',a:0.844},
 {n:'Weißer Falke',f:'weissfalke',g:'Vögel',a:0.641},
 {n:'Schwalben',f:'schwalben',g:'Vögel',a:0.853},
 {n:'Purpurreiher',f:'purpurreiher',g:'Vögel',a:0.674},
 {n:'Reiher mit Aal',f:'reiher',g:'Vögel',a:1.261},
 {n:'Ritt auf dem Geier',f:'greifritt',g:'Vögel',a:1.5},
 {n:'Kondor',f:'kondor',g:'Vögel',a:1.225},
 {n:'Flamingo',f:'flamingo',g:'Vögel',a:0.789,c:1},
 {n:'Fregattvogel',f:'fregatt',g:'Vögel',a:0.624,c:1},
 {n:'Rotkehl-Vogel',f:'rotkehl',g:'Vögel',a:0.624,c:1},
 {n:'Purpurvogel',f:'kotinga',g:'Vögel',a:0.677,c:1},
 {n:'Blauer Vogel',f:'blauvogel',g:'Vögel',a:0.741,c:1},
 {n:'Meise mit Blüte',f:'meise',g:'Vögel',a:0.663,c:1},
 {n:'Vogel mit Blüten',f:'fliegenschnaepper',g:'Vögel',a:0.688,c:1},
 {n:'Leierschwanz',f:'leierschwanz',g:'Vögel',a:0.699,c:1},
 {n:'Star',f:'star',g:'Vögel',a:1.189},
 {n:'Keiler',f:'keiler',g:'Tiere',a:0.908},
 {n:'Bergziege',f:'ziegenbock',g:'Tiere',a:1.131},
 {n:'Widder',f:'widder',g:'Tiere',a:1.278},
 {n:'Kudu',f:'kudu',g:'Tiere',a:0.82},
 {n:'Bock auf dem Felsen',f:'ziegenkampf',g:'Tiere',a:0.798},
 {n:'Wolf in der Kutte',f:'wolfkutte',g:'Tiere',a:0.421},
 {n:'Pferdekopf',f:'pferdekopf',g:'Tiere',a:1.417},
 {n:'Zebras',f:'zebra',g:'Tiere',a:2.415},
 {n:'Wilder Rappe',f:'rappe',g:'Tiere',a:1.206},
 {n:'Giraffe',f:'giraffe',g:'Tiere',a:0.658},
 {n:'Nilpferde',f:'nilpferd',g:'Tiere',a:0.805},
 {n:'Walross',f:'walross',g:'Meer',a:1.263},
 {n:'Flugechse',f:'flugechse',g:'Schlangen und Echsen',a:1.446},
 {n:'Gecko',f:'gecko',g:'Schlangen und Echsen',a:1.738},
 {n:'Leguan',f:'leguan',g:'Schlangen und Echsen',a:0.999},
 {n:'Stachelschwein',f:'stachel',g:'Tiere',a:1.396},
 {n:'Bunte Zikade',f:'zikade',g:'Tiere',a:0.865,c:1},
 {n:'Zikaden',f:'zikaden',g:'Tiere',a:1.198},
 {n:'Falter auf Kamelie',f:'falterblume',g:'Blumen',a:0.77,c:1},
 {n:'Märchenburg',f:'burg',g:'Symbole',a:0.688},
 {n:'Sternschnuppen',f:'sternschnuppen',g:'Symbole',a:0.759},
 {n:'Saturn',f:'saturn',g:'Symbole',a:1.428},
 {n:'Alte Eiche',f:'eiche',g:'Symbole',a:1.282},
 {n:'Große Eiche',f:'eiche2',g:'Symbole',a:1.289},
 {n:'Knorriger Baum',f:'eiche3',g:'Symbole',a:0.708},
 {n:'Schnecke im Rahmen',f:'schnecke',g:'Ornament',a:0.859},
 {n:'Skelett mit Hut',f:'skelettherr',g:'Tod',a:0.829},
 {n:'Gespenst',f:'gespenst',g:'Tod',a:0.754},
 {n:'Rosette',f:'kachel2',g:'Ornament',a:1.048,c:1},
 {n:'Maurische Kachel',f:'kachel3',g:'Ornament',a:1.004},
 {n:'Sternengitter',f:'gitter',g:'Ornament',a:1.097},
 {n:'Blüten-Ornament',f:'ranken',g:'Ornament',a:0.703,c:1},
 {n:'Schwäne',f:'schwaene',g:'Vögel',a:2.313},
 {n:'Feder und Pinsel',f:'federn',g:'Symbole',a:1.548},
 {n:'Satyr',f:'satyr',g:'Himmel und Hölle',a:0.949},
 {n:'Tierkopf-Medaillon',f:'tierkopf',g:'Ornament',a:1.017},
 {n:'Kobold',f:'kobold',g:'Himmel und Hölle',a:2.763},
 {n:'Zwei Gesichter',f:'gesichter',g:'Statuen',a:2.603},
 {n:'Zierde Akanthus',f:'zierde1',g:'Ornament',a:0.547},
 {n:'Zierde Adler',f:'zierde2',g:'Ornament',a:1.359},
 {n:'Zierde Palmette',f:'zierde3',g:'Ornament',a:0.855},
 {n:'Medaillon Paar',f:'medaillon',g:'Ornament',a:1.155},
 {n:'Schlange im Rahmen',f:'schlange',g:'Schlangen und Echsen',a:0.736},
 {n:'Narr im Boot',f:'narrenschiff',g:'Himmel und Hölle',a:0.724},
 {n:'Tanzender Kobold',f:'kobold2',g:'Himmel und Hölle',a:0.758},
 {n:'Drache im Rahmen',f:'drachenei',g:'Himmel und Hölle',a:0.721},
 {n:'Narr mit Bogen',f:'narr',g:'Himmel und Hölle',a:0.777},
 {n:'Renaissance',f:'renaissance',g:'Ornament',a:0.648},
 {n:'Blütenstern',f:'stern2',g:'Ornament',a:0.978},
 {n:'Schlangenstab',f:'aeskulap',g:'Symbole',a:1.129},
 {n:'Alhambra',f:'alhambra',g:'Ornament',a:0.59},
 {n:'Punkt-Mosaik',f:'mosaik',g:'Ornament',a:0.753},
 {n:'Stachelfisch',f:'drachenfisch',g:'Meer',a:1.794},
 {n:'Fliegender Fisch',f:'flugfisch',g:'Meer',a:1.381},
 {n:'Flughähne',f:'flughahn',g:'Meer',a:0.658},
 {n:'Schwertfisch im Sturm',f:'schwertsprung',g:'Meer',a:0.647},
 {n:'Bunter Flughahn',f:'knurrhahn',g:'Meer',a:1.703,c:1},
 {n:'Soldatenfisch',f:'soldatenfisch',g:'Meer',a:1.774,c:1},
 {n:'Sachmet',f:'sachmet',g:'Ägypten',a:0.996},
 {n:'Pharao',f:'pharao',g:'Ägypten',a:0.764},
 {n:'Bastet',f:'bastet',g:'Ägypten',a:0.499},
 {n:'Ägyptische Katze',f:'katze2',g:'Ägypten',a:0.457},
 {n:'Horus',f:'horus',g:'Ägypten',a:0.577},
 {n:'Sarkophag',f:'sarg',g:'Ägypten',a:0.314},
 {n:'Goldener Sarkophag',f:'sarg2',g:'Ägypten',a:0.324},
 {n:'Durga',f:'durga',g:'Statuen',a:0.694},
 {n:'Vishnu auf Garuda',f:'vishnu',g:'Statuen',a:0.596},
 {n:'Khmer-Dämon',f:'khmer',g:'Statuen',a:0.691},
 {n:'Tempelkrieger',f:'krieger2',g:'Statuen',a:0.999},
 {n:'Hanuman kniend',f:'hanuman2',g:'Statuen',a:0.701},
 {n:'Krishna tanzend',f:'krishna',g:'Statuen',a:0.595},
 {n:'Buddha mit Schlangen',f:'nagabuddha',g:'Statuen',a:0.509},
 {n:'Sitzender Buddha',f:'khmerbuddha',g:'Statuen',a:0.882},
 {n:'Geschnitzte Krabbe',f:'kaefer',g:'Japan',a:0.923},
 {n:'Krieger mit Tiger',f:'tigermann',g:'Japan',a:0.654},
 {n:'Bronzespiegel',f:'spiegel',g:'Japan',a:1.001},
 {n:'Affenwächter',f:'affenstatue',g:'Japan',a:0.641},
 {n:'Tsuba',f:'tsuba',g:'Japan',a:0.969},
 {n:'Blume mit Gesicht',f:'nachtblume',g:'Tod',a:0.715},
 {n:'Blick im Dunkeln',f:'augen2',g:'Tod',a:0.715},
 {n:'Kerker',f:'kerker',g:'Tod',a:1.32},
 {n:'Kopf im Licht',f:'licht',g:'Statuen',a:0.785},
 {n:'Melancholie',f:'melancholie',g:'Himmel und Hölle',a:0.796},
 {n:'Apokalyptische Reiter',f:'reiter',g:'Himmel und Hölle',a:0.721},
 {n:'Römerin',f:'roemerin',g:'Statuen',a:0.629},
 {n:'Artemis',f:'artemis',g:'Statuen',a:0.517},
 {n:'Bronzekopf',f:'bronzekopf',g:'Statuen',a:0.564},
 {n:'Der Denker',f:'denker',g:'Statuen',a:0.495},
 {n:'Bärtiger Mann',f:'baertiger',g:'Statuen',a:0.504},
 {n:'Schädel mit Buch',f:'vanitas',g:'Tod',a:1.807},
 {n:'Alter Schädel',f:'schaedel2',g:'Tod',a:0.957},
 {n:'Goldene Hand',f:'hand',g:'Symbole',a:0.285},
 {n:'Lilienband',f:'lilien',g:'Ornament',a:6.144,band:1},
 {n:'Wellenband',f:'wellenband',g:'Ornament',a:5.486,band:1},
 {n:'Rautenband',f:'rauten',g:'Ornament',a:4.389,band:1},
 {n:'Familie zuerst',f:'w_famzuerst',g:'Schrift',a:3.765},
 {n:'Nie aufgeben',f:'w_nieauf',g:'Schrift',a:3.898},
 {n:'Kein Zurück',f:'w_keinzurueck',g:'Schrift',a:3.918},
 {n:'Mein Weg',f:'w_meinweg',g:'Schrift',a:2.909},
 {n:'Bruder',f:'w_bruder',g:'Schrift',a:2.265},
 {n:'Schwester',f:'w_schwester',g:'Schrift',a:2.63},
 {n:'Papa',f:'w_papa',g:'Schrift',a:1.48},
 {n:'Zuhause',f:'w_zuhause',g:'Schrift',a:2.037},
 {n:'Wahrheit',f:'w_wahrheit',g:'Schrift',a:4.655},
 {n:'Veni Vidi Vici',f:'w_veni',g:'Schrift',a:6.194},
 {n:'Amor Fati',f:'w_amor',g:'Schrift',a:4.712},
 {n:'Überleben',f:'w_ueberleben',g:'Schrift',a:2.954},
 {n:'Einzelgänger',f:'w_einzel',g:'Schrift',a:3.802},
 {n:'Natur',f:'w_natur',g:'Schrift',a:1.82},
 {n:'Träumer',f:'w_traeumer',g:'Schrift',a:2.535},
 {n:'Wild und frei',f:'w_wildfrei',g:'Schrift',a:2.965},
 {n:'Carpe Noctem',f:'w_noctem',g:'Schrift',a:6.564},
 {n:'Bonn',f:'w_bonn',g:'Schrift',a:2.157},
 {n:'Rheinland',f:'w_rhein',g:'Schrift',a:3.368},
 {n:'Vergib mir',f:'w_vergib',g:'Schrift',a:2.37},
 {n:'Ohne Angst',f:'w_ohneangst',g:'Schrift',a:3.692},
 {n:'Karma',f:'w_karma',g:'Schrift',a:3.325},
 {n:'Zeit heilt',f:'w_zeit',g:'Schrift',a:2.098},
 {n:'Unsterblich',f:'w_unsterblich',g:'Schrift',a:3.539},
 {n:'Sleeve Ägypten',f:'s_aegypten',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Piraten',f:'s_piraten',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Apokalypse',f:'s_apokalypse',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Indien',f:'s_indien',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Sturm',f:'s_sturm',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Wald',f:'s_wald',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Barock',f:'s_barock',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Echsen',f:'s_reptilien',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Sagen',f:'s_sagen',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Kosmos',f:'s_kosmos',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Marmor',f:'s_marmor',g:'Sleeves',a:0.5,s:1},
 {n:'Sleeve Vergänglichkeit',f:'s_vanitas',g:'Sleeves',a:0.5,s:1}];
export const GRUPPEN=['Sleeves','Tiere','Vögel','Schlangen und Echsen','Meer','Japan','Tod','Krieger','Himmel und Hölle','Statuen','Ägypten','Blumen','Symbole','Ornament','Schrift','Narben'];
// Narben: helle, wulstige Linien mit Stichspuren
function narbe(g,L){g.lineCap='round';for(const[x0,y0,x1,y1,w]of L){g.strokeStyle='rgba(205,140,130,.9)';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+10,(y0+y1)/2-12,x1,y1);g.stroke();
 g.strokeStyle='rgba(240,200,190,.8)';g.lineWidth=w*.35;g.stroke();g.strokeStyle='rgba(170,100,95,.8)';g.lineWidth=3;for(let t=.1;t<.95;t+=.12){const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,dx=-(y1-y0),dy=x1-x0,l=Math.hypot(dx,dy);g.beginPath();g.moveTo(x-dx/l*w*.9,y-dy/l*w*.9);g.lineTo(x+dx/l*w*.9,y+dy/l*w*.9);g.stroke()}}}

// Stellen am Körper: [Schlüssel, Name, Kamera-Blick]
export const ORTE=[['armL','Ganzer Arm links','oben'],['armR','Ganzer Arm rechts','oben'],['beinL','Ganzes Bein links','beine'],['beinR','Ganzes Bein rechts','beine'],['rueckenG','Ganzer Rücken','ruecken'],
 ['brust','Brust','oben'],['bauch','Bauch','oben'],['ruecken','Rücken','ruecken'],['kreuz','Unterer Rücken','ruecken'],['hals','Hals seitlich','gesicht'],['kehle','Kehle','gesicht'],['nacken','Nacken','ruecken'],['gesicht','Gesicht','gesicht'],
 ['schulterL','Schulter links','oben'],['schulterR','Schulter rechts','oben'],['oarmL','Oberarm links','oben'],['oarmR','Oberarm rechts','oben'],['uarmL','Unterarm links','oben'],['uarmR','Unterarm rechts','oben'],
 ['oschenkelL','Oberschenkel links','beine'],['oschenkelR','Oberschenkel rechts','beine'],['wadeL','Wade links','beine'],['wade','Wade rechts','beine']];
// Ebene: m Motiv, o Stelle, x/y Verschiebung (-1..1), s Größe, r Drehung (Grad), a Deckkraft
export const GANZ={armL:1,armR:1,beinL:1,beinR:1};
export const ebene=(m=16,o='brust')=>({m,o,x:0,y:0,s:1,r:0,a:1});
// alte Speicherform {stelle: motiv+1} -> Liste von Ebenen
export function liste(t){if(Array.isArray(t))return t;return Object.entries(t||{}).map(([o,v])=>({...ebene(v-1,o)}))}
// Gesichtsnarben (Editor "Gesicht"): fertige Ebenen mit dem Motiv "Narbe"
const NB=MOTIVE.findIndex(m=>m.n=='Narbe');
export const NARBEN=[['','Keine',[]],['braue','Augenbraue',[{o:'gesicht',x:-.5,y:.42,s:.3,r:-20,a:.9}]],['wange','Wange',[{o:'gesicht',x:.5,y:-.1,s:.42,r:30,a:.85}]],['lippe','Lippe',[{o:'gesicht',x:.18,y:-.58,s:.2,r:-75,a:.9}]],['kreuz','Nase quer',[{o:'gesicht',x:0,y:.1,s:.5,r:65,a:.8},{o:'gesicht',x:.05,y:.1,s:.45,r:-60,a:.7}]],['viele','Viele',[{o:'gesicht',x:-.5,y:.42,s:.3,r:-20,a:.9},{o:'gesicht',x:.5,y:-.1,s:.42,r:30,a:.85},{o:'gesicht',x:.18,y:-.58,s:.2,r:-75,a:.9}]]];
const narbenEbenen=k=>((NARBEN.find(n=>n[0]==k)||[])[2]||[]).map(e=>({...ebene(NB),...e}));


// ---- Bilder laden: erst wenn ein Motiv gebraucht wird ----
const BI=new Map,warte=new Set;export const beiBild=f=>warte.add(f);
const hol=n=>{let b=BI.get(n);if(b)return b;const im=new Image();b={im,ok:false};b.p=new Promise(r=>{im.onload=()=>{b.ok=true;r()};im.onerror=()=>{b.weg=true;BI.delete(n);r()}});im.src='a/tat/'+n+'.jpg';BI.set(n,b);return b};
let offen=Promise.resolve();export const fertig=()=>offen;
// Texturen auf der Grafikkarte: nur die letzten paar behalten
const TX=new Map;function tex(e){const M=MOTIVE[e.m],k=e.m;let t=TX.get(k);if(t){TX.delete(k);TX.set(k,t);return t}
 if(M.d){const c=document.createElement('canvas');c.width=c.height=256;M.d(c.getContext('2d'));t=new T.CanvasTexture(c)}else{t=new T.Texture(hol(M.f).im);if(!M.c)t.format=T.RedFormat;t.needsUpdate=true}
 t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;t.wrapS=T.ClampToEdgeWrapping;if(M.band||M.s)t.wrapS=T.RepeatWrapping;TX.set(k,t);
 while(TX.size>5){const[o,a]=TX.entries().next().value;a.dispose();TX.delete(o)}return t}
// Vorschaubild für den Editor (aus einem gemeinsamen Blatt, 8 je Reihe, 112 Punkte)
export function bild(i,s=56){const c=document.createElement('canvas'),q=Math.min(2,window.devicePixelRatio||1);c.width=c.height=s*q;c.style.width=c.style.height=s+'px';const g=c.getContext('2d'),M=MOTIVE[i];g.fillStyle='#d9b99a';g.fillRect(0,0,s*q,s*q);if(!M)return c;
 if(M.d){g.scale(s*q/256,s*q/256);M.d(g);return c}
 const b=hol('blatt'),z=()=>{if(b.ok)g.drawImage(b.im,i%8*112,(i>>3)*112,112,112,0,0,s*q,s*q)};if(b.ok)z();else b.p.then(z);return c}

// Projektion in die Hautkarte: eben (k=0), rund um ein Glied (k=1) oder rund um den ganzen Arm / das ganze Bein (k=2). uL = Lage (x, y, Größe, Drehung), uAl = Deckkraft
const PV=`uniform vec2 uOff;attribute vec4 glied;varying vec3 vP,vN;varying vec4 vG;void main(){vP=position;vN=normal;vG=glied;gl_Position=vec4(uv*2.-1.+uOff,0.,1.);}`;
const PF=`precision highp float;uniform sampler2D uA;uniform int uK,uTyp,uBand;uniform vec3 uO,uN,uU,uX,uD,uO2,uD2;uniform vec4 uL,uGl;uniform float uAs,uW,uH,uT0,uT1,uL0,uS,uR,uAl;varying vec3 vP,vN;varying vec4 vG;
void main(){vec3 q=vP-uO,n=normalize(vN);vec2 st;float ok,gl=dot(vG,uGl);
 if(uK==0){st=vec2(dot(q,uX)/uW+.5,.5-dot(q,uU)/uH);ok=smoothstep(.02,.3,dot(n,uN))*step(-.02,dot(q,uN));}
 else if(uK==1){float t=dot(q,uD)/uL0;vec3 r=q-uD*t*uL0;float a=atan(dot(r,cross(uX,uD)),dot(r,uX));st=vec2(uBand==1?a/6.2832+.5:a/uS+.5,(uT1-t)/(uT1-uT0));st.y=1.-st.y;ok=step(length(r),uR)*smoothstep(.0,.25,dot(n,normalize(r)))*smoothstep(.15,.5,gl);}
 else{vec3 e=vP-uO2;float t1=dot(e,uD),t2=dot(e,uD2),m=smoothstep(-.05,.05,(t1+t2)*.5);vec3 D=normalize(mix(uD,uD2,m)),r=e-mix(uD*t1,uD2*t2,m);r-=D*dot(r,D);vec3 X=normalize(uX-D*dot(uX,D));
  float a=atan(dot(r,cross(X,D)),dot(r,X));st=vec2(a/6.2832+.5,(uL0+mix(t1,t2,m)-uT0)/(uT1-uT0));ok=smoothstep(.36,.72,gl);}
 vec2 p=st-.5-vec2(uL.x,-uL.y)*(uK==2?vec2(.5,.12):vec2(.5));if(uBand==1)p.x=fract(p.x+.5)-.5;
 if(uK==2&&uBand==0)p=vec2((fract(p.x+.5)-.5)*uW,p.y*uH);
 float cr=cos(uL.w),sr=sin(uL.w);if(uBand==0){p.x*=uAs;p=mat2(cr,sr,-sr,cr)*p;p.x/=uAs;p/=uL.z;}else p.y/=uK==2?1.:uL.z;
 st=p+.5;
 if(st.y<0.||st.y>1.||(uBand==0&&(st.x<0.||st.x>1.))||ok<.004)discard;
 vec4 s=texture2D(uA,st);vec3 k;float al;
 if(uTyp==2){k=1.-s.rgb;al=s.a;}else{k=1.-(uTyp==1?s.rgb:s.rrr);k=max(k-.02,0.)*1.02;k=1.-pow(max(1.-k,vec3(0.)),vec3(1.7));al=smoothstep(.0,.55,max(k.r,max(k.g,k.b)));k=min(vec3(1.),k/max(al,.001))*vec3(1.,.965,.91);}
 float fd=1.-uAl;k=mix(k,vec3(.76,.69,.64)*max(k.r,max(k.g,k.b)),fd*.55);al*=uAl*ok;gl_FragColor=vec4(k*al,al);}`;
let PM=null,CM=null,TMP=null;const QS=new T.Scene(),OC=new T.OrthographicCamera(-1,1,1,-1,0,1);
function mat(){if(PM)return PM;const v3=()=>({value:new T.Vector3()});PM=new T.ShaderMaterial({uniforms:{uA:{value:null},uTyp:{value:0},uAs:{value:1},uO2:v3(),uD2:v3(),uGl:{value:new T.Vector4()},uOff:{value:new T.Vector2()},uK:{value:0},uBand:{value:0},uO:v3(),uN:v3(),uU:v3(),uX:v3(),uD:v3(),uL:{value:new T.Vector4(0,0,1,0)},uW:{value:1},uH:{value:1},uT0:{value:0},uT1:{value:1},uL0:{value:1},uS:{value:1},uR:{value:.1},uAl:{value:1}},vertexShader:PV,fragmentShader:PF,side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.NoBlending});
 // Ebenen übereinander: Tinte deckt wie echte Farbe (vormultipliert, "über")
 CM=new T.ShaderMaterial({uniforms:{uM:{value:null}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D uM;varying vec2 vU;void main(){gl_FragColor=texture2D(uM,vU);}',depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),CM);q.frustumCulled=false;QS.add(q);return PM}
// Anteil Arm links/rechts, Bein links/rechts je Hautpunkt (damit Sleeves nicht auf Brust oder Hüfte rutschen)
function glied(fig){if(fig.gliedA)return fig.gliedA;const g=fig.m.body.geometry,I=g.attributes.skinIndex,W=g.attributes.skinWeight,n=I.count,A=new Float32Array(n*4),art=fig.BN.map(b=>/upperarm|lowerarm|hand|thumb|index|middle|ring|pinky/.test(b)?/_l$/.test(b)?0:1:/thigh|calf|foot|ball/.test(b)?/_l$/.test(b)?2:3:-1);
 for(let i=0;i<n;i++)for(let c=0;c<4;c++){const a=art[I.getComponent(i,c)];if(a>=0)A[i*4+a]+=W.getComponent(i,c)}return fig.gliedA=new T.BufferAttribute(A,4)}
// Stelle -> Projektion aus den Gelenken (Ruhehaltung). Maße in m: Bilder behalten ihr Seitenverhältnis und passen in B x H
function ort(o,J,M){const V=(x,y,z)=>new T.Vector3(x,y,z),j=n=>J[n].clone(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),nX=V(-1,0,0),nZ=V(0,0,-1),alt=!!M.d,as=M.a||1;
 const passt=(B,H)=>{if(M.band)return[B,B/as];const h=Math.min(H,B/as);return[h*as,h]};
 const limb=(gl,a,b,out,rad,mitte,B,H,t0,t1,span)=>{const A=j(a),E=j(b),d=E.clone().sub(A),L=d.length();d.normalize();const e=out.clone().addScaledVector(d,-out.dot(d)).normalize();let S=span;if(!alt){const[w,h]=M.band?[0,Math.PI*2*rad/as]:passt(B,H);S=w/rad;t0=mitte-h/2/L;t1=mitte+h/2/L}return{k:1,O:A,D:d,L,T0:t0,T1:t1,X:e,S,R:rad*1.75,gl}};
 const flach=(O,N,U,Xa,W,H,B,HH)=>{if(!alt)[W,H]=passt(B,HH);return{k:0,O,N,U,X:Xa,W,H}};
 // ganzer Arm / ganzes Bein: Umfang = Breite des Bildes, v von oben bis Handgelenk / Knöchel
 const ganz=(gl,a,b,c,out,rad,oben,unten)=>{const A=j(a),E=j(b),H=j(c),d=E.clone().sub(A),L=d.length(),d2=H.clone().sub(E),L2=d2.length();d.normalize();d2.normalize();const len=L+L2-unten+oben;let W=1,HH=1;if(!M.s&&!M.band){const h=Math.min(.2,.62*Math.PI*2*rad/as);W=Math.PI*2*rad/(h*as);HH=len/h}
  return{k:2,O:A,O2:E,D:d,D2:d2,L,T0:-oben,T1:L+L2-unten,X:out,S:1,W,H:HH,gl,len,rad}};
 const AL=.055;
 switch(o){case'brust':return flach(j('spine_03').add(V(0,alt?.11:.145,0)),Z,Y,X,.25,.17,.34,.21);case'bauch':return flach(j('spine_01').add(V(0,.06,0)),Z,Y,X,.15,.17,.22,.24);
  case'ruecken':return flach(j('spine_03').add(V(0,alt?.02:.09,0)),nZ,Y,nX,.3,.3,.33,.36);case'rueckenG':return flach(j('spine_03').add(V(0,.045,0)),nZ,Y,nX,.3,.3,.42,.48);case'kreuz':return flach(j('spine_01').add(V(0,.03,0)),nZ,Y,nX,.26,.14,.28,.15);
  case'hals':return flach(j('neck_01').add(V(0,.03,0)),X,Y,nZ,.07,.07,.08,.09);case'kehle':return flach(j('neck_01').add(V(0,.02,.02)),Z,Y,X,.08,.07,.10,.08);case'nacken':return flach(j('neck_01').add(V(0,.03,0)),nZ,Y,nX,.08,.08,.11,.10);
  case'gesicht':return flach(j('head').add(V(0,.035,0)),Z,Y,X,.13,.15,.13,.15);
  case'schulterL':return flach(j('upperarm_l').add(V(.01,.02,0)),X,Y,nZ,.13,.13,.15,.16);case'schulterR':return flach(j('upperarm_r').add(V(-.01,.02,0)),nX,Y,Z,.13,.13,.15,.16);
  case'oarmL':return limb(0,'upperarm_l','lowerarm_l',X,AL,.50,.17,.21,.25,.72,1.6);case'oarmR':return limb(1,'upperarm_r','lowerarm_r',nX,AL,.50,.17,.21,.25,.72,1.6);
  case'uarmL':return limb(0,'lowerarm_l','hand_l',Z,.042,.45,.135,.2,.15,.7,1.5);case'uarmR':return limb(1,'lowerarm_r','hand_r',Z,.042,.45,.135,.2,.15,.7,1.5);
  case'oschenkelL':return limb(2,'thigh_l','calf_l',Z,.088,.50,.22,.29,.15,.75,1.5);case'oschenkelR':return limb(3,'thigh_r','calf_r',Z,.088,.50,.22,.29,.15,.75,1.5);
  case'wadeL':return limb(2,'calf_l','foot_l',nZ,.058,.34,.16,.23,.08,.55,1.7);case'wade':return limb(3,'calf_r','foot_r',nZ,.058,.34,.16,.23,.08,.55,1.7);
  case'armL':return ganz(0,'upperarm_l','lowerarm_l','hand_l',X,.048,.055,.004);case'armR':return ganz(1,'upperarm_r','lowerarm_r','hand_r',nX,.048,.055,.004);
  case'beinL':return ganz(2,'thigh_l','calf_l','foot_l',X,.075,.02,.05);case'beinR':return ganz(3,'thigh_r','calf_r','foot_r',nX,.075,.02,.05)}}
// Alle Ebenen (und Gesichtsnarben) in die Tattoo-Schicht der Haut malen. Kostet einen Augenblick, darum nur beim Ändern. Fehlen Bilder noch, wird gemalt, sobald sie da sind
export function tattoos(R,fig,tat){const u=fig.skin.userData.u;if(!u.uTat)return;const L=[...liste(tat),...narbenEbenen(fig.d&&fig.d.narbe)].filter(e=>MOTIVE[e.m]),nr=fig.tatNr=(fig.tatNr||0)+1;
 if(!L.length){u.uTat.value=blank;return}
 const fehlt=[...new Set(L.map(e=>MOTIVE[e.m]).filter(M=>M.f&&!hol(M.f).ok))];
 if(fehlt.length){offen=Promise.all(fehlt.map(M=>hol(M.f).p)).then(()=>{if(fig.tatNr==nr&&fig.root.parent)malen(R,fig,u,L.filter(e=>!MOTIVE[e.m].f||hol(MOTIVE[e.m].f).ok))});return}
 malen(R,fig,u,L)}
function malen(R,fig,u,L){const G_=L.some(e=>MOTIVE[e.m].f)?2048:1024,opt={depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4};let rt=fig.tatRT;if(rt&&rt.width!=G_){rt.dispose();rt=null}
 if(!rt)rt=fig.tatRT=new T.WebGLRenderTarget(G_,G_,opt);u.uTat.value=rt.texture;if(TMP&&TMP.width!=G_){TMP.dispose();TMP=null}
 if(!TMP)TMP=new T.WebGLRenderTarget(G_,G_,{depthBuffer:false,generateMipmaps:false});
 const body=fig.m.body,G=body.geometry,g=new T.BufferGeometry();g.setAttribute('position',G.attributes.position);g.setAttribute('normal',G.attributes.normal);g.setAttribute('uv',G.attributes.uv);g.setAttribute('glied',glied(fig));g.setIndex(new T.BufferAttribute(fig.tAll||G.index.array,1));
 const m=mat(),me=new T.Mesh(g,m),sc=new T.Scene();me.frustumCulled=false;sc.add(me);const J=Object.fromEntries(fig.BN.map((b,i)=>[b,fig.J[i]]));
 const old=R.getRenderTarget(),ac=R.autoClear,cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.autoClear=false;R.setClearColor(0,0);
 L=L.filter(e=>ort(e.o,J,MOTIVE[e.m]));rt.texture.generateMipmaps=false;R.setRenderTarget(rt);R.clear(true,false,false);
 L.forEach((e,i)=>{const M=MOTIVE[e.m],p=ort(e.o,J,M),U=m.uniforms;U.uA.value=tex(e);U.uTyp.value=M.d?2:M.c?1:0;U.uK.value=p.k;U.uBand.value=p.k&&(M.band||M.s&&p.k==2)?1:0;U.uO.value.copy(p.O);U.uX.value.copy(p.X);
  U.uAs.value=M.a||1;U.uL.value.set(e.x||0,e.y||0,Math.max(.15,e.s||1),(e.r||0)*Math.PI/180);U.uAl.value=Math.min(1,Math.max(.1,e.a??1));
  if(p.k==0){U.uN.value.copy(p.N);U.uU.value.copy(p.U);U.uW.value=p.W;U.uH.value=p.H}else{U.uD.value.copy(p.D);U.uL0.value=p.L;U.uT0.value=p.T0;U.uT1.value=p.T1;U.uS.value=p.S;U.uR.value=p.R||1;U.uGl.value.set(+(p.gl==0),+(p.gl==1),+(p.gl==2),+(p.gl==3));
   if(p.k==2){U.uO2.value.copy(p.O2);U.uD2.value.copy(p.D2);U.uW.value=p.W;U.uH.value=p.H;if(M.band){const h=Math.PI*2*p.rad/M.a/p.len;U.uT0.value=p.T0+p.len*(.5-h/2);U.uT1.value=p.T0+p.len*(.5+h/2)}}}
  // Ebene einzeln malen (Ränder 1 Pixel breiter gegen Nähte), dann über die bisherigen legen
  R.setRenderTarget(TMP);R.clear(true,false,false);for(const[x,y]of[[2,2],[-2,2],[2,-2],[-2,-2],[0,0]]){U.uOff.value.set(x/G_,y/G_);R.render(sc,OC)}
  if(i==L.length-1)rt.texture.generateMipmaps=true;CM.uniforms.uM.value=TMP.texture;R.setRenderTarget(rt);R.render(QS,OC)});
 R.setRenderTarget(old);R.autoClear=ac;R.setClearColor(cc,ca);g.dispose()}
