"""项目风格快照。只更新可识别且未经手改的生成内容。"""
from hashlib import sha256
from pathlib import Path
import re

DESIGN = "DESIGN.md"
TOKENS = "src/styles/tokens.css"
REFERENCES = Path(__file__).resolve().parents[1] / "references"
BLOCK = re.compile(r"<!-- yi-ui:([0-9a-f]{64}) -->\n(.*?)<!-- /yi-ui -->", re.S)
SECTIONS = {
    "visual": "视觉层级", "typography": "排版", "spacing": "间距", "radii": "圆角",
    "borders": "边框", "shadows": "阴影", "layout": "布局", "density": "密度",
    "components": "组件", "interaction": "交互", "motion": "动效",
    "accessibility": "可访问性", "responsive": "响应式", "antiPatterns": "常见偏离",
}


def legacy_designs(profile):
    """0.2 和 0.3 初始化的完整文本，仅用于精确比对。"""
    doc = f"# 设计说明\n\n初始风格为 {profile['name']} {profile['version']}。\n\n{profile['description']}\n"
    yield doc
    for field in ("visual", "interaction", "motion", "responsive"):
        rules = [value for key, value in profile.get(field, {}).items()
                 if isinstance(value, str) and key not in {"fast", "base"}]
        if rules:
            doc += f"\n## {SECTIONS[field]}\n\n" + "".join(f"- {rule}\n" for rule in rules)
    yield doc


def digest(text):
    return sha256(text.encode()).hexdigest()


def design_block(resolved):
    data = resolved["profile"]
    reference = resolved["reference"]
    lines = [f"当前风格 `{reference}` · {data['name']}", "", data["description"], ""]
    for filename in ("compact-disclosure.md", "interaction-rules.md"):
        rules = (REFERENCES / filename).read_text(encoding="utf-8").rstrip()
        lines.extend([rules.replace("# ", "## ", 1), ""])
    lines.extend(["## 浅深色语义变量", "", "深色使用根元素 `data-theme=\"dark\"`。组件引用语义变量，禁止自行重定义主题色。",
                  "", "| CSS 变量 | 浅色 | 深色 |", "| --- | --- | --- |"])
    colors = data["colors"]
    for role, value in colors["light"].items():
        lines.append(f"| `--yi-{role}` | {value} | {colors['dark'].get(role, value)} |")
    for field, heading in SECTIONS.items():
        group = data[field]
        lines.extend(["", f"## {heading}", ""])
        if isinstance(group, dict):
            for key, value in group.items():
                if isinstance(value, list):
                    value = "、".join(map(str, value))
                lines.append(f"- {key} · {value}")
        else:
            lines.extend(f"- {item}" for item in group)
    lines.extend(["", "## 组件变量", ""])
    lines.extend(f"- `--yi-{key}` · `{value}`" for key, value in data["tokens"].items())
    lines.extend(["", "用 `project resolve` 核对继承链和覆盖，按 `template list --original` 返回的同版页面复查计算样式。",
                  "项目补充说明写在自动生成区块之外。", ""])
    body = "\n".join(lines)
    return f"<!-- yi-ui:{digest(body)} -->\n{body}<!-- /yi-ui -->"


def token_text(resolved):
    return "\n".join((Path(path) / "tokens.css").read_text(encoding="utf-8") for path in resolved["resources"])


def token_differences(actual, profile):
    """检查标准入口中的声明。不能替代对应用级覆盖和计算样式的检查。"""
    css = re.sub(r"/\*.*?\*/", "", actual, flags=re.S)
    errors = []
    for mode, pattern in (("light", r":root\s*\{([^{}]*)\}"),
                          ("dark", r''':root\[data-theme=["']?dark["']?\]\s*\{([^{}]*)\}''')):
        values = {}
        for block in re.findall(pattern, css):
            values.update(re.findall(r"--yi-([\w-]+)\s*:\s*([^;]+)", block))
        expected = profile["colors"][mode].copy()
        if mode == "light":
            expected.update(profile["tokens"])
        for key, value in expected.items():
            found = values.get(key, "").strip()
            if found != value:
                errors.append(f"{mode} --yi-{key} 应为 {value}，实际为 {found or '未声明'}")
    return errors


def inspect_project(library, resolved, *, refresh=False, previous=None):
    """初始化、切换、修复和只读校验共用同一套判断。"""
    issues, updated = [], []
    for name in (DESIGN, TOKENS):
        path = library.project / name
        if path.is_symlink() or path.resolve() != path:
            issues.append(f"{name} 使用链接，请手工核对")
            continue
        if not path.is_file():
            continue
        actual = path.read_text(encoding="utf-8")
        if name == DESIGN:
            matches = list(BLOCK.finditer(actual))
            block = design_block(resolved)
            if "<!-- yi-ui:" in actual:
                if len(matches) != 1 or digest(matches[0][2]) != matches[0][1]:
                    issues.append("DESIGN.md 的生成区块已编辑，请手工合并，保留项目补充说明")
                    continue
                proposed = BLOCK.sub(lambda _: block, actual)
            elif actual.startswith("# 设计说明\n\n初始风格为 "):
                proposed = "# 设计说明\n\n" + block + "\n"
                if not any(actual in legacy_designs(p) for p in library.builtin_profiles()):
                    issues.append("DESIGN.md 含旧版风格说明和自定义内容，请手工合并")
                    continue
            else:
                continue  # 项目自行维护的设计文档
        else:
            proposed = token_text(resolved)
            if actual == proposed or ("--yi-" not in actual and actual.strip()):
                continue
            if not (previous and actual == token_text(previous)) and not any(
                    actual == token.read_text(encoding="utf-8") for token in library.builtin_tokens()):
                differences = token_differences(actual, resolved["profile"])
                if differences:
                    issues.append(f"{name} 有自定义内容，请手工合并。" + "。".join(differences))
                continue
        if proposed != actual:
            if refresh:
                library.replace_generated(path, proposed)
                updated.append(name)
            else:
                issues.append(f"{name} 与当前风格不一致，请执行 project sync")
    return {"updated": updated, "issues": issues}
