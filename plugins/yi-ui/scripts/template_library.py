"""列出风格模板，并将页面或组件保存到独立档案。"""

import json
import os
from pathlib import Path
import posixpath
import re
import shutil
import tempfile

from control_audit import require_controls

IDENTIFIER = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
SKIP_DIRS = {"node_modules", "__pycache__"}
COLLECTIONS = {"page": "pages", "component": "components"}
ASSETS = Path(__file__).resolve().parents[1] / "assets"
PROFILES = ASSETS / "style-profiles"
PREVIEW_FILES = ("runtime/NOTICE.txt", "runtime/load.js", "runtime/theme.css", "runtime/react.js", "runtime/vue.js",
                 "kit/tooltip.js", "kit/sprite.js")
LOCAL_IMPORT = re.compile(rb"""\b(?:from|import)\s*['"](\.\.?/[^'"]+)['"]""")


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


def portable_templates(directory):
    """把插件中多套模板共用的运行时收进档案，旧模板及外部档案按原样复制。"""
    root = directory / "templates"
    if not root.exists() and not root.is_symlink():
        return {}
    files = {path.relative_to(directory).as_posix(): path.read_bytes() for path in template_files(root)}
    if directory.parent == PROFILES:
        for key, body in files.items():
            if key.endswith(("/index.html", ".js", ".ts", ".tsx", ".vue")):
                for folder in (b"runtime/", b"kit/"):
                    body = body.replace(b"../../../../../../" + folder, b"../../../_yi-ui/" + folder)
                files[key] = body
        for filename in PREVIEW_FILES:
            files["templates/_yi-ui/" + filename] = (ASSETS / filename).read_bytes()
    return files


def inherited_preview(ancestors):
    """草稿和导出件附带独立预览，发布派生档案时仍按 extends 查找模板。"""
    files = {}
    tokens = []
    for _, directory, _ in ancestors:
        files.update(portable_templates(directory))
        tokens.append((directory / "tokens.css").read_bytes())
    if "templates/_yi-ui/runtime/load.js" not in files:
        return {}
    files["ancestors.css"] = b"\n".join(tokens)
    files["tokens.css"] = b'@import "./ancestors.css";\n@import "../tokens.css";\n'
    return {"preview/" + key: body for key, body in files.items()}


def component_dependencies(bundle, piece):
    """在受控的内置模板清单中沿相对导入查找本地依赖及其配套样式。"""
    pending = [key for key in bundle if key.startswith(piece)]
    seen = set(pending)
    while pending:
        key = pending.pop()
        if not key.endswith((".js", ".ts", ".tsx", ".vue")):
            continue
        for path in LOCAL_IMPORT.findall(bundle[key]):
            target = posixpath.normpath(posixpath.join(posixpath.dirname(key), path.decode()))
            for candidate in bundle:
                if candidate in seen:
                    continue
                if candidate == target or posixpath.splitext(candidate)[0] == target:
                    seen.add(candidate)
                    pending.append(candidate)
                    yield candidate


def captured_files(source):
    """仅内置条目自动携带依赖。其余目录按原样保存，不追踪外部路径。"""
    files = {path.relative_to(source).as_posix(): path for path in template_files(source)}
    if not source.is_relative_to(PROFILES):
        return files
    parts = source.relative_to(PROFILES).parts
    if len(parts) != 5 or parts[1] != "templates" or parts[3] not in COLLECTIONS.values():
        return files
    profile, _, template, collection, name = parts
    directory = PROFILES / profile
    bundle = portable_templates(directory)
    folder = f"templates/{template}/"
    piece = f"{folder}{collection}/{name}/"
    if collection == "pages" and piece + "index.html" in bundle:
        # 预览内还有按原目录层级跳转的兄弟页面。保留整个模板，但不将它们注册为沉淀条目。
        files["resources/tokens.css"] = directory / "tokens.css"
        entry = bundle[piece + "index.html"]
        base = f'<base href="./resources/{piece}">'.encode()
        files["index.html"] = entry.replace(b"<head>", b"<head>\n  " + base, 1)
        dependencies = (key for key in bundle if key.startswith((folder, "templates/_yi-ui/")))
    else:
        dependencies = component_dependencies(bundle, piece)
    for path in dependencies:
        files["resources/" + path] = bundle[path]
    # 让沉淀目录顶层源码仍可解析本模板的相对导入，组件之间的嵌套导入继续走原结构。
    def relocate(match):
        spec = match[1]
        if spec.startswith(b"./"):
            return match[0]
        dest = posixpath.normpath(posixpath.join(piece, spec.decode()))
        if not dest.startswith("templates/"):
            raise ValueError(f"模板导入路径超出范围：{dest}")
        return match[0].replace(spec, b"./resources/" + dest.encode())

    for key in files:
        if "/" in key or not key.endswith((".js", ".ts", ".tsx", ".vue")):
            continue
        files[key] = LOCAL_IMPORT.sub(relocate, bundle[piece + key])
    return files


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
    # 在原始业务源码进入个人或项目模板库之前检查。预编译运行时不属于业务源码。
    require_controls(template_files(source))
    files = captured_files(source)
    if not any(Path(file).name != "README.md" for file in files):
        raise ValueError("请提供至少一个页面或组件实现文件")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as scratch:
        stage = Path(scratch) / "piece"
        stage.mkdir()
        for file, body in files.items():
            destination = stage / file
            destination.parent.mkdir(parents=True, exist_ok=True)
            if isinstance(body, Path):
                shutil.copyfile(body, destination)
            else:
                destination.write_bytes(body)
        stage.rename(target)
    return {"profile": profile["id"], "version": profile["version"], "template": template, "kind": kind, "path": str(target)}
