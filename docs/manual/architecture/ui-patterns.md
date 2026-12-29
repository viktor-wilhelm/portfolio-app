# UI Patterns – Portfolio-Website

Gekürzte Muster aus `index.html` und `header.js`.

## Kontaktformular

```html
<form id="contact-form" class="contact__form" novalidate>
  <div class="form__group">
    <label for="name" data-i18n="formNameQuestion">What's your name?</label>
    <div class="form__field">
      <input type="text" id="name" name="name" maxlength="200" autocomplete="name" required aria-describedby="name-error" />
      <span class="form__error form__error--overlay" id="name-error" aria-live="polite"></span>
    </div>
  </div>
  <!-- E-Mail und Nachricht nach demselben Muster -->

  <!-- Honeypot: für Menschen unsichtbar -->
  <div class="form__trap" aria-hidden="true">
    <input type="text" id="hp_check" name="hp_check" tabindex="-1" autocomplete="off" />
  </div>

  <div class="form__group form__group--checkbox">
    <input type="checkbox" id="privacy" name="privacy" class="form__checkbox" required />
    <label for="privacy">… <a href="privacy-policy.html" data-i18n="formPrivacyLink">privacy policy</a> …</label>
    <span class="form__error" id="privacy-error" aria-live="polite"></span>
  </div>

  <div class="cf-turnstile" data-sitekey="…"></div>

  <span class="form__submit-wrap" id="submitWrap" role="button" aria-disabled="true">
    <button type="submit" class="form__submit" disabled data-i18n="formSubmit">Send</button>
  </span>

  <div class="form__feedback" id="form-feedback" role="status" aria-live="polite"></div>
</form>
```

## Projektkarte

```html
<article class="project-card">
  <a href="project-detail.html?project=el-pollo-loco" class="project-card__image-wrapper" draggable="false">
    <img src="assets/img/07-projects/el-pollo-loco.png" alt="El Pollo Loco" class="project-card__image" draggable="false" />
  </a>
  <h3 class="project-card__title">El Pollo Loco</h3>
  <p class="project-card__description" data-i18n="projectElPolloLocoDescription">…</p>
</article>
```

Live- und GitHub-Link stehen auf der Detailseite.

## Footer mit Links

```html
<footer class="site-footer">
  <div class="site-footer__inner">
    <p class="site-footer__copyright">© Viktor Wilhelm</p>
    <nav class="footer__nav" aria-label="Footer navigation">
      <a href="legal-notice.html" class="footer__nav-link--legal" data-i18n="footerImprint">Impressum</a>
      <a href="https://github.com/viktor-wilhelm" class="footer__nav-btn" target="_blank" rel="noopener noreferrer">GitHub</a>
    </nav>
  </div>
</footer>
```

## Sprachumschalter

```html
<div class="lang-switch lang-switch--de" aria-label="Sprache wechseln">
  <button class="lang-switch__btn" data-lang="en">EN</button>
  <button class="lang-switch__toggle" aria-label="Zu Englisch wechseln"><span class="lang-switch__knob"></span></button>
  <button class="lang-switch__btn lang-switch__btn--de lang-switch__btn--active" data-lang="de">DE</button>
</div>
```
