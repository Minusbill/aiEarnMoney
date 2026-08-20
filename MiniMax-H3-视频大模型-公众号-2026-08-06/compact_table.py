from pathlib import Path
from copy import deepcopy

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "MiniMax H3、Seedance与可灵：全民漫剧进入前夜.docx"
OUTPUT = ROOT / "公众号文章-压缩表格.docx"
FONT = "PingFang SC"


def shade(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=70, start=90, bottom=70, end=90):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.find(qn("w:tcMar"))
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for side, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{side}"))
        if node is None:
            node = OxmlElement(f"w:{side}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_cell_width(cell, width):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_w = tc_pr.find(qn("w:tcW"))
    if tc_w is None:
        tc_w = OxmlElement("w:tcW")
        tc_pr.append(tc_w)
    tc_w.set(qn("w:w"), str(width))
    tc_w.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths):
    tbl = table._tbl
    tbl_pr = tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.insert(1, tbl_w)
    tbl_w.set(qn("w:type"), "dxa")
    tbl_w.set(qn("w:w"), str(sum(widths)))
    tbl_grid = tbl.tblGrid
    for child in list(tbl_grid):
        tbl_grid.remove(child)
    for width in widths:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        tbl_grid.append(col)
    for row in table.rows:
        for cell, width in zip(row.cells, widths):
            set_cell_width(cell, width)


def set_run(run, size=9.5, bold=False, color="202124"):
    run.font.name = FONT
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string(color)
    run.bold = bold
    rpr = run._element.get_or_add_rPr()
    fonts = rpr.rFonts
    if fonts is None:
        fonts = OxmlElement("w:rFonts")
        rpr.insert(0, fonts)
    for key in ("ascii", "hAnsi", "eastAsia"):
        fonts.set(qn(f"w:{key}"), FONT)


def set_document_font(doc):
    for style in doc.styles:
        if not hasattr(style, "font"):
            continue
        style.font.name = FONT
        rpr = style._element.get_or_add_rPr()
        fonts = rpr.rFonts
        if fonts is None:
            fonts = OxmlElement("w:rFonts")
            rpr.insert(0, fonts)
        for key in ("ascii", "hAnsi", "eastAsia"):
            fonts.set(qn(f"w:{key}"), FONT)
    for paragraph in doc.paragraphs:
        for run in paragraph.runs:
            set_run(run, size=run.font.size.pt if run.font.size else 11.5, bold=bool(run.bold), color="202124")
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        set_run(run, size=run.font.size.pt if run.font.size else 9.5, bold=bool(run.bold), color="202124")


def compact_paragraph(paragraph, size=9.5, bold=False, color="202124"):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(0)
    paragraph.paragraph_format.line_spacing = 1.15
    for run in paragraph.runs:
        set_run(run, size=size, bold=bold, color=color)


def main():
    doc = Document(SOURCE)
    set_document_font(doc)
    if len(doc.tables) != 1:
        raise RuntimeError(f"expected one comparison table, found {len(doc.tables)}")
    table = doc.tables[0]
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    compact_rows = [
        ["路线", "代表", "用途", "边界"],
        ["图像资产", "SD 2.x / SDXL / SD3.5", "角色、场景、关键帧", "只做图"],
        ["开放视频", "Wan2.1 / LTX / CogVideoX", "动作草稿", "显存、质量看版本"],
        ["开放音画", "MiniMax H3", "参考输入、对白镜头", "768p；2K 托管"],
        ["云端创作", "Seedance 2.0 / 2.5", "参考、叙事、编辑", "官方材料，本文未独测"],
        ["云端创作", "可灵 Kling", "试镜、角色片段", "闭源；额度会变化"],
    ]
    if len(table.rows) != len(compact_rows) or any(len(row.cells) != 4 for row in table.rows):
        raise RuntimeError("comparison table shape changed")
    for row, values in zip(table.rows, compact_rows):
        for cell, value in zip(row.cells, values):
            cell.text = value
    # Short-value columns stay compact; usage/boundary columns get room to wrap cleanly.
    widths = [1350, 2350, 2650, 3010]
    set_table_geometry(table, widths)
    for ri, row in enumerate(table.rows):
        for ci, cell in enumerate(row.cells):
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            shade(cell, "EAF2FF" if ri == 0 else ("F7F9FC" if ri % 2 else "FFFFFF"))
            for paragraph in cell.paragraphs:
                compact_paragraph(paragraph, size=9.0 if ri == 0 else 8.8, bold=ri == 0, color="123B70" if ri == 0 else "202124")
    doc.core_properties.title = "MiniMax H3、Seedance与可灵：全民漫剧进入前夜"
    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    main()
