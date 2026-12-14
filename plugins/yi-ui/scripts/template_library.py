"""列出风格模板，并将页面或组件保存到独立档案。"""

import json
import os
from pathlib import Path
import re
import shutil
import tempfile

IDENTIFIER = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
SKIP_DIRS = {"node_modules", "__pycache__"}
COLLECTIONS = {"page": "pages", "component": "components"}


def validate_id(value):
    if len(value) > 64 or not IDENTIFIER.fullmatch(value):
        raise ValueError(f"模板或条目 ID 无效：{value}")
    return value


def template_files(root):
    """只读取可分发文件，避免复制链接、隐藏配置和本地依赖。"""
    if not root.is_dir() or root.is_symlink():
        raise ValueError(f"需要真实的目录：{root}")
    for folder, directories, files in os.walk(root):
        current = Path(folder)
        directories[:] = sorted(name for name in directories if not name.startswith(".") and name not in SKIP_DIRS)
        for name in directories:
            if (current / name).is_symlink():
                raise ValueError(f"模板目录含有符号链接：{current / name}")
        for name in sorted(files):
            if name.startswith(".") or name.endswith(".pyc"):
                continue
            path = current / name
            if path.is_symlink() or not path.is_file():
                raise ValueError(f"模板中需要普通文件：{path}")
            yield path


def describe_template(directory):
    manifest = directory / "template.json"
    if manifest.is_symlink():
        raise ValueError(f"模板清单不可使用符号链接：{manifest}")
    data = json.loads(manifest.read_text(encoding="utf-8")) if manifest.is_file() else {}
    if not isinstance(data, dict):
        raise ValueError(f"模板清单必须为 JSON 对象：{manifest}")
    entry = data.get("entry")
    if entry:
        if not isinstance(entry, str):
            raise ValueError(f"模板入口必须是文件相对路径：{manifest}")
        path = directory / entry
        if not path.resolve().is_relative_to(directory.resolve()) or not path.is_file():
            raise ValueError(f"模板入口无效：{path}")
    items = {}
    for collection in COLLECTIONS.values():
        base = directory / collection
        if base.is_symlink():
            raise ValueError(f"模板集合不可使用符号链接：{base}")
        items[collection] = [str(item) for item in sorted(base.iterdir())
                             if item.is_dir() and not item.is_symlink()] if base.is_dir() else []
    return {"id": directory.name, "path": str(directory), "name": data.get("name", directory.name),
            "description": data.get("description"), "entry": str(directory / entry) if entry else None, **items}


def template_catalog(library, reference, *, original=False):
    selected = library.resolve(reference)
    _, ancestors = library.inherited(selected)
    records = {}
    for source, style_dir, style in ancestors:
        profile_key = f"{style['id']}@{style['version']}"
        catalog = style_dir / "templates"
        if catalog.is_symlink():
            raise ValueError(f"模板目录不可使用符号链接：{catalog}")
        if not catalog.is_dir():
            continue
        for item in sorted(catalog.iterdir()):
            if item.is_dir() and not item.is_symlink() and IDENTIFIER.fullmatch(item.name):
                records[item.name] = describe_template(item) | {"source": source, "profile": profile_key}

    if original:
        return [records[key] for key in sorted(records)]

    selected_source, _, profile = selected
    profile_key = f"{profile['id']}@{profile['version']}"
    scopes = ("personal", "project") if selected_source != "project" else ("project",)
    for scope in scopes:
        captured = library.roots[scope] / profile["id"] / "captured" / profile["version"]
        if not captured.is_dir():
            continue
        for item in sorted(captured.iterdir()):
            if not item.is_dir() or item.is_symlink() or not IDENTIFIER.fullmatch(item.name):
                continue
            found = describe_template(item)
            record = records.setdefault(item.name, found | {"source": scope, "profile": profile_key})
            for collection in COLLECTIONS.values():
                by_name = {Path(path).name: path for path in record[collection]}
                by_name.update({Path(path).name: path for path in found[collection]})
                record[collection] = [by_name[key] for key in sorted(by_name)]
    return [records[key] for key in sorted(records)]


def capture_template_piece(library, reference, template, kind, name, source, scope):
    _, _, profile = library.resolve(reference)
    if scope == "project":
        library.ensure_external_project()
    style_root = library.roots[scope] / profile["id"]
    collection = COLLECTIONS[kind]
    target = style_root / "captured" / profile["version"] / validate_id(template) / collection / validate_id(name)
    if not target.resolve().is_relative_to(library.roots[scope].resolve()):
        raise ValueError(f"目标路径超出风格库：{target}")
    if source.is_symlink():
        raise ValueError(f"源目录不可使用符号链接：{source}")
    source = source.resolve()
    if target.resolve().is_relative_to(source):
        raise ValueError("保存位置不可位于源目录内")
    if target.exists() or target.is_symlink():
        raise FileExistsError(f"同名条目已存在：{target}")
    files = list(template_files(source))
    if not any(file.name != "README.md" for file in files):
        raise ValueError("请提供至少一个页面或组件实现文件")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as scratch:
        stage = Path(scratch) / "piece"
        stage.mkdir()
        for file in files:
            destination = stage / file.relative_to(source)
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(file, destination)
        stage.rename(target)
    return {"profile": profile["id"], "version": profile["version"], "template": template, "kind": kind, "path": str(target)}
