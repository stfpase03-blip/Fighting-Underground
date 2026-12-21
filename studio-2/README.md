# Pixel Studio – Entwicklungszentrale

Neue Oberfläche, getrennt vom produktiven Büro. Keine Installation oder Änderung an der Spielversion, keine KI-Anfrage, keine Workflow-Aktivierung. Lokal ohne Abhängigkeiten über `python3 -m http.server 8123 --bind 127.0.0.1` im Repository-Ordner aufrufen (`/studio-2/`). Die Oberfläche fragt ausschließlich öffentliche GitHub-Daten per GET ab. Keine Anmeldedaten im Frontend.

- Das Personal reagiert auf tatsächliche Auftragsdaten und passende aktive Workflow-Läufe. Spazierbewegung ist Dekoration. Unbestätigte Daten werden als unbekannt dargestellt.
- Countdown zeigt geplante Minuten 17/47, nicht den automatisch tatsächlich eintretenden Start; der private Automatikschalter bleibt unbekannt.
- Leonie erstellt kostenlose regelbasierte Entwürfe. **Kein KI-Chat und kein Versand**. Keine Zugangsdaten ins Textfeld schreiben.
- Das offizielle Spiel ist eingebettet. Bestehende Spielstände liegen im Browser; im lokalen Entwicklungsmodus kann der Browser fremde Origins anders behandeln.
- Das Testlabor zeigt Workflow-Ergebnisse. Es behauptet nicht, dass ein grüner Lauf einen neuen Test veröffentlicht hat.
- Release-Policy in core.mjs ist eine getestete, konservative, noch nicht aktive Entscheidungsfunktion. Kein automatischer Merge/Rollback.
- Die Oberfläche fragt alle 10 Minuten ab, damit der anonyme GitHub-API-Verbrauch klein bleibt. 429 und Verbindungsfehler werden nicht als Leerlauf ausgegeben. Schnelleres bestätigtes Live-Tracking ist ein Folgeschritt.
- Nächste Schritte: private, eigentümer-authentifizierte Steuerung mit minimalen Rechten; Abrechnungsstatus nachweisen; CEO-Modellchat/Transkription nur bei nachgewiesen kostenlosen Kontingenten; sichere Freigabe und Rücknahme; tatsächliche Tests auf Geräten; Umstellung des produktiven Büros.

Tests: `node --test studio-2/*.test.mjs`; `node --check studio-2/app.mjs`. Optionaler Browser-Smoke-Test: `node studio-2/studio-2-browser.cjs` mit Playwright und installiertem Chromium (optional CHROMIUM_PATH). Browser-Test konnte im Entwicklungscontainer wegen fehlender Chromium-Binärdatei nicht gestartet werden.

## Zweiter Entwicklungsstand

- CEO-Entwürfe können lokal gespeichert, einer Fachrolle zugeordnet, entfernt und in das bestehende Auftragsformat kopiert werden. Kein Versand, keine privaten Angaben, keine Zugangsschlüssel.
- Das Testlabor prüft genau einen passenden Studio-PR, dessen unveränderte Spielbasis, Paketkennung, veröffentlichtes Manifest und HTML-Kennung. Ein Entwurf, eine geänderte Basis oder nicht bestätigte Veröffentlichung sperrt die Vorschau. Die Vorschau erhält einen Sandbox-Frame ohne Same-Origin-Rechte; tatsächliche WebGL- und Modulfunktion noch nicht geprüft.
- Freigabe und Wiederherstellung sind als reine Entscheidungslogik an den konkreten Versionsstand gebunden; keine Schreibrechte, keine automatischen GitHub-Aktionen.
- Alte Büro-Serverdatei enthält direkten KI-Fallback und ungeschützte Schreibschnittstellen; nicht für Studio 2 verwenden. Ob dieser alte Server irgendwo läuft, ist nicht geprüft.
- Das bestehende GitHub-Auftragsformat wird weiterverwendet; ein sicherer, privater, serverseitiger Zugang bleibt erforderlich. Keine Secrets im Browser speichern.

## Projektübergreifende Zentrale (Pixel Studio)

- Fighting Underground bleibt das unveränderte Standardprojekt; die zehn bisherigen Mitarbeiter bleiben erhalten. Die bestehenden Draft-Schlüssel werden weitergelesen; alte Entwürfe ohne Projekt-ID gehören weiterhin zu Fighting Underground.
- Neue Projekte (maximal 50 insgesamt) sind lokale Arbeitsbereiche mit getrennten CEO-Entwürfen. Ein optionaler Repository-Vermerk ist nur Metadatum, keine Anbindung und keine Zugriffsfreigabe. Die Oberfläche lädt keine fremden Repository-Daten automatisch.
- Nur das Standardprojekt darf über die vorhandene Issue-2-Bridge eingereicht werden, wenn Eigentümer und Nullkostenprüfung bestätigt sind. Beide Server sperren andere Projekt-IDs. Kein KI-Chat, kein Agentenstart und kein automatisches Veröffentlichungsrecht neu eingerichtet.
- Das Google-Bundle enthält eine explizite, private, additiv zusammenführende Projektsicherung mit Versionsvergleich. Für echte Nutzung muss die überarbeitete Google-Web-App bereitgestellt und authentifiziert werden. Keine zusätzlichen OAuth-Rechte, keine GitHub- oder KI-Aufrufe bei der Sicherung. Maximal 7500 UTF-8-Bytes pro Sicherung; Konflikte werden nicht überschrieben; gelöschte Entwürfe können aus einer Sicherung zurückkehren.
- Technisch: 46 lokale Tests bestanden (einschließlich simulierter Google-Dienste). Browser-Test erweitert, aber lokale Chromium-Binärdatei fehlt; Geräte- und Online-Test ausstehend. Die bestehende Spielversion, Spielstandspeicher und Automatikschalter wurden nicht verändert.

## Weitere Repositories – lesend
- Für neue Projekte kann der Eigentümer den Repository-Vermerk bearbeiten und ausdrücklich eine öffentliche Leseprüfung auslösen. Nur eigene Repository-Namen sind erlaubt, keine beliebigen URLs. Keine Zugangsdaten, keine automatischen Abfragen für neue Projekte; höchstens drei GETs je Prüfung, mindestens zehn Sekunden Abstand in der Oberfläche.
- Versionshistorie und gemeldete Workflow-Ergebnisse sind projektbezogen. Fehlende Daten werden als unbekannt ausgewiesen, nicht als bestandene Tests. Agentenstatus bleibt unbekannt und Spiel-/Testvorschau sowie Versand bleiben gesperrt.
- Private Google-Leseanbindung im Code vorbereitet: getrenntes Lese-Token, explizite Repository-Allowlist und befristete Nullkostenfreigabe. Standardmäßig OFF. Kein privater Repository-Code, keine Zugangsdaten und keine privaten Repository-Namen in diesem öffentlichen Repository gespeichert.
- 46 lokale Tests bestanden; Geräte-/Online-Test steht aus. Die bisherige Google-App hat noch den vorherigen gespeicherten Stand, bis Google die Autorisierung wieder zulässt.

## Cloudflare-Alternative ohne Google-Anmeldung
- Siehe CLOUDFLARE-HOSTING.md. Owner-only GitHub-Anmeldung, private serverseitige Sitzungen und versionsgeprüfte D1-Sicherung vorbereitet.
- Separate serverseitige GitHub-Lese-/Versandadapter standardmäßig gesperrt; keine neuen Tokens oder Agenten eingerichtet. Kein tatsächliches Deployment.
