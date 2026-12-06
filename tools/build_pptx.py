#!/usr/bin/env python3
"""Build submission/05_presentation.pptx (9 slides) with python-pptx.

Every number on the slides comes from the docs in this repository; update the
LINKS below (or the docs) and rebuild after deployment:
    python3 tools/build_pptx.py
The component diagram is rendered from docs/diagrams/components.mmd with
tools/render_mermaid.mjs (needs Playwright and mermaid, see build_pdfs.py).
"""
import json
import pathlib
import subprocess
import tempfile

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.util import Emu, Inches, Pt

ROOT = pathlib.Path(__file__).resolve().parent.parent
SUB = json.loads((ROOT / "submission.json").read_text(encoding="utf-8"))
EVID = ROOT / "docs/evidence/tests"

DARK = RGBColor(0x12, 0x23, 0x34)
ACCENT = RGBColor(0x1F, 0x6F, 0xB2)
GREY = RGBColor(0x55, 0x5F, 0x6A)


def add_text(slide, left, top, width, height, lines, size=18, color=DARK, bold_first=False):
    box = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    frame = box.text_frame
    frame.word_wrap = True
    for i, line in enumerate(lines):
        p = frame.paragraphs[0] if i == 0 else frame.add_paragraph()
        p.text = line
        p.font.size = Pt(size)
        p.font.color.rgb = color
        p.font.bold = bold_first and i == 0
        p.space_after = Pt(6)
    return box


def slide_with_title(prs, title, number):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank
    bar = slide.shapes.add_shape(1, 0, 0, prs.slide_width, Inches(0.12))
    bar.fill.solid()
    bar.fill.fore_color.rgb = ACCENT
    bar.line.fill.background()
    add_text(slide, 0.6, 0.35, 12, 0.9, [title], size=30, bold_first=True)
    add_text(slide, 11.9, 6.95, 1.2, 0.4, [f"{number} / 9"], size=11, color=GREY)
    return slide


def bullets(slide, items, left=0.6, top=1.4, width=12.1, size=18):
    add_text(slide, left, top, width, 5.4, ["•  " + item for item in items], size=size)


def picture(slide, path, left, top, max_w, max_h):
    pic = slide.shapes.add_picture(str(path), Inches(left), Inches(top))
    scale = min(Inches(max_w) / pic.width, Inches(max_h) / pic.height, 1)
    pic.width, pic.height = Emu(int(pic.width * scale)), Emu(int(pic.height * scale))
    return pic


def render_components(tmp):
    subprocess.run(["node", "tools/render_mermaid.mjs", str(tmp), "docs/diagrams/components.mmd"],
                   cwd=ROOT, check=True, capture_output=True)
    return tmp / "components.png"


def main():
    prs = Presentation()
    prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
    site = SUB["site_url"] if SUB["site_url"] not in ("https://", "https://TODO") else "TODO(Omar): site URL"
    repo = SUB["repo_url"] if "TODO" not in SUB["repo_url"] else "TODO(Omar): repository URL"

    # 1. Title
    s = prs.slides.add_slide(prs.slide_layouts[6])
    add_text(s, 0.8, 2.2, 11.5, 1.2, ["Personal website in Kazakh, Russian and English"], size=36, bold_first=True)
    add_text(s, 0.8, 3.5, 11.5, 2, [
        "TSIS #01 · Software Engineering · KBTU",
        f"{SUB['full_name']} · {SUB['student_id']} · {SUB['group']}",
        "Built with Claude Code (AI coding agent) · static HTML, CSS and JavaScript on InfinityFree",
    ], size=18, color=GREY)

    # 2. Development history
    s = slide_with_title(prs, "Development history", 2)
    bullets(s, [
        "Planning: brief with allowed facts and NDA limit → requirements (12 FR, 8 NFR, 9 US, 13 AC) → privacy table → design with diagrams",
        "Iteration 1: first usable version (commit c313d56): 8 sections, kk/ru/en switch, mobile menu",
        "Iteration 2: saved language, ?lang=, validated mailto form, trilingual 404 page, .htaccess",
        "Testing → debugging → refactoring → agentic review, each in small commits",
        "Documentation, evidence, report and this presentation generated from the repository",
        "Launch: deployed on InfinityFree, 35/35 checks on the live site, phone and manual tests, tag v1.0",
    ])

    # 3. Key features
    s = slide_with_title(prs, "Key features", 3)
    bullets(s, [
        "Full kk / ru / en content; switch changes html lang, title, meta description, aria-labels, alt text and form messages",
        "Language remembered (localStorage) and settable with ?lang=",
        "Responsive down to 320 px; menu below 960 px; keyboard and screen-reader friendly",
        "Contact form validated in the browser, opens the visitor's email app; nothing is sent to a server",
        "No cookies set by the site, no analytics, no third-party requests (about 51 KB)",
    ], width=7.4, size=17)
    picture(s, EVID / "mobile-menu-open.png", 8.4, 1.3, 2.2, 5.6)
    picture(s, EVID / "form-errors-kk.png", 10.7, 1.3, 2.3, 5.6)

    # 4. Architecture and i18n
    s = slide_with_title(prs, "Architecture and i18n", 4)
    bullets(s, [
        "index.html + 404.html, one CSS file, two scripts",
        "i18n.js: window.I18N = { kk, ru, en }, 103 keys each",
        "Elements carry data-i18n / data-i18n-attr; main.js sets textContent only",
        "Order: ?lang= → localStorage → English",
        "English text stays in the HTML: readable without JavaScript",
        "Meta CSP: same-origin only, no inline script",
    ], width=5.6, size=16)
    with tempfile.TemporaryDirectory() as d:
        picture(s, render_components(pathlib.Path(d)), 6.4, 1.3, 6.5, 5.6)

    # 5. Testing
    s = slide_with_title(prs, "Testing", 5)
    bullets(s, [
        "tests/check_site.mjs: Playwright + html-validate, 35 checks C-01 … C-35",
        "Last local run: 35 passed, 0 failed (C-08 passed once the plans text was confirmed)",
        "tests.csv: 31 tests, every acceptance criterion AC-01 … AC-13 covered",
        "Live site: 35/35 checks; iPhone in kk/ru/en; manual test by a classmate, no defects",
        "9 defects recorded with fixes, e.g. lost click on Send, header overlap, a false PASS in a test",
    ], width=7.6, size=17)
    picture(s, EVID / "lang-kk.png", 8.4, 1.5, 4.6, 4.5)

    # 6. AI workflow and review
    s = slide_with_title(prs, "AI workflow and agentic review", 6)
    bullets(s, [
        "Context in layers: brief and rules → course template and guide → specification docs → AGENTS.md → screenshots and test output",
        "Every exchange saved with the exact prompt and full response (ai/exchange-01 … 08)",
        "Review pass over src/: 7 findings: 4 accepted, 1 corrected, 2 rejected",
        "Corrected: CSP as meta tag instead of header (tested on file:// first)",
        "Rejected: JS-injected header (breaks no-JS), forced letter һ (worse Kazakh)",
        "Each applied finding in its own commit",
    ])

    # 7. Challenges
    s = slide_with_title(prs, "Challenges and what the agent got wrong", 7)
    bullets(s, [
        "Invented fact (\"native speaker\") in a draft: removed before commit",
        "A test reported PASS while the screenshot showed overlapping header items",
        "Footer claimed the code was \"hand-written\": replaced with an honest statement",
        "Privacy text said \"no cookies\", but the free host sets an anti-bot cookie",
        "Free hosting: JavaScript anti-bot check on first visit; .htaccess security headers not applied",
        "Several prompts were stopped by automatic safety checks; work resumed from the repository",
    ])

    # 8. Report summary
    s = slide_with_title(prs, "Report summary (01_Report.pdf)", 8)
    bullets(s, [
        "T1 requirements and backlog · T2 content, privacy and ethics · T3 design and diagrams",
        "T6 testing, traceability, security · T7 AI workflow and review · T8 deployment",
        "Reflection (460 words) and supervision checkpoints (none took place, recorded as such)",
        "AI evidence (03_AI_Evidence.pdf): initial prompt and 8 exchanges",
        "Both PDFs are built from the Markdown files by tools/build_pdfs.py",
    ])

    # 9. Links
    s = slide_with_title(prs, "Links", 9)
    bullets(s, [
        f"Website: {site}",
        f"Repository: {repo}",
        f"Release tag: {SUB['release_tag']}",
        "Contact: o_umirzakov@kbtu.kz",
    ], size=22)

    out = ROOT / "submission/05_presentation.pptx"
    prs.save(out)
    print(f"built {out} ({len(prs.slides)} slides)")


if __name__ == "__main__":
    main()
