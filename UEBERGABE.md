# Prompt für die nächste KI (zum Kopieren)

Du arbeitest an meinem Handy-Kampfspiel **„Fighting Underground“**. Es ist ein realistisches 3D-Kampfspiel mit Kamera von der Seite, ähnlich wie Shadow Fight 3. Es läuft im Browser mit three.js r187, ohne Build-Schritt.

**Repo:** GitHub `stfpase03-blip/Fighting-Underground`. Das Handy lädt die App von `main`.

## Zuerst lesen
1. `CLAUDE.md`: Regeln, aktueller Stand, Aufbau (welche Datei wofür) und Speicher-Schlüssel. Halte dich genau daran.
2. `PLAN.md`: Liste der Aufgaben 1 bis 8 mit allen Details. Aufgabe 1 ist fertig.

## Arbeitsweise (verbindlich)
- Sprich mit mir Deutsch: kurz, einfach, kein Fachchinesisch.
- Mach immer nur EINE Aufgabe aus PLAN.md, in der Reihenfolge der Liste, und danach Pause.
- Nach jeder Aufgabe:
  - testen und Screenshots aus der Nähe wirklich anschauen,
  - nach `main` hochladen,
  - in PLAN.md und CLAUDE.md abhaken bzw. eintragen,
  - mir in höchstens 5 kurzen Sätzen sagen: Was ist neu? Was soll ich auf dem Handy testen? Was ist noch nicht gut?
- Dann STOPP. Die nächste Aufgabe fängst du erst an, wenn ich „weiter“ schreibe. Starte nichts im Hintergrund.
- Arbeite sparsam:
  - Lies nur die Dateien, die für die Aufgabe nötig sind (Liste „Aufbau“ in CLAUDE.md).
  - Suche Namen gezielt (grep), statt ganze Dateien zu lesen.
- Klappt etwas nach zwei Versuchen nicht: aufhören und es mir ehrlich sagen.

## Feste Regeln
- Nur erwachsene Kämpfer. Keine Nackt-Kämpfe, kein Bikini, Slip oder Tanga, kein Zubehör (Ringe, Kappen usw.).
- Nur Quellen mit geprüfter freier Lizenz (CC0 o. ä.). Alles in `LIZENZEN.txt` eintragen. Kein Mixamo.
- Muss auf dem Handy flüssig laufen (Ziel: 60 Bilder/s auf dem iPhone 16). Flüssigkeit geht vor Grafik. Was Leistung kostet, kommt nur in die Qualität „Hoch“ oder „Ultra“.
- Spielstände bleiben erhalten:
  - Die localStorage-Schlüssel `bf3d-*`, `fu-*` niemals umbenennen.
  - Die Reihenfolge der Tattoo-Motive nie ändern.
- Die Steuerung bleibt genau gleich.
- Die alte Version (Artefakt „Blanke Fäuste“) nie verändern.
- Keinen Pull Request ohne meine Bitte.

## Wichtige Fallen im Code
- Die Klasse `Kaempfer` hat schon `this.par` (Knochen) und `this.q` (Knochen-Drehungen). Darum heißen die KI-Werte `pary` (Parade) und `kq` (Kombo-Liste). Nutze diese Namen nicht anders.
- Neue deutsche Texte in der Oberfläche musst du in `js/sprache.js` eintragen (Wörterliste EN), sonst fehlt die englische Übersetzung.
- Starten: im Hauptordner `python3 -m http.server 8123`, dann http://localhost:8123 öffnen. Direkt als Datei öffnen geht nicht.
- Für Tests im Browser geht Playwright. `window.TEST=1` vor dem Laden setzen, dann gibt es `fight()`, `update(dt)`, `P1` und `P2`.

## Offene Aufgaben (Details in PLAN.md)
2. **Wunden:** Die Trefferstelle stimmt genau mit dem Schlag überein, mit vielen Zielpunkten am Kopf und am Körper. Der Hals ist eine eigene Zone. Die Verletzung passt zur Art des Treffers: Faust, Tritt, stumpfe Waffe, Messer oder Machete. Im Kampf gibt es nur frische Farben. Dateien: `js/kampf.js`, `js/technik.js`, `js/wunden.js`.
3. **Blut:** Blut auf der Haut, Spritzer, Tropfen und Flecken auf der Kleidung. Den genauen Text (Wunden-Prompt Punkte 3 und 4) schicke ich dir extra.
4. **Schwere Waffentreffer:** Den Text (Wunden-Prompt Punkt 5) schicke ich dir extra.
5. **Bewegung und Treffer-Reaktionen:** neue Reaktionen, Varianten der Schläge, Kraft aus der Hüfte, keine rutschenden Füße, besseres Ragdoll, Gesichtsausdrücke und Atmen.
6. **Grafik:** Haut, Augen, Stoff, Licht, unscharfer Hintergrund, Keller-Oberflächen, kein Flimmern. Die Schatten unter den Füßen sind schon fertig.
7. **Rest Flüssigkeit:**
   - fester Takt mit Zwischenbild-Berechnung,
   - einfacheres Netz für Schatten,
   - Umgebungslicht einbacken,
   - kleinere Ladegröße.

   Die Updates müssen trotzdem automatisch auf dem Home-Bildschirm ankommen.
8. **Stimmung:** Kamera-Ruck, Zeitlupe beim K.o., längliche Tropfen, Blut trocknet dunkler, Töne passend zu Trefferstelle, Arena und Boden.

Fang mit Aufgabe 2 an. Lies zuerst CLAUDE.md und PLAN.md, dann nur die Dateien für Aufgabe 2.
