#!/usr/bin/env python3
"""Build submission/01_Report.pdf and submission/03_AI_Evidence.pdf from the Markdown sources.

The text comes unchanged from the Markdown files: pandoc converts each file to HTML,
Mermaid code blocks are replaced by the rendered diagram (the source stays in
docs/diagrams/), and the CSV files are shown as tables. Chromium prints the result.

Needs: python3, pandoc, node, Playwright with Chromium, and mermaid
(`npm install` in tools/, or MERMAID_JS=/path/to/mermaid.min.js).
If Playwright is installed globally, set NODE_PATH="$(npm root -g)".

Usage: python3 tools/build_pdfs.py
"""
import csv
import hashlib
import html
import pathlib
import re
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "submission"

REPORT_DOCS = [
    "docs/01_requirements.md",
    ("csv", "docs/requirements.csv", "Appendix to T1: requirements.csv"),
    "docs/02_content_privacy.md",
    "docs/03_design.md",
    "docs/04_testing.md",
    ("csv", "docs/tests.csv", "Appendix to T6: tests.csv"),
    "docs/05_ai_review.md",
    "docs/06_deployment.md",
    "docs/07_reflection.md",
    "docs/08_checkpoints.md",
]
EVIDENCE_DOCS = ["docs/evidence/initial-prompt.md"] + sorted(
    str(p.relative_to(ROOT)) for p in (ROOT / "ai").glob("exchange-*.md")
)

CSS = """
@page { size: A4; }
body { font-family: "DejaVu Sans", "Segoe UI", Arial, sans-serif; font-size: 10pt; line-height: 1.45; color: #1a1a1a; }
h1 { font-size: 18pt; border-bottom: 2px solid #234; padding-bottom: 4px; margin-top: 0; }
h2 { font-size: 13.5pt; margin-top: 1.4em; color: #123; }
h3 { font-size: 11.5pt; }
.doc { page-break-before: always; }
.doc:first-of-type { page-break-before: avoid; }
.source { font-size: 8pt; color: #666; margin: 0 0 6px; }
table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 8.5pt; }
th, td { border: 1px solid #aaa; padding: 3px 5px; vertical-align: top; text-align: left; }
th { background: #e8edf2; }
tr { page-break-inside: avoid; }
pre { background: #f4f5f7; border: 1px solid #ddd; padding: 6px 8px; font-size: 8pt; white-space: pre-wrap; word-break: break-word; }
code { font-family: "DejaVu Sans Mono", Consolas, monospace; font-size: 8.5pt; }
blockquote { border-left: 3px solid #9ab; margin: 6px 0; padding: 2px 10px; color: #333; }
img.diagram { max-width: 100%; max-height: 230mm; display: block; margin: 8px auto; }
.cover { text-align: center; padding-top: 60mm; }
.cover h1 { border: none; font-size: 24pt; }
.cover p { font-size: 12pt; }
"""

MERMAID_RE = re.compile(r"^```mermaid\n(.*?)\n```$", re.S | re.M)
FRONT_MATTER_RE = re.compile(r"\A---\n(.*?)\n---\n", re.S)


def run(cmd, **kw):
    result = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, **kw)
    if result.returncode != 0:
        sys.exit(f"Command failed: {' '.join(map(str, cmd))}\n{result.stdout}\n{result.stderr}")
    return result.stdout


def render_mermaid(code, tmp):
    name = "m_" + hashlib.sha1(code.encode()).hexdigest()[:12]
    src = tmp / f"{name}.mmd"
    src.write_text(code, encoding="utf-8")
    run(["node", "tools/render_mermaid.mjs", str(tmp), str(src)])
    return tmp / f"{name}.png"


def markdown_to_html(path, tmp):
    text = (ROOT / path).read_text(encoding="utf-8")
    front = ""
    match = FRONT_MATTER_RE.match(text)
    if match:  # exchange files: keep the front matter visible, as a code block
        front = f"<pre>---\n{html.escape(match.group(1))}\n---</pre>"
        text = text[match.end():]

    def diagram(m):
        png = render_mermaid(m.group(1), tmp)
        return f'<img class="diagram" src="{png.as_uri()}" alt="Rendered diagram">'

    text = MERMAID_RE.sub(diagram, text)
    body = run(["pandoc", "--from=gfm", "--to=html5", "--wrap=none"], input=text)
    return f'<section class="doc"><p class="source">Source: {path}</p>{front}{body}</section>'


def csv_to_html(path, title):
    with open(ROOT / path, newline="", encoding="utf-8") as f:
        rows = list(csv.reader(f))
    head = "".join(f"<th>{html.escape(c)}</th>" for c in rows[0])
    body = "".join(
        "<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in row) + "</tr>" for row in rows[1:]
    )
    return (f'<section class="doc"><p class="source">Source: {path}</p><h1>{html.escape(title)}</h1>'
            f"<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></section>")


def cover(title, subtitle):
    return (f'<section class="cover"><h1>{title}</h1><p>{subtitle}</p>'
            "<p>Umirzakov Omar · 24B032085 · Tue, 16 - 19</p>"
            "<p>Software Engineering, KBTU</p></section>")


def build(parts, title, subtitle, out_name, tmp):
    sections = [cover(title, subtitle)]
    for part in parts:
        if isinstance(part, tuple):
            sections.append(csv_to_html(part[1], part[2]))
        else:
            sections.append(markdown_to_html(part, tmp))
    doc = (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>'
           f"<style>{CSS}</style></head><body>{''.join(sections)}</body></html>")
    html_file = tmp / (out_name + ".html")
    html_file.write_text(doc, encoding="utf-8")
    run(["node", "tools/print_pdf.mjs", str(html_file), str(OUT / out_name), f"TSIS #01 · {title}"])
    print(f"built {OUT / out_name}")


def main():
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        tmp = pathlib.Path(d)
        build(REPORT_DOCS, "TSIS #01 Report", "Personal website in kk / ru / en", "01_Report.pdf", tmp)
        build(EVIDENCE_DOCS, "TSIS #01 AI Evidence", "Initial prompt and AI exchanges", "03_AI_Evidence.pdf", tmp)


if __name__ == "__main__":
    main()
