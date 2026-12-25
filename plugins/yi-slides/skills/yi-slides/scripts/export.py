"""将同一份确认稿导出为 PDF、讲义、PNG、PowerPoint、Markdown 或静态帧视频。"""
import argparse
import html
import json
import math
import os
from pathlib import Path
import posixpath
import re
import shutil
import subprocess
import sys
import tempfile
from xml.etree import ElementTree as ET
from zipfile import ZipFile, BadZipFile

from build import build
from model import normalize, require

HERE = Path(__file__).resolve().parent
TYPES = {"png": ".png", "pdf": ".pdf", "handout": ".pdf", "pptx": ".pptx",
         "editable": ".pptx", "md": ".md", "mp4": ".mp4"}


def tools():
    capabilities = {name: bool(shutil.which(name)) for name in
                    ("node", "soffice", "pdftoppm", "ffmpeg", "ffprobe")}
    capabilities.update(dict.fromkeys(("playwright", "chromium", "pdf-lib", "pptxgenjs"), False))
    if capabilities["node"]:
        check = subprocess.run(["node", str(HERE / "export.cjs"), "--doctor"],
                               capture_output=True, text=True)
        if check.returncode == 0:
            capabilities.update(json.loads(check.stdout))
    return capabilities


def pages(selection, count):
    if selection is None:
        return list(range(count))
    require(isinstance(selection, str) and selection, "页码范围应为 1,3-5 等形式")
    result = []
    for part in selection.split(","):
        require(re.fullmatch(r"\d+(-\d+)?", part), "页码范围应为 1,3-5 等形式")
        pair = list(map(int, part.split("-")))
        require(1 <= pair[0] <= pair[-1] <= count, f"页码应介于 1 和 {count} 之间")
        result.extend(range(pair[0] - 1, pair[-1]))
    require(len(set(result)) == len(result), "页码不可重复")
    return result


def inspect_pptx(path, report):
    """用 ZIP 回读每个部件，检查关系、图表工作簿与编辑文字。"""
    with ZipFile(path) as archive:
        names = set(archive.namelist())
        require(not archive.testzip(), "PPTX 压缩包损坏")
        ensure = {"[Content_Types].xml", "ppt/presentation.xml", "_rels/.rels"}
        require(ensure <= names, "缺少必要的 PowerPoint 部件")
        xml = {}
        for name in names:
            if name.endswith((".xml", ".rels")):
                xml[name] = ET.fromstring(archive.read(name))
                if name.endswith(".rels"):
                    root = posixpath.dirname(posixpath.dirname(name))
                    for link in xml[name]:
                        dest = link.get("Target")
                        require(link.get("TargetMode") != "External", "检测到外部 PPTX 链接")
                        target = posixpath.normpath(posixpath.join(root, dest)).lstrip("/")
                        require(target in names, "缺少 PPTX 引用文件 " + target)
        count = len(report["frames"])
        require(len(xml["ppt/presentation.xml"].findall(".//{*}sldId")) == count, "PPTX 页数不符")
        native = report["format"] == "editable"
        for i, frame in enumerate(report["frames"], 1):
            page = xml[f"ppt/slides/slide{i}.xml"]
            tag = "sp" if native else "pic"
            require(page.find(f".//{{*}}{tag}") is not None, f"PPTX 第 {i} 页无内容")
            notes = xml.get(f"ppt/notesSlides/notesSlide{i}.xml")
            if notes is not None and not report["notes"]:
                for shape in notes.findall(".//{*}sp"):
                    slot = shape.find(".//{*}ph")
                    if slot is not None and slot.get("type") == "body":
                        require(not any(t.text for t in shape.findall(".//{*}t")), "发现意外的讲稿")
            if native:
                require(len(page.findall(".//{*}tbl")) == frame["tables"], "原生表格数量不符")
                require(len(page.findall(".//{*}chart")) == frame["charts"], "原生图表数量不符")
                text = "".join(t.text or "" for t in page.findall(".//{*}t"))
                require("".join(frame.pop("title").split()) in "".join(text.split()),
                        f"PPTX 第 {i} 页标题不完整")
        charts = sum(frame.get("charts", 0) for frame in report["frames"])
        require(sum(name.endswith(".xlsx") for name in names) == charts, "图表数据工作簿数量不符")
        videos = sum(frame.get("embeddedVideo", False) for frame in report["frames"])
        require(sum(name.endswith(".mp4") for name in names) == videos, "视频媒体部件数量不符")
        report["packageVerified"] = True


def readback(path, work, report):
    """让实际办公软件重新打开 PPTX，检查渲染后页数、空白和明显画面差异。"""
    pdf = path
    if path.suffix == ".pptx":
        inspect_pptx(path, report)
        if not shutil.which("soffice"):
            report["warnings"].append("未找到 soffice，未回渲染 PowerPoint。")
            return
        pdf = path.with_suffix(".pdf")
        command = ["soffice", "-env:UserInstallation=" + (work / "office").as_uri(),
                   "--headless", "--convert-to", "pdf", "--outdir", str(work), str(path)]
        env = os.environ.copy()
        if sys.platform == "darwin" and not env.get("FONTCONFIG_FILE"):
            # 无界面的 Office 可能只带拉丁字体。只在当前子进程里接入本机字体。
            config = ET.Element("fontconfig")
            base = Path("/System/Library/AssetsV2")
            for font in base.glob("com_apple_MobileAsset_Font*/*.asset/AssetData/PingFang.ttc"):
                ET.SubElement(config, "dir").text = str(font.parent)
            for folder in ("/System/Library/Fonts", "/Library/Fonts", "~/Library/Fonts"):
                ET.SubElement(config, "dir").text = folder
            ET.SubElement(config, "cachedir", prefix="xdg").text = "fontconfig"
            env["FONTCONFIG_FILE"] = str(work / "fonts.conf")
            ET.ElementTree(config).write(env["FONTCONFIG_FILE"], encoding="utf-8")
        run = subprocess.run(command, capture_output=True, timeout=240, env=env)
        require(run.returncode == 0 and pdf.is_file(), "PowerPoint 回渲染失败，请检查 LibreOffice。")
        report["officeRendered"] = True
    if not shutil.which("pdftoppm"):
        report["warnings"].append("未找到 pdftoppm，未比对回渲染画面。")
        return
    preview = work / "preview"
    preview.mkdir()
    # 先按 4 倍尺寸光栅化，再盒式降采样，避免细字在低分辨率字形微调下产生大幅误报。
    run = subprocess.run(["pdftoppm", "-scale-to-x", "640", "-scale-to-y", "360",
                          str(pdf), str(preview / "page")], capture_output=True, timeout=240)
    files = sorted(preview.glob("page-*.ppm"), key=lambda p: int(p.stem.split("-")[-1]))
    require(run.returncode == 0 and len(files) == len(report["frames"]), "回渲染页数不符")
    for i, file in enumerate(files):
        rgb = file.read_bytes().split(b"\n", 3)[-1]
        require(len(rgb) == 640*360*3 and max(rgb) - min(rgb) > 4, f"回渲染第 {i+1} 页为空白")
        if report["format"] in ("pdf", "handout") and report["notes"]:
            continue
        source = (work / f"{i}.rgb").read_bytes()
        planes = [b"".join(rgb[y*1920:(y+1)*1920] for y in range(offset, 360, 4))
                  for offset in range(4)]
        diff = 0
        for c in range(3):
            cols = [plane[x+c::12] for plane in planes for x in (0, 3, 6, 9)]
            diff += sum(abs(a-sum(b)/16) for a, b in zip(source[c::3], zip(*cols)))
        diff /= len(source)
        report["frames"][i]["meanChannelError"] = round(diff, 2)
        if diff > 18:
            report["warnings"].append(f"回渲染第 {i+1} 页平均色差超过 18/255，请检查字体和错位。")
    report["previewVerified"] = True


def movie(path, work, report, slides, seconds):
    frames = report["frames"]
    playlist = work / "frames.txt"
    durations = [seconds or slides[f["page"]-1].get("duration") or 5 for f in frames]
    for s in durations:
        require(type(s) in (int, float) and .1 <= s <= 86400, "每帧停留时间应介于 0.1 秒和 24 小时之间")
    with playlist.open("w", encoding="ascii") as stream:
        for i, duration in enumerate(durations):
            stream.write(f"file '{i}.png'\nduration {duration}\n")
        stream.write(f"file '{len(frames)-1}.png'\n")
    run = subprocess.run(["ffmpeg", "-loglevel", "error", "-nostdin", "-f", "concat", "-safe", "1",
                          "-i", str(playlist), "-vf", "fps=24,pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                          "-t", str(sum(durations)), "-movflags", "+faststart", "-n", str(path)], capture_output=True)
    require(run.returncode == 0 and path.is_file(), "视频编码失败，请检查 ffmpeg 与 H.264 编码器。")
    probe = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                     "default=noprint_wrappers=1:nokey=1", str(path)])
    report["duration"] = float(probe)
    require(abs(float(probe) - sum(durations)) <= max(.2, .04*len(durations)), "视频时长不符")


def markdown(page):
    """只转录公开内容，跳过路径、内部证据、提示词与工作区字段。"""
    attrs = ("title", "lead", "value", "body", "percent", "unit", "alt", "headers", "columns",
             "rows", "cards", "items", "bars", "data", "series", "visual", "nodes", "steps",
             "code", "label", "text", "description", "caption", "meta", "annotation", "author",
             "fallback", "source", "spark", "range", "mul", "add")

    def content(value):
        if isinstance(value, dict):
            kind = value.get("type")
            for key in attrs + (("before", "after") if kind == "diff" else ()):
                if key in value:
                    if key == "items" and kind in ("gallery", "branch", "hotspots"):
                        for item in value[key]:
                            yield from content(item[0] if kind == "branch" else item[-1])
                    elif key == "code":
                        yield "".join("    " + line + "\n" for line in value[key].splitlines())
                    elif key == "percent":
                        yield f"{value[key]}%"
                    else:
                        yield from content(value[key])
        elif isinstance(value, list):
            for item in value:
                if isinstance(item, list):
                    yield " · ".join(content(item))
                else:
                    yield from content(item)
        elif isinstance(value, (str, int, float)):
            yield re.sub(r"([\\\[\]*_#\x60])", r"\\\1", html.escape(str(value), quote=False))

    return "\n\n".join(content(page))


def run(args, output, work, deck, report):
    opt = deck.get("export", {})
    require(isinstance(opt, dict), "export 应为对象")
    selected = pages(args.pages if args.pages is not None else opt.get("pages"), len(deck["slides"]))
    width = args.width if args.width is not None else opt.get("width", 1920)
    require(type(width) is int and 320 <= width <= 7680, "宽度应为 320–7680")
    seconds = args.seconds if args.seconds is not None else opt.get("seconds")
    require(seconds is None or (type(seconds) in (int, float) and math.isfinite(seconds) and seconds > 0),
            "秒数需要正数")
    steps = args.steps if args.steps is not None else opt.get("steps", False)
    notes = args.notes if args.notes is not None else opt.get("notes", False)
    require(type(steps) is bool and type(notes) is bool, "steps 与 notes 需要布尔值")
    require(not (args.format == "handout" and args.notes is False), "讲义模式会包含讲稿")
    notes = (args.format == "handout" or notes) and args.format not in ("png", "mp4")
    require(not args.embed_video or args.format in ("pptx", "editable"), "仅 PowerPoint 支持内嵌视频")
    report.update(notes=notes, pages=[n + 1 for n in selected], steps=steps, sources=args.sources,
                  embedVideo=args.embed_video)
    for page in deck["slides"]:
        require(isinstance(page, dict), "页面需要对象")
        if not notes:
            page.pop("notes", None)
        if not args.sources:
            page.pop("source", None)
    if args.format == "md":
        require(not steps, "Markdown 按页面组织，不支持逐步拆分，请使用 --no-steps")
        sections = ["# " + markdown({"title": deck["title"]})]
        for n in selected:
            page = deck["slides"][n]
            sections.append(f"## {n + 1}. " + markdown(page))
            if page.get("notes"):
                sections.append("### 讲稿\n\n" + markdown({"body": page["notes"]}))
            report["frames"].append({"page": n + 1})
        output.write_text("\n\n".join(sections) + "\n", encoding="utf-8")
        return
    # 不把总览对话框或连续阅读位置渲染到成品里。
    deck["navigation"] = {"view": "slide"}
    (work / "deck.html").write_text(build(deck, args.source.resolve().parent, audience=not notes), encoding="utf-8")
    settings = dict(report, output=str(output), slides=deck["slides"], font=deck.get("theme", {}).get("font"), width=width,
                    single=args.format == "png" and args.output.suffix.lower() == ".png")
    settings_path = work / "settings.json"
    settings_path.write_text(json.dumps(settings, ensure_ascii=False, allow_nan=False), encoding="utf-8")
    status = work / "status.json"
    try:
        process = subprocess.run(["node", str(HERE / "export.cjs"), str(settings_path)], capture_output=True, text=True)
    except FileNotFoundError as exc:
        raise ValueError("请安装 Node.js 22 或更新版本。") from exc
    if status.exists():
        report.update(json.loads(status.read_text(encoding="utf-8")))
    require(process.returncode == 0 and status.exists(), "导出失败。" + process.stderr.strip()[-800:])
    if args.format in ("handout", "pptx", "editable", "pdf"):
        readback(output, work, report)
    if args.format == "mp4":
        movie(output, work, report, deck["slides"], seconds)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", type=Path, help="演示内容 JSON")
    parser.add_argument("output", nargs="?", type=Path, help="新建的文件，批量 PNG 请使用新目录")
    parser.add_argument("--format", choices=TYPES, help="输出格式，默认按扩展名推断")
    parser.add_argument("--pages", help="指定页码，例如 1,3-5")
    parser.add_argument("--steps", action=argparse.BooleanOptionalAction, help="将分步单独成页")
    parser.add_argument("--notes", action=argparse.BooleanOptionalAction, help="明确要求包含讲稿")
    parser.add_argument("--sources", action=argparse.BooleanOptionalAction, default=True, help="包含页脚来源说明")
    parser.add_argument("--embed-video", action="store_true", help="在 PowerPoint 中内嵌 MP4 与封面")
    parser.add_argument("--width", type=int, help="图片宽度，例如 1920 或 3840")
    parser.add_argument("--seconds", type=float, help="静态视频中每帧的停留秒数")
    parser.add_argument("--strict", action="store_true", help="有警告时阻止交付")
    parser.add_argument("--doctor", action="store_true", help="列出导出环境能力")
    args = parser.parse_args()
    if args.doctor:
        print(json.dumps(tools(), ensure_ascii=False))
        return
    if not args.source or not args.output:
        parser.error("请指定输入和输出路径")
    suffix = args.output.suffix.lower()
    args.format = args.format or next((key for key, value in TYPES.items() if value == suffix), None)
    if not args.format or (suffix != TYPES[args.format] and not (args.format == "png" and not suffix)):
        parser.error("输出扩展名与格式不符，请为多页 PNG 提供没有扩展名的新目录")
    receipt = Path(str(args.output) + ".report.json")
    if os.path.lexists(receipt) or os.path.lexists(args.output):
        parser.error("输出或报告已存在，请更换名称")
    report = {"format": args.format, "warnings": [], "frames": [], "success": False}
    try:
        deck = normalize(json.loads(args.source.read_text(encoding="utf-8")))
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with receipt.open("x", encoding="utf-8") as record:
            try:
                with tempfile.TemporaryDirectory(dir=args.output.parent.resolve()) as temp:
                    work = Path(temp)
                    target = work / ("result" + TYPES[args.format])
                    run(args, target, work, deck, report)
                    if args.strict and report["warnings"]:
                        raise ValueError("严格模式检测到警告，请检查导出报告")
                    if target.is_dir():
                        args.output.mkdir()
                        for file in target.iterdir():
                            os.link(file, args.output / file.name)
                    else:
                        os.link(target, args.output)
                    report["success"] = True
            except Exception as exc:
                report["error"] = str(exc)
                raise
            finally:
                json.dump(report, record, ensure_ascii=False, indent=2)
    except (OSError, ValueError, TypeError, KeyError, BadZipFile, ET.ParseError, subprocess.SubprocessError) as exc:
        parser.error(f"{exc}　报告路径 {receipt}")
    print(f"已导出 {len(report['frames'])} 页到 {args.output}，警告 {len(report['warnings'])} 项。报告 {receipt}")


if __name__ == "__main__":
    main()
