# Wireframe: mobile (375 px; menu used below 960 px)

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
