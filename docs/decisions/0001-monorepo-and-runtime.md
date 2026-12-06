# ADR 0001: Monorepo und Cloudflare-kompatible Laufzeit

- Status: Akzeptiert
- Datum: 2026-12-06

## Entscheidung

Das Projekt wird als npm-Workspace-Monorepo mit getrennten Bereichen für `frontend/` und
`backend/` umgesetzt. Das Frontend verwendet React, Vite und TypeScript. Das Backend läuft
als Hono-Anwendung auf Cloudflare Workers und nutzt D1.

## Begründung

Die Trennung hält UI und Persistenzlogik unabhängig und macht die Verantwortlichkeiten
für Menschen und KI-Agenten sichtbar. Hono und D1 sind direkt mit der Zielplattform
kompatibel, während Wrangler eine lokale Entwicklung ermöglicht.
