# Private Steuerung: Serveradapter (nicht aktiv)

`bridge.mjs` ist ein serverseitiger, isoliert getesteter Adapter für die bereits bestehende Eigentümer-Auftragsannahme via GitHub-Issue 2. Keine Tokens im Browser, kein KI-Aufruf, keine Workflow-Aktivierung. Autorisierung und Kostenprüfung müssen vom künftigen privaten Host bereitgestellt werden; Standard ist immer gesperrt. Der Adapter prüft den GitHub-Eigentümer, das Ziel-Issue, die öffentliche Einreichungsbestätigung, das Auftragsformat und den Kostennachweis vor jedem POST. Eine bestätigte Einreichung ist noch kein bestätigter Import in die Auftragswarteschlange. Duplikat- und Fehlerkontrolle gilt im laufenden Prozess; für echten Betrieb ist persistente Idempotenz und ein authentifiziertes Sitzungsmanagement mit CSRF-Schutz erforderlich.

Alle Tests verwenden eine simulierte HTTP-Schnittstelle ohne Netzwerk. Noch keine Berechtigungen, kein Hosting und keine produktive Anbindung eingerichtet. Eine nachweislich kostenlose Hosting- und Abrechnungskonfiguration ist Voraussetzung. Bestehende Spielstände nicht migriert oder berührt.

Sicherungszweige vom 21.12.2026: `backup/studio2-2026-12-21-main`, `-dev`, `-office`, `-review` im Hauptrepository; `backup/studio2-2026-12-21-test` im Testrepository. Alle fünf mit denselben Quell-Commits verifiziert. Dies sind Git-Sicherungsreferenzen, kein unabhängiges externes Backup.
