# Deployment and launch

The site was uploaded to InfinityFree by Omar on 2026-12-06 and is live at <https://24b032085.infinityfreeapp.com/>. All results below come from real runs: the automated suite on the live site, Omar's own browser and phone, and a manual test with a classmate.

## Hosting platforms (all must use HTTPS)

| Part | Platform | HTTPS |
| --- | --- | --- |
| Website (static files from `src/`) | InfinityFree, free plan, free subdomain `24b032085.infinityfreeapp.com` (the course allows a StudentID subdomain) | The free subdomain is covered automatically by the host's system-wide certificate (ZeroSSL). `src/.htaccess` redirects `http://` requests to `https://` |
| Source code, docs and evidence | GitHub, public repository `tsis01-24B032085` | Always HTTPS |

There is no backend, database or third-party service. The contact form only opens a `mailto:` link in the visitor's own email app.

### Upload steps

1. Create a free InfinityFree account. Turn on two-factor authentication. Done: 2FA is on for InfinityFree and for GitHub (authenticator app), confirmed by Omar on 2026-12-06 (`02_content_privacy.md`, account security).
2. Create a hosting account with a free subdomain. Chosen: `24b032085.infinityfreeapp.com` (see **Public URL**).
3. Make sure the subdomain opens over `https://`. **Wait until it does before step 5**, otherwise the HTTPS redirect in `.htaccess` can make the site unreachable.
   - What really happened: the control panel refused a separate certificate for the free subdomain with the message "Free subdomains no longer support custom SSL certificates and are automatically protected by a system-wide certificate". No certificate had to be requested.
4. Upload the **contents** of `src/` into the `htdocs` folder (online File Manager or FTP): `index.html`, `404.html`, `css/`, `js/`, `img/`. Upload from the tagged commit, not from a work in progress.
5. Upload `src/.htaccess` into `htdocs`. Note that some file managers hide dot-files, so check that it is really there.
6. Run the checks below.
7. Only after every check passes: update `submission.json`, `submission/02_Source.txt` and `submission/04_Demo.txt`, rebuild the PDFs and the presentation, commit, and create the `v1.0` tag.

FTP passwords and the InfinityFree login are never written into the repository, the docs or a commit message.

## Public URL

<https://24b032085.infinityfreeapp.com/>

The URL must start with `https://`. Copy it exactly into `submission.json` (`site_url`), `submission/04_Demo.txt` and `README.md`.

## Release tag

`v1.0`, created **after** the deployed site has been checked.

- Commit: the commit that `v1.0` points to; its full hash (`git rev-parse v1.0`) is given in the submission form. A commit cannot contain its own hash, so it is not written here.
- The files uploaded to InfinityFree are `src/` at this tag.

## Launch date

2026-12-06: uploaded by Omar and checked with the automated suite on the same day (`evidence/deployed/run-deployed.txt`). The deadline is 2026-12-06, 23:59 (UTC+5).

## Screenshots

**Automated screenshots** taken by `tests/check_site.mjs --url` on the live site (headless Chromium, so no address bar) are in [`evidence/deployed/`](evidence/deployed/): for example `auto-lang-kk.png`, `auto-lang-ru.png`, `auto-mobile-menu-open.png`, `auto-404-ru.png`.

**Phone screenshots** by Omar (2026-12-06, iPhone, site opened from Telegram's in-app browser): [`phone-iphone-kk.png`](evidence/deployed/phone-iphone-kk.png), [`phone-iphone-ru.png`](evidence/deployed/phone-iphone-ru.png), [`phone-iphone-en.png`](evidence/deployed/phone-iphone-en.png). The address `24b032085.infinityfreeapp.com` is visible at the bottom.

**Desktop address bar** by Omar (2026-12-06): [`desktop-https-padlock.png`](evidence/deployed/desktop-https-padlock.png) shows `https://24b032085.infinityfreeapp.com` with the padlock (cropped to the address bar).

- `deployed-desktop-en.png`: the deployed home page at desktop width, with the address bar showing `https://` and the padlock.
- `deployed-mobile-kk.png`: the deployed site on a real phone, in Kazakh.
- `deployed-404.png`: a missing URL on the deployed site, showing the 404 page.

Screenshots of the local copy are already in `evidence/tests/`. They show the same files but are **not** proof of deployment.

## Checks on hosted site

Each check matches a test in `tests.csv`. Write PASS or FAIL in `tests.csv` only after running it.

| # | Check | How | Test | Result |
| --- | --- | --- | --- | --- |
| H-01 | The site opens over HTTPS with a valid certificate | `curl -v https://24b032085.infinityfreeapp.com/` (certificate chain checked) and Chromium in the test run | T-29 | PASS (2026-12-06): certificate issued by ZeroSSL ECC DV SSL CA 2, verified; padlock in Omar's desktop browser (`evidence/deployed/desktop-https-padlock.png`) |
| H-02 | `http://` redirects to `https://` | Open `http://<site>/`; the address bar must switch to `https://` | T-29 | PASS (2026-12-06): checked by Omar in his browser; `http://24b032085.infinityfreeapp.com` switched to `https://` (it could not be tested from the agent's cloud container, whose proxy does not pass plain `http://`) |
| H-03 | All automated checks pass on the live site | `node tests/check_site.mjs --url https://24b032085.infinityfreeapp.com` | T-28 | PASS (2026-12-06): 35 of 35, after the test passes the host's anti-bot check once (first run: 33 of 35, see T-28) |
| H-04 | The language buttons work and the choice survives a reload | Click kk, ru and en, then reload | T-30 | PASS (2026-12-06): automated on the live site (C-11 to C-15) and by hand in the manual test (M-01, M-06 in `04_testing.md`) |
| H-05 | The mobile menu and layout work on a real phone | Open the site on a phone in Kazakh, open and close the menu | T-30 | PASS (2026-12-06): layout on Omar's iPhone in KK/RU/EN with no horizontal scroll (`evidence/deployed/phone-iphone-*.png`); opening, link jump and Escape checked on the live site at 375 px in the automated run (C-18). Opening the menu on the phone was not photographed |
| H-06 | A missing page shows the 404 page | Open `https://24b032085.infinityfreeapp.com/no-such-page` | T-28 | PASS (2026-12-06): status 404, styled 404 page, language switch works (check C-23) |
| H-07 | Security headers are sent (if the host supports them) | Response headers of the home page in the test browser | T-29 | FAIL (2026-12-06): only `server: openresty` was returned although `.htaccess` is in `htdocs` (confirmed by Omar). The free host does not apply these headers; recorded as a limitation below |
| H-08 | The contact form opens an email app with the message filled in | Fill in the form and press Send | T-31 | PASS (2026-12-06): Omar pressed Send himself and his email app opened with the message filled in. In the manual test the tester saw the status hint and chose not to send |
| H-09 | Another person can complete the tasks in `04_testing.md` (manual testing) | Follow the M-01 to M-06 template | T-31 | PASS (2026-12-06): tasks M-01 to M-06 done without help, no defects found (`04_testing.md`) |

If H-07 shows no headers, the host does not load `mod_headers`. The `<IfModule>` wrapper keeps the site working, and the meta CSP and meta referrer policy still apply. Record that result as a limitation; do not mark the check PASS.

## Hosting limitations

These come from the free plan and the way the site is built. Check InfinityFree's current terms, because free-plan limits can change.

- **Anti-bot check:** InfinityFree protects free sites with a JavaScript check. On a first visit the browser runs a small script, gets a cookie, and is then sent to the real page.
  - Visitors with JavaScript turned off may see the host's check page instead of the site. The site's own no-JS fallback (C-24) therefore only works after that cookie is set.
  - Automated clients (link checkers, `curl`, some validators and graders' scripts) may receive the check page instead of the HTML. Confirmed on 2026-12-06: `curl` got an empty reply, and a fresh browser without JavaScript got a page that loads `/aes.js` and sets the cookie `__test`. `tests/check_site.mjs --url` passes the check once, like a real visitor, and then tests the site itself.
  - The privacy statement says the host may set this cookie (review R-07).
- **Resource limits:** the free plan limits daily hits, CPU time and number of files. The site is about 51 KB and makes no requests to other sites, so normal course traffic should stay well below the limits.
- **Certificate:** the free subdomain uses the host's shared certificate, which the host issues and renews; a separate certificate cannot be requested for it. If it ever lapses, the site cannot be opened over HTTPS until the host renews it.
- **No custom security headers:** the free host did not send the `nosniff`, `X-Frame-Options` and `Referrer-Policy` headers set in `.htaccess` (H-07, checked on 2026-12-06). The meta Content-Security-Policy and the meta referrer policy in the pages still apply; protection against framing is missing.
- **No server-side email:** the site does not send mail itself. The contact form depends on the visitor having an email app set up. Visitors without one can copy the address shown in the contact section.
- **Inactive accounts:** free hosting accounts can be suspended after a long time without visits. The full source is on GitHub at tag `v1.0`, so the site can be uploaded again.
- **Subdomain:** the site runs on a shared free subdomain, not on a personal domain.
