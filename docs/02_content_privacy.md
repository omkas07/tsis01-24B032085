# Content, privacy and ethics

All facts on the site come from the list Omar wrote in the initial prompt (`docs/evidence/initial-prompt.md`, section 0). Anything not in that list is not published. Where a fact is still missing, the docs mark it `TODO(Omar)` and the site leaves it out.

## Content inventory (kk, ru, en)

English is the source language. Omar wrote the facts in English, and the agent drafted the English wording. The Russian and Kazakh versions are AI drafts made from the English text. Omar read them and approved them on 2026-12-06 (risk RK-01). Every string lives in `src/js/i18n.js` under the same key in all three languages, so no language can miss a section.

| Section (`data-section`) | Content | en | ru | kk |
| --- | --- | --- | --- | --- |
| `intro` | Name, one-line summary (Information Systems student at KBTU, backend and AI engineering), language selector | Source | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |
| `education` | KBTU, Information Systems major; previous school: Bilim-Innovation lyceum, Atyrau | Source | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |
| `subjects` | Basics of Information Systems, Intro to Machine Learning, Cybersecurity Essentials (Cisco CyberOps), Soft Skills in English, AI-driven Software Engineering. One-sentence description each, no grades | Source | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |
| `activities` | Experience: Global Optima Technologies (RAG chatbot with Chroma for document search); AtyrauTechInvest, Aug–Nov 2026, junior, AI integrations and chatbots for internal processes (NDA, general terms only). Club: KBTU student club OTE, Projects department, Jan–May 2025. Hackathons: Decentrathon 6.0 (Grand Mobile case, localization QA tool); BCC-HUB x MNU FinTech Hackathon (AI agent that reviews requirements documents). Interests: coding, movies, side projects. Skills list | Source | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |
| `projects` | Exam portal backend (Django REST Framework + PostgreSQL); RAG pipeline from scratch in Python; Angular 17 quiz portal frontend. No links: Omar did not confirm that the repositories are public and safe to link | Source | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |
| `plans` | Plans after graduation (backend and AI engineering). The wording was drafted by the agent, because no plans were given in the brief; Omar confirmed it on 2026-12-06 and the TODO markers were removed | AI draft, confirmed by Omar | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |
| `contact` | Public university email `o_umirzakov@kbtu.kz` (mailto) and a contact form that builds a mailto link; validation messages | Source | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |
| `privacy` | Short statement: the site itself sets no cookies and uses no analytics; only the language code is kept in localStorage; the host (InfinityFree) may set a technical anti-bot cookie; form data is not sent to any server (wording changed after review R-07) | Source | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |
| Metadata | `<title>`, meta description, aria-labels, image alt text, button labels, 404 page text | Source | AI draft, checked by Omar (2026-12-06) | AI draft, checked by Omar (2026-12-06) |

The site does not state Global Optima dates or hackathon results, because they were not provided. Nothing is invented to fill the gap.

### Assets: source and owner

| Asset | Where used | Source | Owner | License |
| --- | --- | --- | --- | --- |
| Monogram "OU" | Header mark, favicon (`src/img/monogram.png`) | SVG source `tools/assets/monogram.svg` drawn for this project (AI-assisted), rendered to PNG by `tools/render_monogram.mjs` | Umirzakov Omar | MIT (same as the site code) |
| Icons | None from external libraries. Any icon is inline SVG written in this repository | This repository | Umirzakov Omar | MIT |
| Fonts | System font stack (`system-ui`, `Segoe UI`, `Roboto`, …). No font files are shipped or downloaded | Visitor's operating system | OS vendors | Not redistributed, so no license is needed |
| Photographs | None | — | — | — |
| Certificates or documents | None | — | — | — |

## Public / private / omitted

- **Public** means shown on the website.
- **Private** means kept in the repository or with the course only, because the submission requires it.
- **Omitted** means published nowhere.

| Personal detail | Classification | Reason |
| --- | --- | --- |
| Full name (Umirzakov Omar) | Public | Needed to identify the site owner. |
| University (KBTU) and major (Information Systems) | Public | Required content. |
| Previous school (Bilim-Innovation lyceum, Atyrau) | Public | Required content; it is an institution, not a home address. |
| University email `o_umirzakov@kbtu.kz` | Public | Chosen contact method; institutional, can be filtered. |
| Personal email | Omitted | Not needed; the university email is enough. |
| Phone number | Omitted | Course rule and privacy. |
| Home address, city district, date of birth | Omitted | Course rule and privacy. |
| Student ID (24B032085) | Private (repository and site address only) | Appears in the repository (its name, `README.md`, `submission.json` and the submission files) and in the site's subdomain `24b032085.infinityfreeapp.com`, as the course suggests ("YourStudentID" subdomain). It is not shown in the text of any page. |
| Grades, GPA, transcripts, ID documents | Omitted | Course rule. |
| Photos of Omar | Omitted | Not needed for the brief; avoids publishing biometric data. |
| Photos of other people | Omitted | No permission obtained. |
| Names of hackathon teammates and club members | Omitted | No permission obtained. |
| Employer names (Global Optima Technologies, AtyrauTechInvest) | Public | Omar listed them as publishable. |
| AtyrauTechInvest clients, internal systems, code, figures | Omitted | NDA. |
| Skills and technologies | Public | Required content (evidence of skills). |
| Interests (coding, movies, side projects) | Public | Required content (hobbies). |
| GitHub profile URL | Public (repository link only) | The public repo is part of the submission. |
| Social media accounts | Omitted | Not provided; not needed. |
| Hosting and GitHub credentials | Omitted | Never committed; see account security below. |

## Permissions

- The site contains no photographs, names or information about any other person, so no third-party permission is needed.
- Hackathon and club activities are described from Omar's own point of view, without naming teammates or organisers' staff.
- AtyrauTechInvest work is described only as "AI integrations and chatbots for internal processes", which is the exact wording Omar gave as the NDA limit. No client names, details or code appear.
- Organisation names (KBTU, Bilim-Innovation lyceum, Global Optima Technologies, AtyrauTechInvest, Decentrathon, BCC-HUB, MNU, Cisco) appear only as plain text facts. No logos are used, so no trademark or image permission is needed.

## Risk assessment: oversharing, copyright, false claims, bias, account security

| Risk | Example | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| Oversharing | Publishing a phone number, a home district, grades or NDA details | Low | High | The table above is the release gate. The agentic review (T7) and a manual read-through check the site against it. |
| Copyright | Copying text, layout or images from the reference sites (karpathy.ai, mihaileric.com, lexfridman.com) or using unlicensed fonts and icons | Low | Medium | Original wording and CSS; no external images, fonts or icon packs; every reused item listed in `LICENSES.md`. |
| False claims | AI adds achievements, certificates, years or numbers that Omar never stated; claims a hackathon win | Medium | High | Only facts from the initial prompt are used; missing facts become `TODO(Omar)`. Hackathons are listed as participation, with no results. Omar reviews the final text. |
| Bias in generated text | AI translation that is stilted, gendered or overly promotional; Kazakh text that uses Russian words or wrong letters | Medium | Medium | Neutral, factual tone; Omar proofreads kk and ru; Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, і) checked automatically (C-06) and on the deployed site; "һ" does not occur naturally in this text (review R-06). |
| Account security | Someone takes over the GitHub or InfinityFree account and changes the site or the graded repository | Low | High | 2FA enabled on both accounts (confirmed by Omar from his account settings on 2026-12-06: GitHub uses an authenticator app; InfinityFree shows two-factor authentication on). Recommended: a unique password for each account. No credentials, FTP passwords or tokens in the repository or its history (scanned before tagging on 2026-12-06: nothing found). |
| Spam to the public email | Bots harvest `o_umirzakov@kbtu.kz` | Medium | Low | University mail has spam filtering; no personal email published. |
| Form misuse | Someone tries to inject HTML through the contact form | Low | Low | The form has no backend. Input is only URL-encoded into a `mailto:` link and never inserted as HTML. |

## Contact method

- The main contact is a `mailto:o_umirzakov@kbtu.kz` link, using the institutional address only.
- There is also a contact form with name, email, subject and message fields. It validates the fields in the browser and shows error messages in the current language. When the input is valid, it opens the visitor's own email app with the message filled in. The site does not send, store or log anything, and there is no server-side code.
- The privacy statement on the site, `data-section="privacy"`, explains this in all three languages.
