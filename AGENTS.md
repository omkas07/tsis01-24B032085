# Agent instructions

## Scope

- This repository is a static personal website for Umirzakov Omar (KBTU, TSIS #01), plus its documentation and AI evidence.
- **What is deployed:** only `src/` (HTML, plain CSS, vanilla JavaScript) is uploaded to InfinityFree. Nothing in `tests/`, `tools/` or `docs/` is deployed.
- **No build tools, frameworks or dependencies in `src/`.** No CDN, web fonts or third-party requests.
- **Content:** only the facts in [`docs/02_content_privacy.md`](docs/02_content_privacy.md) may appear on the site. Never invent achievements, dates, numbers, certificates or testimonials; use `TODO(Omar): …` in the docs instead.
  - AtyrauTechInvest is under an NDA. Describe it only as "AI integrations and chatbots for internal processes".
  - Never publish a phone number, an address, grades, the student ID or photos of people.
- **Requirements** are in [`docs/requirements.csv`](docs/requirements.csv). Keep IDs stable, and log any change in `docs/01_requirements.md`.

## Commands

```bash
# Open the site locally (any static server works; file:// also works)
python -m http.server 8000 -d src

# Automated checks: C-01 … C-35, writes tests/results/latest.json
cd tests && npm install && npx playwright install chromium && cd ..
node tests/check_site.mjs

# Same checks against the deployed site (writes tests/results/deployed.json)
node tests/check_site.mjs --url https://<site>

# HTML validation only
cd tests && npx html-validate ../src/index.html ../src/404.html && cd ..

# Render a Mermaid diagram to PNG (needs mermaid from tools/package.json)
cd tools && npm install && cd ..
node tools/render_mermaid.mjs <out_dir> docs/diagrams/sitemap.mmd

# Re-render the monogram PNG after editing tools/assets/monogram.svg
node tools/render_monogram.mjs

# Build submission/01_Report.pdf and 03_AI_Evidence.pdf (needs pandoc), then the slides
python3 tools/build_pdfs.py
python3 tools/build_pptx.py
```

If Playwright is installed globally instead of in `tests/`, run the scripts with `NODE_PATH="$(npm root -g)"`.

## Conventions

- **i18n:**
  - Every visible string, `title`, meta description, `aria-label` and `alt` comes from `src/js/i18n.js` (`window.I18N = { kk, ru, en }`).
  - Keys are dotted and grouped by section: `meta.*`, `nav.*`, `intro.*`, `edu.*`, `subjects.*`, `subj.*`, `act.*`, `skills.*`, `projects.*`, `proj.*`, `plans.*`, `contact.*`, `form.*`, `privacy.*`, `footer.*`, `nf.*` (404 page), `brand.*`, `menu.*`, `lang.*`.
  - All three languages must have the same keys, with no empty values (check C-04).
  - Mark up text with `data-i18n="key"`, and attributes with `data-i18n-attr="attr:key;attr:key"`.
  - The English text also stays in the HTML as the no-JS fallback.
  - Only `textContent` and `setAttribute` are used. Never use `innerHTML`, `eval` or inline scripts: the CSP blocks them.
  - Kazakh must use the Kazakh letters (ә ғ қ ң ө ұ ү і) and be checked by Omar.
- **Test markers (do not rename):**
  - `data-testid="lang-kk" | "lang-ru" | "lang-en"` on the language buttons, and `data-testid="menu"` on the menu button, on every page.
  - `data-section="intro" | "education" | "subjects" | "activities" | "projects" | "plans" | "contact" | "privacy"`, each exactly once on `index.html`.
  - `<html lang>` must always match the current language.
- **CSS:**
  - One file, `src/css/style.css`. Design tokens are custom properties in `:root`, with a dark theme through `prefers-color-scheme`.
  - BEM-like class names (`block__element`, `block--modifier`), with state classes `is-*` (for example `is-open`).
  - Breakpoints are 960 px (menu) and 720 px (phone layout). Motion only inside `prefers-reduced-motion: no-preference`.
- **JavaScript:** one IIFE in `src/js/main.js` with three modules (`i18n`, menu, contact form). `localStorage` is always accessed inside `try/catch`.
- **Links and assets:** `https:`, `mailto:` or relative only. Never `http://` (check C-02).
- **Commits:**
  - Small and focused, using Conventional Commit style: `type(scope): summary`, with types `feat`, `fix`, `refactor`, `test`, `docs`, `build`, `chore`.
  - Write the subject in the imperative, in English. The body explains why.
  - A review finding is applied in its own commit that names its ID (for example "review R-03").
- **Language of repository files:** English. Site content: kk, ru, en.

## Acceptance criteria

A change is done when `node tests/check_site.mjs` shows no new failure, and when the acceptance criteria in [`docs/requirements.csv`](docs/requirements.csv) that it touches still hold:

- **AC-01, AC-02, AC-03, AC-04:** language switching updates `<html lang>` and all text. The choice survives a reload, and `?lang=` works.
- **AC-05:** the mobile menu works, with no horizontal scroll at 375 px.
- **AC-06, AC-07, AC-08:** education, subjects (no grades) and projects are shown correctly, with only `https:` links.
- **AC-09, AC-10:** form errors appear in the current language, and a valid form opens a `mailto:` link.
- **AC-11:** the privacy statement is accurate (no cookies set by the site; the language is kept in localStorage; the host's security cookie is mentioned).
- **AC-12:** a missing page shows the 404 page.
- **AC-13:** the keyboard works, with a skip link and visible focus.

Check C-08 (no TODO markers in `src/`) must pass before the `v1.0` tag.


- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
