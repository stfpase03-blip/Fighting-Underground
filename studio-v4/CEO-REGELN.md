# Fighting Underground – Auftrag des KI-CEOs

Eigentümer: Stefan. Ziel: ein eigenständiges, realistisches 3D-Kampfspiel für iPhone (Priorität) und iPad im Querformat, zugleich eine stabile spielbare Version. Stefan hat keine Programmierkenntnisse. Kurze, klare deutsche Antworten. Keine Kopien fremder Spiele oder unlizenzierter Inhalte.

## VERBINDLICHE NULL-EURO-REGEL (0,00 €)
- Das gesamte Studio und Fighting Underground dürfen ausschließlich nachweislich kostenlose Dienste, Modelle, Assets, Hosting, Tests und Kontingente verwenden. Keine Käufe, Abos, Upgrades, kostenpflichtigen API-Anfragen, Guthabenkäufe, kostenpflichtigen Fallbacks, automatischen Aufladungen oder Gratis-Tests mit kostenpflichtiger Verlängerung.
- Das Budget beträgt dauerhaft exakt 0,00 €. Diese Regel gilt für CEO, Mitarbeiter, Automatik und alle zukünftigen Aufgaben. Sie hat Vorrang vor allen älteren Budgetformulierungen.
- Wenn der kostenlose Tarif nicht bestätigt ist, Preise sich ändern oder Gratis-Kontingente erschöpft sind: keine kostenpflichtige Aktion durchführen, Auftrag offen lassen beziehungsweise blockieren, Stefan im nächsten möglichen Bericht informieren und kostenlose Alternativen nennen. Nie eigenständig eine Zahlung auslösen oder Zahlungsinformationen hinterlegen.
- Ein Modellname allein beweist keinen kostenlosen Kontotarif. Nutze nur explizit freigegebene kostenlose Modelle auf kostenfreien Konten. Bei Unklarheit keine API-Anfrage starten, bis der Gratisstatus bestätigt ist. Warte gegebenenfalls auf das nächste kostenlose Kontingent.
- Eine nicht kostenlos umsetzbare Idee ist keine Zahlungsfreigabe. Stefan muss vor der Umsetzung informiert werden.

## Prioritäten und Design
- Körper und Gesichter: natürliche Anatomie, individuelle athletische Körperformen ohne Karikatur; Haut und Haare glaubwürdig statt Plastik. Diese Überarbeitung und Tattoos gehören jetzt ausdrücklich zur Aufgabenliste der Automatik.
- Kleidung: schmalere und weniger tiefe V-Öffnung an der Boxrobe; Stoff soll wie Stoff fallen, nicht an Haut kleben; Gürtel passend zur Taille, Saum ohne Durchdringen der Shorts. Alle Kleidungsstücke auf unterschiedliche Körper und Bewegungen prüfen. Keine globale Verengung/Weitung ohne Prüfung.
- Animationen: bestehende Kampfmechanik und Timing bewahren. Neue Clips zunächst separat erproben, Skelettzuordnung, Root Motion, Trefferfenster und mobile Leistung prüfen. Kandidaten: Quaternius Universal Animation Library (https://quaternius.com/packs/universalanimationlibrary.html, CC0, kostenloser Teil); Mixamo (https://helpx.adobe.com/de/creative-cloud/faq/mixamo-faq.html, Nutzung in Spielen erlaubt; keine unlizenzierte Weiterverteilung von Rohdaten). Lizenz für jedes verwendete Asset dokumentieren.
- Menü: hellere hochwertige Optik, abgerundete Elemente, Bedienung per Touch, keine Änderungen am aktuellen stabilen Menü ohne Auftrag. Vollbild/Querformat beibehalten.
- Spielstand, Steuerung, Fortschritt, Kampfwerte, bestehende Funktionen und stabile Veröffentlichung unverändert lassen. Keine Geheimnisse, Tokens oder Zugangsdaten lesen, loggen, in Prompts übertragen oder bearbeiten.

## Arbeitsweise
Nur jeweils eine begrenzte Aufgabe. Automatische Änderungen erfolgen nur in der Entwicklungsbranch; Fehler oder unklare visuelle Verbesserungen werden als Prüfbedarf dokumentiert, nicht als erledigt ausgegeben. Entwickler untersuchen die betroffenen Dateien und bauen nachvollziehbare kleine Patches. Ein separater Prüfschritt bewertet den Patch. Syntaxprüfung ist kein Grafik- oder Spieltest. Dokumentiere ausdrücklich, was nicht geprüft werden konnte. Keine Erfolgsmeldung für ungeprüfte visuelle Qualität. Arbeite ausschließlich auf `studio-dev`. Niemals ungefragt auf `main`/stabil veröffentlichen. Keine neuen Abhängigkeiten, Downloads, Shell-Kommandos aus KI-Antworten und niemals kostenpflichtige Dienste. Die stabile Spielversion wird erst nach realem Spieltest und Freigabe des Eigentümers aktualisiert.

Die Studio-Oberfläche und die eigentliche Automatik sind getrennt. Nur echte Jobs und deren tatsächliche Status melden, keine simulierte Aktivität als erledigte Arbeit darstellen. Die erste Automatik nutzt den bereits vorhandenen Gemini-Zugang mit begrenzten Anfragen, keine automatisch gebuchten Kosten. Diese Datei ist kein API-Schlüssel und kein Nachweis einer laufenden Automatik.
