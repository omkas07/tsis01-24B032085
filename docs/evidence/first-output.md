# First usable output

- **Commit:** `c313d56f9a298b9b97583bf6e46cff7e430aa87a` (`feat(i18n): add kk/ru/en dictionary, language switcher and mobile menu`)
- **Date:** 2026-12-06
- **Tool / model:** Claude Code, claude-opus-5-5
- **Copy of `src/` at that commit:** [`first-output/`](first-output/), made with `git archive c313d56 src`, unchanged since.
- **Scope:** iteration 1 of the backlog. All eight sections, kk/ru/en switching (`<html lang>`, title, meta description, aria-labels and alt text), header navigation, mobile menu, skip link, focus styles and reduced-motion handling.
- **Not yet in this version (iteration 2):** saving the language in localStorage, `?lang=`, the contact form, the 404 page and `.htaccess`.

## What was checked on this version

The agent ran a Playwright script against `file://…/src/index.html`:

| Check | Result |
| --- | --- |
| Click `lang-kk` → `<html lang>` | `kk` (desktop and 375 px) |
| Title after the switch | `Omar Umirzakov — ҚБТУ студенті, «Ақпараттық жүйелер» мамандығы` |
| `scrollWidth` vs `clientWidth` at 375 px | 375 / 375 (no horizontal scroll) |
| Console errors and page errors | none |

Screenshots:

- [`first-output-desktop-en.png`](first-output-desktop-en.png): full page at 1280 px.
- [`first-output-mobile-kk-menu.png`](first-output-mobile-kk-menu.png): 375 px, Kazakh, menu open.

## Defects seen in this version

These are fixed in later commits, see `docs/04_testing.md` → "Defects and corrections".

1. On desktop the header is too narrow: the brand name "Omar Umirzakov" runs into the first nav link "Education".
2. The full-page screenshot is faded because it was taken during the 0.4 s fade-in animation on `main`. Tests must wait for the animation to end.
