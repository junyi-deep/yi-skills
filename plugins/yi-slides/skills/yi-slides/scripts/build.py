"""将一份演示内容编译成单个离线 HTML 文件。"""
import argparse
import base64
from html import escape
import json
import math
from pathlib import Path

ASSETS = Path(__file__).resolve().parents[1] / "assets"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def fields(obj, required, optional=""):
    require(isinstance(obj, dict), "需要一个对象")
    missing = set(required.split()) - obj.keys()
    extra = obj.keys() - set((required + " " + optional).split())
    require(not missing, f"缺少字段 {sorted(missing)}")
    require(not extra, f"未知字段 {sorted(extra)}")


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


def grid(rows, colors):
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
                       "bars": "bars", "ring": "percent body", "code": "code"}
            require(isinstance(kind, str) and kind in options, "不支持的卡片类型")
            fields(card, "title " + options[kind], "type width key step " +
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
            content.append(f'<article class="tile {kind}" data-step="{step}"{key}>'
                           f'<h2>{title}</h2>{chart(card, kind, colors)}'
                           f'<button class="expand" aria-label="放大：{title}"></button></article>')
        output.append(f'<div class="row" style="grid-template-columns:{" ".join(columns)}">{"".join(content)}</div>')
    require(steps == set(range(max(steps) + 1)),
            "step 从 0 起连续编号，首屏至少一张卡片")
    return f'<div class="grid" style="grid-template-rows:{" ".join(heights)}">{"".join(output)}</div>'


def track(size):
    require(number(size, 6) >= 0.5, "行列比例至少为 0.5")
    return f'minmax(0,{size}fr)'


def photo(page, root):
    path = (root / page["image"]).resolve()
    require(root in path.parents, "图片必须在输入文件所在目录内")
    mime = {".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png", ".webp": "webp"}.get(path.suffix.lower())
    require(mime and path.is_file(), "请提供本地 PNG、JPEG 或 WebP 图片")
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f'<img src="data:image/{mime};base64,{data}" alt="{text(page["alt"])}">'


def slide(page, style, root, index, total, colors):
    require(isinstance(page, dict), "页面需要对象")
    layout = page.get("layout", "board" if style == "insight" else "statement")
    layouts = {"board": "rows"} if style == "insight" else {
        "cover": "", "statement": "", "number": "value", "image": "image alt",
        "sequence": "items", "recap": "rows"}
    require(isinstance(layout, str) and layout in layouts, f"{style} 不支持该版式")
    fields(page, "title lead " + layouts[layout], "layout notes source")
    title, lead = text(page["title"]), text(page["lead"])
    body = ""
    if layout == "cover":
        body = '<canvas aria-hidden="true"></canvas>'
    elif layout == "number":
        body = f'<strong class="hero-value">{text(page["value"])}</strong>'
    elif layout == "image":
        require(isinstance(page["image"], str), "图片路径应为字符串")
        body = photo(page, root)
    elif layout in ("board", "recap"):
        body = grid(page["rows"], colors)
    elif layout == "sequence":
        items = sequence(page["items"], 2, 4, "流程")
        body = grid([{"cards": items}], colors)
    notes = text(page["notes"]) if "notes" in page else ""
    source = text(page["source"]) if "source" in page else ""
    return f'''<section class="{layout}" aria-label="第 {index} 页，共 {total} 页" hidden>
      <header><h1>{title}</h1><p>{lead}</p></header>{body}
      <footer><span>{source}</span><span>{index:02d} / {total:02d}</span></footer>
      <template>{notes}</template></section>'''


def build(data, root):
    fields(data, "title style slides", "colors")
    colors = data.get("colors", {})
    require(isinstance(colors, dict), "colors 应为类别与颜色的映射")
    for label, color in colors.items():
        text(label)
        require(color in PALETTE, f"图表颜色仅支持 {', '.join(PALETTE)}")
    colors = colors.copy()
    style = data["style"]
    require(style in ("keynote", "insight"), "style 仅支持 keynote 或 insight")
    slides = sequence(data["slides"], 1, 200, "演示稿")
    pages = []
    for i, page in enumerate(slides, 1):
        try:
            pages.append(slide(page, style, root, i, len(slides), colors))
        except (OSError, ValueError) as error:
            raise ValueError(f"第 {i} 页：{error}") from error
    css = (ASSETS / "deck.css").read_text(encoding="utf-8")
    script = (ASSETS / "player.js").read_text(encoding="utf-8")
    return f'''<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>{text(data["title"])}</title><style>{css}</style></head>
<body class="{style}">
<main>{"".join(pages)}</main>
<nav aria-label="演示控制">
<button id="previous" aria-label="后退" title="后退（←）">←</button>
<span id="position" aria-live="polite"></span>
<button id="next" aria-label="前进" title="前进（→ 或空格）">→</button>
<button id="replay" title="重新演示本页（R）">重播</button>
<button id="motion" title="切换动效（M）">动效</button>
<button id="notes" title="查看讲稿（N）">讲稿</button>
<button id="full" title="切换全屏（F）">全屏</button>
</nav>
<dialog aria-label="演示详情"><button id="close" aria-label="关闭">×</button><div id="detail"></div></dialog>
<script>{script}</script></body></html>'''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="演示内容 JSON")
    parser.add_argument("output", type=Path, help="新建的 HTML 文件")
    args = parser.parse_args()
    try:
        require(args.output.suffix.lower() == ".html", "输出扩展名必须为 .html")
        data = json.loads(args.source.read_text(encoding="utf-8"))
        html = build(data, args.source.resolve().parent)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open("x", encoding="utf-8") as stream:
            stream.write(html)
    except FileExistsError:
        parser.error("输出已存在，请更换文件名")
    except (ValueError, OSError) as error:
        parser.error(str(error))
    print(f'已生成 {args.output}，共 {len(data["slides"])} 页。')


if __name__ == "__main__":
    main()
