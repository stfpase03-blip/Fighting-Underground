# Fighting Underground (früher "Blanke Fäuste 3D")

Realistisches 3D-Kampfspiel fürs Handy, Kamera von der Seite (wie Shadow Fight 3). Mit dem Nutzer Deutsch sprechen: kurz, einfach, kein Fachchinesisch. Nach jedem Schritt zeigen und warten.

## Stand
- [x] Schritt 1: zwei Kämpfer mit Schlag, Tritt, Block, Treffer, K.o.
- [x] Schritt 2: Wunden, Blut und Töne. Blaue Flecken, Platzwunden, Schwellungen und Blut direkt auf die Haut, genau an der Trefferstelle, im Kampf schlimmer
- [x] Schritt 3: Editor. Mann/Frau, Körperbau, fertige Gesichter, Hautfarbe, viele Frisuren, viele Tattoos, Kleidung mit freien Farben (Boxershorts, MMA-Shorts, Jogginghose, Jeans, Tanktop, T-Shirt, Hoodie, Lederjacke, Kampfsportanzug, Handbandagen, Handschuhe, Schuhe oder barfuß)
- [x] Schritt 4: Kleidung, Gürtel und lange Haare schwingen mit Federknochen. Nichts sticht durch. Blut, Schmutz und Risse auf Stoff
- Schritt 4 Fortschritt (Plan, abhaken was fertig ist):
  - [x] js/feder.js: Federpunkte (Pendel mit Feder, Schwerkraft, Boden, Kugeln am Körper als Hindernis); Verschiebung im Vertex-Shader nach dem Skinning, je Punkt Gewicht `fw` (bis 4 Federn je Teil); Stoff nur nach außen/seitlich (nie in den Körper)
  - [x] Haare: lange Teile hängen an 3 Federn (links, hinten, rechts), Pferdeschwanz/Zopf
  - [x] Kleidung: Shorts- und Hosenbeine, Saum der Kampfsportjacke, Kapuze, Gürtel mit Knoten und 2 Enden (kleider.py)
  - [x] Nichts sticht durch: Schichten (Schuhe < Hose < Oberteil < Gürtel), äußere Teile mindestens 3 mm über inneren (in mensch.js vor heft)
  - [x] Stoff bekommt Körper-UV (`buv`) und liest die Wundenschicht: Blut zieht in den Stoff, Risse an Platzwunden zeigen Haut, Schmutz (Kanal g) beim Liegen am Boden auf Haut und Stoff
- [x] Runde nach Schritt 4 (Wunsch des Nutzers): Ruhe-Haltung ruhig (calm() in kaempfer.js, im Editor fast still); Kleidung sitzt wie Stoff (js/passform.js); neue Körper-Regler "Form" (b.*); Bikini und Slip; Frauenkörper wackelt mit (wackel() in feder.js); Haare liegen auf Schultern/Rücken
- [x] Runde 2 nach Schritt 4: Bikini-Band rund um den Körper, Bikinihose (slip) und Tanga aus dem Körpernetz geschnitten (unterteil() in kleider.py, sitzt starr wie Haut, it:0); Grafik-Schalter Echt/Comic (js/grafik.js); schärfer (Auflösung sinkt nicht mehr unter 70 %, Schatten 2048); Training (kein Leben, keine Zeit); 8 Gegner der Reihe nach (LIGEN in liga.js, Stand in localStorage 'bf3d-liga', danach von vorn und stärker)
- [x] Massaker-Modus (Wunsch des Nutzers): Waffe wählen (Fäuste, Schlagring, Schlagstock, Messer; js/waffen.js, an beiden Handknochen), Gegner kommen in Wellen von links und rechts, Level werden länger und härter, ab Level 3 haben Gegner auch Waffen; viel mehr Blut, Messer schneidet (schnitt() in wunden.js), Blutlachen unter Besiegten. Code: js/massaker.js (MZ, mzStep, mzBau: 2-4 zufällige Gegner je Level, wiederverwendet), bestes Level in localStorage 'bf3d-mbest'
- [x] Grafik-Upgrade (Wunsch des Nutzers): Code aufgeteilt (siehe Aufbau); Belichtung 1.15, Pixeldichte max. 2; Umgebung aus RoomEnvironment (lib/RoomEnvironment.js) plus farbige Lampen, schwach (.16), sonst zu blass; weichere Schatten (PCFSoftShadowMap gibt es in r187 nicht mehr, darum PCF mit radius/blurSamples); Stoffe MeshPhysical mit leichtem Sheen (SHEEN in figur.js; zu stark = blasse Farben); Saum von Hoodie/Leder/Shirt schwingt mit (stoffFedern in feder.js)
- [x] Größe nur 1,60 m bis 2,00 m (Wunsch des Nutzers): Regler im Editor in Metern; meter()/hoehe() in mensch.js rechnen Regler <-> Meter, bau() begrenzt jede Figur darauf
- [x] Umbenannt in „Fighting Underground“ (Titel, Logo, Wasserzeichen #wz, manifest.json, package.json, README.md); localStorage-Schlüssel bleiben 'bf3d-*' (sonst gehen Spielstände verloren)
- [x] Konsolen-Menü (Kacheln) über der 3D-Szene: Spieler steht rechts in Kampfhaltung (menu() in menue.js, Kamera 'menu' in kamera.js); Einstellungen (js/optionen.js, Werte js/einst.js, localStorage 'fu-einst'); Sprache DE/EN (js/sprache.js übersetzt jeden neuen Text automatisch über eine Wörterliste EN + Muster PM; neue deutsche Texte dort eintragen); Ladebildschirm + VS-Karte (js/laden.js)
- [x] Zwei Kämpfer-Slots (js/slots.js): Slot 1 Mann 'bf3d-figur-m', Slot 2 Frau 'bf3d-figur-f', aktiv 'bf3d-slot'; Umschalter oben im Editor (Geschlecht nur über Slot), Name-Feld; vor Kampf/Training/Massaker Kämpfer-Wahl (js/auswahl.js); zwei Ligen LIGEN.m/LIGEN.f in liga.js (je 8, Mann nur gegen Männer, Frau nur gegen Frauen, Fortschritt 'bf3d-liga' / 'bf3d-liga-f'); Massaker gemischt (strolch 50 % Frauen)
- [x] Waffen-Arsenal (js/waffen.js): Schlagring, Kette, Kampfmesser, Machete, Teleskop-Schlagstock, Baseballschläger Holz/Alu, Eisenrohr, Brechstange; art faust/stich/hieb; große Waffen nur in der hinteren Schlaghand. Eigene Techniken (technik.js: stich*, schnitt*, hieb*, wucht; c = Körper-Clip, w = Bahn) und Waffen-Bahnen per IK (waffenArm() in kaempfer.js: ausholen, Bogen, durchziehen, Handgelenk kippt; Winkel je Bahn [Ausholen, Treffer, Nachher]). Keine fremden Animationen (Mixamo nicht frei). Wunden: stumpf = mehr Bluterguss/Schwellung (stumpf-Faktor), Messer/Machete = Schnitte und Stichwunden (schnitt(...,stich) in wunden.js), Arm-Schnitte beim Blocken
- [x] Turnier + Story (Wunsch des Nutzers): Kacheln STORY (#sy) und TURNIER (#tu1). js/turnier.js: 8er-Baum Viertel-/Halb-/Finale, gleiches Geschlecht, Leben erholt sich nur +35 %, Sieg = Trophäe + Freischaltungen. js/story.js: 5 Kapitel (Hinterhof, Fabrik, Hafen-Dock, Underground-Arena, Champion) mit Intro-Karten, Licht je Kapitel. js/karriere.js: Geld, XP, Stufe, Werte (Schlagkraft, Ausdauer, Tempo, Abwehr; anwenden() nur in Story/Turnier), Freischaltungen FREI (Kleidung, Tattoo-Set, Kampfnarben, Waffen) mit Bedingung; Editor und Massaker zeigen 🔒. kampfMatch() in menue.js startet Kämpfe mit eigenem Ende (G.match). Speicher 'fu-karriere-m/f', 'fu-frei'
- [x] Editor-Ausbau (Wunsch des Nutzers): Regler Schulterbreite/Arm-/Beindicke (b.*), Hautglanz (d.glanz -> uSweat), Kieferbreite/Kinn (d.g.kiefer/kinn, kiefer() in mensch.js verformt den Unterkiefer), Gesichtsnarben (d.narbe, NARBEN in tattoo.js), Bartfarbe (d.bartc, Maske a/bart.png R=Stoppeln G=Bart, bartFarbe() in figur.js); Knopf „Oberkörper frei“ (merkt Oberteil in oben.alt); Kamera: Finger drehen/schieben, zwei Finger zoomen, ed.fokus je Reiter/Stelle, weiches Drehen (ed.ziel); Pose locker (ed.pose -> Kaempfer.locker, Arme hängen per IK)
- [x] Tattoo-Ebenen: D.tat = Liste {m Motiv, o Stelle, x, y, s Größe, r Drehung, a Deckkraft} (alte Form {stelle:nr} wird mit liste() umgewandelt), max. 12; 30 Motive (Reihenfolge nie ändern), 18 Stellen (ORTE mit Kamera-Blick), TATTOO_LIBRARY für eigene Bilder (assets/tattoos/); jede Ebene einzeln in Zwischenbild, dann „über“ gelegt (Tinte dunkelt Haut ab); Ändern malt nur die Tattoo-Schicht neu (ctx.tattoo), kein Neubau. Tattoo-Reiter: Ebenen-Leiste + Seiten Motiv/Stelle/Lage (ts), Vorschau ohne Oberteil (ohne, bauD() in editor.js; Fertig baut wieder mit Oberteil)
- [x] Hosenbund: bundHoch() in passform.js hebt den Bund rundherum weich an (24 Fächer um die Hüfte, Ziel steigt mit (1-cos)/2 von vorne nach hinten bis Becken+13 cm, kein Knick an der Seite); gibt die neue Oberkante zurück, Haut darunter wird verdeckt. Bund liegt immer an (Runde 4): oben am Bund höchstens enge (Frau 4 mm, Mann 6 mm, Leggings 2,2 mm) Abstand zur Haut, auch bei boxer/mma (heben=false); Punkte weit weg von der Haut holt holen() erst auf gleicher Höhe zur nächsten Hautstelle (sonst Hörner über großem Po); danach Bundbereich geglättet (Nachbarn aus den Dreiecken, Nähte bleiben zu). Geprüft mit Po/Hüfte/Gewicht/Muskeln 0 und 1, Mann und Frau. Bartfarbe färbt per Verhältnis um (Haarstruktur bleibt)
- [x] Kleidung Runde 3 (Wunsch des Nutzers): alle langen Hosen (HOSE in mensch.js) enden über dem Fuß (saum() in passform.js, Knöchel+3,5 cm, Haut darunter wieder sichtbar); Leggings nur für Frauen (GEO: Form der Jogginghose, eng, Bund vorne bis zum Nabel PY+17 cm); Frauen eng/körperbetont (s*.55, taut), Männer lockerer (s*1.25, drape*1.2) in bau()
- Nackt-Kämpfe: abgelehnt. Bikini, Slip und Tanga entfernt (Wunsch des Nutzers): nicht mehr wählbar, alte Spielstände bekommen Sport-BH bzw. Shorts (ALT in bau()); knappste Kleidung ist Sport-BH bzw. Shorts
- [x] Kleidung Runde 5: aufHaut() in passform.js schiebt jeden Stoffpunkt aus der echten Haut (nächste Hautstelle, nicht die geglättete Fläche); traeger() ergänzt beim Tanktop die vorderen Träger (Schnittmuster hatte nur hintere) als Band über die Schulter, dazu() in mensch.js hängt die Punkte an; Kerbe der Kampfsporthose: Haut unter dem hochgezogenen Bund nur bis 3,5 cm unter der Kante verdecken (sonst Loch), Randkanten oben glätten und offene Naht schließen; Oberteile der Frau eng (s*.7) ohne taut, damit der Stoff sich über den Busen spannt
- [x] Kapuze Runde 6: Hoodie immer mit aufgesetzter Kapuze (js/kapuze.js kapuzeAuf(): Netz aus Kopfpunkten, Kopf-Teil glatte Hülle (Radien erst geweitet, dann lange weich gemacht, Netz nochmal geglättet; Falten-Stärke FAL kapuze .12) mit knapp 1 cm Luft (dkK), Rand vorne 1,4 cm über den Brauen, darunter Kragen-Teil bis neck_01-8,5 cm: gerade Linie Hinterkopf -> Kragen (Stoff-Dreieck), nie enger als die Haut, vorne schließen sich die Ränder unter dem Kinn; Gewichte head -> neck_01 -> spine_03; kind 'kapuze', ohne Pendel); Haare werden beim Hoodie nicht gebaut; Lederjacke ohne Kapuze/Kragen. Boxershorts der Frau = intern 'fshort' (Form der Leggings, GEO jogger, Bund tiefer, saum() endet außen zwischen Mitte und Ende Po: max(PY-6 cm, Schritt+3 cm), innen am Bein bis knapp unter den Schritt (Saumhöhe SY[k](x,z), keine Kerbe vorne), Beine darunter abgeschnitten, Haut darunter sichtbar; anlegen() in passform.js legt den Stoff auf die echte Haut, hinten auch in die Gesäßfalte, vorne nur nach außen, Saum gerade und geglättet; Haut unter dem Bund nur oberhalb Saum+3 cm verdecken); Mann behält boxer unverändert
- [x] Sprung, Rolle, Feger (Wunsch des Nutzers; VORERST AUS: Schalter AKRO in kern.js = false, Code bleibt, Anleitung zum Wiedereinbau in AKRO.md): eigene Bewegungen aus Schlüsselhaltungen in js/akro.js (akro(C) baut C.sprung, C.rolle, C.rolleR, C.feger beim Laden; Achsen x quer, y hoch, z vorn). Steuerung: Stick hoch = Sprung (schräg mit Weite), schräg runter = Rolle, runter + Tritt = Feger, schräg runter-vor + Tritt = Beintritt. Zustand st 'akro', f.ak = Wunsch (Spieler/KI); luft (Sprung: tiefe Treffer verfehlen, Boden nicht nachführen), lie (Rolle: tiefster Körperpunkt bleibt am Boden, kompakte Kugel, hohe Treffer verfehlen; Sprung mit gestreckten Beinen, oben nur leicht gebeugt; Feger ohne Beckendrehung, zielt auf den Knöchel), frei (Fuß nicht festhalten). Feger: z 'leg', nicht zu blocken, wirft um. KI springt über tiefe Tritte, rollt zurück
- [x] Echte Töne (Wunsch des Nutzers): synthetische Stimmen entfernt, CC0-Aufnahmen in assets/sfx (Quellen in LIZENZEN.txt)
- [x] Mehr Blut (Wunsch des Nutzers): blut(f) in kampf.js = wie stark jemand blutet (Schnitte + Nase); Blutende tropfen vom Kinn auf den Boden (drip in stepF), Kopftreffer bei Blutenden spritzen mehr, Platzwunden spritzen mehr (10/20 statt 7/14), nach K.o. wächst eine Blutlache unter dem Kopf (alles mal BLUT())
- [x] Einstellung „Blut und Verletzungen“ (Reiter Blut): E.blut 0 aus/1 wenig/2 normal/3 viel, BLUT() in einst.js = Faktor [0,.5,1,1.8]; wirkt in wunden.js (hit, schnitt, smear, Boden.add) und teilchen.js (rote Spritzer, Tropfen)
- [x] Hauttöne: tonF() in figur.js (Haut und Haut unter Stoff-Rissen): Faktor uTone wird mit Hoch 2,2 angewandt (Shader rechnet linear, sonst waren dunkle Töne zu hell), dunkle Töne nehmen der hellen Grundhaut vorher Rosa/Orange weg (Mischung zur Helligkeit, bis 75 %)
- Umbau in 3 Teilen (Wunsch des Nutzers, heller Look wie Referenzbild):
  - [x] Teil 1: heller Milchglas-Look für alle Menüs (Block „HELLER LOOK“ am Ende von css/ui.css, Farben --ink #181c24, --or #ff5e1a, --bl #1e88e5; „html body“ davor, damit es auch die Stile aus editor.js schlägt; Kampf-Anzeige bleibt wie sie war); Knopf „Zurücksetzen“ im Editor entfernt (Zufall bleibt)
  - [x] Teil 2: neue Kleidung als Abwandlung vorhandener Schnittmuster (GEO = Form, KIND = Aussehen im Stoff-Shader, FIT je Teil, CUT = Hautstellen ohne Stoff: Stoff dort weg, Haut sichtbar, CW/CB in bau()): Muskelshirt (stringer, Tank mit tiefen Armlöchern), Langarm-Shirt (Hoodie-Form, eng), Crop-Top (Shirt, Saum über dem Nabel), Trainingsjacke zu/offen (Lederjacken-Form, Jogger-Stoff mit Streifen), Lederweste (ohne Ärmel), Box-Robe (Kampfsportjacken-Form mit Gürtel), Muay-Thai-Shorts, Basketball-Shorts (Jogger bis übers Knie), Cargohose; Leggings jetzt auch für Männer (Kompression). Zubehör (Ringe, Kappe, Brille, Kette usw.) NICHT gewünscht (Nutzer), wieder entfernt
  - [x] Teil 3: 4 neue Arenen (Rooftop-Gym, Bar, Wiese, U-Bahn) in js/arena.js (BAU, ARENEN; Texturen per Canvas, erst bei Wahl gebaut); H.arena(n) in halle.js schaltet Gruppe, Himmel, Nebel, Umgebung, Hauptlicht, Staub; Wahl als Reihe in der Kämpfer-Wahl (auswahl.js), auch Menü-Hintergrund, gespeichert in localStorage 'fu-arena'. Glätten: randGlatt() in passform.js für Schnittkanten (Muskelshirt, Weste, offene Jacke, Robe; Kragen der Robe bleibt etwas zackig, kommt vom Kampfsportjacken-Schnitt)
- [x] Arenen realistisch (Wunsch des Nutzers): js/arena.js erzeugt alle Oberflächen selbst: pbr() macht aus Höhenkarte Farbe + normalMap + roughnessMap (Beton mit Rissen/Pfützen, Rost-Stahl, Holz mit Maserung/Abnutzung, Ziegel mit Putz, Fliesen mit Fugen/Schmutz, Schotter, Gras, Erde, Feldweg mit Reifenspuren, Rinde, Stroh, Leder); verbinde() fasst viele Teile zu einem Netz zusammen (Handy). Rooftop in der Dämmerung mit Stadt-Ebenen (Kamera sieht nur bis 60 m, cam.far), Bar mit Glasflaschen/Spots/Lichtkegeln, Wiese mit Gelände (hoehe(), Mitte flach), Bäumen aus Blattkarten und Grasbüscheln, U-Bahn mit Gleisen, Rohren, flackernder Röhre (tick). Nebel FogExp2 (fog mit 2 Werten), key.d = Reichweite des Hauptlichts. PCFSoftShadowMap gibt es in r187 nicht, Schatten bleiben PCF weich. Aufbau beim ersten Wählen ca. 1 s
- [x] Kampf-Tiefe (Wunsch des Nutzers, Wut-Angriff abgelehnt): Ausdauer f.sta (Schlag kostet 4,5/7 +2 Tritt, steht man still +19/s, mud(f) unter 30 = langsamer/schwächer, Balken #s1/#s2 grün, blinkt unter 25); Kombos KOMBO in kampf.js (Folge gelandeter Treffer, Bonus 1,2-1,5, Name als Meldung), sonst +6 % je Treffer in Serie; Parade: zurück drücken höchstens 0,22 s vor dem Treffer (f.zb), KI über f.pary -> Angreifer taumelt, f.kon 0,8 s Konter x1,6; Kopf füllt f.wak -> Wackeln f.wob 1,7 s (weiche Knie, kein Block, Niederschlag +30 %, Spieler kann rausdrücken, danach 6 s Schutz f.wimm), Körper kostet Ausdauer, Bein macht lahm (f.lahm); KI-Stile in ki.js (boxer, kicker, konter, wild, aus ai-Werten abgeleitet oder o.stil), Folge-Angriffe FOLGE, merkt Lieblingsangriffe (lerne(), Meldung „Durchschaut“). Achtung: Kaempfer hat schon this.par (Knochen), darum pary
- Kleidung/Haare überarbeiten (Wunsch des Nutzers, 6 Teile):
  - [x] Teil 1: saubere Kanten, keine Löcher. js/kante.js (in bau() über kante() in mensch.js): Schnitte (CUT) genau an weicher Linie schneiden statt Dreiecke wegzulassen, Halsloch der Oberteile mit Ärmeln (TRIMM) am geglätteten Rand nachschneiden, Rand glätten (Taubin, Träger schrumpfen nicht), Stoffdicke (wulst), aux neu (Abstand zum neuen Rand). Haut unter Stoff nur weg, wo der nächste Stoffpunkt weit genug vom Rand liegt (COV, Sicherheit je Luft), sonst geht der Körper unter Kragen/Ärmel/Saum weiter. Streifen im Stoff-Shader über vCS (cos/sin) statt uv.x (kein Riss an der Naht), Innenseite heller (.6), Stoff mit polygonOffset
  - [x] Teil 2: Krägen (KRAGEN in mensch.js, Querschnitt je Randpunkt in wulst() von kante.js, weich überblendet): Rundbund (Shirt, Langarm, Crop), Stehkragen (Trainingsjacke, Leder, Weste; Hals-Radius aus der Haut), Reißverschluss (aux.x -1 im Shader; Trainingsjacke zu = uK 14 mit Zipper vorne, offen = Zipper an den Kanten), Hoodie-Kordeln (kordel(), aux.x -2), Kapuzenrand mit Dicke, Revers (Kampfsportjacke, Robe; flip-Wicklung, links höher = gekreuzt). Box-Robe jetzt aus Hoodie-Form mit V-Schnitt (CUT.robe) und Mantel bis übers Knie (mantel(): fällt außen über Beine/Hose, GU = Hosen-Gitter)
  - [x] Teil 3: Hosen in Bewegung. Innere Saum-Wand aus kleider.py wird in kante() weggenommen (o.wand, nicht bei Tank-Trägern), sonst klemmte der Wulst zwischen Stoff und Haut (Rüschen am Bund). Saum-Schnitt (WG) an der echten Höhe vor dem Zusammenschieben (saum() gibt weg.d), glatter Saum. Gewichte im Schritt geglättet (glattGew, Naht-Punkte verschweißt, sonst reißt die Naht). Streifen/Paneele nur wo vCS lang genug (keine Risse an UV-Sprüngen). Innenseite Stoff: Normale zur Kamera, .55 dunkler, matt (keine schwarzen Flecken). Bund oben geglättet (o.bund)
  - [ ] Teil 4: Haare dicht, Teil 5: 10 neue Frisuren, Teil 6: Gesamttest
- Später verbessern (eigene Notiz): Kleidung liegt noch eng wie Farbe an (Schritt 4 macht Stoff)

## Spar-Regeln (verbindlich für alle Sessions)
1. Arbeite immer im sparsamen Modus und lies niemals das gesamte Projekt neu ein, sondern nur die einzelne Datei, die für die aktuelle Aufgabe nötig ist. Welche Datei das ist, steht unten unter "Aufbau".
2. Gib am Ende jeder Antwort nur eine kurze Zusammenfassung in 3 Stichpunkten statt langer Erklärungen, um Tokens und Guthaben zu sparen.
3. Nur gezielt die betroffene kleine Datei lesen und bearbeiten (grep statt ganze Dateien, wenn ein Name gesucht wird).

## Feste Regeln
- Nur erwachsene Kämpfer (`body()` in werkzeug/mh.py verlangt age >= .5)
- Die alte Version (Artefakt "Blanke Fäuste") nie verändern
- Nach jedem fertigen Schritt auch nach `main` hochladen (`git push origin HEAD:main`, Wunsch des Nutzers): das Handy holt die App von GitHub `main`
- Nur Quellen mit geprüfter freier Lizenz, alles in LIZENZEN.txt eintragen
- Muss auf dem Handy flüssig laufen

## Aufbau
- index.html: Menü-Kacheln, Anzeigen, Tasten, Ladebildschirm (#boot), VS-Karte (#vs)
- css/ui.css: Aussehen von Menü-Kacheln, Ladebildschirm, VS-Karte, Einstellungen, Größe/Sichtbarkeit der Touch-Tasten (--ks, --ko)
- js/einst.js: Einstellungen E (Ton, Qualität QS, Wackeln, Treffer-Pause, Blut, Tasten, Schwierigkeit, Sprache), setze(), beiAenderung()
- js/optionen.js: Einstellungs-Fenster mit Tabs, wendet Werte an (Ton-Mischpult, Schatten, Staub, Tasten)
- js/sprache.js: Deutsch/Englisch (t(), uebersetzen())
- js/laden.js: Ladebildschirm mit Tipps, vs() vor jedem Kampf
- js/figur.js: lädt Körper, Haut, Haare, Hose, Bewegungen
- js/kaempfer.js: Bewegungen mischen, Füße setzen, Zielen, Treffer-Federn, Ragdoll
- Spiel (früher alles in spiel.js, jetzt aufgeteilt; gemeinsame Werte liegen in `W` aus kern.js: W.P1, W.P2, W.H, W.BD, W.FOE, W.time, W.touch):
  - js/kern.js: Helfer ($, clamp, rnd, V), W, G (Spielmodus), cs (Kamerawerte)
  - js/bild.js: Renderer, Szene S, Kamera cam, Comic-Umschalter GR (hier Grafik-Einstellungen)
  - js/spiel.js: Start (lädt alles), update() je Takt, Hauptschleife, Bildgröße/Qualität
  - js/technik.js: Techniken `A` und Reichweiten `RE`
  - js/akro.js: Sprung, Rolle, Feger (Bewegungen aus Schlüsselhaltungen)
  - js/kampf.js: Angriff, Sprung/Rolle (akro), Bewegung, Treffer, Block, K.o., stepF (Takt je Kämpfer), setFig
  - js/ki.js: Gegner-KI
  - js/liga.js: Gegner-Listen `LIGEN.m`/`LIGEN.f` (Aussehen + KI-Werte), ligaL() = Liga des aktiven Slots, Stufen, eigener Kämpfer (meiner)
  - js/slots.js: Kämpfer-Slots (Mann/Frau), SPIELERIN, slot(), sichern(), aktiv()
  - js/auswahl.js: Kämpfer-Wahl vor dem Kampf, einsetzen(s) baut den Spieler neu
  - js/kamera.js: Kamera
  - js/teilchen.js: Schweiß/Staub/Blutspritzer
  - js/massaker.js: Massaker-Modus
  - js/karriere.js: Geld/XP/Werte/Freischaltungen; js/turnier.js: Turnier; js/story.js: Story-Kapitel
  - js/menue.js: Menü, HUD, Runden, Kampf/Training/Editor starten, Knöpfe
  - js/zeigen.js: "Bewegungen ansehen"
  - js/steuerung.js: Steuerkreuz, Knöpfe, Tastatur
- js/halle.js: Kampfplatz Keller und Licht, H.arena() wechselt die Arena
- js/arena.js: Arenen Rooftop-Gym, Bar, Wiese, U-Bahn (je Gruppe + Licht/Nebel/Himmel)
- js/waffen.js: Waffen (WAFFEN: Schaden, Reichweite, Schnitt, Blut) und Modelle in der Faust
- js/grafik.js: Comic-Look (Bild in Zwischenspeicher, Umrisse aus Tiefe, Farbstufen), Wahl in localStorage 'bf3d-grafik'
- js/feder.js: Federpunkte für Haare und Stoff (Pendel, Kugeln am Körper, Boden), Verschiebung im Vertex-Shader (Attribut `fw`, Uniform `uFd`, `uFo` = Stoff-Federn nie nach innen); wackel(): Brust/Po wackeln bei Frauen; Federn baut figur.js, Takt in spiel.js/massaker.js
- js/kante.js: saubere Stoffkanten (schneide, glaette, wulst, abstand)
- js/passform.js: passt Kleidung beim Bauen an den Körper an (geglätteter Körper als Fläche, Stoff gespannt oder locker, Oberteile fallen vom Busen, Schichten, Haut-Gewichte vom Körper); haarAuflegen schiebt Haare nach außen und lässt sie mit Hals/Rücken gehen. Werte je Teil: FIT in mensch.js
- js/wunden.js: Wundenschicht der Haut (r Fleck, g Schmutz, b Platzwunde, a Blut); Stoff liest sie über Körper-UV `buv` (Blut, Schmutz, Risse), gemalt im Ruhe-Koerper; Schwellungen als 8 Punkte (uSw) die Haut, Brauen, Wimpern und Haare nach aussen woelben; Blutspuren wachsen, tropfen vom Kinn, laufen auf die Brust; Blut auf Faust/Fuss des Schlaegers; Boden: Blutstropfen. Heilt bei neuem Kampf, bleibt zwischen Runden
- js/ton.js: Sound-Manager mit echten CC0-Aufnahmen aus assets/sfx/*.mp3 (Kenney Impact/Interface, Free SFX Library; MP3 wegen iPhone). Busse Gesamt/FX/AMB/UI an die Regler (mix()). whoosh/hit je Waffe (scharf, schwer, Holz, Metall), Tonhöhe 0.9-1.1, Sub-Bass; Atem nur gefiltertes Rauschen, keine Oszillator-Stimmen; clang = Glocke; riser vor dem VS; ui() für Menü-Klicks (Delegation in menue.js); unlock() beim ersten Touch
- js/mensch.js: baut Kämpfer aus Entwurf (sex, muscle, weight, height, cup, b = Form-Regler, face, haut, haare, Kleidung, tat) mit a/mensch.daten.json und a/kleider.daten.json; SPIELER, AMBOSS, WAHL
- js/editor.js: Editor (Reiter Körper/Gesicht/Haare/Tattoos/Kleidung), speichert in localStorage 'bf3d-figur'. Knopf "Kämpfer" im Menü
- a/haar_<name>.daten.json + .png: 14 Frisuren, erst beim Auswählen geladen (Farbe kommt im Spiel dazu). a/brauen.daten.json: Brauen brow3-8. Haut: a/mann0/1/2 (glatt/Stoppeln/Bart), a/frau; Hautton als Faktor (uTone)
- js/tattoo.js: 30 eigene Motive (Canvas gezeichnet), 18 Stellen, Ebenen, in eine Tattoo-Textur der Haut gemalt
- a/: Bilder und Messdaten. *.daten.json = {info, daten: Base64}
- lib/: three.js r187

Starten: `python3 -m http.server 8123` im Hauptordner, dann http://localhost:8123. Direkt als Datei öffnen geht nicht. view.html zeigt einzelne Haltungen.

## werkzeug/ (Python: numpy, scipy, opencv, playwright)
Die Skripte haben feste Pfade (/home/claude/...) aus der ersten Umgebung. Vor dem Benutzen anpassen.
- mh.py, build.py, tex.py: Körper, Hose, Haut. anim.py: Bewegungen. halle.py: Boden, Wand, Stoff
- build.py und anim.py schreiben .bin und .json; danach beide zu *.daten.json (Base64) zusammenfassen
- mensch.py (Körperformen, Gesichter, Proxies) und kleider.py (Kleidung, an Körperdreiecke geheftet): `export BF_MPFB=<mpfb2>/src/mpfb/data/` setzen, erst mensch.py, dann kleider.py
- haare.py (Frisuren, Brauen) und haut.py (Hautbilder, Augen): BF_PACKS bzw. BF_MH = entpackte Pakete von files.makehumancommunity.org (nur CC0 nehmen!)
- play.py spielt Szenen Schritt für Schritt und macht Bilder; t4.py lässt lange kämpfen und sucht Fehler

Rohdaten (nicht im Ordner, zu groß):
- https://github.com/makehumancommunity/mpfb2 (Körperformen, Skelett)
- https://files.makehumancommunity.org/asset_packs/ : makehuman_system_assets, skins02 (je *_cc0.zip)
- https://raw.githubusercontent.com/sfd158/cmu-mocap/HEAD/data/ (z. B. 013/13_17.bvh)
- Quaternius Universal Animation Library 1 und 2 (itch.io, CC0)
