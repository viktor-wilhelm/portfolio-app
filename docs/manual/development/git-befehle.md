# Git Befehle – Portfolio-Website

## Ablauf

```bash
git switch main && git pull --ff-only
git switch -c feature/contact-form

git status
git add <geänderte Dateien>
git commit -m "Add contact form onBlur validation"
git push -u origin feature/contact-form   # Deployment auf Staging
# Pull Request öffnen, Staging prüfen, Merge → Deployment auf Production
```

Es gibt keinen `dev`-Branch: Jeder Branch startet von `main`.

## Alltägliche Befehle

```bash
# Status und Branches anzeigen
git status
git branch -a

# Einzelne Datei stagen
git add js/contact-form.js
```

## Nach dem Merge aufräumen

```bash
git switch main && git pull --ff-only
git branch -d feature/contact-form
git push origin --delete feature/contact-form
```

## Logs & Historie

```bash
# Kompakte Commit-Historie
git log --oneline

# Letzte 10 Commits
git log --oneline -10

# Änderungen eines Commits anzeigen
git show <commit-hash>
```

## Rückgängig machen

```bash
# Unstaged Änderungen einer Datei rückgängig (VORSICHT!)
git restore <datei>

# Letzten Commit rückgängig (Änderungen behalten)
git reset HEAD~1

# Alle unstaged Änderungen verwerfen (VORSICHT!)
git restore .
```

## Beispiel Commit-Messages (Portfolio)

```bash
git commit -m "Add hero section with 100vh layout"
git commit -m "Implement DE/EN language toggle"
git commit -m "Add contact form with onBlur validation"
git commit -m "Fix image distortion in about section"
git commit -m "Add projects section with live and GitHub links"
git commit -m "Add impressum and privacy policy to footer"
git commit -m "Compress project preview images"
git commit -m "Fix webkit autofill background color"
```
