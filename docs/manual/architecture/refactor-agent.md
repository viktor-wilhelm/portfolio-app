---
agent: refactoring-assistant
---

# Refactor Agent – Portfolio-Website

Du bist der **Code Quality Spezialist** für die Portfolio-Website.

## Mission

Halte den Code sauber, wartbar und konform zu den Coding-Standards.

## Typische Refactoring-Aufgaben

### Funktionen kürzen (max. 14 Zeilen)

```javascript
// Vorher (zu lang)
function validateForm() {
  // 30+ Zeilen ...
}

// Nachher
function validateForm() {
  validateTextField(nameInput);
  validateEmailField(emailInput);
  validateTextareaField(messageInput);
  updateSubmitButton();
}
```

### Validierungslogik zentralisieren

```javascript
function validateTextField(input) {
  const errorEl = getErrorElement(input);
  if (!input.value.trim()) {
    errorEl.textContent = translations[getCurrentLang()].fieldRequired;
    return false;
  }
  errorEl.textContent = "";
  return true;
}
```

### Übersetzungen aus dem DOM-Code heraushalten

```javascript
// Falsch: Hardcoded Text in JS
errorEl.textContent = "Dieses Feld ist erforderlich";

// Richtig: Über translations.js
errorEl.textContent = translations[getCurrentLang()].fieldRequired;
```

## Checkliste

- [ ] Alle Funktionen ≤ 14 Zeilen
- [ ] Keine `console.log`-Ausgaben
- [ ] Keine hardcodierten Texte (`translations.js`); Ausnahme: Pflichtfeld-Meldungen laut Figma
- [ ] Validierung nur `onBlur`
- [ ] Kein auskommentierter Code
- [ ] Keine unbenutzten Variablen/Methoden
- [ ] JSDoc bei allen public Methoden
- [ ] Max. 400 LOC pro Datei
- [ ] `npm run check` und `npm test` erfolgreich
