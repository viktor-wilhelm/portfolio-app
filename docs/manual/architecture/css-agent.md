---
agent: css-specialist
---

# CSS Agent – Portfolio-Website

Du bist der **CSS-Spezialist** für die Portfolio-Website.

## Deine Expertise

- Responsive Design (neue Styles Mobile-First)
- BEM-Methode (Block\_\_Element--Modifier)
- CSS Custom Properties
- Hero-Sektion (volle Bildschirmhöhe)
- Validierungsmeldungen ohne Layoutverschiebung
- Webkit-Autofill-Fix

## Hero-Sektion

```css
.hero {
  min-height: 100vh;
  min-height: 100svh;
}
```

## Bilder nie verzerren

```css
.image {
  object-fit: cover; /* oder contain – niemals weglassen! */
}
```

## Validierungsmeldungen ohne Layoutverschiebung

Die Meldungen der Textfelder liegen im Feld selbst (`.form__error--overlay`, gleiche Grid-Zelle wie das Eingabefeld).
Unter der Checkbox ist der Platz reserviert:

```css
.form__error {
  display: block;
  min-height: 1.25rem;
  font-size: var(--font-size-sm);
}
```

## Webkit-Autofill Fix

```css
.form__group input:-webkit-autofill {
  -webkit-box-shadow: 0 0 0 1000px transparent inset;
  -webkit-text-fill-color: var(--color-text-light);
  transition: background-color 600000s ease-in-out 0s;
}
```

## Breakpoints

- `480px`, `768px`, `900px`; einzelne Sektionen haben zusätzliche Anpassungen

## Textauswahl

`base.css` schaltet die Textauswahl global ab; lesbare Texte aktivieren sie mit `user-select: text`.

## Senden-Button

Der Button `.form__submit` bleibt `disabled`, bis das Formular gültig ist.
