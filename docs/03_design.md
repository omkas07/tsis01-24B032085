# Design

The design implements the requirements in `01_requirements.md` and follows the content and privacy rules in `02_content_privacy.md`. Diagram sources are in `docs/diagrams/`: Mermaid `.mmd` files that GitHub renders, plus Markdown wireframes. The copies below are inserted from those files by script, so they match exactly.

## Sitemap and wireframes

The site has one main page with eight anchored sections and a separate error page. Every section carries the `data-section` value the course checker expects.

Source: [`diagrams/sitemap.mmd`](diagrams/sitemap.mmd)

```mermaid
%% Sitemap: one main page with anchored sections, plus an error page.
flowchart TD
    home["index.html<br/>(single main page)"]
    home --> intro["#intro<br/>data-section=intro"]
    home --> education["#education<br/>data-section=education"]
    home --> subjects["#subjects<br/>data-section=subjects"]
    home --> activities["#activities<br/>data-section=activities"]
    home --> projects["#projects<br/>data-section=projects"]
    home --> plans["#plans<br/>data-section=plans"]
    home --> contact["#contact<br/>data-section=contact"]
    home --> privacy["#privacy<br/>data-section=privacy"]
    notfound["404.html<br/>(served by .htaccess ErrorDocument)"] -->|"Back to home"| home
    lang{{"?lang=kk | ru | en<br/>(any URL)"}} -.-> home
    lang -.-> notfound
```

### Desktop wireframe (≥ 960 px)

Source: [`diagrams/wireframe-desktop.md`](diagrams/wireframe-desktop.md)

Low-fidelity layout of `index.html`. One centred content column, max width about 46 rem; the header is wider (72 rem) and sticks to the top while scrolling. Between 720 and 959 px the layout is the same, but the section links fold into the menu as on mobile.

```text
+--------------------------------------------------------------------------------+
| [Skip to content]  (visible only on keyboard focus)                            |
| [OU] Omar Umirzakov   Education Subjects Activities Projects Plans Contact     |
|                                                              [KK] [RU] [EN]    |  <- sticky header
+--------------------------------------------------------------------------------+
|                                                                                |
|   INTRO  (data-section=intro)                                                  |
|   Omar Umirzakov                                       (h1)                    |
|   Information Systems student at KBTU. Backend and AI engineering.            |
|   [Email me]  [See projects]                                                   |
|   ---------------------------------------------------------------------        |
|   EDUCATION                                                                    |
|   now        | Kazakh-British Technical University (KBTU)                      |
|              | Information Systems                                             |
|   before     | Bilim-Innovation lyceum, Atyrau                                 |
|   ---------------------------------------------------------------------        |
|   SUBJECTS                                                                     |
|   Basics of Information Systems ........ one-line description                 |
|   Intro to Machine Learning ............ one-line description                 |
|   ... (5 items)                                                                |
|   ---------------------------------------------------------------------        |
|   ACTIVITIES                                                                   |
|   Experience                                                                   |
|   Aug–Nov 2026 | AtyrauTechInvest: junior, AI integrations and chatbots        |
|                | Global Optima Technologies: RAG chatbot (Chroma)             |
|   Student club                                                                 |
|   Jan–May 2025 | OTE, Projects department: event ideas, venues, games          |
|   Hackathons   | Decentrathon 6.0 · BCC-HUB x MNU FinTech                       |
|   Interests    | coding · movies · side projects                                |
|   Skills       | [Python] [SQL] [C++] [Java] [FastAPI] ... (tag list)           |
|   ---------------------------------------------------------------------        |
|   PROJECTS                                                                     |
|   +----------------------+ +----------------------+ +----------------------+   |
|   | Exam portal backend  | | RAG pipeline         | | Quiz portal frontend |   |
|   | DRF · PostgreSQL     | | Python               | | Angular 17           |   |
|   | description          | | description          | | description          |   |
|   +----------------------+ +----------------------+ +----------------------+   |
|   ---------------------------------------------------------------------        |
|   PLANS            short paragraph(s)                                          |
|   ---------------------------------------------------------------------        |
|   CONTACT                                                                      |
|   o_umirzakov@kbtu.kz (mailto)                                                 |
|   Name [__________]   Email [__________]                                       |
|   Subject [______________________________]                                     |
|   Message [______________________________]                                     |
|           [______________________________]                                     |
|   [Send via email app]     error / status line (aria-live)                     |
|   ---------------------------------------------------------------------        |
|   PRIVACY          short statement                                             |
+--------------------------------------------------------------------------------+
| © Omar Umirzakov · Source on GitHub                                (footer)    |
+--------------------------------------------------------------------------------+
```

### Mobile wireframe (375 px)

Source: [`diagrams/wireframe-mobile.md`](diagrams/wireframe-mobile.md)

Same single column and the same section order as desktop. The section links fold into a menu, while the language buttons stay visible in the header so a visitor never has to open the menu to change language.

```text
+-------------------------------------+
| [OU]        [KK][RU][EN]  [≡ Menu]  |  <- sticky header (menu: data-testid=menu)
+-------------------------------------+
| (menu open, pushes nothing sideways)|
|  Education                          |
|  Subjects                           |
|  Activities                         |
|  Projects                           |
|  Plans                              |
|  Contact                            |
+-------------------------------------+
| Omar Umirzakov                      |
| Information Systems student at      |
| KBTU. Backend and AI engineering.   |
| [Email me] [See projects]           |
| ----------------------------------- |
| EDUCATION                           |
| now                                 |
| KBTU — Information Systems          |
| before                              |
| Bilim-Innovation lyceum, Atyrau     |
| ----------------------------------- |
| SUBJECTS   (stacked list)           |
| ----------------------------------- |
| ACTIVITIES (date above each entry)  |
| Aug–Nov 2026                        |
| AtyrauTechInvest ...                |
| [Python][SQL][C++] (tags wrap)      |
| ----------------------------------- |
| PROJECTS   (cards stacked, 1 col)   |
| +---------------------------------+ |
| | Exam portal backend             | |
| +---------------------------------+ |
| ----------------------------------- |
| PLANS                               |
| ----------------------------------- |
| CONTACT                             |
| Name    [_______________________]   |
| Email   [_______________________]   |
| Subject [_______________________]   |
| Message [_______________________]   |
| [Send via email app]                |
| ----------------------------------- |
| PRIVACY                             |
+-------------------------------------+
| footer                              |
+-------------------------------------+
```

Rules: no element is wider than the viewport; long words such as email addresses may break (`overflow-wrap: anywhere`); touch targets are at least 44 × 44 px.

## UML diagrams

### Sequence diagram: page load and language switch

Covers FR-01 and FR-02 and acceptance criteria AC-01 to AC-04. Source: [`diagrams/sequence-lang-switch.mmd`](diagrams/sequence-lang-switch.mmd)

```mermaid
%% Sequence: page load and language switch (FR-01, FR-02).
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser (index.html)
    participant M as main.js
    participant D as i18n.js (I18N dictionary)
    participant S as localStorage

    V->>B: Open page (optionally ?lang=ru)
    B->>D: Load I18N object (static script, works on file://)
    B->>M: Run init()
    M->>M: Read ?lang from URL
    alt ?lang is kk, ru or en
        M->>M: lang = query value
    else no valid query
        M->>S: getItem("lang") (inside try/catch)
        S-->>M: "kk" | "ru" | "en" | null / error
        M->>M: lang = stored value or default "en"
    end
    M->>D: Look up strings for lang
    M->>B: Set <html lang>, title, meta description,<br/>every [data-i18n] text and [data-i18n-attr] attribute
    M->>B: Mark active button (aria-pressed="true")

    V->>B: Click button data-testid="lang-kk"
    B->>M: click handler → setLanguage("kk")
    M->>D: Look up strings for "kk"
    M->>B: Update DOM and <html lang="kk">
    M->>S: setItem("lang", "kk") (inside try/catch)
    M->>B: history.replaceState: keep ?lang in sync if present
    B-->>V: Same scroll position, text now in Kazakh
```

### Component diagram

Source: [`diagrams/components.mmd`](diagrams/components.mmd)

```mermaid
%% Component diagram: static site, no server-side code.
flowchart TB
    subgraph Hosting["InfinityFree (HTTPS, static files in htdocs)"]
        htaccess[".htaccess<br/>HTTPS redirect, ErrorDocument 404,<br/>security headers"]
        subgraph Pages["Pages"]
            index["index.html<br/>semantic sections, English fallback text,<br/>data-i18n / data-section / data-testid"]
            notfound["404.html<br/>error page, same header and switcher"]
        end
        subgraph Scripts["js/"]
            i18n["i18n.js<br/>window.I18N = { kk, ru, en }"]
            main["main.js<br/>language module · menu module · contact form module"]
        end
        css["css/style.css<br/>layout, themes, reduced motion"]
        img["img/monogram.png<br/>favicon and header mark<br/>(rendered from tools/assets/monogram.svg)"]
    end

    storage[("Visitor's browser: localStorage<br/>key: lang")]
    mail(["Visitor's own email app<br/>(opened by a mailto: link)"])

    htaccess --> notfound
    index --> css
    index --> img
    index --> i18n
    index --> main
    notfound --> css
    notfound --> i18n
    notfound --> main
    main -->|reads strings| i18n
    main -->|builds mailto URL| mail
    main -->|get / set language| storage
    storage ~~~ mail
```

## Architecture and page structure

The site is static: browsers receive files exactly as they are stored in `src/`. There is no build step, no server-side code and no runtime dependency. InfinityFree serves the files over HTTPS, and everything dynamic runs in the visitor's browser.

```text
src/
  index.html          single main page, 8 sections, English text in the markup
  404.html            error page (same header and language switcher)
  .htaccess           HTTPS redirect, ErrorDocument 404, security headers (Apache on InfinityFree)
  css/style.css       one stylesheet: tokens, layout, components, utilities
  js/i18n.js          window.I18N = { kk: {...}, ru: {...}, en: {...} }
  js/main.js          language, menu and contact-form modules (vanilla JS, IIFE)
  img/monogram.png    own "OU" mark, also the favicon (rendered from tools/assets/monogram.svg)
```

**Page structure (`index.html`):** `header` (skip link, monogram, site name, `nav`, language buttons, menu button) → `main` with eight `section` elements in fixed order → `footer`. Every section has an `id` for its anchor, a `data-section` value for the checker, an `aria-labelledby` pointing at its `h2`, and only one `h1` on the page.

| Order | `id` / `data-section` | Content | Requirement |
| --- | --- | --- | --- |
| 1 | `intro` | Name, one-line summary, call-to-action links | FR-03 |
| 2 | `education` | KBTU, Information Systems; Bilim-Innovation lyceum | FR-04 |
| 3 | `subjects` | Five subjects, one-line descriptions | FR-05 |
| 4 | `activities` | Experience, student club, hackathons, interests, skills | FR-06 |
| 5 | `projects` | Three project cards | FR-07 |
| 6 | `plans` | Plans paragraph | FR-08 |
| 7 | `contact` | mailto link and contact form | FR-09 |
| 8 | `privacy` | Privacy statement | FR-10 |

**Separation of content and presentation:** the HTML holds structure plus the English text, so the page still reads correctly without JavaScript. `i18n.js` holds the text for all three languages, `style.css` holds all presentation, and `main.js` holds behaviour. There are no inline styles or inline event handlers.

**CSS naming:** short BEM-like blocks (`.site-header`, `.nav__link`, `.lang-switch__btn`, `.card`, `.timeline__item`), with state classes prefixed `is-` (`.is-open`). Colours, spacing and font sizes are CSS custom properties on `:root`. A `prefers-color-scheme: dark` block overrides the colour tokens only.

## Navigation

- **Header:** sticky at the top, with its own wider container (72 rem) so the name, links and language buttons fit. On wide screens (≥ 960 px) it shows links to sections 2–7: Education, Subjects, Activities, Projects, Plans, Contact. The intro is the top of the page, and the privacy link sits in the footer and in the contact section.
- **Menu:** below 960 px the section links collapse behind a menu button (`data-testid="menu"`, `aria-expanded`, `aria-controls`). The menu closes after a link is chosen, when Escape is pressed, or when the window grows past the breakpoint.
- **Language buttons:** always visible in the header at every width, outside the mobile menu. A visitor can switch language without opening the menu, and the checker finds `lang-kk`, `lang-ru` and `lang-en` directly.
- **Keyboard:** the first Tab stop is a "Skip to content" link. Focus outlines are always visible (`:focus-visible`). Sections use `scroll-margin-top` so headings are not hidden under the sticky header.
- **Motion:** smooth scrolling and a short fade-in for sections are used only when `prefers-reduced-motion` is not set to `reduce`.
- **Error page:** `404.html` reuses the header and language buttons and links back to `index.html`.

## Language switching

- **Dictionary:** `js/i18n.js` defines `window.I18N = { kk: {...}, ru: {...}, en: {...} }` with the same flat keys in each language (for example `nav.education`, `edu.kbtu.title`, `form.error.email`). It is a plain script, not JSON loaded with `fetch`, so it also works when `index.html` is opened from `file://`.
- **Markup hooks:**
  - `data-i18n="key"` replaces an element's text (`textContent`, never `innerHTML`).
  - `data-i18n-attr="attr:key;attr2:key2"` replaces attributes such as `aria-label`, `alt`, `placeholder` and the meta description's `content`.
  - `<title data-i18n="meta.title">` translates the document title.
- **Choosing the language at load time:**
  1. A valid `?lang=` query (`kk`, `ru` or `en`).
  2. Otherwise the value saved in `localStorage`.
  3. Otherwise `en`.
- **Applying a language:**
  1. Set `<html lang>`.
  2. Replace every `data-i18n` text and every `data-i18n-attr` attribute.
  3. Set `aria-pressed="true"` on the active button and `false` on the others.
  4. Re-translate any visible validation message, so errors change language too.
  5. If the URL has a `?lang=` parameter, update it with `history.replaceState`, so a reload keeps the new choice.
- **Missing keys:** if a key is missing in kk or ru, the English string is used and a warning is logged to the console. The text never disappears. The automated test checks that all three dictionaries have the same keys.
- **Kazakh:** Kazakh text uses the Kazakh Cyrillic letters ә, ғ, қ, ң, ө, ұ, ү, һ, і, and the page is UTF-8 (`<meta charset="utf-8">`).

## Storage

| What | Where | Lifetime | Why |
| --- | --- | --- | --- |
| Chosen language code (`kk`, `ru` or `en`) | `localStorage`, key `lang` | Until the visitor clears site data | Remember the choice (FR-02, AC-03) |
| Nothing else | — | — | No cookies, no analytics, no form data stored (NFR-04) |

Every `localStorage` call is wrapped in `try/catch`. Some browsers throw on `file://`, and private modes can block storage. If storage fails, the site still works and simply doesn't remember the choice. Contact-form input exists only in the page while it is open. When the form is submitted, the input is URL-encoded into a `mailto:` link and handed to the visitor's email app.

## Design decisions and trade-offs

### DD-01: One page with anchors instead of several pages

- **Decision:** all eight sections live in one `index.html`, and there is one separate `404.html`.
- **Pros:**
  - The required content is short, so one page reads like a CV and can be scanned in one scroll.
  - Language switching never reloads the page or loses the scroll position.
  - The checker finds every `data-section` and language button on one URL, so there is only one main page to keep consistent.
  - Fewer files to upload to InfinityFree.
- **Cons:**
  - Sections cannot have their own `<title>` or meta description.
  - The page grows if much more content is added later.
  - Deep links are anchors (`#projects`), not separate URLs.
- **Why accepted:** the content is small, and the course requirements favour consistency across languages over SEO per section.

### DD-02: Client-side i18n dictionary with English in the HTML, instead of three static copies of the page

- **Decision:** one HTML file with English text, translated in the browser from `i18n.js`. The alternative was three generated pages (`/en/`, `/ru/`, `/kk/`).
- **Pros:**
  - One structure for all languages, so the markup cannot drift between translations.
  - Instant switching without reloading.
  - The checker's language buttons work on every page.
  - Adding a key once in each dictionary is enough.
- **Cons:**
  - Without JavaScript, visitors see only English.
  - Search engines index mainly the English text.
  - There is a brief moment on load where English is shown before a saved kk/ru choice is applied.
- **Mitigation:** the scripts are small, loaded with `defer` and run before the first paint in practice. English as the no-JS fallback still meets "basic content readable without JS".

### DD-03: No CSS framework, system fonts, no external assets

- **Decision:** hand-written CSS (one file) and the system font stack. No Bootstrap or Tailwind, no web fonts, no icon packs and no CDN.
- **Pros:**
  - No third-party requests, which helps both privacy and performance (NFR-04, NFR-06).
  - Nothing extra to license in `LICENSES.md`.
  - Full control over a restrained, original look, which lowers the risk of looking like other students' sites.
  - No build tools needed.
- **Cons:**
  - More CSS to write and test by hand.
  - The type looks slightly different on each OS.
  - No ready-made components.
- **Why accepted:** the layout is a single column with a few components, so a framework would add more weight than value.

### DD-04: Contact form builds a `mailto:` link instead of posting to a form service

- **Decision:** the form validates in the browser and then opens `mailto:o_umirzakov@kbtu.kz?subject=…&body=…`.
- **Pros:**
  - No backend, no stored personal data, no third-party processor, no API keys or secrets.
  - Works on InfinityFree, which has no Node.js runtime and restricts outgoing mail on the free plan.
- **Cons:**
  - Only works if the visitor has an email app configured. On some desktops nothing happens.
  - The message is sent from the visitor's own email, not from the site.
- **Mitigation:** the plain email address stays visible next to the form. After Send, a status line in the current language tells the visitor that their email app should open, so they can copy the address if it doesn't.

### Changes made during implementation and review

The design stayed the same in structure. These details changed after testing and review, and the diagrams above are updated:

| Change | Why | Evidence |
| --- | --- | --- |
| Monogram shipped as PNG (`img/monogram.png`) rendered from `tools/assets/monogram.svg` | An SVG file must contain the namespace string `http://www.w3.org/2000/svg`. Keeping `src/` completely free of `http://` avoids any false alarm from a "no http:// assets" checker | `e82d9c9`, check C-02 |
| Nav folds into the menu below 960 px (was 720 px); header container 72 rem | At 720–1280 px the name, six links and three buttons overlapped (defect D-01) | `09bc15b`, check C-29 |
| Content-Security-Policy meta tag, `nosniff`/frame/referrer headers | Agentic review R-01, R-02 | `3778b09`, `b3acd33`, check C-31 |
| Form errors clear while typing, not on blur | Defect D-02: the Send click was lost when the layout moved | `c58a2e6`, check C-22 |

## Reused components

No third-party code, styles, fonts, icons or images are shipped in `src/`. Everything in `src/` is written for this project and released under the MIT license (see `LICENSES.md`).

| Component | Used for | Shipped to visitors? | Source | License |
| --- | --- | --- | --- | --- |
| System font stack (`system-ui`, `-apple-system`, `Segoe UI`, `Roboto`, `Noto Sans`, sans-serif) | Typography | No, fonts already on the visitor's OS | Operating system | Not redistributed |
| Mermaid 11 | Rendering diagrams to PNG for `01_Report.pdf` (build time only, `tools/`) | No | https://github.com/mermaid-js/mermaid | MIT |
| Playwright + Chromium | Automated tests and PDF printing (build/test time only) | No | https://github.com/microsoft/playwright | Apache-2.0 |
| pandoc | Markdown → HTML for the PDFs (build time only) | No | https://pandoc.org | GPL-2.0-or-later (used as a tool, not distributed) |
| python-pptx | Building `05_presentation.pptx` (build time only) | No | https://github.com/scanny/python-pptx | MIT |
