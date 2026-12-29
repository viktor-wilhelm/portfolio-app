# Contributing – Portfolio-Website

## Willkommen

Dies ist eine Vanilla JavaScript Portfolio-Website (zweisprachig DE/EN, One-Page-Hauptseite).
Diese Anleitung hilft dir beim Einstieg in die lokale Entwicklung.

---

## Voraussetzungen

- **Browser**: Chrome, Firefox oder Edge (aktuell)
- **Editor**: VS Code (empfohlen)
- **Git**: Versionskontrolle
- **Node.js**: 22.19 oder neuer (Worker und Tests)
- **Live Server**: VS Code Extension (optional, nur statische Seiten)

## Lokale Entwicklung starten

1. **Repository klonen**

   ```bash
   git clone https://github.com/viktor-wilhelm/portfolio-app.git
   cd portfolio-app
   npm ci
   ```

2. **Nur statische Seiten** (Formular kann nicht senden)
   - `python3 -m http.server 8000` → `http://localhost:8000`
   - Oder Live Server → `http://localhost:5500`

3. **Mit Worker und Mail-Stub** (es wird nichts versendet)

   ```bash
   npx wrangler dev -c test/wrangler.local.jsonc   # http://localhost:8787
   ```

   Achtung: `npx wrangler dev` ohne `-c` nutzt das echte Mail-Modul.

4. **Prüfen**

   ```bash
   npm run check
   npm test
   ```

---

## Projektstruktur

```
portfolio-app/
├── index.html              # Hauptseite (alle Sektionen)
├── project-detail.html     # Projektdetails (?project=…)
├── legal-notice.html       # Impressum
├── privacy-policy.html     # Datenschutz
├── manifest.webmanifest    # Web-App-Manifest
├── worker.js               # Backend des Kontaktformulars (Cloudflare Worker)
├── src/                    # Worker-Module: Validierung, Limits, Turnstile, Mail
├── test/                   # Automatische Tests, lokale Konfiguration, Mail-Stubs
├── wrangler.jsonc          # Worker-Konfiguration (Production und Staging)
├── _headers                # Security-Header
├── .github/scripts/        # Prüfung vor dem Deployment, Smoke-Test
├── assets/                 # Namen in lowercase-kebab-case
│   ├── fonts/              # Lokal eingebundene Schriftarten
│   └── img/                # Bilder und SVGs, App-Icons in img/icons/
├── css/
│   ├── variables.css       # CSS Custom Properties
│   ├── base.css, fonts.css
│   ├── components/         # navbar, footer, buttons, toast
│   ├── sections/           # hero, about, skills, projects, contact, …
│   └── vendor/             # AOS-Stylesheet
└── js/                     # Ein Skript pro Funktion (ohne ES-Module)
```

---

## Neue Sektion hinzufügen

1. `<section id="name">` in `index.html` einfügen
2. Style-Datei in `css/sections/name.css` anlegen und verlinken
3. Übersetzungsschlüssel in `js/translations.js` ergänzen (de + en)
4. `data-i18n`-Attribute auf alle übersetzbaren Elemente setzen

---

## Übersetzung ergänzen

```js
// js/translations.js
const translations = {
  de: {
    heroTitle: 'Hallo, ich bin ...',
    // neue Schlüssel hier
  },
  en: {
    heroTitle: 'Hello, I am ...',
    // neue Schlüssel hier
  }
};
```

---

## Git-Workflow

```bash
git switch main && git pull --ff-only
git switch -c feature/contact-form

git status
git add <geänderte Dateien>
git commit -m "Add contact form onBlur validation"
git push -u origin feature/contact-form   # Deployment auf Staging
# Pull Request öffnen, Staging prüfen, Merge → Deployment auf Production
```

### Commit-Message Regeln

- Englisch, Imperativ
- Klar und beschreibend
- Beispiele:
  - `Add hero section with CTA button`
  - `Fix contact form onBlur validation`
  - `Implement DE/EN language toggle`
  - `Compress project preview images`

---

## Code-Style

- Funktionen max. **14 Zeilen**
- Dateien max. **400 LOC**
- **camelCase** für alle Variablen und Funktionen
- Formularvalidierung nur `onBlur` – niemals `onInput`
- Kein `console.log` committen

Vollständige Regeln: [coding-rules.md](../architecture/coding-rules.md)

---

## Häufige Probleme

| Problem | Lösung |
|---------|--------|
| Sprachumschalter funktioniert nicht | `data-i18n`-Key in `translations.js` prüfen |
| Bild verzerrt | `object-fit: cover` oder `contain` setzen |
| Formular-Button bleibt disabled | Alle Felder + Checkbox auf Validität prüfen |
| Autofill verändert Design | Webkit-Autofill-Fix in CSS anwenden |
| Validierungsmeldung verschiebt Layout | Overlay im Feld bzw. `min-height` auf `.form__error` |
