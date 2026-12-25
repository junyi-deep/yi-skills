import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

import yaml

from control_audit import check_controls
from template_library import describe_template, template_files
from yi_ui import BUILTIN, ID, PLUGIN, read_yaml, validate_profile

def validate_contract(directory, profile):
    """检查内置档案的设计约束、语义变量和模板入口。"""
    tokens = profile["tokens"]
    expected = {
        "font-body": profile["typography"]["body"], "font-heading": profile["typography"]["heading"],
        "border-width": f"{profile['borders']['width']}px",
        **{f"radius-{role}": f"{value}px" for role, value in profile["radii"].items()},
        **{f"space-{value // profile['spacing']['base']}": f"{value}px" for value in profile["spacing"]["scale"]},
        **{f"motion-{role}": value for role, value in profile["motion"].items() if value.endswith("ms")},
    }
    for role, value in expected.items():
        if tokens.get(role) != value:
            raise ValueError(f"{directory}: --yi-{role} 应与设计约束 {value} 一致")
    if profile["id"] == "chatgpt":
        for mode, colors in profile["colors"].items():
            for role, value in colors.items():
                if role in {"danger", "danger-soft"}:
                    continue
                if not re.fullmatch(r"#([a-fA-F0-9]{2})\1\1", value):
                    raise ValueError(f"{directory}: {mode} {role} 必须使用中性灰阶")
            if colors["accent"] != colors["ink"] or colors["accent-soft"] == colors["hover"]:
                raise ValueError(f"{directory}: 主操作应与正文同色，选中与悬停需可区分")
    known = tokens.keys() | (profile["colors"]["light"].keys() & profile["colors"]["dark"].keys())
    for file in (directory / "templates").rglob("*"):
        if file.suffix not in {".html", ".css", ".js"}:
            continue
        content = file.read_text(encoding="utf-8")
        if file.name == "index.html" and "pages" in file.parts:
            links = re.findall(r'href="([^"]*tokens\.css)"', content)
            if len(links) != 1 or (file.parent / links[0]).resolve() != (directory / "tokens.css").resolve():
                raise ValueError(f"{file}: 页面必须引用所属风格的 tokens.css")
        for role in re.findall(r"var\(--yi-([a-z0-9-]+)", content):
            if role not in known:
                raise ValueError(f"{file}: 未定义的变量 --yi-{role}")
        css = content if file.suffix == ".css" else "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", content, re.S))
        css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
        if re.search(r"--yi-[a-z0-9-]+\s*:|:[^;{}]*#[0-9a-fA-F]{3,8}\b|(?:rgb|hsl|oklch)a?\(", css):
            raise ValueError(f"{file}: 模板色值应由风格档案提供，不得在组件私建主题")


def validate():
    report = check_controls([BUILTIN, PLUGIN / "assets/patterns/components"])
    if report["issues"]:
        raise ValueError("\n".join(f"{x['path']}:{x['line']} {x['message']}" for x in report["issues"]))
    metadata = read_yaml(PLUGIN / "agent-plugin.yaml")
    entries = (PLUGIN / ".claude-plugin/plugin.json", PLUGIN / "plugin.json", PLUGIN / "package.json")
    for entry in entries:
        data = json.loads(entry.read_text(encoding="utf-8"))
        if data["version"] != metadata["version"]:
            raise ValueError(f"{entry}: 版本与 agent-plugin.yaml 不一致")
    for skill in (PLUGIN / "skills").glob("*/SKILL.md"):
        match = re.match(r"^---\n(.*?)\n---\n(.+)", skill.read_text(encoding="utf-8"), re.S)
        if not match:
            raise ValueError(f"{skill}: 缺少 YAML 文件头或正文")
        data = yaml.safe_load(match[1])
        if not re.fullmatch(ID, data["name"]) or data["name"] != skill.parent.name or not data["description"].strip():
            raise ValueError(f"{skill}: YAML 文件头无效")
    documentation = [*PLUGIN.glob("skills/**/*.md"), *PLUGIN.glob("references/**/*.md"), *BUILTIN.glob("**/*.md")]
    for source in documentation:
        for link in re.findall(r"\]\(([^)\s]+)\)", source.read_text(encoding="utf-8")):
            url = urlsplit(link)
            if url.scheme or not url.path:
                continue
            destination = (source.parent / unquote(url.path)).resolve()
            if not destination.is_relative_to(PLUGIN) or not destination.exists():
                raise ValueError(f"{source}: 引用无效 {link}")
    for directory in BUILTIN.iterdir():
        if directory.is_dir():
            validate_contract(directory, validate_profile(directory))
            templates = directory / "templates"
            if templates.is_dir():
                for template in templates.iterdir():
                    if template.is_dir():
                        if not describe_template(template)["entry"]:
                            raise ValueError(f"{template}: 内置模板需要入口页面")
                        list(template_files(template))

try:
    validate()
except (KeyError, TypeError, OSError, ValueError, yaml.YAMLError) as error:
    sys.exit(str(error))
print("已校验 yi-ui 组件规范、清单、技能元数据、引用链接、内置风格档案和模板。")
