# vidIQ Pro — YouTube SEO Suite (V2)

Optimierte, benutzerfreundliche YouTube-SEO-App mit **dauerhafter Speicherung**.

## Standard-Kanal
Beim ersten Start ist **@the.auronorigin** bereits eingetragen. Änderbar unter Einstellungen.

## Speicherung (wichtig!)
Alles wird im Browser (localStorage) gespeichert und bleibt **nach PC-Neustart erhalten**:
- Kanal & Einstellungen
- Gespeicherte Keywords
- SEO-Entwürfe (Autosave beim Tippen)
- Aktivitäten-Verlauf

Zusätzlich: Sicherung als JSON exportieren/importieren unter „Verlauf & Speicher".

## Bedienung in 4 Schritten
1. **Keywords finden** — Thema suchen, ♥ Merken
2. **Video-Ideen** — Idee wählen → im SEO-Check öffnen
3. **Video optimieren** — Titel/Beschreibung/Tags, Live-Score, Autosave
4. **Kanal prüfen** — Einstellungen & Audit

Weitere Tools: Wettbewerber, Thumbnail Lab, Trends, Verlauf & Speicher, Hilfe (?).

## Start
```bash
python3 -m http.server 8000
# → http://localhost:8000
```
Oder einfach `index.html` doppelklicken.

## Dateien
- `index.html` — Struktur & Navigation
- `styles.css` — Design-System
- `app.js` — Speicher, Seiten, Charts, SEO-Logik
