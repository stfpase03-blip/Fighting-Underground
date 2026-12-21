# Studio 2.0 – erster Entwicklungsstand

Neue Oberfläche, getrennt vom produktiven Büro. Keine Installation oder Änderung an der Spielversion, keine KI-Anfrage, keine Workflow-Aktivierung. Lokal ohne Abhängigkeiten über `python3 -m http.server 8123 --bind 127.0.0.1` im Repository-Ordner aufrufen (`/studio-2/`). Die Oberfläche fragt ausschließlich öffentliche GitHub-Daten per GET ab. Keine Anmeldedaten im Frontend.

- Das Personal reagiert auf tatsächliche Auftragsdaten und passende aktive Workflow-Läufe. Spazierbewegung ist Dekoration. Unbestätigte Daten werden als unbekannt dargestellt.
- Countdown zeigt geplante Minuten 17/47, nicht den automatisch tatsächlich eintretenden Start; der private Automatikschalter bleibt unbekannt.
- Leonie erstellt kostenlose regelbasierte Entwürfe. **Kein KI-Chat und kein Versand**. Keine Zugangsdaten ins Textfeld schreiben.
- Das offizielle Spiel ist eingebettet. Bestehende Spielstände liegen im Browser; im lokalen Entwicklungsmodus kann der Browser fremde Origins anders behandeln.
- Das Testlabor zeigt Workflow-Ergebnisse. Es behauptet nicht, dass ein grüner Lauf einen neuen Test veröffentlicht hat.
- Release-Policy in core.mjs ist eine getestete, konservative, noch nicht aktive Entscheidungsfunktion. Kein automatischer Merge/Rollback.
- Die Oberfläche fragt alle 5 Minuten ab, damit der anonyme GitHub-API-Verbrauch klein bleibt. 429 und Verbindungsfehler werden nicht als Leerlauf ausgegeben. Schnelleres bestätigtes Live-Tracking ist ein Folgeschritt.
- Nächste Schritte: private, eigentümer-authentifizierte Steuerung mit minimalen Rechten; Abrechnungsstatus nachweisen; CEO-Modellchat/Transkription nur bei nachgewiesen kostenlosen Kontingenten; sichere Freigabe und Rücknahme; tatsächliche Tests auf Geräten; Umstellung des produktiven Büros.

Tests: `node --test tests/studio-2.test.mjs`; `node --check studio-2/app.mjs`. Optionaler Browser-Smoke-Test: `node tests/studio-2-browser.cjs` mit Playwright und installiertem Chromium (optional CHROMIUM_PATH). Browser-Test konnte im Entwicklungscontainer wegen fehlender Chromium-Binärdatei nicht gestartet werden.
