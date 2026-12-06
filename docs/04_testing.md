# Testing, security and quality

All results below come from real runs on 2026-12-06. The full output of the last automated run is in [`evidence/tests/run-local.txt`](evidence/tests/run-local.txt), and screenshots are in [`evidence/tests/`](evidence/tests/). The test table with traceability to acceptance criteria is [`tests.csv`](tests.csv). It has 31 tests and covers every AC from AC-01 to AC-13.

Tests that need the deployed site, other browsers or another person have not been run yet. Their `actual` and `result` cells are empty and marked `TODO(Omar)`.

## Automated checks

**Tool:** [`tests/check_site.mjs`](../tests/check_site.mjs), a Node script using Playwright (headless Chromium) and html-validate.

- It starts a small local server for `src/` that behaves like the hosting: a missing URL returns `404.html` with status 404.
- It then runs 35 checks, from C-01 to C-35, and writes `tests/results/latest.json`.

```bash
cd tests && npm install && npx playwright install chromium && cd ..
node tests/check_site.mjs                       # local copy of src/
node tests/check_site.mjs --url https://24b032085.infinityfreeapp.com  # the deployed site (T-28)
```

| Check | What it verifies | Result (2026-12-06) |
| --- | --- | --- |
| C-01 | `<meta charset="utf-8">`, viewport and a meaningful `<title>` on every page | PASS |
| C-02 | No `http://` anywhere in `src/` | PASS |
| C-03 | Every local `href`/`src` points to an existing file | PASS |
| C-04 | kk/ru/en dictionaries have identical keys (103) and no empty values | PASS |
| C-05 | Every `data-i18n` / `data-i18n-attr` key exists | PASS |
| C-06 | Kazakh text uses the Kazakh letters ә ғ қ ң ө ұ ү і (һ does not occur naturally in this text; see review R-06) | PASS |
| C-07 | No credential assignments, phone numbers or student ID in `src/` | PASS |
| C-08 | No placeholders (lorem ipsum, TODO, TBD, FIXME) | PASS (failed until Omar confirmed the plans text; see T-25) |
| C-09 | `lang-kk`, `lang-ru`, `lang-en` visible on every page at 1280 and 375 px; `menu` button present | PASS |
| C-10 | All 8 `data-section` blocks exactly once | PASS |
| C-11 – C-13 | Clicking each language sets `<html lang>`, title, meta description and every text/attribute | PASS |
| C-14 | Language survives reload (localStorage) | PASS |
| C-15 | `?lang=ru` works, `?lang=xx` falls back, `?lang` follows the choice | PASS |
| C-16 | Works when localStorage throws | PASS |
| C-17 | No horizontal scroll at 375 and 320 px, all languages, menu closed and open | PASS |
| C-18 | Mobile menu opens, closes after a link and on Escape | PASS |
| C-19 | Every image has translated alt text | PASS |
| C-20 | Skip link is the first Tab stop; visible focus outline | PASS |
| C-21 | Empty form: errors in the current language, re-translated on switch, no email opened | PASS |
| C-22 | Invalid email rejected; valid form builds the exact `mailto:` URL | PASS |
| C-23 | Missing URL → status 404, styled 404 page, link home, language switch | PASS |
| C-24 | JavaScript disabled: all sections readable in English, nav reachable | PASS |
| C-25 | No third-party requests; 50.9 KB in total | PASS |
| C-26 | No JavaScript errors, console errors or failed requests | PASS |
| C-27 | Contrast ≥ 4.5:1 for text, links and buttons in light and dark themes | PASS |
| C-28 | `prefers-reduced-motion` turns off animation and smooth scrolling | PASS |
| C-29 | Header items do not overlap at 1280/1024/960/768 px in kk/ru/en | PASS |
| C-30 | html-validate (recommended rules) reports nothing | PASS |
| C-31 | Strict Content-Security-Policy on every page | PASS |
| C-32 | Education link scrolls to Education, which shows KBTU, major and lyceum | PASS |
| C-33 | Five subjects with descriptions; no grades or GPA on the page | PASS |
| C-34 | Three project cards complete; all links are `https:`, `mailto:` or `#` | PASS |
| C-35 | Privacy text in all languages mentions cookies, localStorage and the host | PASS |

**Deployed site (2026-12-06):** the same 35 checks also pass on <https://24b032085.infinityfreeapp.com/> (log: [`evidence/deployed/run-deployed.txt`](evidence/deployed/run-deployed.txt)).

**Total (local): 35 passed, 0 failed.** Until 2026-12-06 C-08 failed on purpose: the plans section was an AI draft marked `TODO(Omar)`, so it could not be published as if it were confirmed. Omar confirmed the text, the three markers were removed, and the whole suite was run again.

### Traceability: acceptance criteria → tests

| AC | Test(s) in `tests.csv` | Automated check | Result |
| --- | --- | --- | --- |
| AC-01 | T-01 | C-11 | PASS |
| AC-02 | T-02, T-30 | C-12 | PASS (local, deployed and on Omar's iPhone) |
| AC-03 | T-03 | C-14 | PASS |
| AC-04 | T-04 | C-15 | PASS |
| AC-05 | T-05, T-06 | C-18, C-17 | PASS |
| AC-06 | T-07 | C-32 | PASS |
| AC-07 | T-08 | C-33 | PASS |
| AC-08 | T-09 | C-34, C-02, C-03 | PASS |
| AC-09 | T-10 | C-21 | PASS |
| AC-10 | T-11 | C-22 | PASS (failed on first run, fixed) |
| AC-11 | T-12 | C-35 | PASS |
| AC-12 | T-13, T-28 | C-23 | PASS (local and deployed) |
| AC-13 | T-14 | C-20 | PASS |

## Manual user testing

Manual test with another person on the deployed site, 2026-12-06. The tester wrote down what they did; Omar passed the text on, and it is summarised here without additions. Omar did not help during the test.

- **Tester:** another person, not the author. TODO(Omar): add a first name or "classmate" (no surname), with their permission.
- **Date and device:** 2026-12-06; device TODO(Omar): not stated in the tester's notes.
- **Method:** the tester used the deployed site <https://24b032085.infinityfreeapp.com/> and did the six tasks below without help.

| # | Task for the tester | Success? | Notes (from the tester's report) |
| --- | --- | --- | --- |
| M-01 | Switch the site to Kazakh, then to Russian | Yes | The site opened in Kazakh (a language chosen earlier on that device is remembered). Switched to Russian, back to Kazakh and to Russian again; "everything changes at once, even the tab title". |
| M-02 | Find where Omar studied before KBTU | Yes | Found the Bilim-Innovation lyceum in Atyrau. |
| M-03 | Find which technologies the exam portal uses | Yes | Found Django REST Framework and PostgreSQL. |
| M-04 | Send Omar a message through the contact form | Partly checked | Filled in the form and pressed "Открыть в почтовом приложении". The hint under the button appeared ("your email app should open now; if not, here is the address"). The tester chose not to send anything; whether the email app opened was not reported. |
| M-05 | Find out what the site stores about you | Yes | "Only the chosen language, nothing else, no cookies or analytics"; found in the privacy section ("nice that it says so directly"). |
| M-06 | Reload the page: is it still in the chosen language? | Yes | The chosen language stayed after reload. |

**Defects found by the tester:** none found.

**General impression (tester's words):** the site is clean and dark, without anything extra, easy to read, and everything works.

## Defects and corrections

| ID | Defect | How it was found | Correction | Commit |
| --- | --- | --- | --- | --- |
| D-01 | On desktop the name "Omar Umirzakov" overlapped the first nav link | Screenshot of the first output; then C-29 | Header gets its own wider container; links fold into the menu below 960 px | `09bc15b` |
| D-02 | After fixing a field, the click on Send was lost: the error line vanished on blur, the button jumped and no email opened | C-22 failed; reproduced step by step | Errors are cleared while typing, so nothing moves when Send is pressed | `c58a2e6` |
| D-03 | Test C-29 passed although the overlap was visible: it measured the shrunk `.brand` box, not the overflowing text | Screenshot contradicted the PASS | Test compares the visible elements and covers 4 widths × 3 languages | `8b528d6`, `ba53e8e` |
| D-04 | Test C-07 flagged the word "tokens" in a CSS comment | First run | Only real credential assignments are flagged | `8b528d6` |
| D-05 | Test C-23 counted Chromium's log of the 404 status as an error | First run | That message is expected on a 404 page and is ignored there only | `8b528d6` |
| D-06 | Footer claimed the code was "hand-written", but it was AI-assisted | Agentic review R-03 | Footer states that an AI coding assistant was used | `6ed0388` |
| D-07 | 404 brand link's accessible name did not contain its visible text | Agentic review R-04 | New key `brand.home` | `7c8f01e` |
| D-08 | Privacy statement "no cookies" would be false on InfinityFree, whose anti-bot check can set a cookie | Agentic review R-07 | Statement says the site itself sets none and names the host's cookie | `918ade8` |
| D-09 | On the deployed site C-23 and C-24 failed: every fresh test browser got InfinityFree's anti-bot check page (status 200, no site HTML without JavaScript) instead of the site | First `--url` run | In `--url` mode the test passes the host check once and keeps its cookie, like a real visitor. The no-JS first visit stays a hosting limitation (`06_deployment.md`) | `ab95f94` |

## HTTPS, input validation, secrets, authentication, failure handling, backup

- **HTTPS:** InfinityFree provides a free SSL certificate for the subdomain. `.htaccess` redirects every `http://` request to `https://`, and must only be uploaded after the certificate is active (`06_deployment.md`). The site contains no `http://` URL at all (C-02), so there is no mixed content. The redirect and certificate on the live site are checked in T-29 (TODO(Omar)).
- **Input validation:**
  - The contact form is the only input. It is validated in the browser: required fields, an email pattern and a minimum message length, with `maxlength` on every field.
  - Errors appear in the current language next to the field (`aria-invalid`, `aria-describedby`).
  - Input is never inserted as HTML: only `textContent` is used, and `innerHTML` and `eval` do not appear in the code.
  - Input is only URL-encoded into a `mailto:` link (C-21, C-22).
  - Because nothing is sent to a server, there is no server-side input to attack.
- **Content-Security-Policy:** a meta CSP allows only same-origin files, with no inline scripts, `eval` or plugins (C-31). `.htaccess` adds `nosniff`, `X-Frame-Options: DENY` and `Referrer-Policy` when the host supports `mod_headers`. On InfinityFree these headers were not applied (checked on the live site, `06_deployment.md` H-07), so on the hosted site only the meta CSP and meta referrer policy are in effect.
- **Secrets:** the site has no API keys, tokens or passwords, because it has no backend. C-07 scans `src/` for credential assignments, phone numbers and the student ID. Hosting and GitHub passwords are never written into the repository. The git history check before tagging is in the final self-check.
- **Authentication:** none (`has_auth: false`). There is no private content, so a login would only add risk. The course gives no credit for cosmetic logins, and a real one would need a backend, which the free static setup does not have.
- **Graceful failure:**
  - Missing pages get a trilingual 404 page with status 404 (C-23).
  - Without JavaScript all content is readable in English (C-24).
  - Blocked localStorage does not break anything (C-16).
  - A missing translation key falls back to English instead of showing nothing.
  - **Limitation:** on InfinityFree a first visit without JavaScript sees the host's anti-bot page instead of the site (see `06_deployment.md`).
- **Backup of source files:** the full source, docs and history are in the public GitHub repository `tsis01-24B032085`. The exact uploaded files are `src/` at tag `v1.0`, and the site can be re-uploaded from there at any time.
