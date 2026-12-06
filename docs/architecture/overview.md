# Architekturüberblick

Das Repository ist ein npm-Workspace-Monorepo. Frontend und Backend sind getrennte
Anwendungen mit einer kleinen, expliziten REST-Schnittstelle.

## Frontend

`frontend/` verwendet React, Vite und TypeScript. Die Oberfläche wird mobile-first als
installierbare PWA umgesetzt. API-Aufrufe gehen an `/api`; der Vite-Entwicklungsserver
leitet sie lokal an den Worker weiter.

## Backend

`backend/` verwendet Hono auf der Cloudflare-Workers-Laufzeit. Der Worker stellt die
Ideen-API bereit und greift ausschließlich über das D1-Binding `DB` auf Daten zu.

## Daten

D1 speichert Ideen in einer einzelnen Tabelle. Zeitpunkte werden als ISO-8601-Strings in
UTC gespeichert. Die Datenbank erzwingt die erlaubten Statuswerte.

## Zukunft

Die API bleibt unabhängig von der UI. Dadurch können später Authentifizierung,
Mehrbenutzerbetrieb oder Synchronisation ergänzt werden, ohne das Frontend grundsätzlich
neu zu strukturieren.
