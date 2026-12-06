# TSIS #01 personal website

A static personal website in Kazakh, Russian and English, built with plain HTML, CSS and JavaScript and an AI coding agent (Claude Code), for TSIS #01 in Software Engineering at KBTU.

## Student

| | |
| --- | --- |
| Name | Umirzakov Omar |
| Student ID | 24B032085 |
| Group | Tue, 16 - 19 |
| Programme | Information Systems, KBTU |

## Links

- **Website:** TODO(Omar): `https://<subdomain>.<InfinityFree domain>/` (not deployed yet, see [`docs/06_deployment.md`](docs/06_deployment.md))
- **Repository:** TODO(Omar): `https://github.com/<user>/tsis01-24B032085`
- **Release tag:** `v1.0`, created after the deployed site is checked
- **AI evidence:** [`ai/`](ai/) (exchanges), [`docs/evidence/`](docs/evidence/) (initial prompt, first output, test logs)

## Scope

- One page with eight sections: intro, education, subjects, activities, projects, plans, contact and privacy. There is also a trilingual 404 page.
- Full kk / ru / en content. The language switch updates `<html lang>`, the title, the meta description, aria-labels, alt text, buttons and form messages. The choice is kept in `localStorage` and can be set with `?lang=kk|ru|en`.
- Responsive layout down to 320 px, with a menu below 960 px. Keyboard accessible, light and dark themes, reduced motion supported.
- A contact form validated in the browser that opens the visitor's email app (`mailto:`). Nothing is sent to a server.
- No backend, no login (`has_auth: false`), no cookies set by the site, no analytics, no third-party requests.
- Requirements, design, tests, review and deployment notes are in [`docs/`](docs/).

## How to run

Open the site locally (Python 3):

```bash
python -m http.server 8000 -d src
```

Then open <http://localhost:8000/>. Opening `src/index.html` directly from disk also works.

Run the automated checks (Node.js 18+):

```bash
cd tests && npm install && npx playwright install chromium && cd ..
node tests/check_site.mjs
```

The output lists checks C-01 to C-35 and writes `tests/results/latest.json`. More commands are in [`AGENTS.md`](AGENTS.md).

Deployment: upload the contents of `src/` to `htdocs` on InfinityFree, following [`docs/06_deployment.md`](docs/06_deployment.md).

## Repository map

```text
src/                    the website (this folder is what gets deployed)
  index.html, 404.html  pages
  .htaccess             HTTPS redirect, 404 page, security headers
  css/style.css         all styles
  js/i18n.js            kk/ru/en dictionary (window.I18N)
  js/main.js            language switch, menu, contact form
  img/monogram.png      "OU" mark and favicon
docs/                   T1–T8: requirements, privacy, design, testing, review,
                        deployment, reflection, checkpoints, CSV files
  diagrams/             Mermaid diagrams and ASCII wireframes
  evidence/             initial prompt, first output, test logs and screenshots
ai/                     exchange-01 … exchange-08: prompts and full responses
tests/                  check_site.mjs (Playwright + html-validate)
tools/                  build scripts: diagrams, monogram, PDFs, presentation
submission/             files uploaded to the course form
submission.json         machine-readable submission data
AGENTS.md               instructions for coding agents
LICENSES.md             sources and licenses
```


> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.

> In submission.json, `group` must be exactly one of: `Tue, 13 - 16`, `Tue, 16 - 19`, `Thu, 14 - 17`.
