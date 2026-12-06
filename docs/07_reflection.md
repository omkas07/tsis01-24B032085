# Reflection (400-600 words)

> Draft written from the facts of the Claude Code session on 2026-12-06. Omar must rewrite it in his own words before submission. Paragraphs marked **TODO(Omar)** can only be written by him, because they are about deployment, the manual test and his own judgement.

## From first prompt to launch

I did not start by asking the agent for a website. My first prompt was a long brief: the facts that may be published, an NDA limit for one employer, the course template, the checker markers, and a rule that every missing fact becomes a TODO instead of an invention. The agent then wrote the requirements, the privacy table and the design before any code. Because of that, the first usable version (commit `c313d56`) already had all eight sections and the kk/ru/en switch. The second iteration added the saved language, `?lang=`, the contact form and a 404 page.

Partway through, I asked the agent to finish all the remaining stages without waiting for my prompts. That saved time, but it also means the implementation, testing, debugging, refactoring and review exchanges answer one prompt, and I had to read the whole result carefully afterwards instead of steering each step.

TODO(Omar): describe the upload to InfinityFree, how long the SSL certificate took, and what happened on the live site.

## What I verified

I did not trust the output just because it looked finished. A Playwright script with 35 checks runs against the site in Chromium. On its first runs it found a real bug: after a field was corrected, the error message disappeared on blur, the Send button moved, and the click was lost. Screenshots also showed that my name overlapped the navigation on desktop, while the overlap test said PASS. The test was measuring the wrong box, so the test itself had to be fixed before the layout fix could be trusted.

The agent's own mistakes were caught the same way. An early draft called me a native speaker, which I never said. A size figure in the test table did not match the log. The footer claimed the code was "hand-written". All three were corrected. In the review pass I accepted four findings, corrected one (a Content-Security-Policy as a meta tag instead of a header, after testing it on `file://`) and rejected two, each with a reason and a commit.

One check, C-08, failed on purpose while the plans section was an unconfirmed AI draft. After I confirmed the text, all 35 checks pass.

TODO(Omar): add the results of the deployed-site tests and of the manual test with another person, including anything the tester found hard.

## Remaining limitations

- The free host shows a JavaScript anti-bot page on the first visit, so visitors without JavaScript and some automated tools may not see the site at all.
- The contact form only opens the visitor's email app. Without one configured, the visitor has to copy the address.
- The Kazakh and Russian texts are AI drafts that I checked myself. TODO(Omar): say whether anyone else checked them.
- Security headers depend on whether the host enables `mod_headers`.

## Next improvement

The next step I would take is a real form backend with spam protection, so that people without an email app can still reach me. It would need server-side validation and a privacy update, so it was out of scope for a free static host. I would also run the checks automatically on every push with GitHub Actions, so a broken translation key can never be deployed.

TODO(Omar): one sentence on what you would do differently in the AI workflow next time.

---

**Word count:** 543 words in the draft above (headings, this note and the quoted guidance line at the top excluded; the TODO(Omar) lines included). Omar's additions must keep the final text within 400–600 words, so shorten the drafted paragraphs when adding the TODO parts.
