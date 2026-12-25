"""合并已锁定的模板、项目沉淀与跨风格组件，并生成可直接打开的预览。"""
from html import escape
from pathlib import Path
import json
import re
import subprocess
from urllib.parse import urlencode
import webbrowser

import yaml

from project_style import token_text
from template_library import template_catalog, validate_id

ASSETS = Path(__file__).resolve().parents[1] / "assets"
PATTERNS = ASSETS / "patterns"
RECIPES = PATTERNS / "recipes.yaml"
REGISTRY = ASSETS / "registry"
PLAYGROUND = ASSETS / "playground"


def read_json(file):
    return json.loads(file.read_text(encoding="utf-8"))


def preview_link(path, framework):
    """保留旧档案和用户 HTML 的原始入口，只有双框架页面才需要运行时参数。"""
    if not path:
        return None
    entry = Path(path)
    url = entry.as_uri()
    if entry.with_name("index.tsx").is_file() and entry.with_name("index.vue").is_file():
        return url + "?framework=" + framework
    return url


def run_registry(args, library):
    target, warnings = library.target(library.selection())
    framework = target["framework"]
    versions = read_json(ASSETS / "kit/versions.json")[framework]
    target["previewVersion"] = versions["engine"]
    directory = REGISTRY / framework
    items = read_json(directory / "registry.json")["items"]
    if args.command == "playground":
        path = (PLAYGROUND / "index.html").resolve(strict=True)
        params = {"framework": framework}
        if args.item:
            if not any(item["name"] == args.item for item in items):
                raise ValueError("未知条目，请运行 registry list")
            params["item"] = args.item
        if args.profile:
            _, _, profile = library.resolve("builtin:" + args.profile.removeprefix("builtin:"))
            params["profile"] = profile["id"]
        url = path.as_uri() + "?" + urlencode(params)
        if args.open and not webbrowser.open(url):
            warnings.append("未能打开浏览器，请手动访问返回的地址。")
        return {**target, "warnings": warnings, "path": str(path), "url": url}

    # package.json 也随 DSH 包分发。安装时引用固定的插件发布标签。
    version = read_json(ASSETS.parent / "package.json")["version"]
    cli = "shadcn" if framework == "react" else "shadcn-vue"
    cli_version = versions["cli"]
    base = f"https://raw.githubusercontent.com/junyi-deep/yi-skills/yi-ui@{version}/plugins/yi-ui/assets/registry"

    def describe(item, *, detail=False):
        name = validate_id(item["name"])
        path = directory / (name + ".json")
        url = f"{base}/{framework}/{name}.json"
        data = read_json(path) if detail else {key: item[key] for key in ("name", "title", "description", "type") if key in item}
        return {**data, **target, "warnings": warnings, "path": str(path),
                "url": url, "command": f"npx {cli}@{cli_version} add {url}"}

    if args.action == "list":
        query = args.query.strip().casefold()
        return [describe(item) for item in items
                if query in " ".join(item.get(key, "") for key in ("name", "title", "description", "type")).casefold()]
    name = validate_id(args.query)
    for item in items:
        if item["name"] == name:
            return describe(item, detail=True)
    raise ValueError(f"没有找到注册表条目 {name}，请运行 registry list")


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


def catalog(library, reference, framework):
    result = []
    entry = "index.tsx" if framework == "react" else "index.vue"
    for template in template_catalog(library, reference):
        for path in template["components"]:
            directory = Path(path)
            preview = next((directory / name for name in ("preview.html", "index.html")
                            if (directory / name).is_file() and not (directory / name).is_symlink()), None)
            source = directory / entry
            page = str(preview) if preview else template["entry"]
            result.append({**metadata(directory), "id": directory.name, "template": template["id"],
                           "entry": str(source) if source.is_file() and not source.is_symlink() else page,
                           "path": path, "preview": page, "previewUrl": preview_link(page, framework)})
    for file in sorted((PATTERNS / "components").glob("*/component.yaml")):
        data = metadata(file.parent)
        data["rules"] = [str(rule).zfill(2) for rule in data.get("rules", [])]
        result.append({**data, "id": file.parent.name, "template": "shared", "framework": framework,
                       "entry": str(file.parent / entry), "registry": str(REGISTRY / framework / (file.parent.name + ".json")),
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


def preview(item, resolved, target, *, recipe=False):
    if target.suffix.lower() != ".html":
        raise ValueError("组件预览需要 .html 路径")
    if target.exists():
        raise ValueError("预览文件已存在，请指定新路径")
    name = validate_id(item["id"])
    layout = name if recipe else "component"
    runtime = ASSETS / "runtime"
    css = [(runtime / "theme.css").read_text(encoding="utf-8"), token_text(resolved),
           (PATTERNS / "gallery.css").read_text(encoding="utf-8")]
    styles = re.sub("</style", lambda match: "<\\/" + match[0][2:], "\n".join(css), flags=re.I)
    script = (runtime / (resolved["framework"] + ".js")).read_text(encoding="utf-8")
    script = re.sub("</script", lambda match: "<\\/" + match[0][2:], script, flags=re.I)
    sprite = ASSETS / "style-profiles/claude-desktop/templates/tool-app/icons.svg"
    icons = sprite.read_text(encoding="utf-8").replace("<svg ", '<svg width="0" height="0" style="position:absolute" aria-hidden="true" ', 1)
    html = f"""<!doctype html>
<html lang="zh-CN" data-framework="{resolved['framework']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(item["name"])}</title><style>{styles}</style></head>
<body class="{layout}">{icons}<div id="root" data-item="{name}" style="display:contents"></div>
<script>{script}</script></body></html>"""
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
    framework = resolved["framework"]
    if args.profile:
        profile, chain = library.inherited(library.resolve(args.profile))
        resolved.update(reference=args.profile, profile=profile, resources=[str(path) for _, path, _ in chain])
    items = catalog(library, resolved["reference"], framework)
    recipes = yaml.safe_load(RECIPES.read_text(encoding="utf-8"))
    query = args.query
    for recipe in recipes:
        shots = PATTERNS / "references" / recipe["id"]
        recipe["references"] = [str(path) for path in sorted(shots.glob("*.png"))]
        recipe["framework"] = framework
        recipe["entry"] = str(REGISTRY / framework / (recipe["id"] + ".json"))
        recipe["preview"] = str(PLAYGROUND / framework / (recipe["id"] + ".html"))
    if args.command == "recipe":
        matches = ordered(recipes, query)
        if args.action == "list":
            return matches
        recipe = select_recipe(recipes, query)
        shared = [select(items, "shared/" + name) for name in recipe["components"]]
        if args.action == "preview":
            return preview(recipe, resolved, Path(args.out or query + ".html"), recipe=True)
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
        return {"profile": resolved["reference"], "framework": framework, "frameworkVersion": resolved["frameworkVersion"],
                "warnings": resolved["warnings"], "recipe": matches[0] if matches else None,
                "projectComponents": environment["localComponents"], "libraries": environment["componentLibraries"],
                "components": picked, "impeccableCandidates": environment["impeccableSkillFiles"]}
    item = select(items, query)
    if args.action == "inspect" or item["template"] != "shared":
        return item
    return preview(item, resolved, Path(args.out or item["id"] + ".html"))


def select_recipe(recipes, name):
    for recipe in recipes:
        if name == recipe["id"]:
            return recipe
    raise ValueError(f"未知页面组合 {name}，请运行 recipe list")
