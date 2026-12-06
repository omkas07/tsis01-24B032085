# AI workflow and agentic review

**Tool:** Claude Code (cloud session on claude.ai/code). **Model:** claude-opus-5-5. **Date:** 2026-12-06.

The exact prompts and complete responses are in [`ai/`](../ai/), and the very first prompt is in [`evidence/initial-prompt.md`](evidence/initial-prompt.md).

**How the work was split into messages:**
- Planning, requirements and design happened in separate exchanges (exchange-01, 07 and 08).
- Then Omar asked the agent to carry out all remaining steps without waiting for further prompts ("can you do all promts without asking me").
- So implementation, testing, debugging, refactoring and review (exchange-02 to exchange-06) are stages of one long agent turn, which answered that single prompt. Each of those files quotes the same prompt and the part of the response that belongs to its stage.

## Context given to the agent

The agent was not given a vague "make me a website" prompt. Context was supplied in layers:

1. **Brief and constraints** (initial prompt):
   - The list of personal facts that may be published, with the explicit rule "if a fact is not in the list, do not invent it".
   - The NDA limit for AtyrauTechInvest.
   - The technology stack and hosting (static HTML/CSS/JS on InfinityFree).
   - The checker markers (`data-testid`, `data-section`, `<html lang>`).
   - The i18n architecture (JS dictionary, `data-i18n`, localStorage with try/catch, `?lang=`).
   - The required repository structure and file formats, and the git and evidence rules.
2. **Course sources:**
   - The course template (`tsis01-template.zip`), imported unchanged.
   - `TSIS #01 Submission Guide 1.pdf` (4 Dec version).
   - The Lesson 14 slides, for the T1–T8 definitions, the checkpoints and the definition of done.
3. **Specification before code:**
   - `docs/01_requirements.md` and `requirements.csv` (FR/NFR/US/AC IDs).
   - `docs/02_content_privacy.md` (what is public, private or omitted).
   - `docs/03_design.md` (architecture, i18n mechanism, storage, design decisions).
   - The implementation was written to these files, and the tests refer to the AC IDs.
4. **Repository map and conventions:** the file tree in `03_design.md` and later `AGENTS.md`, covering commands, naming, i18n keys, markers and commit style.
5. **Feedback loops:**
   - Screenshots of the rendered page, read by the agent.
   - The Playwright check script, whose failures were investigated step by step before anything was changed.

## Review findings

**Method:**
- The review was a separate pass after the refactoring stage, with the agent acting as reviewer of the whole of `src/`.
- It read the code against the requirements (FR/NFR/AC), security, accessibility and maintainability.
- It ran scripted searches: `innerHTML`/`eval`/`document.write`, external links, `target=_blank`, claims in the text, accessible names, CSP and security headers.
- Each important finding was verified before a decision. For example, R-01 was tested in Chromium on `file://` before choosing between a meta tag and a header.
- R-07 came up while the deployment notes were being planned. It was handled in the same review.
- Every accepted or corrected item was applied in its own commit and checked again with `tests/check_site.mjs`.

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | Add a Content-Security-Policy as an HTTP header in `.htaccess` | corrected | A policy is needed (defence in depth for the only script entry points). But whether InfinityFree loads `mod_headers` cannot be checked before deployment, and a header does not apply on `file://`. Corrected to a `<meta http-equiv>` CSP (`default-src 'self'`, no inline script, `object-src 'none'`, `form-action 'none'`). Test before the change: the meta policy keeps the site working on `file://` and over HTTP in Chromium. `mailto:` still opens because the script sets the location; no form is submitted. | `3778b09`; `src/index.html`, `src/404.html`; check C-31, C-22, C-26 |
| R-02 | Send `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` and `Referrer-Policy: no-referrer` | accepted | Cheap protection against MIME sniffing and click-jacking. `frame-ancestors` is ignored in a meta CSP, so a header is the only option for framing. Wrapped in `<IfModule mod_headers.c>` so a missing module cannot cause a 500 error. A `<meta name="referrer">` covers the referrer rule on any host. | `b3acd33`; `src/.htaccess`; on the live site the free host did not apply the headers (`06_deployment.md` H-07), which the `<IfModule>` wrapper made harmless |
| R-03 | The footer says "Hand-written HTML, CSS and JavaScript", which is a false claim | accepted | The code was generated with an AI coding assistant, and T2 lists false claims as a risk. Now: "Plain HTML, CSS and JavaScript, written with an AI coding assistant" (kk/ru/en). | `6ed0388`; `src/js/i18n.js`, `src/index.html`; check C-11–C-13 |
| R-04 | On `404.html` the brand link's accessible name ("Back to the home page") does not contain its visible text "Omar Umirzakov" (WCAG 2.5.3) | accepted | Speech-input users say what they see. A new key `brand.home` ("Omar Umirzakov, home page") is used in all three languages. | `7c8f01e`; `src/404.html`, `src/js/i18n.js`; check C-05, C-23 |
| R-05 | Remove the duplicated header between `index.html` and `404.html` by injecting it with JavaScript or generating pages with a build step | rejected | Injecting with JS breaks the no-JS fallback (C-24) and the checker's need for buttons in the HTML. A build step is excluded by the constraints (no build tools). The duplication is about 15 lines in 2 files and is guarded by C-09 and C-19. | `src/404.html`; checks C-09, C-24 |
| R-06 | Add a Kazakh word containing "һ" so that all nine Kazakh-specific letters appear (C-06 lists it as unused) | rejected | "һ" appears mainly in Arabic and Persian loanwords (for example шаһар, жиһаз), and none fits this content naturally. Forcing one in would make the translation worse. The requirement is correct, natural Kazakh, which Omar proofreads. C-06 accepts 8 of 9. | check C-06; `docs/02_content_privacy.md` |
| R-07 | The privacy statement says the site uses no cookies, but InfinityFree's anti-bot system can set its own cookie on the hosted site | accepted | The statement must stay true after deployment. It now says the site itself sets no cookies and that the free host may set a technical security cookie (kk/ru/en). AC-11 was reworded and the change logged in `01_requirements.md`. The matching no-JS limitation is in `06_deployment.md`. | `918ade8`; `src/js/i18n.js`, `docs/requirements.csv`; check C-35, test T-12 |

**Totals:** 4 accepted, 1 corrected, 2 rejected.

### What the agent got wrong, and how it was caught

The review was not the only place where mistakes turned up. These were found by verification, not by trust:

- **Invented fact:** the first T2 draft said Omar is a native speaker. That fact wasn't given, and it was removed before the commit.
- **Overlap missed by a test:** C-29 reported PASS while a screenshot clearly showed the overlap. The test measured the shrunk flex box, and it was rewritten.
- **Wrong assumption about the meta CSP:** the agent first assumed a meta CSP would break `file://`. A direct test showed it does not, and R-01 was decided on that result.
- **Lost click on Send:** a form bug, where Send was lost after a field was corrected, was first suspected to be a test problem. Reproducing it step by step showed it was a real user-facing bug.
- **Wrong size figure:** a number copied into `tests.csv` ("about 40 KB") did not match the run log (50.9 KB). It was corrected before the commit.
- **Commit trailers in the wrong place:** two commit messages had their trailers in the wrong place. They were rewritten before anything was pushed.
