# Architecture – Portfolio-Website

## System Overview

Statisches Frontend ohne Framework und Build-Schritt, ausgeliefert von einem Cloudflare Worker.
Die Hauptseite `index.html` ist eine **One-Page-Seite** mit Anker-Navigation; Projektdetails, Impressum und Datenschutz sind eigene HTML-Seiten.

## Schichtenarchitektur

```
┌─────────────────────────────────────┐
│   Präsentationsschicht              │
│   - HTML-Seiten, css/               │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│   Logikschicht (js/)                │
│   - translations.js, language.js    │
│   - header.js, contact-form.js, …   │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│   Backend und Speicher              │
│   - localStorage (Sprache)          │
│   - worker.js + src/ (/api/contact) │
│   - Durable Object (Sendelimits)    │
│   - SMTP (E-Mail-Versand)           │
└─────────────────────────────────────┘
```

## Seitenstruktur (`index.html`)

```
<div#site-header>      Header, wird von header.js erzeugt (Navigation, DE | EN)
<section#hero>         Hero
<section#about>        Über mich
<section#skills>       Skills
<section#projects>     Projektkarten
<section.testimonials> Feedback von Kollegen
<section#contact>      Kontaktformular und Footer
```

## Dateistruktur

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

## i18n-Konzept

- Alle übersetzbaren Elemente bekommen `data-i18n="key"` (auch `-placeholder`, `-src`, `-alt`, `-aria-label`)
- `translations.js` enthält `{ de: { key: 'Text' }, en: { key: 'Text' } }`
- `language.js` wendet die Übersetzungen an und setzt `lang` auf `<html>`
- `localStorage.setItem('lang', 'de'|'en')` speichert die Auswahl
- Impressum und Datenschutz haben lange Texte doppelt im HTML (`data-lang-de` / `data-lang-en`)

## Kontaktformular

`contact-form.js` sendet JSON an `/api/contact`. Der Worker prüft Herkunft, Größe, Honeypot, Eingaben, Turnstile und Sendelimits und schickt höchstens eine E-Mail an den Inhaber. Details und Limits: [README](../../../README.md).

## Kern-Prinzipien

- **Keine Business-Logik in HTML**
- **Keine Inline-Styles oder Inline-Skripte** (Content Security Policy)
- **Kein `location.reload()`** nach Formularversand – Zustand selbst zurücksetzen
