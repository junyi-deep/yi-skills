"""按稳定 ID 管理修订，不覆盖原稿。相对素材保持在原工作目录。"""
import argparse
from copy import deepcopy
import json
from pathlib import Path

from model import normalize, fields, require


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(path, data):
    encoded = json.dumps(data, ensure_ascii=False, allow_nan=False, indent=2)
    with path.open("x", encoding="utf-8") as out:
        out.write(encoded + "\n")


def compare(old, new):
    def by_id(deck):
        return {page["id"]: page for page in deck["slides"]}
    a, b = by_id(old), by_id(new)
    def changes(x, y):
        return sorted(k for k in x.keys() | y.keys() if x.get(k) != y.get(k))
    return {"全局": [f for f in changes(old, new) if f != "slides"],
            "新增": [k for k in b if k not in a], "移除": [k for k in a if k not in b],
            "顺序变动": [k for k in a if k in b] != [k for k in b if k in a],
            "修改": {k: changes(a[k], page) for k, page in b.items() if k in a and a[k] != page}}


def replace_pages(deck, patch):
    fields(patch, "slides")
    require(isinstance(patch["slides"], list) and patch["slides"], "需要列出替换页")
    replacements = {}
    for change in patch["slides"]:
        require(isinstance(change, dict) and isinstance(change.get("id"), str), "替换页必须指定 id")
        key = change["id"]
        require(key not in replacements, f"页面重复 {key}")
        replacements[key] = change
    result = deepcopy(deck)
    for page in result["slides"]:
        update = replacements.pop(page["id"], {})
        for field, content in update.items():
            if content is None:
                page.pop(field, None)
            else:
                page[field] = content
    require(not replacements, f"不存在的页面 {list(replacements)}")
    return normalize(result)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path, help="原稿 JSON")
    mode = cli.add_mutually_exclusive_group(required=True)
    mode.add_argument("--upgrade", action="store_true", help="补充稳定页面 ID 并升级版本")
    mode.add_argument("--diff", type=Path, help="对比新版 JSON")
    mode.add_argument("--patch", type=Path, help="按 ID 修订，数组整体替换，null 删除字段")
    mode.add_argument("--theme", type=Path, help="应用品牌主题 JSON")
    cli.add_argument("-o", "--output", type=Path, help="同目录新文件")
    args = cli.parse_args()
    try:
        deck = normalize(read(args.source))
        updated = deepcopy(deck)
        if args.diff:
            updated = normalize(read(args.diff))
        else:
            require(args.output and args.output.resolve().parent == args.source.resolve().parent,
                    "请用 -o 指定同目录新文件")
            if args.theme:
                updated["theme"] = read(args.theme)
            if args.patch:
                updated = replace_pages(deck, read(args.patch))
            from build import build
            build(updated, args.source.resolve().parent)
            write(args.output, updated)
        print(json.dumps(compare(deck, updated), ensure_ascii=False, indent=2))
    except (OSError, ValueError, TypeError, KeyError) as exc:
        cli.error(str(exc))


if __name__ == "__main__":
    main()
