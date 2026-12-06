# ADR 0002: Privates Staging über einen Worker

## Entscheidung

Das Staging-Deployment liefert das React-Frontend und die Hono-API über einen
gemeinsamen Cloudflare Worker aus. Der Worker verwendet die Staging-D1-Datenbank
und schützt alle Requests mit HTTP Basic Auth.

Der Passwortschutz wird nur aktiviert, wenn die Staging-Konfiguration
`STAGING_AUTH_REQUIRED = "true"` setzt. Das Passwort selbst wird als
Cloudflare Secret `STAGING_PASSWORD` gespeichert und nicht versioniert.

## Gründe

- Frontend und API verwenden dieselbe Origin und können weiterhin relative
  `/api/...`-Pfade verwenden.
- Es sind keine zusätzlichen CORS- oder Domain-Konfigurationen erforderlich.
- Eine separate Staging-D1-Datenbank verhindert Änderungen an lokalen oder
  späteren Produktionsdaten.
- Der Schutz ist für eine persönliche Testinstanz ohne eigene Domain ausreichend.

## Konsequenzen

Die Datei `backend/wrangler.staging.example.toml` muss vor dem Deployment in
`backend/wrangler.staging.toml` kopiert und mit der echten D1-Datenbank-ID
ergänzt werden. Basic Auth ist ein Zugangsschutz für Staging, aber kein Ersatz
für eine vollständige Benutzerverwaltung oder Cloudflare Access.
