# Wireframe: desktop (≥ 960 px)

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
