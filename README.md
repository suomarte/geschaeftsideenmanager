# Geschäftsideenmanager

Eine mobile-first PWA zur einfachen Verwaltung und Reifung von Geschäftsideen.

## MVP

Eine Idee besteht aus Titel, Beschreibung, Notizen, Status sowie Erstellungs- und Änderungsdatum.
Der Status kann frei zwischen folgenden Phasen gewechselt werden:

**Geistesblitz → Ideenreifung → Umsetzung → Verwirklicht**

Der MVP enthält keine Benutzerkonten, Suche, Tags, Kategorien, Bewertungen oder Aufgabenlisten.

## Repository-Struktur

| Ordner/Datei | Zweck                                                 |
| ------------ | ----------------------------------------------------- |
| `frontend/`  | React-, Vite- und PWA-Anwendung                       |
| `backend/`   | Cloudflare Worker und D1-API                          |
| `docs/`      | Produkt-, Architektur- und Entscheidungsdokumentation |
| `AGENTS.md`  | Kontext und Arbeitsregeln für KI-Agenten              |

## Voraussetzungen

- Node.js 20 oder neuer
- npm 10 oder neuer

## Entwicklung

```bash
npm install
npm run dev
```

Die PWA ist anschließend unter `http://localhost:5173` erreichbar. Der Worker läuft lokal
unter `http://localhost:8787`; Vite leitet `/api` automatisch dorthin weiter.

Die lokale D1-Datenbank wird mit Wrangler verwendet. Das Schema kann mit folgendem Befehl
angewendet werden:

```bash
npx wrangler --config backend/wrangler.toml d1 execute geschaeftsideenmanager-db --local --file=backend/schema.sql
```

### Privates Cloudflare-Staging

Für ein geschütztes Staging-Deployment die Beispielkonfiguration kopieren und die von
Cloudflare ausgegebene D1-Datenbank-ID eintragen:

```bash
cp backend/wrangler.staging.example.toml backend/wrangler.staging.toml
npx wrangler login
npx wrangler d1 create geschaeftsideenmanager-staging-db
npx wrangler d1 migrations apply geschaeftsideenmanager-staging-db \
  --remote --config backend/wrangler.staging.toml
npx wrangler secret put STAGING_PASSWORD --config backend/wrangler.staging.toml
npm run deploy:staging
```

Das Staging-Passwort wird nicht in Git gespeichert. Der Worker liefert Frontend und API
unter derselben `workers.dev`-Adresse aus und fordert vor jedem Zugriff HTTP Basic Auth an.

## Qualitätssicherung

```bash
npm run format:check
npm run typecheck
npm run build
```

Weitere fachliche und technische Informationen stehen in [`docs/`](docs/).
