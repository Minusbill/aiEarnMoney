from pathlib import Path
import re
import runpy

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "公众号文章-导入.md"
OUTPUT = ROOT / "MiniMaxH3-漫剧前夜-导入.docx"

STYLE_SOURCE = Path("/Users/bill/Documents/AI赚钱/Kimi-K3-DeepSeek-V4-中国大模型国际地位-2026-08-03/build_wechat_import_docx.py")
style_ns = runpy.run_path(str(STYLE_SOURCE))
add_body_paragraph = style_ns["add_body_paragraph"]
add_heading = style_ns["add_heading"]
add_rich_text = style_ns["add_rich_text"]
style_paragraph = style_ns["style_paragraph"]


def set_run_font(run, size=11, color=RGBColor(38, 40, 45), bold=False, italic=False):
    run.font.name = "PingFang SC"
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.bold = bold
    run.italic = italic
    rpr = run._element.get_or_add_rPr()
    fonts = rpr.rFonts
    if fonts is None:
        from docx.oxml import OxmlElement

        fonts = OxmlElement("w:rFonts")
        rpr.insert(0, fonts)
    for key in ("ascii", "hAnsi", "eastAsia"):
        fonts.set(qn(f"w:{key}"), "PingFang SC")


# Reuse the established paragraph parser while replacing its fallback font.
style_ns["set_run_font"] = set_run_font
add_body_paragraph_original = add_body_paragraph


def add_body_paragraph(doc, text):
    add_body_paragraph_original(doc, text)
    paragraph = doc.paragraphs[-1]
    paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraph.paragraph_format.space_after = Pt(7)
    paragraph.paragraph_format.line_spacing = 1.35
    for run in paragraph.runs:
        run.font.size = Pt(10.8)

table_ns = runpy.run_path(str(ROOT / "compact_table.py"))
compact_paragraph = table_ns["compact_paragraph"]
set_cell_margins = table_ns["set_cell_margins"]
set_table_geometry = table_ns["set_table_geometry"]
shade = table_ns["shade"]


def configure_document(doc):
    section = doc.sections[0]
    for attr in ("top_margin", "right_margin", "bottom_margin", "left_margin"):
        setattr(section, attr, Inches(1))

    normal = doc.styles["Normal"]
    normal.font.name = "PingFang SC"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "PingFang SC")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "PingFang SC")
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "PingFang SC")
    normal._element.rPr.rFonts.set(qn("w:hint"), "eastAsia")
    normal.font.size = Pt(10.8)
    normal.font.color.rgb = RGBColor(38, 40, 45)
    normal.paragraph_format.space_after = Pt(8)
    normal.paragraph_format.line_spacing = 1.4
    normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT

    for level, size, before, after in ((1, 16, 18, 10), (2, 13, 14, 7)):
        style = doc.styles[f"Heading {level}"]
        style.font.name = "PingFang SC"
        style._element.rPr.rFonts.set(qn("w:ascii"), "PingFang SC")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "PingFang SC")
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "PingFang SC")
        style._element.rPr.rFonts.set(qn("w:hint"), "eastAsia")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor(33, 101, 212)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)


def add_heading(doc, text):
    """Use direct formatting so the WeChat Word importer keeps the hierarchy."""
    paragraph = doc.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraph.paragraph_format.keep_with_next = True
    paragraph.paragraph_format.space_before = Pt(22)
    paragraph.paragraph_format.space_after = Pt(10)
    paragraph.paragraph_format.line_spacing = 1.18

    ppr = paragraph._p.get_or_add_pPr()
    borders = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), "26")
    left.set(qn("w:space"), "9")
    left.set(qn("w:color"), "2165D4")
    borders.append(left)
    ppr.append(borders)

    match = re.match(r"^([一二三四五]+、)(.+)$", text)
    if match:
        number_run = paragraph.add_run(match.group(1))
        set_run_font(number_run, size=11, color=RGBColor(33, 101, 212), bold=True)
        heading_run = paragraph.add_run(match.group(2))
        set_run_font(heading_run, size=16.5, color=RGBColor(30, 33, 40), bold=True)
    else:
        heading_run = paragraph.add_run(text)
        set_run_font(heading_run, size=16.5, color=RGBColor(30, 33, 40), bold=True)


def add_caption(doc, text):
    paragraph = doc.add_paragraph()
    style_paragraph(paragraph, after=11, line_spacing=1.05, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_rich_text(paragraph, text, size=6.8, color=RGBColor(139, 145, 154))


def add_bullet(doc, text):
    paragraph = doc.add_paragraph(style="List Bullet")
    style_paragraph(paragraph, after=5, line_spacing=1.25)
    add_rich_text(paragraph, text[2:].strip(), size=10.8)


def add_comparison_table(doc, rows):
    table = doc.add_table(rows=len(rows), cols=4)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    widths = [1350, 2350, 2650, 3010]
    set_table_geometry(table, widths)
    for row_index, values in enumerate(rows):
        for column_index, value in enumerate(values):
            cell = table.cell(row_index, column_index)
            cell.text = value
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            shade(cell, "EAF2FF" if row_index == 0 else ("F7F9FC" if row_index % 2 else "FFFFFF"))
            for paragraph in cell.paragraphs:
                compact_paragraph(
                    paragraph,
                    size=9.0 if row_index == 0 else 8.8,
                    bold=row_index == 0,
                    color="123B70" if row_index == 0 else "202124",
                )


def add_image(doc, relative_path):
    image_path = {
        "images/01-cover.png": "images/docx/01-cover.png",
        "images/02-route.png": "images/docx/02-route.png",
        "images/03-workflow.png": "images/docx/03-workflow.png",
        "images/public/05-seedance-sample-1.jpg": "images/docx/05-seedance-sample-1.jpg",
        "images/public/06-seedance-sample-2.jpg": "images/docx/06-seedance-sample-2.jpg",
        "images/public/07-seedance-sample-3.jpg": "images/docx/07-seedance-sample-3.jpg",
        "images/public/13-kling-ai-manju-frame.jpg": "images/docx/13-kling-ai-manju-frame.jpg",
    }.get(relative_path, relative_path)
    paragraph = doc.add_paragraph()
    style_paragraph(paragraph, after=4, align=WD_ALIGN_PARAGRAPH.CENTER)
    paragraph.paragraph_format.keep_with_next = True
    paragraph.add_run().add_picture(str(ROOT / image_path), width=Inches(6.35))


def main():
    doc = Document()
    configure_document(doc)
    lines = SOURCE.read_text(encoding="utf-8").splitlines()
    index = 0
    while index < len(lines):
        line = lines[index].strip()
        if not line:
            index += 1
            continue
        if line.startswith("<h3"):
            match = re.search(r"<h3[^>]*>(.*?)</h3>", line, flags=re.IGNORECASE)
            heading = re.sub(r"<[^>]+>", "", match.group(1) if match else line)
            add_heading(doc, heading)
            index += 1
            continue
        if line.startswith("!["):
            match = re.fullmatch(r"!\[([^\]]*)\]\(([^)]+)\)", line)
            add_image(doc, match.group(2))
            index += 1
            continue
        if line.startswith("图") or line.startswith("图源"):
            add_caption(doc, line)
            index += 1
            continue
        if line.startswith("|"):
            rows = []
            while index < len(lines) and lines[index].strip().startswith("|"):
                parts = [item.strip() for item in lines[index].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{3,}:?", item) for item in parts):
                    rows.append(parts)
                index += 1
            if rows and len(rows[0]) == 4:
                add_comparison_table(doc, rows)
            continue
        if line.startswith("- "):
            add_bullet(doc, line)
            index += 1
            continue
        if re.match(r"^\d+\.\s+", line):
            paragraph = doc.add_paragraph(style="List Number")
            style_paragraph(paragraph, after=5, line_spacing=1.25)
            add_rich_text(paragraph, re.sub(r"^\d+\.\s+", "", line), size=10.8)
            index += 1
            continue
        add_body_paragraph(doc, line)
        index += 1

    doc.core_properties.title = "MiniMax H3、Seedance与可灵：全民漫剧进入前夜"
    doc.core_properties.author = "纯纯AI"
    doc.core_properties.subject = "视频大模型与漫剧生产"
    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    main()
