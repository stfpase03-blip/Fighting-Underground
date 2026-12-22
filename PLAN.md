# Plan (Wunsch des Nutzers)

Regel: immer nur EINE Aufgabe, dann Pause. Danach: testen, Bilder wirklich anschauen, nach main hochladen, hier abhaken, in höchstens 5 Sätzen auf Deutsch melden (neu / auf dem Handy testen / noch nicht gut). Nächste Aufgabe erst nach „weiter“. Nichts im Hintergrund starten. Klappt etwas nach 2 Versuchen nicht: aufhören und sagen.

## 1. [x] Schwierigkeit (Prompt „Mach die Kämpfe schwerer und spannender“)
- 4 Stufen Leicht/Normal/Schwer/Albtraum, vor dem Kampf wählbar, gilt überall; Gegner-Schaden höchstens x1,15; mehr Geld/XP
- Klügere KI: lernt Wiederholungen ab dem 3. Mal, bestraft Leerschläge, mischt, täuscht, Kombos 2-4, Stärke + Schwäche je Gegner, Endgegner wechseln Stil unter 40 %
- Spam kostet Ausdauer, Runden 30-60 s, Reaktion .45/.35/.27/.22 s, Massaker max. 2 (Albtraum 3) Angreifer
- Fertig (Commit 29a8491), Tabelle gezeigt

## 2. [x] Wunden: Trefferstelle und passende Verletzungen (Wunden-Prompt Punkte 1 und 2) – fertig 22.12.2026, wartet auf Handy-Test
Befund: Kopftreffer immer gleicher Punkt (pick streut 3 cm), Zonen nur head/torso/leg/arm/fist/foot (Hals in head), stich* zielen nur auf torso, Schwellungen/Platzwunden nur am Kopf.
- Wunde genau dort, wo Faust/Fuß/Waffe die Haut berührt, passend zum sichtbaren Schlag
- Zielpunkte je Technik: Stirn, Braue, Auge, Jochbein, Nase, Lippe, Kinn, Kiefer, Ohr, Schläfe, Hinterkopf, Hals, Brust, Rippen, Bauch, Rücken, Arme, Beine
- Haken: Kiefer, Schläfe, Ohr. Aufwärtshaken: Kinn, Lippe. Gerade: Nase, Auge, Mund. Block trifft Unterarme. Hals eigene Zone
- Faust: Rötung -> blaurote Flecken -> Schwellung; Auge schwillt langsam zu, Lippe/Braue platzen, Nase blutet; Fingerknöchel wund
- Tritt: große Flecken an Rippen, Bauch, Beinen, Abschürfungen
- Stumpfe Waffen: längliche Abdrücke in Waffenform, starke Schwellung, Platzwunde wo Knochen nah
- Messer/Machete: Schnitt in Klingenrichtung, Stich klein und tief, mehr Blut
- Wunden bauen sich auf, jede sieht anders aus; im Kampf nur frische Farben (rot, blaurot, violett), auf allen Hauttönen gut sichtbar
- Ziel: deutlich sichtbar und realistisch, nicht übertrieben

## 3. [x] (22.12.2026, ohne den fehlenden Text gebaut, Handy-Test offen) Blut: auf der Haut, Spritzer, Tropfen, Flecken auf Kleidung (Wunden-Prompt Punkte 3 und 4)
- FEHLT: Der Text von Punkt 3 und 4 ist bei mir abgeschnitten. Nutzer muss ihn nochmal schicken.
- Bekannt aus dem Befund: Blutspuren laufen immer zu den Füßen (auch im Liegen); Wundenschicht mischt mit MaxEquation (Blut kann nicht trocknen/verwischen); fliegendes Blut macht nur am Boden Flecken und fliegt durch Körper/Kleidung; spray() mit festen Mengen

## 4. [ ] Schwere Waffentreffer (Wunden-Prompt Punkt 5)
- FEHLT: Punkt 5 ist bei mir nicht angekommen. Nutzer muss ihn schicken.

## 5. [ ] Bewegung und Treffer-Reaktionen (großer Prompt, Schritt 3)
- Reaktionen: Kopf links/rechts, Kopf nach hinten (Aufwärtshaken), Bauch, Leber, Bein, Taumeln, harter Block; mehrere Arten zu fallen und aufzustehen
- Nur freie Quellen (CMU-Mocap, Quaternius UAL 1/2, CC0), in LIZENZEN.txt; kein Mixamo
- Je Standardschlag 2-3 Varianten
- Kraft aus Füßen und Hüfte, Schulter geht mit, Faust schnell zurück zur Deckung
- Reaktion passt in Richtung/Stärke zum Schlag; Faust/Fuß stoppen am Körper; Haut/Muskeln wackeln nach
- Füße rutschen nie, Drehung/Schritte schwer
- Ragdoll: kein Zittern, keine verdrehten Gelenke, Hände fangen Sturz ab, liegt richtig
- Gesicht: Augen kneifen vor Treffer, Schmerz, Anstrengung, schweres Atmen; Brust/Bauch atmen, müde = Deckung hängt
- Steuerung reagiert genauso schnell

## 6. [ ] Grafik (großer Prompt, Schritt 2)
- [x] Kontaktschatten unter Füßen und liegenden Körpern (js/kontakt.js)
- [ ] Haut: Poren/Fältchen aus der Nähe, Glanz je Stelle (Stirn/Nase mehr, Arme weniger), Licht scheint durch Ohren/Nase, mehr Schweißperlen im Kampf, Bartstoppeln feiner
- [ ] Augen: feuchter Glanz, Lidschatten, Blick folgt dem Gegner
- [ ] Stoff: Baumwolle matt, Satin leicht glänzend, Leder erkennbar, feine Gewebestruktur
- [ ] Licht: stärkeres Hauptlicht, Lichtkante an Schultern/Kopf, dunklere Ecken, filmisch aber gut erkennbar
- [ ] Hintergrund leicht unscharf (sparsam, z. B. weichere Hintergrund-Texturen)
- [ ] Keller: Kisten/Fässer mit Holz, Rost, Kratzern; Pfützen-Flimmern beheben
- [ ] Flimmern/Treppchen an Kanten, Streifen, feinen Mustern entfernen

## 7. [ ] Rest Flüssigkeit (großer Prompt, Schritt 1; Ziel 60 Bilder/s auf iPhone 16)
- [x] KI-Parade-Fehler (d.par -> d.pary)
- [x] Qualität passt sich an 60 Bilder/s an (Schatten/Effekte zuerst, Schärfe zuletzt)
- [x] Keller-Teile zusammengefasst (84 -> 64 Zeichenaufrufe)
- [x] Wunden-Malen verteilt (keine Spitzen bei Treffern)
- [x] keine neuen Objekte pro Bild in kaempfer.js
- [x] Shader vor dem Kampf laden (compileAsync)
- [x] versteckte Bilder/s-Anzeige
- [ ] fester Takt mit Restspeicher und Zwischenbild-Berechnung (frame() in spiel.js)
- [ ] einfacheres Körpernetz für Schatten (Augen/Wimpern schon ohne Schatten)
- [ ] Umgebungslicht fest einbacken, Kämpfer nur 2-3 echte Lichter
- [ ] Ladegröße: Messdaten binär statt Base64, Texturen komprimieren, nur Nötiges laden (jetzt ca. 11 MB statt 27); Updates müssen auf dem Home-Bildschirm ankommen

## 8. [ ] Stimmung (großer Prompt, Schritt 4)
- Kamera: kleiner Ruck in Schlagrichtung, leichtes Heranfahren bei harten Treffern, beim K.o. kurze Zeitlupe aus gutem Winkel, nicht übertreiben
- Schweiß und Blut als längliche Tropfen in Schlagrichtung
- Blut trocknet mit der Zeit dunkler und matter
- Töne passen zu Trefferstelle, Stärke, Arena; Schritte je nach Boden

## Allgemein (alle Aufgaben)
- CLAUDE.md beachten und Neues eintragen; Spielstände/Steuerung bleiben
- Flüssigkeit vor Grafik; was Bilder/s kostet nur in „Hoch“/„Ultra“
- Vor/nach messen (Zeichenaufrufe, Dreiecke, Rechenzeit); alle 5 Arenen, Mann und Frau, Massaker prüfen
- Screenshots aus der Nähe wirklich anschauen; ehrlich sagen, was nicht geklappt hat
