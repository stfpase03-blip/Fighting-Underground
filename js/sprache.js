// Sprache: Deutsch ist der Grundtext, Englisch wird beim Anzeigen ersetzt.
// Ein Beobachter übersetzt jeden neuen Text auf der Seite (Menü, Editor, Anzeigen) automatisch.
import{E,beiAenderung}from'./einst.js';
const EN={
'Kampf starten':'Start fight','KAMPF STARTEN':'START FIGHT','1 gegen 1 · Liga':'1 vs 1 · League','Massaker':'Massacre','Gegner in Wellen, Waffen, viel Blut':'Waves of enemies, weapons, lots of blood',
'Kämpfer-Editor':'Fighter editor','Körper, Gesicht, Outfit':'Body, face, outfit','Training':'Training','Ohne Leben, ohne Zeit':'No health, no timer','Bewegungen':'Moves','Alle Techniken in Zeitlupe':'All techniques in slow motion',
'Liga von vorn':'Restart league','Einstellungen':'Settings','Steuerung':'Controls','Zurück':'Back','Weiter':'Continue','Menü':'Menu','Noch mal':'Again','Fertig':'Done',
'Quer gehalten ist das Bild größer.':'Turn your phone sideways for a bigger view.',
'Ton':'Sound','Grafik':'Graphics','Sprache':'Language','Gesamtlautstärke':'Master volume','Schläge und Treffer':'Punches and hits','Musik und Atmosphäre':'Music and atmosphere',
'Qualität':'Quality','Niedrig':'Low','Mittel':'Medium','Hoch':'High','Ultra':'Ultra','Stil':'Style','Echt':'Realistic','Comic':'Comic',
'Kamera-Wackeln':'Screen shake','Treffer-Pause':'Hit stop','Kurzes Einfrieren bei harten Treffern':'Short freeze on heavy hits','Bildschirm wackelt bei Treffern':'Screen shakes on hits',
'Tasten-Größe':'Button size','Tasten-Sichtbarkeit':'Button opacity','Schwierigkeit':'Difficulty','Leicht':'Easy','Normal':'Normal','Schwer':'Hard',
'Niedrig: schnell, ohne Schatten. Ultra: volle Schärfe, braucht ein neues Handy.':'Low: fast, no shadows. Ultra: full sharpness, needs a recent phone.',
'Wird automatisch gespeichert.':'Saved automatically.','Deutsch':'Deutsch','English':'English',
'Lade ...':'Loading ...','Tipp':'Tip','Kampf!':'Fight!','Zeit!':'Time!','K.O.':'K.O.','Volltreffer':'Critical hit','Deckung gebrochen':'Guard broken',
'Du liegst.':'You are down.','Steh auf und versuch es noch mal.':'Get up and try again.','Du':'You',
'Sie kommen von links und rechts, Welle um Welle. Wie weit schaffst du es? Wähle deine Waffe.':'They come from left and right, wave after wave. How far can you get? Choose your weapon.',
'Fäuste':'Fists','Schlagring':'Brass knuckles','Schlagstock':'Baton','Messer':'Knife','Wellen':'Waves',
'Schlag':'Punch','Tritt':'Kick','Führhand, weiter tippen: Gerade, Haken':'Jab, keep tapping: cross, hook','Vor + Schlag':'Forward + punch','Schwinger':'Overhand','Zurück + Schlag':'Back + punch','Leberhaken':'Liver hook','Hoch + Schlag':'Up + punch','Aufwärtshaken':'Uppercut','Runter + Schlag':'Down + punch','Tiefer Körpertreffer':'Low body shot','Tritt zum Bauch':'Body kick','Vor + Tritt':'Forward + kick','Stoßtritt':'Push kick','Zurück + Tritt':'Back + kick','Seittritt':'Side kick','Hoch + Tritt':'Up + kick','Kopftritt':'Head kick','Runter + Tritt':'Down + kick','Beintritt':'Leg kick','Runter':'Down','Ducken, hohe Treffer gehen vorbei':'Duck, high hits miss','2× vor / zurück':'2× forward / back','Schneller Schritt':'Quick step',
'Blocken geht von allein, solange du stehst oder zurückgehst. Ist der schmale Balken leer, bricht deine Deckung. Am Computer: Pfeiltasten, J und K.':'You block automatically while standing or moving back. When the thin bar is empty, your guard breaks. On a computer: arrow keys, J and K.',
'Führhand':'Jab','Gerade':'Cross','Haken':'Hook','Körpertreffer':'Body shot','Block':'Block','K.o.':'K.O.','Zeitlupe an':'Slow motion on','Zeitlupe aus':'Slow motion off',
'Körper':'Body','Gesicht':'Face','Haare':'Hair','Tattoos':'Tattoos','Kleidung':'Clothes','Geschlecht':'Sex','Mann':'Man','Frau':'Woman','Muskeln':'Muscles','Gewicht':'Weight','Brust':'Chest','Form':'Shape','Schultern':'Shoulders','Brustmuskel':'Pecs','Oberarme':'Upper arms','Taille':'Waist','Hüfte':'Hips','Po':'Butt','Oberschenkel':'Thighs','Beinlänge':'Leg length',
'Zufall':'Random','Zurücksetzen':'Reset','Ganzer Körper':'Full body','Hautfarbe':'Skin tone','Augen':'Eyes','Augenbrauen':'Eyebrows','Bart':'Beard','Frisur':'Hairstyle','Haarfarbe':'Hair color','Eigene Haarfarbe':'Custom hair color','Eigene Farbe':'Custom color','Farbe':'Color','Streifen':'Stripes','Sohle':'Sole','Gürtel':'Belt','Oben':'Top','Unten':'Bottom','Hände':'Hands','Füße':'Feet','Keins':'None','Motiv':'Design','Stelle':'Spot',
'Boxershorts':'Boxer shorts','Jogginghose':'Sweatpants','Kampfsporthose':'Martial arts pants','Kampfsportjacke':'Martial arts jacket','Lederjacke':'Leather jacket','Tanktop':'Tank top','Sport-BH':'Sports bra','Bikinihose / Slip':'Bikini bottom','Handschuhe':'Gloves','Bandagen':'Hand wraps','Schuhe':'Shoes','Barfuß':'Barefoot','Nichts':'Nothing',
'Glatze':'Bald','Kurz':'Short','Kurz glatt':'Short straight','Lang':'Long','Pferdeschwanz':'Ponytail','Zopf':'Braid','Strubbelig':'Messy','Wuschelig':'Fluffy','Seitenscheitel':'Side part','Stufen':'Layered','Bob glatt':'Straight bob','Bob mit Pony':'Bob with bangs','Bob rund':'Round bob','Stoppeln':'Stubble','Glatt':'Smooth','Kräftig':'Strong','Schmal':'Thin','Buschig':'Bushy','Dicht':'Thick','Fein':'Fine','Bogen':'Arched',
'Blau':'Blue','Braun':'Brown','Grau':'Gray','Grün':'Green','Hellblau':'Light blue','Hellbraun':'Light brown',
'Anker':'Anchor','Bauch':'Belly','Dolch':'Dagger','Familie':'Family','Flammen':'Flames','Hals':'Neck','Herz':'Heart','Kompass':'Compass','Mama':'Mom','Oberarm links':'Left upper arm','Oberarm rechts':'Right upper arm','Rose':'Rose','Rücken':'Back','Schrift':'Script','Schwalbe':'Swallow','Stacheldraht':'Barbed wire','Stern':'Star','Totenkopf':'Skull','Tribal-Band':'Tribal band','Unterarm links':'Left forearm','Unterarm rechts':'Right forearm','Wade':'Calf','Welle':'Wave',
'Pause':'Pause','Spieler':'Player','Kämpfer':'Fighter','Kämpferin':'Female fighter','Wähle deinen Kämpfer':'Choose your fighter','Gegner: nur Männer':'Opponents: men only','Gegner: nur Frauen':'Opponents: women only','Gegner: Männer und Frauen gemischt':'Opponents: men and women mixed','Name':'Name','Üben':'Practice','Technik':'Technique','Editor':'Editor','MMA-Shorts':'MMA shorts','Bikini':'Bikini','Tanga':'Thong','Jeans':'Jeans','Hoodie':'Hoodie','T-Shirt':'T-shirt','Sparringspartner':'Sparring partner','Los':'Go','Steuerkreuz':'D-pad'};
// Muster mit Zahlen/Namen
const PM=[[/^Runde (\d+)$/,'Round $1'],[/^Level (\d+)$/,'Level $1'],[/^Level (\d+) geschafft$/,'Level $1 cleared'],[/^(\d+) Treffer$/,'$1 hits'],[/^(\d+) besiegt$/,'$1 defeated'],
[/^Gegner (\d+): (.*)$/,'Opponent $1: $2'],[/^Lade (.*) \.\.\.$/,'Loading $1 ...'],[/^(.*) liegt\.$/,'$1 is down.'],[/^Bestes Level: (\d+)$/,'Best level: $1'],
[/^Level (\d+) · noch (\d+) · (\d+) besiegt$/,'Level $1 · $2 left · $3 defeated'],[/^Level (\d+), (\d+) besiegt\. Bestes Level: (\d+)\.$/,'Level $1, $2 defeated. Best level: $3.'],
[/^Nächster Gegner: (.*) \((\d+) von (\d+)\)$/,'Next opponent: $1 ($2 of $3)'],[/^Du hast alle geschlagen\. Ab jetzt werden sie noch stärker\. Nächster Gegner: (.*)$/,'You beat them all. From now on they get even stronger. Next opponent: $1'],
[/^Größe (.*) m$/,'Height $1 m'],[/^Hautton (.*)$/,'Skin tone $1'],[/^Massaker · (.*)$/,'Massacre · $1'],[/^Gegner (\d+) von (\d+)$/,'Opponent $1 of $2']];
// t(): Text in der gewählten Sprache (für Code, der Text selbst baut)
export function t(s){if(E.lang!='en'||typeof s!='string')return s;const k=s.trim();if(!k)return s;if(EN[k])return s.replace(k,EN[k]);for(const[r,v]of PM)if(r.test(k))return s.replace(k,k.replace(r,(...a)=>v.replace(/\$(\d)/g,(_,i)=>t(a[i]))));return s}
const DE=new WeakMap();
function knoten(n){if(n.nodeType==3){if(!n.nodeValue.trim())return;let de=DE.get(n);if(de===undefined||(n.__fu!==n.nodeValue)){de=n.nodeValue;DE.set(n,de)}const v=E.lang=='en'?t(de):de;if(v!==n.nodeValue)n.nodeValue=v;n.__fu=v;return}
 if(n.nodeType!=1||n.tagName=='SCRIPT'||n.tagName=='STYLE')return;for(const a of['aria-label','placeholder']){if(!n.hasAttribute(a))continue;let k='__de_'+a;if(n[k]===undefined)n[k]=n.getAttribute(a);n.setAttribute(a,E.lang=='en'?t(n[k]):n[k])}for(const c of n.childNodes)knoten(c)}
export function uebersetzen(){knoten(document.body);document.documentElement.lang=E.lang}
let MO=null;
beiAenderung((e,k)=>{if(k&&k!='lang')return;if(!document.body){addEventListener('DOMContentLoaded',uebersetzen);return}uebersetzen();
 if(!MO){MO=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)knoten(n)});MO.observe(document.body,{childList:true,subtree:true})}});
