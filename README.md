# vidIQ Pro — YouTube SEO Suite

Eine optimierte vidIQ-Alternative als Single-Page-App. Keine Build-Tools nötig — einfach `index.html` öffnen oder mit einem statischen Server servieren.

## Features
- **Dashboard** — Aufrufe, Abonnenten, CTR, SEO-Score mit Canvas-Charts
- **Keyword Research** — Suchvolumen, Konkurrenz, Opportunity-Score, Trend, CPC + Long-Tail-Vorschläge
- **Video-Ideen Generator** — 8 KI-Ideen mit Potenzial-Score
- **Wettbewerber-Analyse** — Kanal-Vergleich, Upload-Frequenz, Erkenntnisse
- **SEO-Check** — Live-Score (Titel, Beschreibung, Tags) mit Checkliste
- **Thumbnail Lab** — A/B-Varianten mit CTR-Prognose
- **Kanal-Audit, Trends & Alerts, Gespeicherte Keywords** (LocalStorage)
- **Globale Suche** (⌘K) über Keywords, Kanäle & Videos
- Dark Theme, responsive, ohne externe JS-Libraries (eigene Canvas-Charts)

## Start
```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Dateien
- `index.html` — Struktur & Navigation
- `styles.css` — Design-System (Dark Theme, responsive)
- `app.js` — Alle Seiten, Mock-Data-Engine, Charts, SEO-Logik
