import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

import yaml

from template_library import describe_template, template_files
from yi_ui import BUILTIN, ID, PLUGIN, read_yaml, validate_profile

def validate():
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
            validate_profile(directory)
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
print("已校验 yi-ui 清单、技能元数据、引用链接、内置风格档案和模板。")
