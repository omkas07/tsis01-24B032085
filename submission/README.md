# Submission files

| File | What it is | How it is made |
| --- | --- | --- |
| `01_Report.pdf` | Report: `docs/01`–`08` and the CSV files, with diagrams as images | `python3 tools/build_pdfs.py` |
| `02_Source.txt` | Repository and vibe-platform links | Edited by hand |
| `03_AI_Evidence.pdf` | `docs/evidence/initial-prompt.md` and `ai/exchange-*.md` | `python3 tools/build_pdfs.py` |
| `04_Demo.txt` | Website URL, release tag, credentials, known limitations | Edited by hand |
| `05_presentation.pptx` | 9-slide summary presentation | `python3 tools/build_pptx.py` |

Rebuild the PDFs and the presentation after the final deployment data is added, so they say exactly what the Markdown files say.
