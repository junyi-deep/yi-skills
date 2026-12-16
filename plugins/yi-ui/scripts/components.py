"""合并已锁定的模板、项目沉淀与跨风格组件，并生成可直接打开的预览。"""
from html import escape
from pathlib import Path
import json
import re
import subprocess

import yaml

from project_style import token_text
from template_library import template_catalog, validate_id

ASSETS = Path(__file__).resolve().parents[1] / "assets"
PATTERNS = ASSETS / "patterns"
RECIPES = PATTERNS / "recipes.yaml"


def metadata(directory):
    file = directory / "component.yaml"
    if file.is_symlink():
        raise ValueError(f"组件说明不支持链接：{file}")
    if file.is_file():
        data = yaml.safe_load(file.read_text(encoding="utf-8"))
        if not isinstance(data, dict) or not isinstance(data.get("name"), str) or not data["name"].strip():
            raise ValueError(f"{file} 必须包含 name")
        if not isinstance(data.get("description", ""), str):
            raise ValueError(f"{file} 的 description 必须为文本")
        for field in ("scenarios", "states", "features", "dependencies", "alternatives", "rules"):
            values = data.get(field, [])
            if not isinstance(values, list) or not all(isinstance(item, (str, int)) for item in values):
                raise ValueError(f"{file} 的 {field} 必须为列表")
        return data
    readme = directory / "README.md"
    content = readme.read_text(encoding="utf-8").strip() if readme.is_file() and not readme.is_symlink() else ""
    title, _, body = content.partition("\n")
    return {"name": title.lstrip("# ") or directory.name, "description": body.strip()[:450]}


def catalog(library, reference):
    result = []
    for template in template_catalog(library, reference):
        for path in template["components"]:
            directory = Path(path)
            preview = next((directory / name for name in ("preview.html", "index.html")
                            if (directory / name).is_file() and not (directory / name).is_symlink()), None)
            result.append({**metadata(directory), "id": directory.name, "template": template["id"],
                           "path": path, "preview": str(preview) if preview else template["entry"]})
    for file in sorted((PATTERNS / "components").glob("*/component.yaml")):
        data = metadata(file.parent)
        data["rules"] = [str(rule).zfill(2) for rule in data.get("rules", [])]
        result.append({**data, "id": file.parent.name, "template": "shared",
                       "path": str(file.parent), "assets": str(PATTERNS)})
    return result


def score(item, query):
    query = query.casefold().strip()
    if not query:
        return 1
    if query in (item["id"], item["name"].casefold()):
        return 100
    terms = [item["name"], item["id"], *item.get("scenarios", []), *item.get("features", [])]
    exact = sum(3 + min(8, len(str(term))) for term in terms if str(term).casefold() in query)
    body = (" ".join(map(str, terms)) + " " + item.get("description", "")).casefold()
    words = set(re.findall(r"(?=([一-龥]{2}))", query))
    words.update(re.findall("[a-z0-9-]+", query))
    return exact + (8 if query in body else 0) + len([word for word in words if word in body])


def ordered(items, query):
    matches = [(score(item, query), item) for item in items]
    return [item for rank, item in sorted(matches, key=lambda pair: -pair[0]) if rank]


def select(items, identifier):
    matches = [item for item in items if identifier in (item["id"], item["template"] + "/" + item["id"])]
    if not matches:
        raise ValueError(f"没有找到组件 {identifier}，请检查档案或运行 component search")
    return matches[0]


def preview(items, resolved, target, title, layout="component"):
    if target.suffix.lower() != ".html":
        raise ValueError("组件预览需要 .html 路径")
    if target.exists():
        raise ValueError("预览文件已存在，请指定新路径")
    tooltip = ASSETS / "style-profiles/claude-desktop/templates/tool-app/components/icon-tooltip"
    css = [token_text(resolved), (tooltip / "index.css").read_text(), (PATTERNS / "gallery.css").read_text()]
    scripts = [(tooltip / "index.js").read_text(), (PATTERNS / "gallery.js").read_text()]
    sections = []
    for item in items:
        if item["template"] != "shared":
            raise ValueError("模板组件请从其 preview 或 path 入口运行")
        name = validate_id(item["id"])
        directory = PATTERNS / "components" / name
        content = (directory / "index.html").read_text(encoding="utf-8")
        sections.append(f'<section data-component="{name}"><h2>{escape(item["name"])}</h2>{content}</section>')
        script = directory / "index.js"
        if script.is_file():
            scripts.append(f'{{const root = document.querySelector(\'[data-component="{name}"]\');\n'
                           + script.read_text(encoding="utf-8") + "\n}")
    icons = (tooltip.parents[1] / "icons.svg").read_text().replace("<svg ", '<svg width="0" height="0" style="position:absolute" aria-hidden="true" ', 1)
    html = f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title><style>{' '.join(css)}</style></head>
<body class="{layout}">{icons}<main><header><h1>{escape(title)}</h1><button id="theme" data-tip="切换深色模式" aria-label="深色模式" aria-pressed="false"><svg aria-hidden="true" class="icon"><use href="#moon"/></svg></button></header>
<div class="gallery">{''.join(sections)}</div></main>
<script>{chr(10).join(scripts)}</script></body></html>"""
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open("x", encoding="utf-8") as stream:
        stream.write(html)
    return str(target.resolve())


def check_page(args, library):
    location = args.target
    if not location.startswith(("http://", "https://")):
        location = (library.project / location).resolve(strict=True).as_uri()
    spec = {"url": location, "expected": args.expect, "project": str(library.project),
            "shots": str(Path(args.shots).resolve()) if args.shots else None,
            "selectors": args.probe, "tokens": library.project_resolution()["profile"]["colors"]}
    result = subprocess.run(["node", str(PATTERNS / "check.cjs")], input=json.dumps(spec),
                            capture_output=True, encoding="utf-8")
    if result.returncode:
        raise ValueError(result.stderr.strip())
    return json.loads(result.stdout)


def run_components(args, library, environment):
    resolved = library.project_resolution()
    if args.profile:
        profile, chain = library.inherited(library.resolve(args.profile))
        resolved = {"reference": args.profile, "profile": profile, "resources": [str(path) for _, path, _ in chain]}
    items = catalog(library, resolved["reference"])
    recipes = yaml.safe_load(RECIPES.read_text(encoding="utf-8"))
    query = args.query
    for recipe in recipes:
        shots = PATTERNS / "references" / recipe["id"]
        recipe["references"] = [str(path) for path in sorted(shots.glob("*.png"))]
    if args.command == "recipe":
        matches = ordered(recipes, query)
        if args.action == "list":
            return matches
        recipe = select_recipe(recipes, query)
        shared = [select(items, "shared/" + name) for name in recipe["components"]]
        if args.action == "preview":
            return preview(shared, resolved, Path(args.out or query+".html"), recipe["name"], recipe["id"])
        return {**recipe, "implementations": shared}
    if args.action == "search":
        return ordered(items, query)
    if args.action == "recommend":
        matches = ordered(recipes, query)
        picked = [item for item in ordered(items, query) if score(item, query) >= 2][:5]
        if matches:
            recipe = matches[0]
            related = [select(items, "shared/" + name) for name in recipe["components"]]
            if score(recipe, query) > max((score(item, query) for item in picked), default=0):
                picked = related
            else:
                picked.extend(item for item in related if item not in picked)
        return {"profile": resolved["reference"], "recipe": matches[0] if matches else None,
                "projectComponents": environment["localComponents"], "libraries": environment["componentLibraries"],
                "components": picked, "impeccableCandidates": environment["impeccableSkillFiles"]}
    item = select(items, query)
    if args.action == "inspect" or item["template"] != "shared":
        return item
    return preview([item], resolved, Path(args.out or item["id"]+".html"), item["name"])


def select_recipe(recipes, name):
    for recipe in recipes:
        if name == recipe["id"]:
            return recipe
    raise ValueError(f"未知页面组合 {name}，请运行 recipe list")
