from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "公众号文章.md"
OUTPUT = ROOT / "公众号导入版.docx"

BLUE = RGBColor(33, 101, 212)
INK = RGBColor(38, 40, 45)
MUTED = RGBColor(113, 119, 129)
SOFT_BLUE = "F3F7FD"
SOFT_GRAY = "F7F8FA"


def set_run_font(run, size=11, color=INK, bold=False, italic=False):
    run.font.name = "Arial Unicode MS"
    fonts = run._element.get_or_add_rPr().rFonts
    fonts.set(qn("w:ascii"), "Arial Unicode MS")
    fonts.set(qn("w:hAnsi"), "Arial Unicode MS")
    fonts.set(qn("w:eastAsia"), "Arial Unicode MS")
    fonts.set(qn("w:hint"), "eastAsia")
    language = OxmlElement("w:lang")
    language.set(qn("w:val"), "zh-CN")
    language.set(qn("w:eastAsia"), "zh-CN")
    run._element.get_or_add_rPr().append(language)
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.bold = bold
    run.italic = italic


def add_hyperlink(paragraph, text, url):
    relationship = paragraph.part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), relationship)
    run_node = OxmlElement("w:r")
    props = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "1E63D5")
    props.append(color)
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    props.append(underline)
    fonts = OxmlElement("w:rFonts")
    fonts.set(qn("w:ascii"), "Arial Unicode MS")
    fonts.set(qn("w:hAnsi"), "Arial Unicode MS")
    fonts.set(qn("w:eastAsia"), "Arial Unicode MS")
    fonts.set(qn("w:hint"), "eastAsia")
    props.append(fonts)
    language = OxmlElement("w:lang")
    language.set(qn("w:val"), "zh-CN")
    language.set(qn("w:eastAsia"), "zh-CN")
    props.append(language)
    size = OxmlElement("w:sz")
    size.set(qn("w:val"), "22")
    props.append(size)
    text_node = OxmlElement("w:t")
    text_node.text = text
    run_node.append(props)
    run_node.append(text_node)
    hyperlink.append(run_node)
    paragraph._p.append(hyperlink)


def add_rich_text(paragraph, text, size=11, color=INK, italic=False):
    token_re = re.compile(r"(\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))")
    cursor = 0
    for match in token_re.finditer(text):
        if match.start() > cursor:
            run = paragraph.add_run(text[cursor : match.start()])
            set_run_font(run, size=size, color=color, italic=italic)
        token = match.group(0)
        if token.startswith("**"):
            run = paragraph.add_run(token[2:-2])
            set_run_font(run, size=size, color=color, bold=True, italic=italic)
        else:
            link_match = re.fullmatch(r"\[([^\]]+)\]\(([^)]+)\)", token)
            add_hyperlink(paragraph, link_match.group(1), link_match.group(2))
        cursor = match.end()
    if cursor < len(text):
        run = paragraph.add_run(text[cursor:])
        set_run_font(run, size=size, color=color, italic=italic)


def set_paragraph_shading(paragraph, fill):
    properties = paragraph._p.get_or_add_pPr()
    shading = properties.find(qn("w:shd"))
    if shading is None:
        shading = OxmlElement("w:shd")
        properties.append(shading)
    shading.set(qn("w:val"), "clear")
    shading.set(qn("w:color"), "auto")
    shading.set(qn("w:fill"), fill)


def set_paragraph_border(paragraph, side, color, size=18, space=8):
    properties = paragraph._p.get_or_add_pPr()
    borders = properties.find(qn("w:pBdr"))
    if borders is None:
        borders = OxmlElement("w:pBdr")
        properties.append(borders)
    border = borders.find(qn(f"w:{side}"))
    if border is None:
        border = OxmlElement(f"w:{side}")
        borders.append(border)
    border.set(qn("w:val"), "single")
    border.set(qn("w:sz"), str(size))
    border.set(qn("w:space"), str(space))
    border.set(qn("w:color"), color)


def set_paragraph_indents(paragraph, left=0, right=0, first_line=0):
    paragraph.paragraph_format.left_indent = Pt(left)
    paragraph.paragraph_format.right_indent = Pt(right)
    paragraph.paragraph_format.first_line_indent = Pt(first_line)


def style_paragraph(paragraph, after=9, line_spacing=1.42, align=None):
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(after)
    paragraph.paragraph_format.line_spacing = line_spacing
    if align is not None:
        paragraph.alignment = align


def add_body_paragraph(doc, text, intro_index=None):
    paragraph = doc.add_paragraph()
    style_paragraph(paragraph)
    if intro_index == 0:
        paragraph.paragraph_format.space_after = Pt(12)
        add_rich_text(paragraph, text, size=14, color=INK)
        for run in paragraph.runs:
            run.bold = True
        return

    if text.startswith("这些数字能说明热度") or text.startswith("当前更准确的说法是："):
        set_paragraph_shading(paragraph, SOFT_BLUE)
        set_paragraph_border(paragraph, "left", "2165D4", size=20, space=10)
        set_paragraph_indents(paragraph, left=10, right=10)
        paragraph.paragraph_format.space_before = Pt(6)
        paragraph.paragraph_format.space_after = Pt(16)
        paragraph.paragraph_format.line_spacing = 1.45
        add_rich_text(paragraph, text, size=11.5, color=INK)
        return

    if text.startswith("**中国大模型已经进了全球第一梯队"):
        set_paragraph_shading(paragraph, SOFT_BLUE)
        set_paragraph_border(paragraph, "left", "2165D4", size=24, space=12)
        set_paragraph_indents(paragraph, left=12, right=12)
        paragraph.paragraph_format.space_before = Pt(8)
        paragraph.paragraph_format.space_after = Pt(16)
        paragraph.paragraph_format.line_spacing = 1.5
        add_rich_text(paragraph, text, size=13, color=RGBColor(24, 57, 101))
        return

    strong_prefixes = (
        "这一步很关键。",
        "在技术上限上，",
        "在开放权重与价格性能上，",
        "在社区和分发上，",
        "短板同样清楚。",
    )
    for prefix in strong_prefixes:
        if text.startswith(prefix):
            prefix_run = paragraph.add_run(prefix)
            set_run_font(prefix_run, size=11.5, color=BLUE, bold=True)
            add_rich_text(paragraph, text[len(prefix):], size=11.5, color=INK)
            return

    add_rich_text(paragraph, text, size=11.5)


def add_heading(doc, text, level):
    paragraph = doc.add_paragraph(style=f"Heading {level}")
    paragraph.paragraph_format.keep_with_next = True
    paragraph.paragraph_format.space_before = Pt(24 if level == 1 else 18)
    paragraph.paragraph_format.space_after = Pt(12 if level == 1 else 8)
    paragraph.paragraph_format.line_spacing = 1.18
    if level == 1:
        set_paragraph_shading(paragraph, SOFT_BLUE)
        set_paragraph_border(paragraph, "left", "2165D4", size=22, space=10)
        set_paragraph_indents(paragraph, left=10, right=8)
        paragraph.paragraph_format.space_before = Pt(24)
        number_match = re.match(r"^([一二三四五]+、)(.+)$", text)
        if number_match:
            number_run = paragraph.add_run(number_match.group(1))
            set_run_font(number_run, size=13, color=BLUE, bold=True)
            text_run = paragraph.add_run(number_match.group(2))
            set_run_font(text_run, size=15, color=INK, bold=True)
        else:
            run = paragraph.add_run(text)
            set_run_font(run, size=15, color=INK, bold=True)
    else:
        run = paragraph.add_run(text)
        set_run_font(run, size=12, color=RGBColor(78, 84, 94), bold=True)


def add_caption(doc, text):
    paragraph = doc.add_paragraph()
    style_paragraph(paragraph, after=16, line_spacing=1.2, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_rich_text(paragraph, text, size=8.5, color=MUTED, italic=False)


def add_image(doc, markdown_line):
    match = re.fullmatch(r"!\[([^\]]*)\]\(([^)]+)\)", markdown_line.strip())
    if not match:
        raise ValueError(f"Invalid image line: {markdown_line}")
    image_path = ROOT / match.group(2)
    paragraph = doc.add_paragraph()
    style_paragraph(paragraph, after=4, align=WD_ALIGN_PARAGRAPH.CENTER)
    run = paragraph.add_run()
    run.add_picture(str(image_path), width=Inches(6.35))
    paragraph.paragraph_format.keep_with_next = True


def add_source_item(doc, text):
    paragraph = doc.add_paragraph(style="List Number")
    style_paragraph(paragraph, after=5, line_spacing=1.2)
    add_rich_text(paragraph, re.sub(r"^\d+\.\s+", "", text), size=9.5, color=RGBColor(86, 92, 102))


def extract_body_lines():
    text = SOURCE.read_text(encoding="utf-8")
    marker = "## 公众号正文"
    if marker not in text:
        raise ValueError("Missing WeChat body marker")
    return text.split(marker, 1)[1].strip().splitlines()


def build():
    document = Document()
    section = document.sections[0]
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = document.styles["Normal"]
    normal.font.name = "Arial Unicode MS"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Arial Unicode MS")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Arial Unicode MS")
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Arial Unicode MS")
    normal._element.rPr.rFonts.set(qn("w:hint"), "eastAsia")
    normal.font.size = Pt(11.5)
    normal.font.color.rgb = INK
    normal.paragraph_format.space_after = Pt(9)
    normal.paragraph_format.line_spacing = 1.42

    for level, size, before, after in ((1, 16, 18, 10), (2, 13, 14, 7)):
        style = document.styles[f"Heading {level}"]
        style.font.name = "Arial Unicode MS"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Arial Unicode MS")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Arial Unicode MS")
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "Arial Unicode MS")
        style._element.rPr.rFonts.set(qn("w:hint"), "eastAsia")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = BLUE
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)

    lines = extract_body_lines()
    i = 0
    intro_index = 0
    seen_primary_heading = False
    while i < len(lines):
        line = lines[i].strip()
        if not line or line == "---":
            i += 1
            continue
        if line.startswith("<h3"):
            heading_parts = []
            i += 1
            while i < len(lines) and "</h3>" not in lines[i]:
                heading_parts.append(lines[i].strip())
                i += 1
            add_heading(document, " ".join(heading_parts), 1)
            seen_primary_heading = True
            i += 1
            continue
        if line.startswith("#### "):
            add_heading(document, line[5:].strip(), 2)
        elif line.startswith("### "):
            add_heading(document, line[4:].strip(), 1)
        elif line.startswith("!["):
            add_image(document, line)
        elif line.startswith("*") and line.endswith("*"):
            add_caption(document, line[1:-1])
        elif re.match(r"^\d+\.\s+", line):
            add_source_item(document, line)
        else:
            add_body_paragraph(
                document,
                line,
                intro_index=intro_index if not seen_primary_heading else None,
            )
            if not seen_primary_heading:
                intro_index += 1
        i += 1

    document.core_properties.title = "公众号正文导入版"
    document.core_properties.author = "纯纯AI"
    document.core_properties.subject = "Kimi K3、DeepSeek V4 与中国大模型国际地位"
    document.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build()
