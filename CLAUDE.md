# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Règles de travail

- Réponds-moi toujours en français.
- Je ne suis pas développeur : explique simplement ce que tu fais et pourquoi, sans jargon inutile.
- Avant toute modification importante, propose-moi un plan et attends mon accord.
- Après chaque étape qui fonctionne, propose-moi de faire un commit avec un message clair.
- Ne mets jamais de mot de passe, de clé API ou de donnée sensible dans le code.
- Chaque fois que tu crées ou mets à jour un cahier des charges (`.scratch/<feature>/spec.md`), génère aussi sa version PDF aux couleurs du CO Liège avec `node outils/spec-en-pdf.mjs <chemin du spec.md>`, vérifie le rendu, et donne-moi le chemin du PDF.

## Repository state

Work-in-progress site built with Eleventy (`npm start` to preview, `npm run build` to build into `_site/`). Pages in `site/`; every changing club fact (fees, contacts, links) lives only in `site/_data/club.json`, circuit colour levels in `site/_data/circuits.json`. Published automatically to GitHub Pages (https://wildpig09.github.io/coliege-site/, noindex while `versionDeTravail` is true) by `.github/workflows/pages.yml` on every push to master. The homepage mockup prototype lives only on the local branch `prototype-maquette-accueil`. Spec of the new club website: `.scratch/site-coliege/spec.md` (gitignored, local only), with scoping notes and a benchmark of European club sites next to it.

- `outils/spec-en-pdf.mjs` turns a spec Markdown file into a CO Liège branded PDF using the installed Google Chrome (no dependency). Logo in `outils/images/`. Set `GARDER_HTML=1` to keep the intermediate HTML for visual checks.
- `ressources/` holds the logos, the 3 Days of Belgium 2028 visuals and photos supplied by François. Never alter the club logo. Map extracts in `site/img/cartes/` are pixel-exact crops of the course PDFs (rendered with pdf.js, cropped only, saved as lossless WebP, checked pixel-identical to the crop): never retouch, recolour or redraw them; any compression must be lossless (pixel-identical) or invisible to the eye.

## Agent skills

- Skills (from `mattpocock/skills`, copied from the `team_out_site` project) live in `.claude/skills/`; `skills-lock.json` records their source and hash.

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
