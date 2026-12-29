# Portfolio-Website – Technische Projektdokumentation

## Projektübersicht

Professionelle, zweisprachige (DE/EN) Entwickler-Portfolio-Website mit One-Page-Hauptseite sowie Seiten für Projektdetails, Impressum und Datenschutz.
Ziel: Sich als Entwickler optimal präsentieren und Recruitern alle relevanten Informationen übersichtlich bereitstellen.

## Technologie-Stack

| Bereich | Technologie |
|---------|------------|
| Markup | HTML5 (semantische Elemente) |
| Styling | CSS3 (Custom Properties, Flexbox, Grid) |
| Logik | Vanilla JavaScript (ES6+) |
| i18n | Eigene Sprachumschaltung via `translations.js` |
| Persistenz | localStorage (Spracheinstellung) |
| Formularversand | Cloudflare Worker, `worker-mailer` (SMTP) |
| Spam-Schutz | Turnstile, Honeypot, Sendelimits (Durable Object) |
| Hosting | Cloudflare Workers (Staging und Production) |
| Tests | `node:test` |
| Build-Tool | Kein Build-Tool |

## Architektur

Siehe [architecture.md](../architecture/architecture.md).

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

## Seitenstruktur

| Sektion | ID | Beschreibung |
|---------|-----|-------------|
| Header | – | Navigation + Sprachumschalter (DE \| EN) |
| Hero | `#hero` | Name, Titel, CTA |
| About | `#about` | Foto, Kurzvorstellung |
| Skills | `#skills` | Technologien |
| Projects | `#projects` | Projektkarten mit Detailseiten |
| Testimonials | – | Feedback von Kollegen |
| Contact | `#contact` | Kontaktformular mit onBlur-Validierung |
| Footer | – | LinkedIn, GitHub, E-Mail, Impressum, Datenschutz |

## i18n-Konzept

- Alle übersetzbaren Elemente haben `data-i18n="key"`
- `translations.js` enthält `{ de: { key: 'Text' }, en: { key: 'Text' } }`
- `language.js` übersetzt Texte, Platzhalter, Bildquellen, Alt-Texte und Aria-Labels
- `document.documentElement.lang` wird dynamisch gesetzt
- Sprachauswahl wird in `localStorage` gespeichert

## Kontaktformular

- Validierung ausschließlich `onBlur` (nicht `onInput`)
- Meldungen liegen im Eingabefeld bzw. auf reserviertem Platz (kein Layout-Shift)
- Senden-Button bleibt `disabled` bis alle Felder gültig + Datenschutz-Checkbox gesetzt
- Webkit-Autofill-Hintergrundfarbe explizit überschrieben
- Nutzer-Feedback nach Versand (Erfolg / Fehler) via `#form-feedback`

## Responsive Design

- Von kleinen Smartphones bis zu breiten Desktops
- Hauptsächliche Breakpoints: `768px`, `900px`; zusätzliche Anpassungen je Sektion
- Kein horizontaler Scrollbalken

## Deployment

Cloudflare Workers Builds: `main` → https://portfolio.wilhelm-global.com, andere Branches → https://portfolio-staging.wilhelm-global.com. Details: [README](../../../README.md).
