# Hinweise für KI-Agenten

## Projektziel

Der Geschäftsideenmanager ist eine mobile-first PWA zur Verwaltung und Reifung einfacher
Geschäftsideen. Die Anwendung soll auf mobilen Geräten wie eine App wirken und im
Desktop-Browser vollständig nutzbar bleiben.

## Verbindlicher MVP-Umfang

- Idee anlegen, anzeigen, bearbeiten und nach Bestätigung dauerhaft löschen
- Felder: Titel, Beschreibung, Notizen, Status, Erstellungsdatum, Änderungsdatum
- Freie Statuswechsel zwischen `Geistesblitz`, `Ideenreifung`, `Umsetzung` und `Verwirklicht`
- Keine Benutzerkonten, Suche, Tags, Kategorien, Bewertungen oder Aufgabenlisten

## Technische Grenzen

- `frontend/` enthält ausschließlich UI- und PWA-Code.
- `backend/` enthält API-, Validierungs- und Persistenzlogik.
- Persistenz läuft über Cloudflare D1; lokale Entwicklung nutzt Wrangler.
- Backend-Code muss in Cloudflare Workers laufen können.
- Änderungen am Datenmodell benötigen eine passende Migration und Dokumentation.
- Verwende bestehende Typen und Hilfsfunktionen statt doppelter Logik.
- Fehler sollen sichtbar und verständlich behandelt werden; keine stillen Fallbacks.

## Arbeitsweise

1. Relevante Dokumentation und bestehende Implementierung vor Änderungen lesen.
2. Kleine, fokussierte Änderungen vornehmen.
3. Fachliche oder architektonische Entscheidungen in `docs/decisions/` festhalten.
4. Vor Abschluss Formatierung, Typprüfung und Build ausführen.
5. Keine Dateien oder Änderungen außerhalb des Auftrags zurücksetzen.

## Nützliche Befehle

```bash
npm install
npm run dev
npm run format:check
npm run typecheck
npm run build
```
