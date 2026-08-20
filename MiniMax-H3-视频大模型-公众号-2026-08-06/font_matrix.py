from docx import Document
from docx.oxml.ns import qn
from docx.shared import Pt


families = [
    "PingFang SC",
    "Heiti SC",
    "SimSun",
    "STHeiti",
    "Hiragino Sans GB",
    "Arial Unicode MS",
]

document = Document()
for family in families:
    paragraph = document.add_paragraph()
    run = paragraph.add_run(f"{family}：中文测试 MiniMax H3、Seedance、可灵")
    run.font.name = family
    run.font.size = Pt(16)
    fonts = run._element.get_or_add_rPr().rFonts
    fonts.set(qn("w:ascii"), family)
    fonts.set(qn("w:hAnsi"), family)
    fonts.set(qn("w:eastAsia"), family)
document.save("/Users/bill/Documents/AI赚钱/MiniMax-H3-视频大模型-公众号-2026-08-06/font-matrix.docx")
