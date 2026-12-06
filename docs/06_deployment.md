# Deployment and launch

The site has **not been deployed yet**. This file has the deployment plan and the checks to run. Omar fills in every `TODO(Omar)` after he uploads the site and checks it himself. No URL, date or result below has been made up.

## Hosting platforms (all must use HTTPS)

| Part | Platform | HTTPS |
| --- | --- | --- |
| Website (static files from `src/`) | InfinityFree, free plan, Apache web server | Free SSL certificate issued in the InfinityFree control panel. Then `src/.htaccess` redirects every `http://` request to `https://` |
| Source code, docs and evidence | GitHub, public repository `tsis01-24B032085` | Always HTTPS |

There is no backend, database or third-party service. The contact form only opens a `mailto:` link in the visitor's own email app.

### Upload steps

1. Create a free InfinityFree account. Turn on two-factor authentication if the account settings offer it. TODO(Omar): confirm 2FA on InfinityFree and on GitHub (`02_content_privacy.md`, account security).
2. Create a hosting account with a free subdomain. TODO(Omar): record the chosen subdomain under **Public URL**.
3. In the control panel, request the free SSL certificate for the subdomain and install it. **Wait until the site opens over `https://` before step 5.** If `.htaccess` is uploaded first, the HTTPS redirect points to a certificate that does not exist yet, and the site cannot be opened.
4. Upload the **contents** of `src/` into the `htdocs` folder (online File Manager or FTP): `index.html`, `404.html`, `css/`, `js/`, `img/`. Upload from the tagged commit, not from a work in progress.
5. Upload `src/.htaccess` into `htdocs`. Note that some file managers hide dot-files, so check that it is really there.
6. Run the checks below.
7. Only after every check passes: update `submission.json`, `submission/02_Source.txt` and `submission/04_Demo.txt`, rebuild the PDFs and the presentation, commit, and create the `v1.0` tag.

FTP passwords and the InfinityFree login are never written into the repository, the docs or a commit message.

## Public URL

TODO(Omar): `https://<subdomain>.<InfinityFree domain>/`

The URL must start with `https://`. Copy it exactly into `submission.json` (`site_url`), `submission/04_Demo.txt` and `README.md`.

## Release tag

`v1.0`, created **after** the deployed site has been checked.

- Commit: TODO(Omar): the output of `git rev-parse v1.0`.
- The files uploaded to InfinityFree are `src/` at this tag.

## Launch date

TODO(Omar): the date the deployed site passed the checks below (format YYYY-MM-DD). The deadline is 2026-12-06, 23:59 (UTC+5).

## Screenshots

TODO(Omar): save these into `docs/evidence/deployed/` and link them here.

- `deployed-desktop-en.png`: the deployed home page at desktop width, with the address bar showing `https://` and the padlock.
- `deployed-mobile-kk.png`: the deployed site on a real phone, in Kazakh.
- `deployed-404.png`: a missing URL on the deployed site, showing the 404 page.

Screenshots of the local copy are already in `evidence/tests/`. They show the same files but are **not** proof of deployment.

## Checks on hosted site

Each check matches a test in `tests.csv`. Write PASS or FAIL in `tests.csv` only after running it.

| # | Check | How | Test | Result |
| --- | --- | --- | --- | --- |
| H-01 | The site opens over HTTPS with a valid certificate | Open `https://<site>/` in a browser and look at the padlock | T-29 | TODO(Omar) |
| H-02 | `http://` redirects to `https://` | Open `http://<site>/`; the address bar must switch to `https://` | T-29 | TODO(Omar) |
| H-03 | All automated checks pass on the live site | `node tests/check_site.mjs --url https://<site>` (see the note on the anti-bot check below) | T-28 | TODO(Omar) |
| H-04 | The language buttons work and the choice survives a reload | Click kk, ru and en, then reload | T-30 | TODO(Omar) |
| H-05 | The mobile menu and layout work on a real phone | Open the site on a phone in Kazakh, open and close the menu | T-30 | TODO(Omar) |
| H-06 | A missing page shows the 404 page | Open `https://<site>/no-such-page` | T-28 | TODO(Omar) |
| H-07 | Security headers are sent (if the host supports them) | Browser DevTools → Network → the document → Response headers: look for `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` | T-29 | TODO(Omar) |
| H-08 | The contact form opens an email app with the message filled in | Fill in the form and press Send | T-31 | TODO(Omar) |
| H-09 | Another person can complete the tasks in `04_testing.md` (manual testing) | Follow the M-01 to M-06 template | T-31 | TODO(Omar) |

If H-07 shows no headers, the host does not load `mod_headers`. The `<IfModule>` wrapper keeps the site working, and the meta CSP and meta referrer policy still apply. Record that result as a limitation; do not mark the check PASS.

## Hosting limitations

These come from the free plan and the way the site is built. Check InfinityFree's current terms, because free-plan limits can change.

- **Anti-bot check:** InfinityFree protects free sites with a JavaScript check. On a first visit the browser runs a small script, gets a cookie, and is then sent to the real page.
  - Visitors with JavaScript turned off may see the host's check page instead of the site. The site's own no-JS fallback (C-24) therefore only works after that cookie is set.
  - Automated clients (link checkers, `curl`, some validators and graders' scripts) may receive the check page instead of the HTML. `tests/check_site.mjs --url` uses a real browser, so it should pass the check. If it still sees the check page, record that in T-28.
  - The privacy statement says the host may set this cookie (review R-07).
- **Resource limits:** the free plan limits daily hits, CPU time and number of files. The site is about 51 KB and makes no requests to other sites, so normal course traffic should stay well below the limits.
- **Certificate timing:** the free SSL certificate is not instant. It has to be issued and installed before `.htaccess` is uploaded (upload step 3), and it has to be renewed when it expires. TODO(Omar): note the expiry date shown in the control panel.
- **Server headers not guaranteed:** whether `mod_headers` is active cannot be checked before deployment (H-07).
- **No server-side email:** the site does not send mail itself. The contact form depends on the visitor having an email app set up. Visitors without one can copy the address shown in the contact section.
- **Inactive accounts:** free hosting accounts can be suspended after a long time without visits. The full source is on GitHub at tag `v1.0`, so the site can be uploaded again.
- **Subdomain:** the site runs on a shared free subdomain, not on a personal domain.
