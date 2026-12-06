# Sources and licenses

Everything in `src/` was written for this project. No third-party code, fonts, icons or images are shipped to visitors. The tools below are used only for testing and building the report; they are not deployed.

| Item | Source | Owner | License |
| --- | --- | --- | --- |
| Website code: `src/` (HTML, CSS, JavaScript, translations) | Written for this project with Claude Code (AI coding assistant), reviewed and edited by the owner | Umirzakov Omar | MIT (see below) |
| Monogram "OU" (`src/img/monogram.png`, source `tools/assets/monogram.svg`) | Drawn for this project as SVG (AI-assisted), rendered to PNG by `tools/render_monogram.mjs` | Umirzakov Omar | MIT |
| Documentation, diagrams and wireframes (`docs/`, `README.md`, `AGENTS.md`) | Written for this project with Claude Code | Umirzakov Omar | MIT |
| Test and build scripts (`tests/`, `tools/`) | Written for this project with Claude Code | Umirzakov Omar | MIT |
| Fonts | System font stack (`system-ui`, `Segoe UI`, `Roboto`, …), nothing downloaded or shipped | Operating system vendors | Not redistributed; no license needed |
| Icons and photographs | None used | — | — |
| Course template (folder structure, headings) | KBTU Software Engineering course, `tsis01-template.zip` | Course instructors | Used as required by the assignment |
| Mermaid 11.17.2 (diagram rendering, build only) | <https://github.com/mermaid-js/mermaid> | Knut Sveidqvist and contributors | MIT |
| Playwright (tests and PDF printing, dev only) | <https://github.com/microsoft/playwright> | Microsoft Corporation | Apache-2.0 |
| Chromium (headless browser used by Playwright, dev only) | <https://www.chromium.org/> | The Chromium Authors | BSD-3-Clause |
| html-validate 9 (HTML validation, dev only) | <https://gitlab.com/html-validate/html-validate> | David Sveningsson | MIT |
| pandoc (Markdown to HTML for the report, tool only, not distributed) | <https://pandoc.org/> | John MacFarlane | GPL-2.0-or-later |
| python-pptx (presentation builder, tool only) | <https://github.com/scanny/python-pptx> | Steve Canny | MIT |
| Hosting | InfinityFree free plan | InfinityFree | Service terms of InfinityFree; not a code license |

## MIT License (own work)

Copyright (c) 2026 Umirzakov Omar

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
