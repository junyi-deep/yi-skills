"""管理 yi-ui 风格档案和项目设计配置。"""
import argparse
from datetime import date
import difflib
import importlib.metadata
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile
import uuid

import yaml
from jsonschema import Draft202012Validator, FormatChecker
from yaml.constructor import ConstructorError
from project_style import DESIGN, TOKENS, design_block, inspect_project, token_text
from template_library import capture_template_piece, inherited_preview, portable_templates, template_catalog
from control_audit import check_controls
from components import check_page, preview_link, run_components, run_registry
from project import framework_flags, read_package, resolve_framework

PLUGIN = Path(__file__).resolve().parents[1]
BUILTIN = PLUGIN / "assets" / "style-profiles"
PROFILE_DOCUMENTS = {
    "DESIGN.md": "设计说明",
    "layout.md": "布局规则",
    "interaction.md": "交互规则",
    "motion.md": "动效规则",
    "anti-patterns.md": "常见偏离",
}
PROFILE_FILES = ("style.yaml", "tokens.css", *PROFILE_DOCUMENTS)
ID = r"[a-z0-9]+(?:-[a-z0-9]+)*"
VERSION = r"(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)"
SOURCES = ("project", "personal", "builtin")
CATEGORIES = ("visual", "layout", "typography", "component", "interaction", "motion", "density", "accessibility")
STATUSES = ("candidate", "accepted", "rejected", "deprecated")
THEME_ROLES = {"canvas", "panel", "rail", "hover", "ink", "muted", "line", "control-border", "accent", "accent-soft", "on-accent", "danger", "danger-soft", "focus"}
PROJECT_OPTIONS = {"projectMode": "tool", "interactionProfile": "keyboard-first", "motionPreference": "system"}

class ProfileLoader(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        pairs = super().construct_pairs(node, deep=deep)
        mapping = {}
        for key, value in pairs:
            if not isinstance(key, str) or key in mapping:
                raise ConstructorError(None, None, f"键必须是唯一的字符串，当前为 {key!r}", node.start_mark)
            mapping[key] = value
        return mapping

# Dates in the public schema are strings, including unquoted ISO dates.
ProfileLoader.yaml_implicit_resolvers = {
    key: [(tag, pattern) for tag, pattern in resolvers if tag != "tag:yaml.org,2002:timestamp"]
    for key, resolvers in yaml.SafeLoader.yaml_implicit_resolvers.items()
}

def read_yaml(path):
    content = path.read_text(encoding="utf-8")
    if any(isinstance(event, yaml.AliasEvent) for event in yaml.parse(content)):
        raise ValueError(f"{path}: YAML 不支持别名")
    return yaml.load(content, Loader=ProfileLoader)

def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

def validate_schema(data, name, path):
    schema = read_json(PLUGIN / "schemas" / (name + ".schema.json"))
    failure = next(Draft202012Validator(schema, format_checker=FormatChecker()).iter_errors(data), None)
    if failure:
        field = ".".join(map(str, failure.absolute_path))
        raise ValueError(f"{path}: {field}: {failure.message}")

def json_text(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"

def write_atomic(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as temporary:
        scratch = Path(temporary.name)
        try:
            temporary.write(content)
            temporary.close()
            os.replace(scratch, path)
        finally:
            scratch.unlink(missing_ok=True)

def write_new(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        with path.open("x", encoding="utf-8") as file:
            file.write(text)
    except FileExistsError:
        return False
    return True

def merge(base, overrides):
    result = dict(base)
    for key, value in overrides.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = merge(result[key], value)
        else:
            result[key] = value
    return result

def version_key(value):
    return tuple(map(int, value.split(".")))

def declarations(block, path):
    result = {}
    for declaration in block.split(";"):
        if not declaration.strip():
            continue
        match = re.fullmatch(r"\s*(--yi-[a-z][a-z0-9-]*|color-scheme)\s*:\s*(\S.*?)\s*", declaration, re.S)
        if not match or match[1] in result:
            raise ValueError(f"{path}: CSS 声明无效或重复: {declaration.strip()}")
        result[match[1]] = match[2]
    return result

def validate_profile(directory):
    for name in PROFILE_FILES:
        item = directory / name
        if item.is_symlink() or not item.is_file():
            raise ValueError(f"{item}: 风格档案必须为普通文件")
        if name != "tokens.css" and not item.read_text(encoding="utf-8").strip():
            raise ValueError(f"{item}: 风格档案文件为空")
    file = directory / "style.yaml"
    data = read_yaml(file)
    validate_schema(data, "style-profile", file)
    if data["createdAt"] > data["updatedAt"]:
        raise ValueError(f"{file}: updatedAt 早于创建日期")
    changes = [item["version"] for item in data["changelog"]]
    if len(set(changes)) != len(changes) or data["version"] not in changes:
        raise ValueError(f"{file}: 变更记录必须包含唯一的 {data['version']} 版本条目")
    css_path = directory / "tokens.css"
    css = re.sub(r"/\*[\s\S]*?\*/", "", css_path.read_text(encoding="utf-8"))
    root_pattern = r":root\s*\{([^{}]*)\}"
    dark_pattern = r':root\[data-theme="dark"\]\s*\{([^{}]*)\}'
    for name, pattern in (("light", root_pattern), ("dark", dark_pattern)):
        blocks = re.findall(pattern, css)
        if len(blocks) > 1:
            raise ValueError(f"{css_path}: {name} 主题的变量声明块重复")
        colors = data.get("colors", {}).get(name, {})
        if "extends" not in data and not THEME_ROLES <= colors.keys():
            raise ValueError(f"{file}: {name} 主题缺少必需的语义色值")
        tokens = data.get("tokens", {}) if name == "light" else {}
        expected = {f"--yi-{key}": value for key, value in (colors | tokens).items()}
        if not colors.keys().isdisjoint(tokens):
            raise ValueError(f"{file}: 颜色名称与共享设计变量的名称必须各自唯一")
        actual = declarations(blocks[0], css_path) if blocks else {}
        scheme = actual.pop("color-scheme", name)
        if scheme != name or actual != expected:
            raise ValueError(f"{css_path}: {name} 主题的 CSS 值与 style.yaml 不一致")
    if re.sub(root_pattern + "|" + dark_pattern, "", css).strip():
        raise ValueError(f"{css_path}: 请使用文档规定的两个主题选择器")
    return data

class Library:
    def __init__(self, project, home, framework=None, framework_version=None):
        self.project = project.resolve()
        self.framework = framework
        self.framework_version = framework_version
        self.state = self.project / ".yi-ui"
        self.home = home.resolve()
        if self.home.is_relative_to(PLUGIN):
            raise ValueError("YI_UI_HOME 必须位于插件安装目录之外")
        self.roots = {"builtin": BUILTIN, "personal": self.home / "styles", "project": self.state / "styles"}

    def config_path(self, scope):
        return (self.state if scope == "project" else self.home) / "config.json"

    def ensure_external_project(self):
        if self.project.is_relative_to(PLUGIN) or self.state.resolve().is_relative_to(PLUGIN):
            raise ValueError("请选择插件安装目录之外的项目")

    def config(self, scope, required=False):
        path = self.config_path(scope)
        if not path.exists() and not required:
            return None
        data = read_json(path)
        validate_schema(data, "project-config", path)
        return data

    def selection(self):
        return self.config("project") or self.config("personal") or {
            "activeStyle": "claude-desktop", "styleVersion": read_yaml(BUILTIN / "claude-desktop/style.yaml")["version"], "styleSource": "builtin", **PROJECT_OPTIONS,
        }

    def target(self, config):
        return resolve_framework(self.project, config, self.framework, self.framework_version)

    def resolve(self, identifier, *, parent_sources=SOURCES):
        match = re.fullmatch(rf"(?:(project|personal|builtin):)?({ID})(?:@({VERSION}))?", identifier)
        if not match or len(match[2]) > 64:
            raise ValueError(f"风格档案标识无效: {identifier}")
        source, style_id, version = match.groups()
        for scope in (source,) if source else parent_sources:
            path = self.roots[scope] / style_id
            if not path.is_dir() or path.is_symlink():
                continue
            if scope == "builtin":
                candidates = [path]
                # 已锁定的项目仍可解析旧版变量和设计文档。
                if version is not None:
                    archived = BUILTIN.parent / "style-archive" / style_id / version
                    if archived.is_dir():
                        candidates = [archived]
            else:
                candidates = [entry for entry in path.iterdir()
                              if re.fullmatch(VERSION, entry.name) and entry.is_dir() and not entry.is_symlink()]
                candidates.sort(key=lambda entry: version_key(entry.name), reverse=True)
                if version is not None:
                    candidates = [entry for entry in candidates if entry.name == version]
            for candidate in candidates:
                profile = validate_profile(candidate)
                if profile["id"] != style_id or (scope != "builtin" and profile["version"] != candidate.name):
                    raise ValueError(f"{candidate}: 风格档案 ID 或版本不匹配")
                if version is None or profile["version"] == version:
                    return scope, candidate, profile
        raise ValueError(f"未找到风格档案: {identifier}")

    def inherited(self, entry, chain=()):
        scope, directory, data = entry
        if directory in chain:
            raise ValueError(f"风格档案 {directory} 存在循环继承")
        parent = data.get("extends")
        if not parent:
            return data, [entry]
        # Personal profiles can be shared across projects with stable parent lookup.
        scopes = SOURCES[SOURCES.index(scope):]
        parent_scope = parent.get("source")
        if parent_scope is not None and parent_scope not in scopes:
            raise ValueError(f"来源为 {scope} 的档案无法继承来源为 {parent_scope} 的档案")
        parent_reference = (f"{parent_scope}:" if parent_scope else "") + f"{parent['id']}@{parent['version']}"
        ancestor = self.resolve(parent_reference, parent_sources=scopes)
        values, sources = self.inherited(ancestor, (*chain, directory))
        values = {key: value for key, value in values.items() if key != "extends"}
        return merge(values, data), [*sources, entry]

    @staticmethod
    def builtin_tokens():
        yield from BUILTIN.glob("*/tokens.css")
        yield from (BUILTIN.parent / "style-archive").glob("*/*/tokens.css")

    def builtin_profiles(self):
        for token in self.builtin_tokens():
            yield read_yaml(token.with_name("style.yaml"))

    def replace_generated(self, path, content):
        self.ensure_external_project()
        write_atomic(path, content)

    def project_resolution(self, required=False, *, config=None):
        config = config or self.config("project", required=required) or self.selection()
        target, warnings = self.target(config)
        config = config | target
        reference = f"{config['styleSource']}:{config['activeStyle']}@{config['styleVersion']}"
        merged, trace = self.inherited(self.resolve(reference))
        overrides = self.state / "overrides" / "style.yaml"
        if overrides.exists():
            values = read_yaml(overrides)
            allowed = {"layout", "density", "interaction", "motion", "responsive"}
            if not isinstance(values, dict) or not values.keys() <= allowed or not all(isinstance(v, dict) for v in values.values()):
                raise ValueError(f"{overrides}: 仅可覆盖 {', '.join(sorted(allowed))}")
            merged = merge(merged, values)
        for source, path, data in trace:
            if source == "builtin" and path.parent != BUILTIN:
                warnings.append(f"已锁定历史风格 {data['id']}@{data['version']}。需要当前模板时请核对父档案或使用 style activate builtin:{data['id']}")
            if source != "builtin" and (BUILTIN / data["id"]).is_dir():
                warnings.append(f"当前使用 {source} 同名档案，如需内置模板请指定 builtin:{data['id']}")
        return {**target, "config": config, "reference": reference, "profile": merged, "warnings": warnings,
                "resources": [str(path) for _, path, _ in trace]}

    def check_project(self, action):
        resolved = self.project_resolution(required=action != "resolve")
        status = inspect_project(self, resolved, refresh=action == "sync")
        if action == "validate" and status["issues"]:
            raise ValueError("\n".join(status["issues"]))
        return resolved | status

    def archive_file(self):
        return self.home / "archived.json"

    def archived(self):
        path = self.archive_file()
        return set(read_json(path)) if path.is_file() else set()

    def activate(self, identifier, scope):
        if scope == "project":
            self.ensure_external_project()
        source, path, profile = self.resolve(identifier)
        if source == "personal" and profile["id"] in self.archived():
            raise ValueError("请先恢复已归档风格，再将其设为当前风格")
        if scope == "personal" and source == "project":
            raise ValueError("个人配置只能激活个人或内置风格")
        self.inherited((source, path, profile))
        previous = None
        if scope == "project" and self.config(scope):
            try:
                previous = self.project_resolution()
            except (ValueError, OSError):
                # 即使原档案已移走，仍允许切换到有效版本。
                pass
        config = self.config(scope) or PROJECT_OPTIONS
        config = config | {"activeStyle": profile["id"], "styleVersion": profile["version"], "styleSource": source}
        if scope == "personal":
            write_atomic(self.config_path(scope), json_text(config))
            return config
        resolved = self.project_resolution(config=config)
        write_atomic(self.config_path(scope), json_text(config))
        return config | {"warnings": resolved["warnings"]} | inspect_project(
            self, resolved, refresh=True, previous=previous)

    def persist(self, source, update):
        data = validate_profile(source)
        style_dir = self.roots["personal"] / data["id"]
        existing = [item.name for item in style_dir.iterdir() if item.is_dir() and re.fullmatch(VERSION, item.name)] if style_dir.is_dir() else []
        if update and (not existing or version_key(data["version"]) <= max(map(version_key, existing))):
            raise ValueError("更新个人风格时，档案必须已存在且版本号必须递增")
        if existing and not update:
            raise ValueError("该风格已存在，请提高版本号并执行 update")
        self.inherited(("personal", source.resolve(), data))
        return save_profile(style_dir / data["version"], profile_files(source))

def profile_files(directory, *, vendored=False):
    payload = {name: (directory / name).read_bytes() for name in PROFILE_FILES}
    payload.update(portable_templates(directory))
    data = read_yaml(directory / "style.yaml")
    if vendored and "extends" in data:
        data["extends"]["source"] = "project"
        payload["style.yaml"] = yaml.safe_dump(data, sort_keys=False, allow_unicode=True).encode("utf-8")
    changes = data["changelog"]
    changelog = "# 变更记录\n\n" + "\n\n".join(f"## {change['version']}\n\n{change['summary']}" for change in changes) + "\n"
    payload["CHANGELOG.md"] = changelog.encode("utf-8")
    return payload

def save_profile(target, payload):
    if target.exists() or target.is_symlink():
        raise FileExistsError(f"{target}: 目标路径已存在")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as stage:
        profile = Path(stage) / "profile"
        profile.mkdir()
        for name, contents in payload.items():
            destination = profile / name
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(contents)
        os.rename(profile, target)
    return str(target)

def clone(library, identifier, new_id, target):
    if not re.fullmatch(ID, new_id) or len(new_id) > 64:
        raise ValueError("派生档案 ID 无效")
    selected = library.resolve(identifier)
    source, _, parent = selected
    _, ancestors = library.inherited(selected)
    if parent["id"] == new_id:
        raise ValueError("请为派生档案使用新的 ID")
    now = date.today().isoformat()
    derivative = {
        "id": new_id, "name": new_id, "description": f"派生自 {parent['name']}",
        "version": "1.0.0", "status": "draft", "extends": {"id": parent["id"], "version": parent["version"], "source": source},
        "createdAt": now, "updatedAt": now, "changelog": [{"version": "1.0.0", "summary": "创建派生档案。"}],
    }
    with tempfile.TemporaryDirectory() as stage:
        staging = Path(stage)
        (staging / "tokens.css").write_text("/* 继承父档案的设计变量。 */\n", encoding="utf-8")
        for name, title in PROFILE_DOCUMENTS.items():
            (staging / name).write_text(f"# {title}\n\n默认沿用 {parent['id']}@{parent['version']} 的规则，可在此记录覆盖项。\n", encoding="utf-8")
        (staging / "style.yaml").write_text(yaml.safe_dump(derivative, sort_keys=False, allow_unicode=True), encoding="utf-8")
        validate_profile(staging)
        return save_profile(target, profile_files(staging) | inherited_preview(ancestors))

def doctor(library):
    project = library.project
    manifest, deps = read_package(project)
    stacks = [name for name in ("next", "react", "vue", "nuxt", "svelte", "astro", "@angular/core", "vite") if name in deps]
    packages = {"antd", "ant-design-vue", "element-plus", "naive-ui", "react-aria-components", "radix-ui",
                "reka-ui", "lucide-react", "lucide-vue-next", "@lucide/vue", "motion", "motion-v",
                "vuetify", "shadcn", "shadcn-vue", "tailwindcss", "react-aria"}
    prefixes = ("@radix-ui/", "@mui/", "@headlessui/", "@ariakit/", "@base-ui/", "@tanstack/",
                "@floating-ui/", "@chakra-ui/", "@mantine/", "@react-aria/", "@ant-design/")
    components = [name for name in deps if name in packages or name.startswith(prefixes)]
    kit = "shadcn-vue" if "vue" in deps or "nuxt" in deps else "shadcn"
    if (project / "components.json").is_file() and kit not in components:
        components.append(kit)
    local = [str(file.relative_to(project)) for folder in (project / "components", project / "src/components")
             if folder.is_dir() for file in sorted(folder.rglob("*"))
             if file.suffix in {".vue", ".tsx", ".jsx", ".svelte", ".js", ".ts"} and file.is_file()]
    locks = [name for name in ("pnpm-lock.yaml", "package-lock.json", "yarn.lock", "bun.lock", "bun.lockb") if (project / name).is_file()]
    roots = [project / folder for folder in (".agents/skills", ".claude/skills", ".dsh/skills")]
    codex_home = Path(os.environ.get("CODEX_HOME", Path.home() / ".codex"))
    claude_home = Path(os.environ.get("CLAUDE_CONFIG_DIR", Path.home() / ".claude"))
    roots += [Path.home() / ".agents/skills", codex_home / "skills", claude_home / "skills",
              Path(os.environ.get("DSH_HOME", Path.home() / ".dsh")) / "skills"]
    caches = [home / "plugins" / "cache" for home in (codex_home, claude_home)]
    token_paths = [str(path.relative_to(project)) for folder in (project, project / "src", project / "app", project / "styles", project / "src/styles")
                   if folder.is_dir() for path in folder.glob("*token*.css") if path.is_file()]
    style_status = None
    if library.config_path("project").is_file():
        try:
            resolved = library.project_resolution()
            style_status = {key: resolved[key] for key in ("reference", "warnings")} | inspect_project(library, resolved)
        except (OSError, ValueError, yaml.YAMLError) as error:
            style_status = {"issues": [str(error)]}
    try:
        target, warnings = library.target(library.selection())
    except (OSError, ValueError) as error:
        if library.framework_version is not None or not style_status or "issues" not in style_status:
            raise
        target, warnings = {}, [str(error)]
    return {
        **target, "warnings": warnings,
        "project": str(project), "frameworks": stacks, "packageManager": manifest.get("packageManager"),
        "lockfiles": locks, "componentLibraries": components, "localComponents": local, "tokenFiles": token_paths,
        "styleStatus": style_status,
        "projectFiles": [name for name in ("PRODUCT.md", "DESIGN.md", ".yi-ui/config.json", ".impeccable/config.json")
                         if (project / name).is_file()],
        "impeccableSkillFiles": discover_skill("impeccable", roots, caches), "impeccableExecutable": shutil.which("impeccable"),
        "impeccableLaunchers": [str(root / "impeccable/scripts/impeccable") for root in roots
                                if (root / "impeccable/scripts/impeccable").is_file()],
        "modernWebGuidanceSkillFiles": discover_skill("modern-web-guidance", roots, caches),
        "modernWebGuidanceExecutable": shutil.which("modern-web-guidance"),
        "modernWebGuidanceProjectConfig": (project / ".mwgrc").is_file(),
        "shadcnSkillFiles": discover_skill("shadcn", roots, caches),
        "shadcnVueSkillFiles": discover_skill("shadcn-vue", roots, caches),
        "motionSkillFiles": discover_skill("motion", roots, caches),
        "bundledSkillFiles": {name: str(path) for name in ("shadcn", "shadcn-vue", "motion", "motion/animate")
                              if (path := PLUGIN / "references/upstream" / name / "SKILL.md").is_file()},
        "previewVersions": read_json(PLUGIN / "assets/kit/versions.json"),
        "python": sys.version.split()[0], "yaml": importlib.metadata.version("PyYAML"),
    }

def discover_skill(name, roots, caches):
    candidates = [root / name / "SKILL.md" for root in roots]
    for cache in caches:
        candidates.extend(sorted(cache.glob(f"*/{name}/*/skills/{name}/SKILL.md")))
    entries = []
    seen = set()
    for skill in candidates:
        if not skill.is_file() or skill.resolve() in seen:
            continue
        seen.add(skill.resolve())
        meta = read_skill_yaml(skill.read_text(encoding="utf-8").split("---", 2))
        extra = meta.get("metadata")
        version = meta.get("version") or (extra.get("version") if isinstance(extra, dict) else None)
        if not version and skill.parents[3].name == name:
            version = skill.parents[2].name
        entries.append({"path": str(skill), "version": version})
    return entries

def read_skill_yaml(parts):
    if len(parts) < 3 or parts[0].strip():
        return {}
    try:
        data = yaml.safe_load(parts[1])
        return data if isinstance(data, dict) else {}
    except yaml.YAMLError:
        return {}

def init_project(library, style):
    library.ensure_external_project()
    library.project.mkdir(parents=True, exist_ok=True)
    greenfield = not any(path.name not in {".git", ".gitignore", ".yi-ui"} for path in library.project.iterdir())
    existing = library.config("project")
    if existing and style:
        scope, _, profile = library.resolve(style)
        if (scope, profile["id"], profile["version"]) != (existing["styleSource"], existing["activeStyle"], existing["styleVersion"]):
            raise ValueError("项目已有生效的风格。请使用 style activate 切换。")
    if not existing:
        current = library.selection()
        reference = style or f"{current['styleSource']}:{current['activeStyle']}@{current['styleVersion']}"
        scope, path, profile = library.resolve(reference)
        library.inherited((scope, path, profile))
        config = PROJECT_OPTIONS | {"activeStyle": profile["id"], "styleVersion": profile["version"], "styleSource": scope}
        target, _ = library.target(current)
        config.update(target)
        write_new(library.config_path("project"), json_text(config))
    resolved = library.project_resolution(required=True)
    if existing and existing != resolved["config"]:
        write_atomic(library.config_path("project"), json_text(resolved["config"]))
    generated = []
    if write_new(library.project / "PRODUCT.md", f"# {library.project.name}\n\n在此记录产品用户及其核心任务。\n"):
        generated.append("PRODUCT.md")
    design_doc = "# 设计说明\n\n" + design_block(resolved) + "\n"
    if write_new(library.project / DESIGN, design_doc):
        generated.append(DESIGN)
    if greenfield:
        if write_new(library.project / TOKENS, token_text(resolved)):
            generated.append(TOKENS)
        (library.project / "src" / "components").mkdir(parents=True, exist_ok=True)
    return {"created": generated, **resolved, **inspect_project(library, resolved)}

def style_action(args, library):
    action = args.action
    if action == "list":
        return [
            str(scope) + ":" + folder.name
            for scope in SOURCES if library.roots[scope].is_dir()
            for folder in sorted(library.roots[scope].iterdir())
            if folder.is_dir() and (scope != "personal" or args.all or folder.name not in library.archived())
        ]
    if action == "show":
        return library.inherited(library.resolve(args.reference))[0]
    if action == "compare":
        left, right = [json_text(library.inherited(library.resolve(identifier))[0]).splitlines() for identifier in (args.left, args.right)]
        return "\n".join(difflib.unified_diff(left, right, args.left, args.right, lineterm="")) or "风格档案一致。"
    if action == "activate":
        return library.activate(args.reference, args.scope)
    if action in ("create", "update"):
        return library.persist(Path(args.directory).resolve(), action == "update")
    if action == "clone":
        return clone(library, args.reference, args.new_id, Path(args.into).resolve())
    if action in ("archive", "restore"):
        library.resolve(f"personal:{args.reference}")
        archived = library.archived()
        archived.add(args.reference) if action == "archive" else archived.discard(args.reference)
        write_atomic(library.archive_file(), json_text(sorted(archived)))
        return sorted(archived)
    entry = library.resolve(args.reference)
    if action == "export":
        payload = profile_files(entry[1])
        if "extends" in entry[2]:
            _, sources = library.inherited(entry)
            payload.update(inherited_preview(sources[:-1]))
        return save_profile(Path(args.into).resolve(), payload)
    pending = []
    library.ensure_external_project()
    _, sources = library.inherited(entry)
    for _, path, profile in sources:
        target = library.roots["project"] / profile["id"] / profile["version"]
        payload = profile_files(path, vendored=True)
        if target.exists() or target.is_symlink():
            if target.is_symlink() or not target.is_dir() or any(
                not (target / file).is_file() or (target / file).read_bytes() != payload[file] for file in PROFILE_FILES
            ):
                raise ValueError(f"{target}: 项目已有的档案与待复制版本不同")
            templates = target / "templates"
            if templates.is_symlink():
                raise ValueError(f"{templates}: 模板目录不可使用符号链接")
            missing = templates / "_yi-ui" if templates.is_dir() else templates
            if not missing.exists() and not missing.is_symlink():
                prefix = missing.relative_to(target).as_posix() + "/"
                assets = {key.removeprefix(prefix): value for key, value in payload.items() if key.startswith(prefix)}
                if assets:
                    pending.append((missing, assets))
        else:
            pending.append((target, payload))
    return [save_profile(target, payload) for target, payload in pending]

def feedback_action(args, library):
    if args.scope == "project" and args.action != "list":
        library.ensure_external_project()
    directory = (library.home if args.scope == "personal" else library.state) / "feedback"
    if args.action == "list":
        return [read_json(path) for path in sorted(directory.glob("*.json"))]
    if args.action == "add":
        if not args.text.strip():
            raise ValueError("请填写用户的具体反馈")
        entry = {"id": uuid.uuid4().hex, "category": args.category, "text": args.text, "status": "candidate", "createdAt": date.today().isoformat()}
    else:
        if not re.fullmatch(r"[0-9a-f]{32}", args.id):
            raise ValueError("反馈 ID 无效")
        entry = read_json(directory / f"{args.id}.json")
        entry.update(status=args.status, updatedAt=date.today().isoformat())
    write_atomic(directory / f"{entry['id']}.json", json_text(entry))
    return entry

def run(args):
    library = Library(Path(args.project), Path(os.environ.get("YI_UI_HOME") or Path.home() / ".yi-ui").expanduser(),
                      getattr(args, "framework", None), getattr(args, "framework_version", None))
    if args.command == "doctor":
        return doctor(library)
    if args.command == "check-controls":
        return check_controls(library.project / item for item in args.paths)
    if args.command == "check":
        return check_page(args, library)
    if args.command in ("component", "recipe"):
        return run_components(args, library, doctor(library) if args.action == "recommend" else {})
    if args.command in ("registry", "playground"):
        return run_registry(args, library)
    if args.command == "style":
        return style_action(args, library)
    if args.command == "feedback":
        return feedback_action(args, library)
    if args.command == "template":
        if args.action == "list":
            active = library.selection()
            reference = args.profile or f"{active['styleSource']}:{active['activeStyle']}@{active['styleVersion']}"
            target, warnings = library.target(active)
            entries = template_catalog(library, reference, original=args.original)
            return [{**entry, **target, "warnings": warnings,
                     "previewUrl": preview_link(entry["entry"], target["framework"])} for entry in entries]
        return capture_template_piece(library, args.profile, args.template, args.kind,
                                      args.name, Path(args.directory), args.scope)
    if args.action == "init":
        return init_project(library, args.style)
    return library.check_project(args.action)

def parser():
    cli = framework_flags(argparse.ArgumentParser(description=__doc__))
    cli.add_argument("--project", default=".", help="目标项目目录")
    commands = cli.add_subparsers(dest="command", required=True)
    framework_flags(commands.add_parser("doctor"))
    registry = framework_flags(commands.add_parser("registry", help="查询本地 shadcn 注册表"))
    actions = registry.add_subparsers(dest="action", required=True)
    framework_flags(actions.add_parser("list", help="列出可安装的条目")).add_argument("query", nargs="?", default="")
    framework_flags(actions.add_parser("inspect", help="查看注册表源码及安装命令")).add_argument("query")
    playground = framework_flags(commands.add_parser("playground", help="获取组件工坊地址"))
    playground.add_argument("item", nargs="?", help="要预览的注册表条目 ID")
    playground.add_argument("--profile", help="使用内置预览风格")
    playground.add_argument("--open", action="store_true", help="在默认浏览器打开")
    for command, actions in (("component", ("search", "recommend", "inspect", "preview")),
                             ("recipe", ("list", "inspect", "preview"))):
        group = framework_flags(commands.add_parser(command)).add_subparsers(dest="action", required=True)
        for action in actions:
            sub = framework_flags(group.add_parser(action))
            if action in ("search", "list"):
                sub.add_argument("query", nargs="?", default="")
            else:
                sub.add_argument("query")
            sub.add_argument("--profile")
            if action == "preview":
                sub.add_argument("--out", help="新建的预览 HTML 路径")
    controls = commands.add_parser("check-controls", help="检查业务组件源码中的原生控件及替代组件")
    controls.add_argument("paths", nargs="+", help="相对于项目目录的业务源码文件或目录")
    check = commands.add_parser("check", help="用 Chromium 验证真实页面")
    check.add_argument("target", help="本地页面路径或开发地址")
    check.add_argument("--shots", help="截图目录")
    check.add_argument("--expect", action="append", default=[], help="页面必须存在的 CSS 选择器")
    check.add_argument("--probe", action="append", default=[], help="依次点击的非破坏性操作选择器")

    template = framework_flags(commands.add_parser("template", help="查看模板并保存可复用的页面或组件"))
    template_actions = template.add_subparsers(dest="action", required=True)
    listing = framework_flags(template_actions.add_parser("list", help="列出指定风格或当前风格的模板"))
    listing.add_argument("--profile")
    listing.add_argument("--original", action="store_true", help="排除项目和个人后续保存的页面及组件")
    capture = template_actions.add_parser("capture", help="保存已验证的页面或组件目录")
    capture.add_argument("kind", choices=("page", "component"))
    capture.add_argument("name")
    capture.add_argument("directory")
    capture.add_argument("--profile", required=True)
    capture.add_argument("--template", required=True)
    capture.add_argument("--scope", choices=("project", "personal"), default="project")

    project = framework_flags(commands.add_parser("project")).add_subparsers(dest="action", required=True)
    framework_flags(project.add_parser("init")).add_argument("--style")
    framework_flags(project.add_parser("resolve"))
    project.add_parser("validate")
    project.add_parser("sync", help="按活动风格刷新未手改的设计说明与项目变量")
    style = commands.add_parser("style").add_subparsers(dest="action", required=True)
    style.add_parser("list").add_argument("--all", action="store_true")
    comparison = style.add_parser("compare")
    comparison.add_argument("left")
    comparison.add_argument("right")
    for action in ("show", "activate", "clone", "archive", "restore", "export", "vendor"):
        entry = style.add_parser(action)
        entry.add_argument("reference")
        if action == "clone":
            entry.add_argument("new_id")
        if action in ("clone", "export"):
            entry.add_argument("--into", required=True)
        if action == "activate":
            entry.add_argument("--scope", choices=("project", "personal"), default="project")
    for action in ("create", "update"):
        style.add_parser(action).add_argument("directory")
    group = commands.add_parser("feedback")
    group.add_argument("--scope", choices=("project", "personal"), default="project")
    feedback = group.add_subparsers(dest="action", required=True)
    feedback.add_parser("list")
    add = feedback.add_parser("add")
    add.add_argument("category", choices=CATEGORIES)
    add.add_argument("text")
    status = feedback.add_parser("status")
    status.add_argument("id")
    status.add_argument("status", choices=STATUSES)
    return cli

def main():
    try:
        args = parser().parse_args()
        result = run(args)
        print(result if isinstance(result, str) else json_text(result).rstrip())
        if args.command in ("check", "check-controls") and result["issues"]:
            sys.exit(1)
    except (OSError, ValueError, yaml.YAMLError) as error:
        sys.exit(str(error))

if __name__ == "__main__":
    main()
