# Pixel Studio – private Alternative ohne Google Apps Script

Stand: lokale Implementierung, noch nicht online eingerichtet. Keine neuen Modellaufrufe und keine neuen automatischen Agenten. Die bestehenden Repositories und Spielstände bleiben unverändert.

## Voraussetzungen – strikt kostenfrei

- Nur ein überprüftes Cloudflare-Konto mit Workers Free und D1 Free verwenden. Keine Zahlungsdaten hinzufügen, keine Paid-Produkte, keine bezahlten Fallbacks. Vor Einrichtung Kontotyp und Abrechnung prüfen. Bei unklarer Abrechnung nicht bereitstellen.
- Workers Free beschränkt dynamische Anfragen; D1 Free hat tägliche Limits. Keine garantierte Verfügbarkeit. Bei Erschöpfung darf kein öffentliches Asset als Fallback erscheinen. Siehe [Workers Limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 Limits](https://developers.cloudflare.com/d1/platform/limits/) und [Asset-Routing](https://developers.cloudflare.com/workers/static-assets/binding/).
- Eine neue private D1-Datenbank für Studio im Free-Konto anlegen; Schema cloudflare-schema.sql anwenden. Keine vorhandenen Datenbanken überschreiben.
- Node-Skript cloudflare-build.mjs erzeugt ausschließlich freigegebene Frontend-Dateien im ignorierten cloudflare-dist. wrangler.example.json nach wrangler.json kopieren (lokal ignoriert). Nur den überprüften kostenlosen workers.dev-Origin, D1-ID und Eigentümerdaten in der privaten Konfiguration setzen; Preview-URLs deaktiviert lassen, run_worker_first aktiviert lassen.
- Eigenständige GitHub OAuth App mit exakt diesem Origin und /auth/callback registrieren. Keine Repository-Berechtigungen für die Anmeldung. State, PKCE und Eigentümerprüfung (numerische ID plus Login) sind obligatorisch. Client-Secret und kryptografisch zufälliges Session-Secret (mindestens 43 Zeichen) ausschließlich als Cloudflare-Secrets konfigurieren, nicht im Repository, Frontend oder Chat.
- Erst nach Free-Kontoprüfung, gültiger Konfiguration und Eigentümerfreigabe STUDIO_HOSTING_FREE=ON setzen. Vorher ist der Zugang gesperrt. Unangemeldete Anfragen erhalten keinen Studio-Inhalt. Nicht auf eine öffentliche Vorschau ausweichen.

## Projektzugriff getrennt von Anmeldung

- Standardmäßig STUDIO_READS=OFF und STUDIO_WRITES=OFF. Anmeldung und private Projektsicherung benötigen keine Repository-Rechte.
- Private Leseprüfung nur mit gesondert autorisiertem minimalen Lesetoken, expliziter eigener Repository-Allowlist und befristeter Nullkostenprüfung (maximal 24 Stunden). Token ausschließlich als Secret.
- Versand nur für den bereits vorhandenen Fighting-Underground-Eingang Issue 2, mit gesondertem minimalen Schreibtoken, bestätigter öffentlicher Einreichung und maximal 24 Stunden gültiger Nullkostenprüfung einschließlich bestehender Automatik/Modellabrechnung. Bei unklarem Eingang nicht blind erneut absenden. Ein lokales Journal verhindert Doppelversand derselben Auftrags-ID.
- Keine automatische Aktivierung des bisherigen Workflows, kein Merge/Rollback, kein Wechsel des Modellanbieters. Neue Projekte sind zunächst getrennte Planungsbereiche; noch keine automatischen Mitarbeiter pro Projekt.

## Verifikation

Lokale Node-Tests simulieren Cloudflare, OAuth, D1 und GitHub. Kein echter Login, keine Live-Cloudflare-Anfrage und keine echte Einreichung getestet. Nach Einrichtung die private Anmeldung, Fremdkonto-Ablehnung, Asset-Schutz, Abmeldung, Sicherung und Wiederherstellung auf iPhone und iPad prüfen. Bestehende Spielstände nicht migrieren oder löschen. Es werden nur Studio-Projekte/Entwürfe gesichert, nicht Spielstände.
