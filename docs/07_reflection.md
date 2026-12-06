# Reflection (400-600 words)

> Drafted by the agent in the first person from the facts of the Claude Code session and Omar's answers on 2026-12-06 (deployment, phone check, manual test, checkpoints). Omar can reword it before the release tag.

## From first prompt to launch

I did not start by asking the agent for a website. My first prompt was a long brief: the facts that may be published, an NDA limit for one employer, the course template, the checker markers, and a rule that every missing fact becomes a TODO instead of an invention. The agent wrote the requirements, the privacy table and the design before any code, so the first usable version (commit `c313d56`) already had all eight sections and the kk/ru/en switch. The second iteration added the saved language, `?lang=`, the contact form and a 404 page.

Partway through, I asked the agent to finish all remaining stages without waiting for my prompts. That saved time, but five stages now answer one prompt, and I had to read the whole result afterwards instead of steering each step.

The launch was simpler than planned. I uploaded the contents of `src/` to `htdocs` with the InfinityFree File Manager. The SSL step turned out to be unnecessary: free subdomains are covered by the host's shared certificate. I uploaded `.htaccess` last, and `http://` now switches to `https://`.

## What I verified

I did not trust the output because it looked finished. A Playwright script with 35 checks found a real bug: after a field was corrected, the error message disappeared, the Send button moved and the click was lost. A screenshot showed my name overlapping the navigation while the overlap test said PASS, so the test had to be fixed before the layout fix could be trusted. The agent's own mistakes were caught the same way: an invented "native speaker" claim, a wrong size figure and a false "hand-written" footer. In the review I accepted four findings, corrected one and rejected two.

On the live site the first run gave 33 of 35, because the host answered with its anti-bot page; after the test passed that check once, all 35 passed. I checked the site on my iPhone in all three languages, and a classmate did six tasks on an iPhone without help and found no defects.

## Remaining limitations

- The host's anti-bot page means visitors without JavaScript and some automated tools may not reach the site on a first visit.
- The host does not send the security headers from `.htaccess`; only the meta Content-Security-Policy protects the pages.
- The contact form only opens the visitor's email app.
- Firefox and Android browsers were not tested, and no checkpoint with the teacher took place.

## Next improvement

The next step is a real form backend with spam protection, so people without an email app can still reach me, and running the checks on every push with GitHub Actions. In the AI workflow I would keep each stage as a separate prompt, so every exchange shows my own decision instead of one long agent turn.

---

**Word count:** 460 words in the reflection above (headings, the note at the top and this line excluded).
