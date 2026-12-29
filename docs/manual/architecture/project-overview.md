# Project Overview – Portfolio-Website

## Was ist die Portfolio-Website?

Eine professionelle, zweisprachige (DE/EN) Entwickler-Portfolio-Website mit einer One-Page-Hauptseite sowie Seiten für Projektdetails, Impressum und Datenschutz.
Ziel: Sich als Entwickler optimal präsentieren und Bewerbern/Recruitern alle relevanten Informationen übersichtlich bereitstellen.

## Technologie

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Architektur**: Statische Seiten, Kontaktformular über Cloudflare Worker
- **Keine Frameworks** im Frontend
- **Persistenz**: localStorage (Spracheinstellung)

## Zielplattform

- Desktop-Browser (Chrome, Firefox, Edge)
- Mobile Geräte

## Sektionen & Kernfunktionen

| Sektion          | Beschreibung                                                  |
| ---------------- | ------------------------------------------------------------- |
| Hero             | Einstieg – Name, Titel, CTA-Button                            |
| About Me         | Foto, Kurzvorstellung                                         |
| Skills           | Technologien                                                  |
| Projects         | Join, El Pollo Loco, Memory – mit Detailseiten                |
| Testimonials     | Feedback von Kollegen                                         |
| Contact          | Formular mit onBlur-Validierung, Datenschutz-Checkbox         |
| Footer           | LinkedIn, GitHub, E-Mail, Impressum, Datenschutz              |
| Sprachumschalter | DE/EN Toggle im Header, localStorage, dynamisches `lang`-Attr |
