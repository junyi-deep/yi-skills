import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

import yaml

from yi_ui import BUILTIN, ID, PLUGIN, read_yaml, validate_profile

def validate():
    metadata = read_yaml(PLUGIN / "agent-plugin.yaml")
    entries = (PLUGIN / ".claude-plugin/plugin.json", PLUGIN / "plugin.json", PLUGIN / "package.json")
    for entry in entries:
        data = json.loads(entry.read_text(encoding="utf-8"))
        if data["version"] != metadata["version"]:
            raise ValueError(f"{entry}: version differs from agent-plugin.yaml")
    for skill in (PLUGIN / "skills").glob("*/SKILL.md"):
        match = re.match(r"^---\n(.*?)\n---\n(.+)", skill.read_text(encoding="utf-8"), re.S)
        if not match:
            raise ValueError(f"{skill}: missing frontmatter or body")
        data = yaml.safe_load(match[1])
        if not re.fullmatch(ID, data["name"]) or data["name"] != skill.parent.name or not data["description"].strip():
            raise ValueError(f"{skill}: invalid frontmatter")
    documentation = [*PLUGIN.glob("skills/**/*.md"), *PLUGIN.glob("references/**/*.md"), *BUILTIN.glob("**/*.md")]
    for source in documentation:
        for link in re.findall(r"\]\(([^)\s]+)\)", source.read_text(encoding="utf-8")):
            url = urlsplit(link)
            if url.scheme or not url.path:
                continue
            destination = (source.parent / unquote(url.path)).resolve()
            if not destination.is_relative_to(PLUGIN) or not destination.exists():
                raise ValueError(f"{source}: bad reference {link}")
    for directory in BUILTIN.iterdir():
        if directory.is_dir():
            validate_profile(directory)

try:
    validate()
except (KeyError, TypeError, OSError, ValueError, yaml.YAMLError) as error:
    sys.exit(str(error))
print("Validated yi-ui manifests, skill metadata, reference links and built-in profiles.")
