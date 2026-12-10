"""Manage yi-ui styles and project context independently of the host agent."""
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

PLUGIN = Path(__file__).resolve().parents[1]
BUILTIN = PLUGIN / "assets" / "style-profiles"
PROFILE_FILES = ("style.yaml", "DESIGN.md", "tokens.css", "layout.md", "interaction.md", "motion.md", "anti-patterns.md")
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
                raise ConstructorError(None, None, f"Expected a unique string key, got {key!r}", node.start_mark)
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
        raise ValueError(f"{path}: YAML aliases are unsupported")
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
            raise ValueError(f"{path}: invalid or duplicate CSS declaration: {declaration.strip()}")
        result[match[1]] = match[2]
    return result

def validate_profile(directory):
    for name in PROFILE_FILES:
        item = directory / name
        if item.is_symlink() or not item.is_file():
            raise ValueError(f"{item}: expected a regular profile file")
        if name != "tokens.css" and not item.read_text(encoding="utf-8").strip():
            raise ValueError(f"{item}: empty profile file")
    file = directory / "style.yaml"
    data = read_yaml(file)
    validate_schema(data, "style-profile", file)
    if data["createdAt"] > data["updatedAt"]:
        raise ValueError(f"{file}: updatedAt predates creation")
    changes = [item["version"] for item in data["changelog"]]
    if len(set(changes)) != len(changes) or data["version"] not in changes:
        raise ValueError(f"{file}: changelog needs a unique entry for {data['version']}")
    css_path = directory / "tokens.css"
    css = re.sub(r"/\*[\s\S]*?\*/", "", css_path.read_text(encoding="utf-8"))
    root_pattern = r":root\s*\{([^{}]*)\}"
    dark_pattern = r':root\[data-theme="dark"\]\s*\{([^{}]*)\}'
    for name, pattern in (("light", root_pattern), ("dark", dark_pattern)):
        blocks = re.findall(pattern, css)
        if len(blocks) > 1:
            raise ValueError(f"{css_path}: duplicate {name} token block")
        colors = data.get("colors", {}).get(name, {})
        if "extends" not in data and not THEME_ROLES <= colors.keys():
            raise ValueError(f"{file}: {name} requires all semantic theme colors")
        tokens = data.get("tokens", {}) if name == "light" else {}
        expected = {f"--yi-{key}": value for key, value in (colors | tokens).items()}
        if not colors.keys().isdisjoint(tokens):
            raise ValueError(f"{file}: color names and shared token names must be distinct")
        actual = declarations(blocks[0], css_path) if blocks else {}
        scheme = actual.pop("color-scheme", name)
        if scheme != name or actual != expected:
            raise ValueError(f"{css_path}: {name} CSS values differ from style.yaml")
    if re.sub(root_pattern + "|" + dark_pattern, "", css).strip():
        raise ValueError(f"{css_path}: use only the two documented theme selectors")
    return data

class Library:
    def __init__(self, project, home):
        self.project = project.resolve()
        self.state = self.project / ".yi-ui"
        self.home = home.resolve()
        if self.home.is_relative_to(PLUGIN):
            raise ValueError("YI_UI_HOME must be outside the plugin installation")
        self.roots = {"builtin": BUILTIN, "personal": self.home / "styles", "project": self.state / "styles"}

    def config_path(self, scope):
        return (self.state if scope == "project" else self.home) / "config.json"

    def ensure_external_project(self):
        if self.project.is_relative_to(PLUGIN) or self.state.resolve().is_relative_to(PLUGIN):
            raise ValueError("Choose a project outside the plugin installation")

    def config(self, scope, required=False):
        path = self.config_path(scope)
        if not path.exists() and not required:
            return None
        data = read_json(path)
        validate_schema(data, "project-config", path)
        return data

    def selection(self):
        return self.config("project") or self.config("personal") or {
            "activeStyle": "claude-desktop", "styleVersion": "1.0.0", "styleSource": "builtin", **PROJECT_OPTIONS,
        }

    def resolve(self, identifier, *, parent_sources=SOURCES):
        match = re.fullmatch(rf"(?:(project|personal|builtin):)?({ID})(?:@({VERSION}))?", identifier)
        if not match or len(match[2]) > 64:
            raise ValueError(f"Invalid style identifier: {identifier}")
        source, style_id, version = match.groups()
        for scope in (source,) if source else parent_sources:
            path = self.roots[scope] / style_id
            if not path.is_dir() or path.is_symlink():
                continue
            if scope == "builtin":
                candidates = [path]
            else:
                candidates = [entry for entry in path.iterdir()
                              if re.fullmatch(VERSION, entry.name) and entry.is_dir() and not entry.is_symlink()]
                candidates.sort(key=lambda entry: version_key(entry.name), reverse=True)
                if version is not None:
                    candidates = [entry for entry in candidates if entry.name == version]
            for candidate in candidates:
                profile = validate_profile(candidate)
                if profile["id"] != style_id or (scope != "builtin" and profile["version"] != candidate.name):
                    raise ValueError(f"{candidate}: wrong profile ID or version")
                if version is None or profile["version"] == version:
                    return scope, candidate, profile
        raise ValueError(f"Style not found: {identifier}")

    def inherited(self, entry, chain=()):
        scope, directory, data = entry
        if directory in chain:
            raise ValueError(f"Inheritance cycle at {directory}")
        parent = data.get("extends")
        if not parent:
            return data, [entry]
        # Personal profiles can be shared across projects with stable parent lookup.
        scopes = SOURCES[SOURCES.index(scope):]
        parent_scope = parent.get("source")
        if parent_scope is not None and parent_scope not in scopes:
            raise ValueError(f"A {scope} profile cannot inherit from a {parent_scope} profile")
        parent_reference = (f"{parent_scope}:" if parent_scope else "") + f"{parent['id']}@{parent['version']}"
        ancestor = self.resolve(parent_reference, parent_sources=scopes)
        values, sources = self.inherited(ancestor, (*chain, directory))
        values = {key: value for key, value in values.items() if key != "extends"}
        return merge(values, data), [*sources, entry]

    def project_resolution(self, required=False):
        config = self.config("project", required=required) or self.selection()
        reference = f"{config['styleSource']}:{config['activeStyle']}@{config['styleVersion']}"
        merged, trace = self.inherited(self.resolve(reference))
        overrides = self.state / "overrides" / "style.yaml"
        if overrides.exists():
            values = read_yaml(overrides)
            allowed = {"layout", "density", "interaction", "motion", "responsive"}
            if not isinstance(values, dict) or not values.keys() <= allowed or not all(isinstance(v, dict) for v in values.values()):
                raise ValueError(f"{overrides}: may only override {', '.join(sorted(allowed))}")
            merged = merge(merged, values)
        return {"config": config, "profile": merged, "resources": [str(path) for _, path, _ in trace]}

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
            raise ValueError("Restore the archived style before activation")
        if scope == "personal" and source == "project":
            raise ValueError("Personal activation needs a personal or built-in style")
        self.inherited((source, path, profile))
        config = self.config(scope) or PROJECT_OPTIONS
        config = config | {"activeStyle": profile["id"], "styleVersion": profile["version"], "styleSource": source}
        write_atomic(self.config_path(scope), json_text(config))
        return config

    def persist(self, source, update):
        data = validate_profile(source)
        style_dir = self.roots["personal"] / data["id"]
        existing = [item.name for item in style_dir.iterdir() if item.is_dir() and re.fullmatch(VERSION, item.name)] if style_dir.is_dir() else []
        if update and (not existing or version_key(data["version"]) <= max(map(version_key, existing))):
            raise ValueError("Update requires an existing personal style and a higher version")
        if existing and not update:
            raise ValueError("The style exists, use update with a higher version")
        self.inherited(("personal", source.resolve(), data))
        return save_profile(style_dir / data["version"], profile_files(source))

def profile_files(directory, *, vendored=False):
    payload = {name: (directory / name).read_bytes() for name in PROFILE_FILES}
    data = read_yaml(directory / "style.yaml")
    if vendored and "extends" in data:
        data["extends"]["source"] = "project"
        payload["style.yaml"] = yaml.safe_dump(data, sort_keys=False, allow_unicode=True).encode("utf-8")
    changes = data["changelog"]
    changelog = "# Changelog\n\n" + "\n\n".join(f"## {change['version']}\n\n{change['summary']}" for change in changes) + "\n"
    payload["CHANGELOG.md"] = changelog.encode("utf-8")
    return payload

def save_profile(target, payload):
    if target.exists() or target.is_symlink():
        raise FileExistsError(f"{target}: destination already exists")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as stage:
        profile = Path(stage) / "profile"
        profile.mkdir()
        for name, contents in payload.items():
            (profile / name).write_bytes(contents)
        os.rename(profile, target)
    return str(target)

def clone(library, identifier, new_id, target):
    if not re.fullmatch(ID, new_id) or len(new_id) > 64:
        raise ValueError("Invalid derivative ID")
    source, _, parent = library.resolve(identifier)
    if parent["id"] == new_id:
        raise ValueError("Use a distinct ID for a derivative")
    now = date.today().isoformat()
    derivative = {
        "id": new_id, "name": new_id, "description": f"Derived from {parent['name']}",
        "version": "1.0.0", "status": "draft", "extends": {"id": parent["id"], "version": parent["version"], "source": source},
        "createdAt": now, "updatedAt": now, "changelog": [{"version": "1.0.0", "summary": "Create derivative."}],
    }
    with tempfile.TemporaryDirectory() as stage:
        staging = Path(stage)
        for name in PROFILE_FILES[1:]:
            if name == "tokens.css":
                (staging / name).write_text("/* Inherits the parent tokens. */\n", encoding="utf-8")
            else:
                (staging / name).write_text(f"# {name.removesuffix('.md')}\n\nInherits {parent['id']}@{parent['version']} unless overridden.\n", encoding="utf-8")
        (staging / "style.yaml").write_text(yaml.safe_dump(derivative, sort_keys=False, allow_unicode=True), encoding="utf-8")
        validate_profile(staging)
        return save_profile(target, profile_files(staging))

def doctor(library):
    project = library.project
    manifest = read_json(project / "package.json") if (project / "package.json").is_file() else {}
    deps = manifest.get("dependencies", {}) | manifest.get("devDependencies", {})
    stacks = [name for name in ("next", "react", "vue", "svelte", "astro", "@angular/core", "vite") if name in deps]
    components = [name for name in deps if name.startswith(("@radix-ui/", "@mui/", "@headlessui/", "@ariakit/"))]
    locks = [name for name in ("pnpm-lock.yaml", "package-lock.json", "yarn.lock", "bun.lock", "bun.lockb") if (project / name).is_file()]
    roots = [project / folder for folder in (".agents/skills", ".claude/skills", ".dsh/skills")]
    roots += [Path.home() / ".agents/skills", Path(os.environ.get("CODEX_HOME", Path.home() / ".codex")) / "skills",
              Path(os.environ.get("CLAUDE_CONFIG_DIR", Path.home() / ".claude")) / "skills",
              Path(os.environ.get("DSH_HOME", Path.home() / ".dsh")) / "skills"]
    entries = []
    for root in roots:
        skill = root / "impeccable" / "SKILL.md"
        if skill.is_file():
            parts = skill.read_text(encoding="utf-8").split("---", 2)
            meta = read_skill_yaml(parts)
            entries.append({"path": str(skill), "version": meta.get("version") or (meta.get("metadata") or {}).get("version")})
    token_paths = [str(path.relative_to(project)) for folder in (project, project / "src", project / "app", project / "styles")
                   if folder.is_dir() for path in folder.glob("*token*.css") if path.is_file()]
    return {
        "project": str(project), "frameworks": stacks, "packageManager": manifest.get("packageManager"),
        "lockfiles": locks, "componentLibraries": components, "tokenFiles": token_paths,
        "projectFiles": [name for name in ("PRODUCT.md", "DESIGN.md", ".yi-ui/config.json", ".impeccable/config.json")
                         if (project / name).is_file()],
        "impeccableSkillFiles": entries, "impeccableExecutable": shutil.which("impeccable"),
        "python": sys.version.split()[0], "yaml": importlib.metadata.version("PyYAML"),
    }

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
            raise ValueError("This project already has an active style. To switch, use style activate.")
    if not existing:
        current = library.selection()
        reference = style or f"{current['styleSource']}:{current['activeStyle']}@{current['styleVersion']}"
        scope, path, profile = library.resolve(reference)
        library.inherited((scope, path, profile))
        config = PROJECT_OPTIONS | {"activeStyle": profile["id"], "styleVersion": profile["version"], "styleSource": scope}
        write_new(library.config_path("project"), json_text(config))
    resolved = library.project_resolution(required=True)
    generated = []
    if write_new(library.project / "PRODUCT.md", f"# {library.project.name}\n\nDocument the product's users and core tasks here.\n"):
        generated.append("PRODUCT.md")
    design = resolved["profile"]
    design_doc = f"# Design\n\nStyle seed: {design['name']} {design['version']}.\n\n" + design["description"] + "\n"
    if write_new(library.project / "DESIGN.md", design_doc):
        generated.append("DESIGN.md")
    if greenfield:
        token_text = "\n".join((Path(resource) / "tokens.css").read_text(encoding="utf-8") for resource in resolved["resources"])
        if write_new(library.project / "src" / "styles" / "tokens.css", token_text):
            generated.append("src/styles/tokens.css")
        (library.project / "src" / "components").mkdir(parents=True, exist_ok=True)
    return {"created": generated, **resolved}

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
        return "\n".join(difflib.unified_diff(left, right, args.left, args.right, lineterm="")) or "Profiles match."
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
        return save_profile(Path(args.into).resolve(), profile_files(entry[1]))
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
                raise ValueError(f"{target}: existing profile differs from the vendored version")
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
            raise ValueError("Feedback must include the user's observation")
        entry = {"id": uuid.uuid4().hex, "category": args.category, "text": args.text, "status": "candidate", "createdAt": date.today().isoformat()}
    else:
        if not re.fullmatch(r"[0-9a-f]{32}", args.id):
            raise ValueError("Invalid feedback ID")
        entry = read_json(directory / f"{args.id}.json")
        entry.update(status=args.status, updatedAt=date.today().isoformat())
    write_atomic(directory / f"{entry['id']}.json", json_text(entry))
    return entry

def run(args):
    library = Library(Path(args.project), Path(os.environ.get("YI_UI_HOME") or Path.home() / ".yi-ui").expanduser())
    if args.command == "doctor":
        return doctor(library)
    if args.command == "style":
        return style_action(args, library)
    if args.command == "feedback":
        return feedback_action(args, library)
    if args.action == "init":
        return init_project(library, args.style)
    return library.project_resolution(required=args.action == "validate")

def parser():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--project", default=".", help="target project directory")
    commands = cli.add_subparsers(dest="command", required=True)
    commands.add_parser("doctor")

    project = commands.add_parser("project").add_subparsers(dest="action", required=True)
    project.add_parser("init").add_argument("--style")
    project.add_parser("resolve")
    project.add_parser("validate")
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
        result = run(parser().parse_args())
        print(result if isinstance(result, str) else json_text(result).rstrip())
    except (OSError, ValueError, yaml.YAMLError) as error:
        sys.exit(str(error))

if __name__ == "__main__":
    main()
