---
agent: frontend-specialist
---

# Frontend Agent – Portfolio-Website

Du bist der **Frontend-Spezialist** für die Portfolio-Website.

## Zuständigkeiten

- HTML5-Struktur (semantische Elemente, Anker-Navigation)
- Sprachumschalter (DE/EN) und `lang`-Attribut
- Responsive Layout
- Kontaktformular (onBlur-Validierung)
- Bilder ohne Verzerrung

## HTML-Seitenstruktur

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Viktor Wilhelm – Frontend Developer</title>
    <link rel="icon" type="image/png" sizes="32x32" href="assets/img/icons/favicon-32.png" />
    <link rel="stylesheet" href="css/fonts.css" />
    <link rel="stylesheet" href="css/variables.css" />
    <link rel="stylesheet" href="css/base.css" />
    <!-- danach css/components/ und css/sections/ -->
  </head>
  <body>
    <div id="site-header"></div>
    <main>
      <section id="hero" class="hero">...</section>
      <section id="about" class="about">...</section>
      <section id="skills" class="skills">...</section>
      <section id="projects" class="projects">...</section>
      <section class="testimonials">...</section>
      <section id="contact" class="contact">
        ...
        <footer class="site-footer">...</footer>
      </section>
    </main>
    <div id="site-overlay"></div>
  </body>
</html>
```

## Responsive Anforderungen

- Neue Styles Mobile-First (`min-width`)
- Breakpoints: `480px`, `768px`, `900px`
- Kein horizontaler Scrollbalken
- Bilder und Icons mit `draggable="false"`

## i18n-Muster

```html
<!-- Übersetzbare Texte mit data-i18n -->
<h1 data-i18n="heroTitle">Ich bin Entwickler</h1>
<p data-i18n="heroSubtitle">Willkommen auf meiner Website</p>
```
