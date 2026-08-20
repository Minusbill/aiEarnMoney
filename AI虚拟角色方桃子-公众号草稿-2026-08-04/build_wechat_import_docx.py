from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "公众号文章.md"
OUTPUT = ROOT / "公众号导入稿.docx"

FONT = "Arial Unicode MS"
INK = "202124"
MUTED = "6B7280"
ACCENT = "1F4D78"


def set_run_font(run, size: float, color: str = INK, bold: bool = False, italic: bool = False):
    run.font.name = FONT
    run._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    run._element.rPr.rFonts.set(qn("w:ascii"), FONT)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), FONT)
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string(color)
    run.bold = bold
    run.italic = italic


def add_left_border(paragraph, color: str = "2E74B5"):
    p_pr = paragraph._p.get_or_add_pPr()
    borders = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), "18")
    left.set(qn("w:space"), "8")
    left.set(qn("w:color"), color)
    borders.append(left)
    p_pr.append(borders)


def add_inline(paragraph, text: str, size: float = 11.5, color: str = INK):
    tokens = re.split(r"(\*\*.*?\*\*|`.*?`)", text)
    for token in tokens:
        if not token:
            continue
        if token.startswith("**") and token.endswith("**"):
            run = paragraph.add_run(token[2:-2])
            set_run_font(run, size, color, bold=True)
        elif token.startswith("`") and token.endswith("`"):
            run = paragraph.add_run(token[1:-1])
            set_run_font(run, size, color)
        else:
            run = paragraph.add_run(token)
            set_run_font(run, size, color)


def configure_styles(doc: Document):
    normal = doc.styles["Normal"]
    normal.font.name = FONT
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    normal.font.size = Pt(11.5)
    normal.font.color.rgb = RGBColor.from_string(INK)
    normal.paragraph_format.space_after = Pt(10)
    normal.paragraph_format.line_spacing = 1.55

    for name, size, before, after, color in [
        ("Heading 1", 16, 22, 10, ACCENT),
        ("Heading 2", 14, 18, 8, ACCENT),
    ]:
        style = doc.styles[name]
        style.font.name = FONT
        style._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.line_spacing = 1.35

    caption = doc.styles.add_style("Wechat Caption", WD_STYLE_TYPE.PARAGRAPH)
    caption.font.name = FONT
    caption._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    caption.font.size = Pt(9.5)
    caption.font.color.rgb = RGBColor.from_string(MUTED)
    caption.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption.paragraph_format.space_before = Pt(6)
    caption.paragraph_format.space_after = Pt(16)
    caption.paragraph_format.line_spacing = 1.35


def body_markdown(source: str) -> str:
    marker = "## 公众号正文"
    if marker not in source:
        raise ValueError("Missing 公众号正文 marker")
    return source.split(marker, 1)[1].strip()


def parse_image(line: str) -> tuple[str, Path] | None:
    match = re.fullmatch(r"!\[([^\]]*)\]\(([^)]+)\)", line)
    if not match:
        return None
    return match.group(1), ROOT / match.group(2)


def add_body_paragraph(doc: Document, text: str):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(10)
    paragraph.paragraph_format.line_spacing = 1.55
    paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    add_inline(paragraph, text)


def add_caption(doc: Document, text: str):
    paragraph = doc.add_paragraph(style="Wechat Caption")
    add_inline(paragraph, text, 9.5, MUTED)
    for run in paragraph.runs:
        run.italic = True


def build() -> None:
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(0.72)
    section.bottom_margin = Inches(0.72)
    section.left_margin = Inches(0.72)
    section.right_margin = Inches(0.72)
    configure_styles(doc)

    lines = body_markdown(SOURCE.read_text(encoding="utf-8")).splitlines()
    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        if line == "---":
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.space_before = Pt(20)
            paragraph.paragraph_format.space_after = Pt(14)
            p_pr = paragraph._p.get_or_add_pPr()
            borders = OxmlElement("w:pBdr")
            bottom = OxmlElement("w:bottom")
            bottom.set(qn("w:val"), "single")
            bottom.set(qn("w:sz"), "6")
            bottom.set(qn("w:space"), "1")
            bottom.set(qn("w:color"), "D1D5DB")
            borders.append(bottom)
            p_pr.append(borders)
            continue
        if line.startswith("## "):
            paragraph = doc.add_paragraph(style="Heading 1")
            add_left_border(paragraph)
            add_inline(paragraph, line[3:], 16, ACCENT)
            continue
        image = parse_image(line)
        if image:
            alt, path = image
            if not path.is_file():
                raise FileNotFoundError(path)
            paragraph = doc.add_paragraph()
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            paragraph.paragraph_format.space_before = Pt(12)
            paragraph.paragraph_format.space_after = Pt(0)
            paragraph.add_run().add_picture(str(path), width=Inches(6.0))
            continue
        if line.startswith("*") and line.endswith("*") and not line.startswith("**"):
            add_caption(doc, line[1:-1])
            continue
        if re.fullmatch(r"\d+\.\s+.+", line):
            paragraph = doc.add_paragraph(style="List Number")
            paragraph.paragraph_format.space_after = Pt(5)
            paragraph.paragraph_format.line_spacing = 1.45
            add_inline(paragraph, re.sub(r"^\d+\.\s+", "", line), 11.5)
            continue
        if line.startswith("- "):
            paragraph = doc.add_paragraph(style="List Bullet")
            paragraph.paragraph_format.space_after = Pt(5)
            paragraph.paragraph_format.line_spacing = 1.45
            add_inline(paragraph, line[2:], 11.5)
            continue
        add_body_paragraph(doc, line)

    doc.core_properties.title = "方桃子报价 25.8 万"
    doc.core_properties.author = "纯纯AI"
    doc.save(OUTPUT)


if __name__ == "__main__":
    build()
