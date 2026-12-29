# Portfolio Website

A professional, bilingual (DE/EN) developer portfolio — a one-page main site plus project detail and legal pages. No framework, no build step: clean HTML5, CSS3 and vanilla JavaScript, with a small Cloudflare Worker behind the contact form.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Git](https://img.shields.io/badge/Git-F05032?style=flat&logo=git&logoColor=white)](https://git-scm.com/)
[![No Framework](https://img.shields.io/badge/Framework-None-333333?style=flat)](#tech-stack)

**[Live Demo (Ctrl + Click → new tab)](https://portfolio.wilhelm-global.com/)**

---

## About

This repository holds the source of my personal developer portfolio — the site that introduces me, showcases the projects I've built, and gives recruiters and fellow developers a way to get in touch. It's deliberately built without a framework or bundler to keep the codebase transparent and easy to read end-to-end: every section is plain, semantic HTML styled with CSS custom properties and BEM, brought to life with small, single-purpose vanilla JavaScript modules.

Beyond the visual design, the project reflects how I like to work: consistent naming conventions, a strict component/section split in the CSS, and content that's fully translatable rather than hardcoded to one language.

---

## Preview

![Portfolio preview](assets/img/readme.png)

---

## Features

- **Bilingual UI (DE/EN)** — every string is translatable, with instant switching and the chosen language persisted via `localStorage`
- **Responsive layout** — from small phones up to wide desktop screens
- **Project detail pages** — dedicated case-study pages per project (description, implementation notes, tech tags, previous/next navigation)
- **Contact form with custom validation** — `blur`-based validation, inline error messages, and a Cloudflare Worker (`worker.js`, SMTP via Purelymail) for sending the message
- **Testimonials section** — feedback from colleagues, presented as hand-styled cards
- **Accessibility features** — semantic landmarks, `aria-label`/`aria-live` where it matters, decorative images marked `aria-hidden`, `:focus-visible` states in selected sections
- **Locally hosted fonts & assets** — no external font CDNs; the only external script is Cloudflare Turnstile, loaded when the contact form is used

---

## Tech Stack

| Area        | Technology                    |
| ----------- | ------------------------------ |
| Markup      | HTML5 (semantic, accessible)   |
| Styling     | CSS3 (Custom Properties, BEM)  |
| Logic       | Vanilla JavaScript (ES6+)      |
| i18n        | Custom language switcher       |
| Persistence | `localStorage`                 |
| Animations  | Local AOS 2.3.1 stylesheet, `IntersectionObserver` |
| Backend     | Cloudflare Worker (`worker.js`) |
| Spam protection | Cloudflare Turnstile, rate limiting, honeypot |
| Send limits | Durable Object (SQLite)         |
| Mail        | `worker-mailer` (SMTP via Purelymail) |
| Tooling     | Wrangler, `node:test`           |
| Build tool  | None                            |

---

## Project Structure

```
portfolio-app/
├── index.html              # One-page site – all sections
├── project-detail.html     # Project case-study page (per project, via ?project=)
├── legal-notice.html       # Imprint
├── privacy-policy.html     # Privacy policy
├── manifest.webmanifest    # Web app manifest (icons, name)
├── worker.js               # Contact form backend (Cloudflare Worker)
├── src/                    # Worker modules: validation, limits, Turnstile, mail
├── test/                   # Automated tests, local config and mail stubs
├── wrangler.jsonc          # Worker configuration (production and staging)
├── _headers                # Security headers
├── .assetsignore           # Files that are not published
├── .github/scripts/        # Pre-deploy check and smoke test
├── package.json            # Scripts and dependencies
├── assets/
│   ├── fonts/              # Locally hosted fonts
│   └── img/                # Images and SVGs (lowercase kebab-case)
│       └── icons/          # Favicons and app icons
├── css/
│   ├── variables.css       # CSS Custom Properties (colors, spacing, typography)
│   ├── base.css            # Reset & global styles
│   ├── fonts.css           # @font-face declarations
│   ├── components/         # navbar, footer, buttons, toast
│   ├── sections/           # hero, about, skills, projects, contact,
│   │                       #   project-detail, project-testimonial-cards, legal-notice
│   └── vendor/             # AOS stylesheet
└── js/
    ├── translations.js     # Translation strings (de / en)
    ├── language.js         # Language switcher + localStorage
    ├── header.js           # Header injection + mobile nav overlay
    ├── navbar.js           # Mobile burger menu
    ├── contact-form.js     # onBlur validation & submission
    ├── toast.js            # Toast messages
    ├── projects.js         # Projects section logic
    ├── skills.js           # Skills section logic
    ├── hero.js             # Hero section logic
    ├── scroll-reveal.js    # Reveal animations on scroll
    ├── project-detail.js   # Project detail page logic
    └── page-transition.js  # Page fade transition
```

---

## Sections

| Section      | ID            | Description                                          |
| ------------ | ------------- | ----------------------------------------------------- |
| Header       | –             | Navigation + language switcher (DE \| EN)             |
| Hero         | `#hero`       | Fullscreen (100vh) – name, title, CTA                 |
| About        | `#about`      | Photo, bio                                            |
| Skills       | `#skills`     | Tech stack / skill set                                |
| Projects     | `#projects`   | Project cards with live link + GitHub link            |
| Testimonials | –             | Feedback cards from colleagues                        |
| Contact      | `#contact`    | Form with `onBlur` validation                         |
| Footer       | –             | Social links, imprint, privacy policy                 |

---

## Responsive Design

Layout, typography and spacing adapt from small phones to wide desktop screens rather than just collapsing to a hamburger menu. The CSS combines `min-width` and `max-width` media queries, with 768px and 900px as the main breakpoints and additional adjustments for individual sections.

## Accessibility

- Semantic HTML (`header`, `nav`, `main`, `section`, `footer`)
- `aria-label` on icon-only links and navigation, `aria-live` on form validation feedback
- Decorative images marked `aria-hidden="true"` with empty `alt`
- `:focus-visible` states in the skills, contact and project detail sections (not yet on every interactive element)
- Scroll animations respect `prefers-reduced-motion`

---

## Local Development

**Requirements:** [Node.js](https://nodejs.org/) 22.19 or newer for the Worker and tests (the minimum required by Wrangler; tested with 24.22.2). The static pages alone need only a static file server, e.g. VS Code + [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer).

```bash
# Clone the repository and install dependencies
git clone https://github.com/viktor-wilhelm/portfolio-app.git
cd portfolio-app
npm ci
```

**Static pages** (the contact form cannot send and shows an error):

```bash
python3 -m http.server 8000      # http://localhost:8000
# or: index.html → right-click → "Open with Live Server" (http://localhost:5500)
```

**With the Worker** and a mail stub (the mail is printed in the terminal, nothing is sent):

```bash
npx wrangler dev -c test/wrangler.local.jsonc      # http://localhost:8787
```

> **Caution:** a plain `npx wrangler dev` uses the real mail module. With real SMTP secrets in `.dev.vars`, it sends real mail.

**Tests and checks:**

```bash
npm test        # contact form tests, SMTP and Turnstile are stubbed
npm run check   # no console.log, JS files max. 400 lines
```

---

## Contact Form

> **Contact form protection:** `/api/contact` accepts only same-origin JSON (max. 16 KB, message max. 4000 characters), has a honeypot field and checks a Cloudflare Turnstile token, which must match the request hostname (skipped on localhost). Limits:
>
> | Limit | Value |
> | --- | --- |
> | Burst filter (Cloudflare rate limiting) | 3 requests / minute per IP |
> | Per IP (IPv6: per /64 subnet) | 3 / 10 min, 10 / hour, 10 / 24 h |
> | All visitors | 10 / hour, 30 / 24 h |
>
> The per-IP and global limits count send attempts, not delivered mails: a slot is reserved in a SQLite-backed Durable Object before the SMTP send and is not released if sending fails. It stores only the time and an HMAC-SHA256 of the IP (or /64 subnet). Records are deleted 24 h after the attempt; Cloudflare's point-in-time recovery can keep them restorable for up to 30 days. If the limiter is unavailable, no mail is sent. An accepted request triggers at most one mail, to the portfolio owner; there is no confirmation mail to the visitor.
>
> Required Worker secrets: `TURNSTILE_SECRET`, `IP_HASH_SECRET` (different per environment), `SMTP_USER`, `SMTP_PASS`.

---

## Security

- Security headers from `_headers`: Content Security Policy, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`
- HTTP is redirected to HTTPS ("Always Use HTTPS", set in the Cloudflare dashboard)
- Secrets are stored as Worker secrets and never committed

---

## Adding Translations

Add new keys to `js/translations.js`:

```js
const translations = {
  de: { myKey: "Mein Text" },
  en: { myKey: "My text" },
};
```

Reference in HTML with `data-i18n="myKey"`:

```html
<p data-i18n="myKey">My text</p>
```

---

## Git Workflow

Work happens on a branch off `main` and is merged through a pull request.

```bash
git switch main && git pull --ff-only
git switch -c feature/section-name
# ... develop ...
git add <changed files>
git commit -m "Add hero section with 100vh layout"
git push -u origin feature/section-name   # deploys to staging
# open a pull request, verify staging, merge → deploys to production
```

---

## Deployment

The site runs on Cloudflare Workers and is deployed by **Cloudflare Workers Builds**, which is connected to this GitHub repository. GitHub only stores the code; no GitHub Actions run.

| Branch | Worker | Deploy command | URL |
| --- | --- | --- | --- |
| `main` | `portfolio` | `npx wrangler deploy` | https://portfolio.wilhelm-global.com |
| any other branch | `portfolio-staging` | `npx wrangler deploy --env staging` | https://portfolio-staging.wilhelm-global.com |

Staging is shared by all branches: the latest push replaces the previous one. Its contact form sends **real mail**.

Before each deployment Cloudflare runs `npm run check` (set as the build command in the dashboard): no `console.log` in `js/`, `src/` and `worker.js`, and no JS file there over 400 lines. A failing check stops the deployment. `npm test` is not part of the build, so run it locally before pushing.

```bash
npm run check
npm test
npm run smoke -- https://portfolio-staging.wilhelm-global.com   # optional: compares three key files with the local ones
```

---

## Documentation

Further documentation is located in [`docs/manual/`](docs/manual/).

---

## Contact

**Viktor Wilhelm** — Frontend Developer

[Portfolio](https://portfolio.wilhelm-global.com) · [GitHub](https://github.com/viktor-wilhelm) · [LinkedIn](https://www.linkedin.com/in/viktor-wilhelm/) · [Email](mailto:hello@portfolio.wilhelm-global.com)
