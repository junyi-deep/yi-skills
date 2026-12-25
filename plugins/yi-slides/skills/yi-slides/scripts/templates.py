"""检索、预览、实例化演示模板。样例仅供选型，正式稿必须替换示例事实。"""
import argparse
import json
from pathlib import Path
from copy import deepcopy

from build import build
from model import normalize, require
from revise import read, write

ROOT = Path(__file__).resolve().parents[1]
INDEX = read(ROOT / "templates/index.json")
EXAMPLE = "仅供选型 · 所有数字为模拟数据"
PAIRS = [["基线", "确认同一批样本"], ["验证", "记录每项测试结果"], ["复核", "抽查未通过的任务"]]
DEMO = {
    "text": {"body": "使用同一批任务比较两种方案，记录每次执行的结果。"},
    "kpi": {"value": "32K", "spark": [128, 104, 68, 32], "body": "基线 128K"},
    "list": {"items": ["确定测试集", "逐项核实结果", "保留失败样本"]},
    "trend": {"data": [["基线", 128], ["裁剪", 104], ["合并", 68], ["定稿", 32]], "unit": "K"},
    "table": {"columns": ["方案", "用量", "通过率"], "rows": [["原始", "128K", "97%"], ["精简", "32K", "96.6%"]], "highlight": 2},
    "ring": {"percent": 75, "body": "原始 128K，节省 96K。"},
    "bars": {"bars": [["工具输出", 72], ["历史对话", 16], ["代码", 6], ["指令", 2]], "unit": "K"},
    "quote": {"body": "我想知道每个结论对应哪一次测试。", "author": "示例访谈"},
    "callout": {"body": "缺少符号定义时，跨文件修改可能遗漏依赖关系。"},
    "snippet": {"code": "def saved(before, after):\n    return before - after", "lines": [2]},
    "diff": {"before": "limit = 128", "after": "limit = 32"},
    "formula": {"body": "r = (V_{0} − V_{1}) / V_{0}"},
    "terminal": {"body": "$ python3 verify.py\n通过 483 / 500 项"},
    **{kind: {"items": PAIRS} for kind in ("diagram", "timeline", "tabs", "actions")}
}


def layout(record):
    uid, name, kind, *slots = record
    page = {"id": uid, "title": name, "lead": "　 /　 ".join(slots), "source": EXAMPLE}
    if kind == "insight-a":
        return dict(read(ROOT / "examples/insight-a.json")["slides"][0], id=uid)
    if kind in ("number", "cover", "statement"):
        page["layout"] = kind
        if kind == "number":
            page["value"] = "75%"
    elif kind == "scene":
        page.update(layout="scene", scene={"agents": "agent-orchestration", "growth": "network-growth"}.get(uid, "request-routing"),
                    nodes=slots, steps=slots)
    elif kind == "sequence":
        page.update(layout=kind, items=[dict(DEMO["text"], title=name) for name in slots])
    else:
        cards = []
        for i, slot in enumerate(slots):
            variant = kind if kind in DEMO and (not i or kind in ("list", "kpi")) else "text"
            card = dict(DEMO[variant], title=slot, type=variant)
            if i == 0 and len(slots) == 2 and variant != "text":
                card["width"] = 1.9
            if variant == "kpi":
                card = read(ROOT / "examples/insight-a.json")["slides"][0]["rows"][0]["cards"][i]
            cards.append(card)
        page.update(layout="recap" if kind == "recap" else "board", rows=[{"cards": cards}])
    return page


def outline(record, minutes):
    key, name, style, flow, sources = record
    roles = flow.split("|")
    total = minutes * 60
    weight = [1] + [2] * (len(roles)-2) + [1]
    slides = []
    for i, role in enumerate(roles):
        duration = max(1, int(total * .85 * weight[i] / sum(weight)))
        page = {"id": f"{key}-{i+1}", "title": role, "lead": "待填写本页主张",
                "source": "规划稿 · 待核实", "duration": duration}
        if style == "keynote":
            page["layout"] = "cover" if not i else "statement"
        else:
            page["rows"] = [{"cards": [{"title": "待核实的证据", "body": sources},
                                       {"title": "听众需要作出的判断", "body": "待填写依据与限制"}]}]
        slides.append(page)
    return normalize({"title": name, "style": style, "presenter": {"duration": total}, "slides": slides})


def skeleton(deck):
    """提取版式与品牌，禁止将示例的正文、素材、证据、备注带入新项目。"""
    out = {k: deepcopy(deck[k]) for k in ("style", "theme", "motion", "density") if k in deck}
    out.update(schemaVersion=1, title="待填写主题", slides=[])
    for i, page in enumerate(deck["slides"], 1):
        kind = page.get("layout", "statement" if deck["style"] == "keynote" else "board")
        item = {"id": f"page-{i}", "title": "待填写结论", "lead": "待填写解读", "layout": kind}
        for k in ("duration", "transition"):
            if k in page:
                item[k] = page[k]
        def slot(card):
            t = card.get("type", "text")
            # 只有白名单中的结构字段和受控示例可以进入模板。
            new = {"title": "待填写" + (f"（{t}）" if t != "text" else ""),
                   **{k: card[k] for k in ("step", "width") if k in card}}
            if t in DEMO:
                new.update(type=t, **DEMO[t])
            else:
                new.update(body="请插入已获授权的本地素材或图形")
            return new
        if kind in ("board", "recap"):
            item["rows"] = [{"height": row.get("height", 1), "cards": [slot(c) for c in row["cards"]]} for row in page["rows"]]
        elif kind == "sequence":
            item["items"] = [slot(c) for c in page["items"]]
        elif kind == "number":
            item["value"] = "待填"
        elif kind == "scene":
            item.update(scene=page["scene"], nodes=[f"节点 {j+1}" for j in range(len(page["nodes"]))])
        elif kind in ("image", "video", "visual"):
            item.update(layout="statement", lead="请重新选择 " + kind + " 素材")
        item["source"] = EXAMPLE
        out["slides"].append(item)
    return out


def preview(deck, style):
    deck = deepcopy(deck)
    if style:
        deck["style"] = style
    for p in deck["slides"]:
        kind = p.get("layout")
        if not kind:
            kind = "board" if "rows" in p else "statement"
        if deck["style"] == "keynote" and kind == "board":
            kind = "recap"
        p["layout"] = kind
    return deck


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--list", action="store_true", help="列出全部模板")
    mode.add_argument("--find", help="按场景、组件或用途检索")
    mode.add_argument("--create", help="由场景或页面模板 ID 生成待填写草稿")
    mode.add_argument("--gallery", action="store_true", help="生成可离线浏览的全部版式样稿")
    mode.add_argument("--preview", type=Path, help="使用现有内容预览指定风格")
    mode.add_argument("--save", type=Path, help="从确认稿提取脱敏版式与主题")
    mode.add_argument("--brand", type=Path, help="只提取品牌主题")
    parser.add_argument("-o", "--output", type=Path, help="新建的 JSON 或 HTML")
    parser.add_argument("--style", choices=INDEX["styles"], help="指定样稿风格")
    parser.add_argument("--minutes", type=int, default=20, help="演讲总分钟数，预留约 15%% 答疑")
    args = parser.parse_args()
    try:
        scenarios = {r[0]: r for r in INDEX["scenarios"]}
        layouts = {r[0]: r for r in INDEX["layouts"]}
        if args.list or args.find:
            for row in [*scenarios.values(), *layouts.values()]:
                if not args.find or args.find.lower() in " ".join(row).lower():
                    print("  ".join(row))
            return
        html = args.gallery or args.preview
        require(args.output and args.output.suffix.lower() == (".html" if html else ".json"), "请以 -o 指定正确的输出格式")
        base = args.output.resolve().parent
        if args.create:
            require(1 <= args.minutes <= 1440, "时长应为 1–1440 分钟")
            if args.create in scenarios:
                data = outline(scenarios[args.create], args.minutes)
            else:
                require(args.create in layouts, "没有匹配的模板，请先 --list")
                data = {"schemaVersion": 1, "title": layouts[args.create][1], "style": "insight",
                        "slides": [layout(layouts[args.create])]}
        elif args.gallery:
            data = {"schemaVersion": 1, "title": "演示版式选型", "style": "insight",
                    "navigation": {"view": "overview"}, "slides": [layout(row) for row in layouts.values()]}
        else:
            source = args.preview or args.save or args.brand
            base = source.resolve().parent
            data = normalize(read(source))
            if args.save or args.brand:
                build(data, base, audience=True)
                data = skeleton(data) if args.save else data.get("theme", {})
        if not args.brand:
            data = preview(data, args.style)
            markup = build(data, base, audience=True)
        if html:
            with args.output.open("x", encoding="utf-8") as out:
                out.write(markup)
        else:
            write(args.output, data)
        print(f"已生成 {args.output}")
    except (ValueError, OSError, TypeError, KeyError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
