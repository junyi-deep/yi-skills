"""按演示顺序重建本地 PPTX。只读包内数据，不访问外链或执行 Office 内容。"""
import argparse
import json
from pathlib import Path
from posixpath import dirname, basename, join, normpath
import re
from tempfile import TemporaryDirectory
from urllib.parse import unquote
import xml.etree.ElementTree as ET
from zipfile import ZipFile, BadZipFile

from model import normalize, require

REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
PRESENTATION = "ppt/presentation.xml"


def xml(package, path):
    require(package.getinfo(path).file_size <= 16 * 1024**2, f"XML 过大 {path}")
    data = package.read(path)
    require(b"<!DOCTYPE" not in data.upper().replace(b"\x00", b""), "不支持含文档类型定义的 XML")
    return ET.fromstring(data)


def relations(package, path):
    rel_file = join(dirname(path), "_rels", basename(path) + ".rels")
    if rel_file not in package.NameToInfo:
        return {}
    result = {}
    for rel in xml(package, rel_file):
        if rel.get("TargetMode") == "External":
            continue
        target = unquote(rel.get("Target", ""))
        dest = normpath(join(dirname(path), target)).lstrip("/")
        if dest.startswith("ppt/") and dest in package.NameToInfo:
            result[rel.get("Id")] = dest
    return result


def text_of(obj):
    lines = []
    for paragraph in obj.findall(".//{*}p"):
        words = [node.text or "" if node.tag.endswith("}t") else "\n"
                 for node in paragraph.iter() if node.tag.endswith(("}t", "}br"))]
        if "".join(words).strip():
            lines.append("".join(words).strip())
    return "\n".join(lines)


def role(shape):
    holder = shape.find(".//{*}ph")
    return holder.get("type", "obj") if holder is not None else ""


def table_cards(rows, caption):
    """不丢弃宽表的列。每个分片重复首列与表头。"""
    if not rows:
        return
    width = max(map(len, rows))
    if width < 2 or len(rows) < 2:
        yield {"title": caption, "body": "\n".join(" ".join(row) for row in rows) or "空表"}
        return
    for start in range(1, width, 4):
        cols = [0, *range(start, min(width, start + 4))]
        cells = [[row[i] if i < len(row) and row[i] else "—" for i in cols] for row in rows]
        for row in range(1, len(cells), 6):
            yield {"type": "table", "title": caption, "columns": cells[0], "rows": cells[row:row + 6]}


def chart_rows(chart):
    headings = ["类别"]
    names, lines = {}, []
    for n, series in enumerate(chart.findall(".//{*}ser"), 1):
        headings.append(series.findtext("./{*}tx//{*}v") or f"序列 {n}")
        values = {}
        for part in series:
            kind = part.tag.split("}")[-1]
            if kind in ("cat", "xVal", "val", "yVal"):
                for pt in part.findall(".//{*}pt"):
                    pos = int(pt.get("idx"))
                    sample = pt.findtext("./{*}v") or "—"
                    if kind in ("cat", "xVal"):
                        names[pos] = sample
                    else:
                        values[pos] = sample
        lines.append(values)
    keys = sorted({k for series in lines for k in series})
    return [headings] + [[names.get(k, str(k + 1)), *(line.get(k, "—") for line in lines)] for k in keys] if keys else []


def brand(package):
    ref = next((k for k in package.namelist() if re.fullmatch(r"ppt/theme/theme\d+.xml", k)), None)
    theme = {}
    if ref:
        tree = xml(package, ref)
        accent = tree.find(".//{*}clrScheme/{*}accent1/{*}srgbClr")
        font = tree.find(".//{*}minorFont/{*}latin")
        if accent is not None and re.fullmatch("[a-fA-F0-9]{6}", accent.get("val", "")):
            theme["accent"] = "#" + accent.get("val")
        if font is not None and re.fullmatch(r"[A-Za-z0-9 -]{1,32}", font.get("typeface", "")):
            theme["font"] = font.get("typeface")
    return theme


def rebuild(package, folder, include_notes):
    paths = relations(package, PRESENTATION)
    order = xml(package, PRESENTATION).findall("./{*}sldIdLst/{*}sldId")
    require(1 <= len(order) <= 200, "仅支持 1–200 页的 PPTX")
    slides, notices, sources = [], [], []
    for n, entry in enumerate(order, 1):
        path = paths[entry.attrib[REL + "id"]]
        tree = xml(package, path)
        refs = relations(package, path)
        texts, titles, media, tables = [], [], [], []
        previous = None
        for obj in tree.iter():
            if obj.tag.endswith("}sp"):
                txt = text_of(obj)
                if txt and role(obj) not in ("sldNum", "dt", "ftr"):
                    group = titles if role(obj) in ("title", "ctrTitle") else texts
                    origin = obj.find("./{*}spPr/{*}xfrm/{*}off")
                    extent = obj.find("./{*}spPr/{*}xfrm/{*}ext")
                    # 带重点色的标题可能分成多个相邻文本框，按同一基线和边缘拼接。
                    if origin is not None and extent is not None:
                        x, y = int(origin.get("x")), int(origin.get("y"))
                        height = int(extent.get("cy"))
                        if previous == (id(group), x, y, height):
                            group[-1] += txt
                        else:
                            group.append(txt)
                        previous = (id(group), x + int(extent.get("cx")), y, height)
                    else:
                        previous = None
                        group.append(txt)
            elif obj.tag.endswith("}pic"):
                link = obj.find(".//{*}blip")
                img = refs.get(link.get(REL + "embed"), "") if link is not None else ""
                ext = Path(img).suffix.lower()
                if ext not in (".png", ".jpg", ".jpeg", ".webp") or not img.startswith("ppt/media/"):
                    notices.append(f"第 {n} 页有外链或不支持的图像，请补充静态图")
                    continue
                dest = f"assets/{n}-{len(media)+1}{ext}"
                meta = obj.find(".//{*}cNvPr")
                alt = (meta.get("descr") if meta is not None else None) or f"原稿第 {n} 页插图"
                (folder / dest).write_bytes(package.read(img))
                media.append({"type": "picture", "title": f"原图 {len(media)+1}", "image": dest, "alt": alt})
            elif obj.tag.endswith("}tbl"):
                rows = [[text_of(cell) for cell in row.findall("./{*}tc")] for row in obj.findall("./{*}tr")]
                tables.extend(table_cards(rows, "原表"))
            elif obj.tag.endswith("}chart"):
                target = refs.get(obj.get(REL + "id"))
                rows = chart_rows(xml(package, target)) if target else []
                tables.extend(table_cards(rows, "图表数据"))
                notices.append(f"第 {n} 页图表已转为缓存数据表" if rows else f"第 {n} 页图表无缓存，请补充数据")
        if any(node.tag.endswith(("}timing", "}transition", "}oleObj", "}videoFile", "}relIds")) for node in tree.iter()):
            notices.append(f"第 {n} 页含动画、外部对象、视频或 SmartArt，需复核")
        notes = []
        if include_notes:
            for ref in refs.values():
                if ref.startswith("ppt/notesSlides/"):
                    notes += [text_of(s) for s in xml(package, ref).findall(".//{*}sp") if role(s) == "body"]
        text = titles + texts
        title = text.pop(0) if text else f"第 {n} 页"
        if len(title) > 34:
            text.insert(0, title)
            title = f"第 {n} 页"
        lead = text.pop(0) if text and len(text[0]) <= 54 else f"原稿第 {n} 页"
        chunks = []
        pending = ""
        for line in "\n".join(text).splitlines():
            for piece in re.findall(r".{1,180}", line):
                if pending and (len(pending) + len(piece) >= 180 or pending.count("\n") >= 9):
                    chunks.append(pending)
                    pending = ""
                pending = (pending + "\n" + piece).strip()
        if pending:
            chunks.append(pending)
        cards = [{"title": f"要点 {i}", "body": t} for i, t in enumerate(chunks, 1)] + media
        groups = [cards[i:i+2] for i in range(0, len(cards), 2)] + [[t] for t in tables]
        if not groups and lead == f"原稿第 {n} 页" and title == f"第 {n} 页":
            notices.append(f"第 {n} 页未识别到内容，请手工重建")
        page_ids = []
        for j, group in enumerate(groups or [[]], 1):
            uid = f"ppt-{entry.get('id', n)}-{j}"
            page_ids.append(uid)
            page = {"id": uid, "title": title, "lead": lead, "source": f"导入自原稿第 {n} 页"}
            if group:
                page.update(layout="board", rows=[{"cards": group}])
            else:
                page["layout"] = "statement"
            if j == 1 and any(notes):
                page["notes"] = "\n".join(notes)
            slides.append(page)
            require(len(slides) <= 200, "重排后超过 200 页，请拆分原稿")
        sources.append({"source": n, "slides": page_ids})
    return slides, {"mapping": sources, "review": notices}


def convert(source, target, notes=False, keep_brand=False):
    require(source.suffix.lower() == ".pptx", "只支持 .pptx")
    require(not target.exists(), "输出目录已存在")
    target.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(source) as package, TemporaryDirectory(dir=target.parent) as tmp:
        parts = package.infolist()
        require(len(parts) <= 12000 and sum(p.file_size for p in parts) < 256 * 1024**2, "解压内容过大")
        root = Path(tmp) / "result"
        (root / "assets").mkdir(parents=True)
        slides, report = rebuild(package, root, notes)
        deck = normalize({"title": source.stem, "style": "executive", "slides": slides})
        theme = brand(package)
        if keep_brand:
            deck["theme"] = theme
        for filename, data in (("deck.json", deck), ("import-report.json", report), ("theme.json", theme)):
            (root / filename).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        root.rename(target)
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="原稿 .pptx")
    parser.add_argument("output", type=Path, help="新建的工作目录")
    parser.add_argument("--notes", action="store_true", help="提取讲稿到工作稿，仅用于获准的材料")
    parser.add_argument("--brand", action="store_true", help="应用首个主题的字体和强调色")
    args = parser.parse_args()
    try:
        report = convert(args.source, args.output, args.notes, args.brand)
    except (OSError, KeyError, ValueError, BadZipFile, ET.ParseError, RuntimeError) as exc:
        parser.error(f"无法导入演示稿，请检查文件和关联资源。{exc}")
    print(f"已重建 {len(report['mapping'])} 页原稿，{len(report['review'])} 项需复核，详见 import-report.json")
