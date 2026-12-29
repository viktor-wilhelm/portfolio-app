# Global Principles – Portfolio-Website

Alle Entscheidungen und Code-Generierungen müssen diese Prinzipien priorisieren:

## 1. Einfachheit

- Vanilla JavaScript im Frontend – keine Frameworks
- Kein Build-Tool, kein Bundler
- Hauptinhalte in `index.html`; eigene Seiten nur für Projektdetails und Rechtliches

## 2. Nutzererfahrung zuerst

- Design exakt nach Figma-Vorlage (Mobile + Desktop)
- Kein Bild darf verzerrt dargestellt werden
- Formularfehler erst nach Verlassen eines Feldes (kein Stress beim Tippen)
- Klares Feedback nach Formularversand

## 3. Clean Code

- Funktionen max. 14 Zeilen
- Eine Funktion = eine Aufgabe
- Sprechende Namen für Variablen und Funktionen
- Kein `console.log` im finalen Code

## 4. Responsiveness

- Neue Styles Mobile-First (`min-width`); bestehendes CSS nutzt auch `max-width`
- Kein horizontaler Scrollbalken
- Zwischengrößen sinnvoll gestaltet

## 5. Zweisprachigkeit

- Alle Texte in DE und EN vorhanden (`translations.js`)
- Sprachumschalter im Header immer sichtbar
- `lang`-Attribut auf `<html>` wird dynamisch gesetzt
- Spracheinstellung in `localStorage` gespeichert

## 6. Git-Disziplin

- Eigener Branch von `main`, Änderungen über Pull Request
- Klare englische Commit-Messages
- Kein `console.log` committen
- `.gitignore` gepflegt halten
