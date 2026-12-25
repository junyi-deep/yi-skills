"""将一份演示内容编译成单个离线 HTML 文件。"""
import argparse
import base64
from html import escape
import json
import math
import re
import subprocess
from xml.etree import ElementTree
from pathlib import Path

import components
from model import fields, normalize, require

ASSETS = Path(__file__).resolve().parents[1] / "assets"


def text(value):
    require(isinstance(value, str) and value.strip(), "文字不能为空")
    return escape(value)


def sequence(value, low, high, name):
    require(isinstance(value, list) and low <= len(value) <= high, f"{name} 应有 {low}–{high} 项")
    return value


def number(value, high=1e15):
    require(type(value) in (int, float) and 0 <= value <= high and math.isfinite(value),
            f"数据必须介于 0 和 {high} 之间")
    return value


# 同名类别跨页沿用同一色。只允许预定义名称进入样式。
PALETTE = ("blue", "teal", "amber", "violet", "rose", "cyan")


def chart_color(colors, label):
    text(label)
    if label not in colors:
        unused = (color for color in PALETTE if color not in colors.values())
        colors[label] = next(unused, PALETTE[len(colors) % len(PALETTE)])
    return f'var(--{colors[label]})'


def chart(card, kind, colors):
    if kind == "ring":
        value = number(card["percent"], 100)
        color = chart_color(colors, card.get("category", card["title"]))
        return f'''<div class="ratio" style="--ink:{color}"><div>
          <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="53"/>
          <circle class="arc" cx="60" cy="60" r="53" pathLength="100"
            stroke-dasharray="100" stroke-dashoffset="{100-value}" transform="rotate(-90 60 60)"/>
          </svg><b>{value}%</b></div><p>{text(card["body"])}</p></div>'''
    if kind == "bars":
        pairs = sequence(card["bars"], 2, 6, "条形图")
        for pair in pairs:
            sequence(pair, 2, 2, "名称和值")
            number(pair[1])
        maximum = max(value for _, value in pairs) or 1
        rows = "".join(f'<div><span>{text(label)}</span><i><em style="--ink:{chart_color(colors, label)};width:{value / maximum * 100}%"></em></i>'
                       f'<b>{value}{escape(card.get("unit", ""))}</b></div>' for label, value in pairs)
        return f'<div class="bar-chart">{rows}</div>'
    if kind == "list":
        lines = sequence(card["items"], 2, 6, "列表")
        return '<ul>' + ''.join(f'<li>{text(item)}</li>' for item in lines) + '</ul>'
    if kind == "code":
        return f'<pre><code>{text(card["code"])}</code></pre>'
    metric = f'<strong>{text(card["value"])}</strong>' if kind == "metric" else ""
    return metric + (f'<p>{text(card["body"])}</p>' if "body" in card else "")


SCENES = {"particle-flow", "network-growth", "architecture-build", "data-compression",
          "request-routing", "agent-orchestration", "timeline-reveal", "code-execution",
          "token-stream", "comparison-morph"}
INTENTS = {"趋势": "line", "累计趋势": "area", "分组比较": "grouped", "构成": "stacked",
           "增减贡献": "waterfall", "流向": "sankey", "关系": "network", "热度": "heatmap",
           "相关性": "scatter", "占比": "pie", "前后对比": "dumbbell", "排期": "gantt",
           "流程": "process", "时间线": "timeline", "层级": "hierarchy", "循环": "cycle",
           "方案对比": "comparison", "路线": "roadmap", "矩阵": "matrix",
           "转化": "funnel", "面积占比": "treemap", "三维指标": "bubble", "金字塔": "pyramid"}


def visual(spec, colors, queue, page):
    fields(spec, "data alt", "kind intent unit series axes root")
    kind = spec.get("kind")
    if not kind:
        intent = spec.get("intent")
        require(isinstance(intent, str) and intent in INTENTS, "请提供图形 kind 或支持的 intent")
        kind = INTENTS[intent]
    require(isinstance(kind, str) and kind, "请提供图形 kind 或支持的 intent")
    data = sequence(spec["data"], 1, 500, "图形数据")
    require(all(isinstance(row, list) and row for row in data), "图形数据需要非空行")
    for key in ("unit", "root"):
        if key in spec:
            text(spec[key])
    for key in ("series", "axes"):
        if key in spec:
            for name in sequence(spec[key], 1, 6, key):
                text(name)
    categories = spec.get("series", [row[0] for row in data])
    if kind in {"network", "sankey"}:
        labels = [value for row in data for value in row[:2]]
        for label in labels:
            text(label)
        categories = list(dict.fromkeys(labels))
    palette = []
    for name in categories:
        if isinstance(name, str):
            chart_color(colors, name)
            palette.append(colors[name])
    palette.extend(color for color in PALETTE if color not in palette)
    position = len(queue)
    queue.append({**spec, "kind": kind, "page": page, "unit": spec.get("unit", ""), "palette": palette})
    payload = escape(json.dumps({**spec, "kind": kind, "palette": palette}, ensure_ascii=False, allow_nan=False))
    return f'<img data-visual="{payload}" class="plot" data-kind="{text(kind)}" src="plot:{position}" alt="{text(spec["alt"])}">'


def render_visuals(html, queue, css):
    if not queue:
        return html
    colors = dict(re.findall(r"--(\w+): (#[\da-fA-F]{6});", css))
    for spec in queue:
        spec["palette"] = [colors[name] for name in spec["palette"]]
    try:
        result = subprocess.run(["node", str(ASSETS.parent / "scripts/visuals.cjs")],
                                input=json.dumps(queue, ensure_ascii=False, allow_nan=False),
                                capture_output=True, encoding="utf-8", timeout=120)
    except (OSError, subprocess.TimeoutExpired) as error:
        raise ValueError("高级图形需要 Node.js 22+，请检查图形引擎。"+str(error)) from error
    require(result.returncode == 0, "请检查图形数据和引擎安装。"+result.stderr.strip())
    plots = json.loads(result.stdout)
    require(len(plots) == len(queue), "图形数量不符")
    for spec, plot in zip(queue, plots):
        try:
            ElementTree.fromstring(base64.b64decode(plot))
        except ElementTree.ParseError as error:
            raise ValueError(f'第 {spec["page"]} 页 SVG 生成失败：{error}') from error
    return re.sub(r'src="plot:(\d+)"', lambda m: 'src="data:image/svg+xml;base64,' + plots[int(m[1])] + '"', html)


def scene(page):
    require(isinstance(page["scene"], str) and page["scene"] in SCENES, "未知动画场景")
    nodes = sequence(page["nodes"], 2, 8, "节点")
    steps = sequence(page.get("steps", [page["title"]]), 1, 12, "讲解步骤")
    motion = page.get("motion", {})
    fields(motion, "", "duration trigger preset")
    duration = motion.get("duration", 1800)
    require(type(duration) is int and 200 <= duration <= 15000, "动画时长应为 200–15000 毫秒")
    trigger = motion.get("trigger", "step")
    preset = motion.get("preset", "flow")
    require(trigger in ("step", "page") and preset in ("flow", "pulse", "draw"), "请检查触发时机或动效预设")
    labels = "".join(f'<li>{text(name)}</li>' for name in nodes)
    cues = "".join(f'<li>{text(name)}</li>' for name in steps)
    return (f'<div class="scene-board" data-scene="{page["scene"]}" data-duration="{duration}" '
            f'data-preset="{preset}" data-trigger="{trigger}"><canvas aria-hidden="true"></canvas>'
            f'<ol class="nodes">{labels}</ol></div><ol class="cues" aria-live="polite">{cues}</ol>')


def grid(rows, colors, queue, page, root):
    steps, keys, output = set(), set(), []
    heights = []
    for row in sequence(rows, 1, 4, "行"):
        fields(row, "cards", "height")
        heights.append(track(row.get("height", 1)))
        cards = sequence(row["cards"], 1, 5, "每行卡片")
        columns = []
        content = []
        for card in cards:
            require(isinstance(card, dict), "卡片需要对象")
            kind = card.get("type", "text")
            options = {"metric": "value", "text": "body", "list": "items",
                       "bars": "bars", "ring": "percent body", "code": "code", "visual": "visual"}
            options.update(components.REQUIRED)
            require(isinstance(kind, str) and kind in options, "不支持的卡片类型")
            fields(card, "title " + options[kind], "type width key step meta " + components.OPTIONAL.get(kind, "") + " " +
                   {"metric": "body", "bars": "unit", "ring": "category"}.get(kind, ""))
            columns.append(track(card.get("width", 1)))
            step = card.get("step", 0)
            require(type(step) is int and 0 <= step <= 19, "step 应为 0–19 的整数")
            steps.add(step)
            key = ""
            if "key" in card:
                token = text(card["key"])
                require(token not in keys, "同一页的 key 必须唯一")
                keys.add(token)
                key = f' data-key="{token}"'
            if "unit" in card:
                text(card["unit"])
            title = text(card["title"])
            meta = f'<small>{text(card["meta"])}</small>' if "meta" in card else ""
            if kind == "visual":
                body = visual(card["visual"], colors, queue, page)
            elif kind in components.REQUIRED:
                body = components.card_content(card, root)
            else:
                body = chart(card, kind, colors)
            content.append(f'<article class="tile {kind}" data-step="{step}"{key}>'
                           f'<h2>{title}{meta}</h2>{body}'
                           f'<button class="expand" aria-label="放大：{title}"></button></article>')
        row_class = "row kpi-row" if all(item.get("type") == "kpi" for item in cards) else "row"
        output.append(f'<div class="{row_class}" style="grid-template-columns:{" ".join(columns)}">{"".join(content)}</div>')
    require(steps == set(range(max(steps) + 1)),
            "step 从 0 起连续编号，首屏至少一张卡片")
    return f'<div class="grid" style="grid-template-rows:{" ".join(heights)}">{"".join(output)}</div>'


def track(size):
    require(number(size, 6) >= 0.5, "行列比例至少为 0.5")
    return f'minmax(0,{size}fr)'


def photo(page, root):
    text(page["image"])
    path = (root / page["image"]).resolve()
    require(root in path.parents, "图片必须在输入文件所在目录内")
    mime = {".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png", ".webp": "webp"}.get(path.suffix.lower())
    require(mime and path.is_file(), "请提供本地 PNG、JPEG 或 WebP 图片")
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f'<img src="data:image/{mime};base64,{data}" alt="{text(page["alt"])}">'


def slide(page, style, root, index, total, colors, queue, chapters):
    require(isinstance(page, dict), "页面需要对象")
    layout = page.get("layout", "board" if style != "keynote" else "statement")
    layouts = {
        "cover": "", "statement": "", "number": "value", "image": "image alt",
        "sequence": "items", "recap": "rows"}
    if style != "keynote":
        layouts["board"] = "rows"
    layouts.update(visual="visual", scene="scene nodes", video="video image alt")
    require(isinstance(layout, str) and layout in layouts, f"{style} 不支持该版式")
    fields(page, "title lead " + layouts[layout], "layout notes source id duration chapter focus transition evidence fallback" + (" motion steps" if layout == "scene" else ""))
    title, lead = components.headline(page), text(page["lead"])
    body = ""
    if layout == "scene":
        body = scene(page)
    elif layout == "visual":
        body = visual(page["visual"], colors, queue, index)
    elif layout == "video":
        text(page["video"])
        path = (root / page["video"]).resolve()
        require(root in path.parents and path.is_file() and path.suffix.lower() in (".mp4", ".webm"),
                "视频仅支持输入目录内的 MP4 或 WebM")
        encoded = base64.b64encode(path.read_bytes()).decode("ascii")
        body = (f'<div class="clip">{photo(page, root)}<video controls playsinline preload="metadata" '
                f'aria-label="{text(page["alt"])}" src="data:video/{path.suffix[1:].lower()};base64,{encoded}"></video>'
                '<p role="alert" hidden>此浏览器无法解码视频，已显示静态画面。</p></div>')
    elif layout == "cover":
        body = '<canvas aria-hidden="true"></canvas>'
    elif layout == "number":
        body = f'<strong class="hero-value">{text(page["value"])}</strong>'
    elif layout == "image":
        require(isinstance(page["image"], str), "图片路径应为字符串")
        body = photo(page, root)
    elif layout in ("board", "recap"):
        body = grid(page["rows"], colors, queue, index, root)
    elif layout == "sequence":
        items = sequence(page["items"], 2, 4, "流程")
        body = grid([{"cards": items}], colors, queue, index, root)
    notes = text(page["notes"]) if "notes" in page else ""
    source = text(page["source"]) if "source" in page else ""
    chapter = escape(chapters.get(page.get("chapter"), ""))
    uid = page["id"]
    if "fallback" in page:
        body += f'<div class="static-summary">{text(page["fallback"])}</div>'
    return f'''<section id="slide-{uid}" data-id="{uid}" class="{layout}" data-chapter="{chapter}"
      data-duration="{page.get('duration', 0)}" data-transition="{page.get('transition', 'auto')}" aria-label="第 {index} 页，共 {total} 页" hidden>
      <header><h1>{title}</h1><p>{lead}</p></header>{body}
      <footer><span>{source}</span><span>{index:02d} / {total:02d}</span></footer>
      <template>{notes}</template></section>'''


def build(data, root, audience=None):
    if audience is None:
        audience = isinstance(data, dict) and "schemaVersion" in data
    require(isinstance(data, dict), "演示稿需要对象")
    colors = data.get("colors", {})
    require(isinstance(colors, dict), "colors 应为类别与颜色的映射")
    for label, color in colors.items():
        text(label)
        require(color in PALETTE, f"图表颜色仅支持 {', '.join(PALETTE)}")
    colors = colors.copy()
    data = normalize(data)
    chapters = {c["id"]: c["title"] for c in data.get("chapters", [])}
    if audience:
        for page in data["slides"]:
            page.pop("notes", None)
    theme = components.brand_style(data.get("theme", {}))
    style = data["style"]
    density = data.get("density", "dense" if style == "insight" else "comfortable")
    motion = data.get("motion", "smooth")
    view = data.get("navigation", {}).get("view", "slide")
    duration = data.get("presenter", {}).get("duration", 0)
    slides = sequence(data["slides"], 1, 200, "演示稿")
    ids = {slide["id"] for slide in slides}
    pages, queue = [], []
    for i, page in enumerate(slides, 1):
        try:
            pages.append(slide(page, style, root, i, len(slides), colors, queue, chapters))
            groups = page.get("rows", []) + [{"cards": page.get("items", [])}]
            for row in groups:
                for card in row["cards"]:
                    if card.get("type") == "branch":
                        for _, target in card["items"]:
                            require(target in ids, f"分支目标不存在 {target}")
        except (OSError, ValueError) as error:
            raise ValueError(f"第 {i} 页：{error}") from error
    css = (ASSETS / "deck.css").read_text(encoding="utf-8")
    css += "\n" + (ASSETS / "player.css").read_text(encoding="utf-8")
    script = (ASSETS / "player.js").read_text(encoding="utf-8")
    if any(page.get("layout") == "scene" for page in slides):
        script += "\n" + (ASSETS / "scenes.js").read_text(encoding="utf-8")
    for module in ("presenter.js", "components.js", "download.js"):
        script += "\n;\n" + (ASSETS / module).read_text(encoding="utf-8")
    content = render_visuals("".join(pages), queue, css)
    return f'''<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; media-src data:">
<title>{text(data["title"])}</title><style>{css}</style></head>
<body class="{style}" data-density="{density}" data-motion="{motion}" data-view="{view}"
  data-duration="{duration}" style="{escape(theme)}">
<main>{content}</main>
<nav aria-label="演示控制">
<button id="previous" aria-label="后退" data-tip="后退（←）">←</button>
<span id="position" aria-live="polite"></span>
<button id="next" aria-label="前进" data-tip="前进（→ 或空格）">→</button>
<button id="replay" data-tip="重新演示本页（R）">重播</button>
<button id="motion" data-tip="切换动效（M）">动效</button>
<button id="notes" data-tip="查看讲稿（N）">讲稿</button>
<button id="full" data-tip="切换全屏（F）">全屏</button>
</nav>
<dialog aria-label="演示详情"><button id="close" aria-label="关闭" data-tip="关闭（Esc）">×</button><div id="detail"></div></dialog>
<script>{script}</script></body></html>'''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--recommend", metavar="表达目标", help="按表达目标推荐图形")
    parser.add_argument("source", type=Path, nargs="?", help="演示内容 JSON")
    parser.add_argument("output", type=Path, nargs="?", help="新建的 HTML 文件")
    target = parser.add_mutually_exclusive_group()
    target.add_argument("--audience", dest="audience", action="store_true", default=None, help="移除所有讲稿")
    target.add_argument("--presenter", dest="audience", action="store_false", help="保留讲稿，仅用于可信设备")
    args = parser.parse_args()
    if args.recommend:
        words = re.findall("|".join(sorted(INTENTS, key=len, reverse=True)), args.recommend)
        print(json.dumps({key: INTENTS[key] for key in words} or INTENTS, ensure_ascii=False))
        return
    if not args.source or not args.output:
        parser.error("请指定演示内容 JSON 和输出文件")
    try:
        require(args.output.suffix.lower() == ".html", "输出扩展名必须为 .html")
        data = json.loads(args.source.read_text(encoding="utf-8"))
        html = build(data, args.source.resolve().parent, args.audience)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open("x", encoding="utf-8") as stream:
            stream.write(html)
    except FileExistsError:
        parser.error("输出已存在，请更换文件名")
    except (ValueError, OSError, TypeError, KeyError) as error:
        parser.error(str(error))
    print(f'已生成 {args.output}，共 {len(data["slides"])} 页。')


if __name__ == "__main__":
    main()
