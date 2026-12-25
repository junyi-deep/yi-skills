"""可组合的离线演示组件。输入文本统一转义，样式只接受受限的品牌字段。"""
import difflib
import math
import re
import tokenize
from html import escape
from io import StringIO
from keyword import iskeyword

REQUIRED = {
    "kpi": "value", "trend": "data", "table": "columns rows",
    "actions": "items", "diagram": "items", "timeline": "items", "tabs": "items",
    "quote": "body", "callout": "body", "formula": "body", "terminal": "body",
    "snippet": "code", "diff": "before after", "picture": "image alt",
    "device": "image alt", "gallery": "items", "hotspots": "image alt items",
    "comparison": "before after alt", "branch": "items", "simulation": "range mul unit",
}
OPTIONAL = {
    "kpi": "spark emphasis body", "trend": "unit annotation",
    "table": "highlight bar body", "actions": "highlight",
    "snippet": "lines", "quote": "author", "simulation": "add",
}

DARK = {"surface": "#202226", "background": "#131416", "ink": "#f4f4f6",
        "muted": "#c3c5cd", "line": "#45474d", "accent": "#ff8688"}


def check(valid, message):
    if not valid:
        raise ValueError(message)


def label(value):
    check(isinstance(value, str) and value.strip(), "组件文字不能为空")
    return escape(value)


def items(value, minimum, maximum):
    check(isinstance(value, list) and minimum <= len(value) <= maximum,
          f"组件数组需要 {minimum}–{maximum} 项")
    return value


def unsigned(value, limit=1e15):
    check(type(value) in (int, float) and 0 <= value <= limit and math.isfinite(value),
          f"数值必须介于 0 和 {limit} 之间")
    return value


def brand_style(theme):
    check(isinstance(theme, dict) and set(theme) <= {*DARK, "mode", "font"}, "无法识别的主题字段")
    mode = theme.get("mode", "light")
    check(mode in ("light", "dark"), "主题 mode 仅支持 light 或 dark")
    values = DARK.copy() if mode == "dark" else {}
    styles = []
    for name, value in theme.items():
        if name == "font":
            check(isinstance(value, str) and re.fullmatch(r"[\w -]{1,80}", value) and value.strip(),
                  "主题 font 需为单个字体名称")
            styles.append(f"--deck-font:'{value}'")
        elif name != "mode":
            check(isinstance(value, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", value),
                  f"主题 {name} 需为六位十六进制颜色")
            values[name] = value
    return ";".join(styles + [f"--deck-{name}:{value}" for name, value in values.items()])


def headline(page):
    title = label(page["title"])
    if "focus" not in page:
        return title
    label(page["focus"])
    before, word, after = page["title"].partition(page["focus"])
    check(word, "focus 必须是标题中的连续文字")
    return f'{escape(before)}<mark>{escape(word)}</mark>{escape(after)}'


def kpi(card):
    emphasis = card.get("emphasis", False)
    check(type(emphasis) is bool, "emphasis 必须是布尔值")
    accent = ' class="focus-value"' if emphasis else ""
    spark = ""
    if "spark" in card:
        series = [unsigned(value) for value in items(card["spark"], 2, 80)]
        low, high = min(series), max(series)
        points = [(3 + i * 110 / (len(series) - 1), 20 if low == high else 35 - (v-low)/(high-low)*30)
                  for i, v in enumerate(series)]
        line = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
        description = "、".join(map(str, series))
        spark = f'''<svg viewBox="0 0 116 40" role="img" aria-label="走势为 {description}">
          <polygon points="3,40 {line} 113,40" fill="currentColor" opacity=".09"/>
          <polyline points="{line}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="3"/>
          <circle cx="113" cy="{points[-1][1]}" r="3" fill="currentColor"/></svg>'''
    body = label(card["body"]) if "body" in card else ""
    return f'<strong{accent}>{label(card["value"])}</strong><div class="kpi-detail">{spark}{body}</div>'


def trend(card):
    series = [items(row, 2, 2) for row in items(card["data"], 2, 12)]
    unit = label(card["unit"]) if "unit" in card else ""
    maximum = max(unsigned(value) for _, value in series) or 1
    coords = [(70 + i * 720 / (len(series)-1), 185 - value/maximum*142)
              for i, (_, value) in enumerate(series)]
    line = " ".join(f"{x:.2f},{y:.2f}" for x, y in coords)
    grid = ""
    for i in range(5):
        y = 185 - i * 35.5
        grid += f'''<line x1="52" y1="{y}" x2="822" y2="{y}" stroke="var(--rule)" stroke-dasharray="6 4"/>
        <text x="40" y="{y+5}" text-anchor="end">{maximum*i/4:g}</text>'''
    labels = ""
    for (name, value), (x, y) in zip(series, coords):
        labels += f'''<circle cx="{x}" cy="{y}" r="6.8" fill="var(--blue)" stroke="white" stroke-width="2"/>
          <text x="{x}" y="{y-16}" class="trend-value">{value}{unit}</text>
          <text x="{x}" y="215">{label(name)}</text>'''
    note = f'<p class="tile-note">{label(card["annotation"])}</p>' if "annotation" in card else ""
    return f'''<svg class="trend-plot" viewBox="0 0 830 225" role="img" aria-label="{label(card["title"])}">
      {grid}<polygon points="70,185 {line} 790,185" fill="var(--blue)" opacity=".11"/>
      <polyline points="{line}" fill="none" stroke="var(--blue)" stroke-width="5" stroke-linejoin="round"/>
      {labels}</svg>{note}'''


def index_for(card, field, limit):
    n = card.get(field, 1)
    check(type(n) is int and 1 <= n <= limit, f"{field} 应为 1–{limit} 的整数")
    return n - 1 if field in card else None


def table(card):
    columns = items(card["columns"], 2, 10)
    count = len(columns)
    rows = [items(row, count, count) for row in items(card["rows"], 1, 16)]
    bar = index_for(card, "bar", count)
    highlight = index_for(card, "highlight", len(rows))
    if bar is not None:
        peak = max(unsigned(row[bar]) for row in rows) or 1
    heading = "".join(f'<th scope="col">{label(col)}</th>' for col in columns)
    output = []
    for index, row in enumerate(rows):
        cells = []
        for j, value in enumerate(row):
            if type(value) in (int, float):
                unsigned(abs(value))
                value = str(value)
            content = label(value)
            if j == bar:
                width = row[bar]/peak*100
                content = f'<div class="cell-bar"><i style="--amount:{width}%"></i>{content}</div>'
            cells.append(f'<td>{content}</td>')
        focus = ' class="focus-row"' if index == highlight else ""
        output.append(f'<tr{focus}>{"".join(cells)}</tr>')
    note = f'<p class="tile-note">{label(card["body"])}</p>' if "body" in card else ""
    return (f'<table><thead><tr>{heading}</tr></thead><tbody>{"".join(output)}</tbody></table>{note}')


def steps(card):
    kind = card["type"]
    pairs = [items(row, 2, 2) for row in items(card["items"], 2, 6)]
    highlight = index_for(card, "highlight", len(pairs))
    rows = []
    tabs = []
    for i, (name, desc) in enumerate(pairs):
        name, desc = label(name), label(desc)
        focus = ' class="focus-row"' if i == highlight else ""
        rows.append(f'<div{focus}><b>{name}</b><span>{desc}</span></div>')
        if kind == "tabs":
            tabs.append(f'<button type="button" data-panel="{i}" data-tip="查看{name}" '
                        f'aria-pressed="{str(i == 0).lower()}">{name}</button>')
    controls = f'<div class="switches">{"".join(tabs)}</div>' if tabs else ""
    return f'{controls}<div class="flow-items">{"".join(rows)}</div>'


def code_lines(card):
    # tokenize 只读取词法标记，不编译或执行输入。
    label(card["code"])
    lines = card["code"].splitlines()
    marks = items(card.get("lines", []), 0, len(lines))
    check(all(type(i) is int and 1 <= i <= len(lines) for i in marks), "高亮行号超出代码范围")
    tokens = [[] for _ in lines]
    try:
        for token in tokenize.generate_tokens(StringIO(card["code"]).readline):
            row, left = token.start
            end, right = token.end
            if row != end or not 1 <= row <= len(lines):
                continue
            if iskeyword(token.string):
                css = "keyword"
            elif token.type in (tokenize.STRING, tokenize.NUMBER, tokenize.COMMENT):
                css = "literal"
            else:
                continue
            tokens[row-1].append((left, right, css))
    except (IndentationError, tokenize.TokenError):
        pass
    output = []
    for i, line in enumerate(lines):
        content, pos = "", 0
        for left, right, css in tokens[i]:
            content += escape(line[pos:left]) + f'<span class="{css}">{escape(line[left:right])}</span>'
            pos = right
        focus = ' class="focus-row"' if i+1 in marks else ""
        output.append(f'<code{focus}><i>{i+1}</i>{content}{escape(line[pos:])}</code>')
    return f'<pre>{"".join(output)}</pre>'


def media(card, root):
    from build import photo
    kind = card["type"]
    if kind == "gallery":
        images = []
        for pair in items(card["items"], 2, 6):
            image, alt = items(pair, 2, 2)
            images.append(f'<figure>{photo(dict(image=image, alt=alt), root)}<figcaption>{label(alt)}</figcaption></figure>')
        return f'<div class="images">{"".join(images)}</div>'
    if kind == "comparison":
        label(card['alt'])
        before, after = [photo(dict(image=card[name], alt=caption + card["alt"]), root)
                         for name, caption in (("before", "对比前"), ("after", "对比后"))]
        return (f'<div class="compare">{before}{after}</div>'
                '<label class="scrub">对比前<input type="range" aria-label="调整前后图分界" value="50">对比后</label>')
    image = photo(card, root)
    if kind != "hotspots":
        return image
    markers, captions = [], []
    for i, point in enumerate(items(card["items"], 1, 8), 1):
        x, y, desc = items(point, 3, 3)
        markers.append(f'<button style="left:{unsigned(x,100)}%;top:{unsigned(y,100)}%" '
                       f'data-tip="{label(desc)}" aria-label="标注 {i}，{label(desc)}">{i}</button>')
        captions.append(f'<span data-marker="{i}">{i}. {label(desc)}</span>')
    return f'<div class="hotspot-frame">{image}{"".join(markers)}</div><p class="labels">{"　".join(captions)}</p>'


def card_content(card, root):
    kind = card["type"]
    if kind == "kpi":
        return kpi(card)
    if kind == "trend":
        return trend(card)
    if kind == "table":
        return table(card)
    if kind in ("actions", "diagram", "timeline", "tabs"):
        return steps(card)
    if kind == "quote":
        source = f'<cite>{label(card["author"])}</cite>' if "author" in card else ""
        return f'<blockquote>{label(card["body"])}{source}</blockquote>'
    if kind == "callout":
        return f'<p class="callout-text">{label(card["body"])}</p>'
    if kind == "formula":
        content = re.sub(r"([\^_])\{([^{}]+)\}", lambda m: "<sup>"+m[2]+"</sup>" if m[1]=="^"
                         else "<sub>"+m[2]+"</sub>", label(card["body"]))
        return f'<div class="equation">{content}</div>'
    if kind == "terminal":
        return f'<pre>{label(card["body"])}</pre>'
    if kind == "snippet":
        return code_lines(card)
    if kind == "diff":
        label(card["before"])
        label(card["after"])
        changes = difflib.unified_diff(card["before"].splitlines(), card["after"].splitlines(), lineterm="")
        lines = [f'<code class="{"deletion" if s.startswith("-") else "addition" if s.startswith("+") else ""}">{escape(s)}</code>'
                 for s in list(changes)[2:] if not s.startswith("@@")]
        return '<pre>' + ("".join(lines) or "没有变化") + '</pre>'
    if kind == "branch":
        buttons = []
        for i, pair in enumerate(items(card["items"], 2, 8), 1):
            title, target = items(pair, 2, 2)
            name = label(title)
            buttons.append(f'<button data-target-page="{label(target)}" data-tip="跳转到{name}">{name}</button>')
        return f'<div class="branches">{"".join(buttons)}</div>'
    if kind == "simulation":
        low, high, value = items(card["range"], 3, 3)
        check(all(type(v) is int for v in (low, high, value)) and
              -10**9 <= low <= value <= high <= 10**9 and low < high, "range 应为有序的整数区间与区间内初值")
        mul, add = card["mul"], card.get("add", 0)
        check(all(type(v) in (int, float) and -1e9 <= v <= 1e9 for v in (mul, add)), "系数或常量超出范围")
        unit = label(card["unit"])
        return (f'<output>{value} → {value*mul+add:.10g}{unit}</output>'
                f'<label class="scrub">{low}<input type="range" min="{low}" max="{high}" value="{value}" '
                f'data-mul="{mul}" data-add="{add}" data-unit="{unit}" aria-label="{label(card["title"])}">{high}</label>')
    return media(card, root)
