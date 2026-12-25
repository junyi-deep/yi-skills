import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

import yaml

PLUGIN = Path(__file__).resolve().parents[1] / "plugins" / "yi-ui"
SCRIPT = PLUGIN / "scripts" / "yi_ui.py"

class StyleWorkflow(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.project = self.root / "project"
        self.home = self.root / "personal"

    def cli(self, *args, fail=None):
        result = subprocess.run([sys.executable, str(SCRIPT), "--project", str(self.project), *map(str, args)],
                                env={**os.environ, "YI_UI_HOME": str(self.home)}, capture_output=True, text=True)
        if fail:
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(fail, result.stderr)
            return
        self.assertEqual(result.returncode, 0, result.stderr)
        try:
            return json.loads(result.stdout)
        except json.JSONDecodeError:
            return result.stdout.strip()

    def test_control_source_audit_and_capture(self):
        base = self.project / "src"
        base.mkdir(parents=True)
        (base / "bad.tsx").write_text(
            "export const Settings = () => <><select><option>全部</option></select>\n"
            "<Input type='date'/><div role='button'/><NativeSelect/></>")
        (base / "bad.vue").write_text("""<template><component :is="'input'"/><dialog /></template>""")
        (base / "dynamic.ts").write_text("""document.createElement("button"); window.confirm('删除？'); prompt('名称')""")
        result = subprocess.run([sys.executable, str(SCRIPT), "--project", str(self.project), "check-controls", "src"],
                                capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        data = json.loads(result.stdout)
        self.assertEqual(data["files"], 3)
        self.assertEqual({item["control"] for item in data["issues"]},
                         {"select", "option", "date", "button", "NativeSelect", "dialog", "input", "confirm", "prompt"})
        self.assertIn(2, [issue["line"] for issue in data["issues"]])
        self.cli("template", "capture", "component", "bad", base,
                 "--profile", "builtin:chatgpt", "--template", "conversation", fail="业务层禁止")
        good = base / "good.tsx"
        good.write_text("""// <select> 是反例
const sample = createElement(Text, "button")
export const Filter = () => <Select><SelectTrigger/><SelectContent/></Select>""")
        self.assertEqual(self.cli("check-controls", "src/good.tsx"), {"files": 1, "issues": []})
        self.cli("check-controls", "src/missing.vue", fail="检查路径不存在")

    def test_component_recommendations_and_previews(self):
        self.project.mkdir()
        (self.project / "components.json").write_text("{}")
        (self.project / "components").mkdir()
        (self.project / "components/Field.tsx").touch()
        choice = self.cli("component", "recommend", "Agent 参数配置")
        self.assertIn("shadcn", choice["libraries"])
        self.assertIn("components/Field.tsx", choice["projectComponents"])
        self.assertEqual(choice["recipe"]["id"], "preferences")
        self.assertIn("number-field", [item["id"] for item in choice["components"]])
        items = self.cli("component", "search")
        shared = {item["id"]: item for item in items if item["template"] == "shared"}
        self.assertGreaterEqual(len(shared), 44)
        for item in shared.values():
            self.assertEqual(Path(item["entry"]), Path(item["path"]) / "index.tsx")
            self.assertTrue(Path(item["entry"]).is_file())
            self.assertTrue((Path(item["path"]) / "index.vue").is_file())
            self.assertTrue(item["states"] and item["scenarios"])
            self.assertTrue(all(1 <= int(rule) <= 30 for rule in item["rules"]))
        recipes = self.cli("recipe", "list")
        self.assertEqual({item["mode"] for item in recipes}, {"Operate", "Read", "Persuade", "Experience"})
        for recipe in recipes:
            self.assertGreaterEqual(len(recipe["references"]), 3)
            self.assertTrue(set(recipe["components"]).issubset(shared))
            self.assertEqual(len(recipe["dials"]), 5)
        target = self.root / "picker.html"
        self.cli("component", "preview", "shared/model-picker", "--out", target)
        self.assertIn('<div id="root" data-item="model-picker"', target.read_text())
        self.assertIn((PLUGIN / "assets/runtime/react.js").read_text()[:200], target.read_text())
        self.cli("component", "preview", "shared/model-picker", "--out", target, fail="已存在")
        self.cli("recipe", "preview", "unknown", fail="未知页面组合")

    def test_select_framework_without_rewriting_dependencies(self):
        self.project.mkdir()
        package = self.project / "package.json"
        manifest = '{"dependencies":{"vue":"^3.5.7"}}'
        package.write_text(manifest)
        initial = self.cli("project", "init")
        config = self.project / ".yi-ui/config.json"
        self.assertEqual(initial["framework"], "vue")
        self.assertEqual(initial["frameworkVersion"], "3.5.7")
        self.assertEqual(json.loads(config.read_text()), initial["config"])
        temporary = self.cli("--framework", "react", "project", "resolve", "--framework-version", "18.2.0")
        self.assertEqual(temporary["framework"], "react")
        self.assertEqual(temporary["frameworkVersion"], "18.2.0")
        self.assertIn("未改动依赖", str(temporary["warnings"]))
        self.assertEqual(json.loads(config.read_text()), initial["config"])
        saved = self.cli("project", "init", "--framework", "react", "--framework-version", "19")
        self.assertEqual(saved["frameworkVersion"], "19")
        self.assertEqual(self.cli("project", "resolve")["config"], saved["config"])
        self.assertEqual(self.cli("doctor")["framework"], "react")
        for framework, version in (("react", "18.1.0"), ("vue", "3.4"), ("react", "19.0.0;echo")):
            self.cli("project", "init", "--framework", framework, "--framework-version", version, fail="目标版本无效")
        self.assertEqual(package.read_text(), manifest)
        self.assertEqual(json.loads(config.read_text()), saved["config"])

    def test_registry_commands_playground_and_vue_recipe(self):
        versions = json.loads((PLUGIN / "assets/kit/versions.json").read_text())
        release = json.loads((PLUGIN / "package.json").read_text())["version"]
        for framework, cli in (("react", "shadcn"), ("vue", "shadcn-vue")):
            items = self.cli("registry", "list", "model-picker", "--framework", framework)
            result = self.cli("registry", "inspect", "model-picker", "--framework", framework)
            self.assertIn(result["path"], [item["path"] for item in items])
            self.assertTrue(result["files"])
            self.assertEqual(result["files"], json.loads(Path(result["path"]).read_text())["files"])
            self.assertIn(f'yi-ui@{release}/plugins/yi-ui/assets/registry/{framework}/model-picker.json', result["url"])
            self.assertEqual(result["command"], f'npx {cli}@{versions[framework]["cli"]} add {result["url"]}')
        self.cli("registry", "inspect", "../package", fail="ID 无效")
        link = self.cli("playground", "model-picker", "--profile", "chatgpt", "--framework", "vue")
        self.assertTrue(Path(link["path"]).is_file())
        self.assertIn("framework=vue&item=model-picker&profile=chatgpt", link["url"])
        target = self.root / "agent.html"
        self.cli("recipe", "preview", "agent-workspace", "--framework", "vue", "--out", target)
        content = target.read_text()
        self.assertIn('data-framework="vue"', content)
        self.assertIn('data-item="agent-workspace"', content)
        self.assertEqual(content.lower().count("</script"), 1)
        self.assertIn((PLUGIN / "assets/runtime/vue.js").read_text()[:200], content)

    def test_initialization_preserves_existing_context_and_validates_overrides(self):
        self.project.mkdir()
        original = self.project / "PRODUCT.md"
        original.write_text("# Existing product\n", encoding="utf-8")
        result = self.cli("project", "init")
        self.assertEqual(result["created"], ["DESIGN.md"])
        self.assertEqual(original.read_text(), "# Existing product\n")
        self.assertEqual(self.cli("project", "init")["created"], [])
        self.assertEqual(self.cli("project", "validate")["config"]["activeStyle"], "claude-desktop")
        custom = self.project / ".yi-ui" / "overrides" / "style.yaml"
        custom.parent.mkdir()
        custom.write_text("density:\n  default: compact\n", encoding="utf-8")
        self.assertEqual(self.cli("project", "resolve")["profile"]["density"]["default"], "compact")
        custom.write_text("version: 2.0.0\n", encoding="utf-8")
        self.cli("project", "validate", fail="仅可覆盖")

    def test_empty_project_receives_the_versioned_tokens_and_component_directory(self):
        result = self.cli("project", "init")
        self.assertIn("src/styles/tokens.css", result["created"])
        self.assertEqual(result["profile"]["version"], "2.0.0")
        design = (self.project / "DESIGN.md").read_text()
        self.assertIn("## 紧凑布局与渐进式披露", design)
        self.assertIn("简单二次确认在原位完成", design)
        rules = (PLUGIN / "references/interaction-rules.md").read_text(encoding="utf-8")
        self.assertIn("#" + rules, design)
        self.assertIn("## 动效", design)
        self.assertIn("## 响应式", design)
        source = Path(result["resources"][0]) / "tokens.css"
        self.assertEqual((self.project / "src/styles/tokens.css").read_bytes(), source.read_bytes())
        self.assertTrue((self.project / "src/components").is_dir())
        self.assertEqual(self.cli("project", "init")["created"], [])

    def test_switch_replaces_only_generated_tokens_and_preserves_project_notes(self):
        initial = self.cli("project", "init", "--style", "builtin:chatgpt@1.0.0")
        self.assertTrue(initial["warnings"])
        css = self.project / "src/styles/tokens.css"
        doc = self.project / "DESIGN.md"
        self.assertIn("#006352", css.read_text())
        doc.write_text(doc.read_text() + "\n## 项目说明\n保留此段。\n")
        for target in ("chatgpt", "claude-desktop", "chatgpt"):
            changed = self.cli("style", "activate", "builtin:" + target)
            self.assertEqual(changed["issues"], [])
            self.assertEqual(changed["updated"], ["DESIGN.md", "src/styles/tokens.css"])
            active = self.cli("project", "validate")
            self.assertEqual(css.read_bytes(), (Path(active["resources"][0]) / "tokens.css").read_bytes())
            self.assertIn(active["reference"], doc.read_text())
            self.assertEqual(doc.read_text().count("## 按场景应用交互规则"), 1)
            self.assertIn("保留此段。", doc.read_text())
            for mode in ("light", "dark"):
                self.assertIn(active["profile"]["colors"][mode]["accent"], doc.read_text())
            self.assertEqual(self.cli("project", "sync")["updated"], [])
        self.assertNotIn("#006352", css.read_text())
        self.assertIn("src/styles/tokens.css", self.cli("doctor")["tokenFiles"])

    def test_repair_previous_release_stale_project_without_touching_custom_styles(self):
        self.cli("project", "init", "--style", "builtin:chatgpt")
        css = self.project / "src/styles/tokens.css"
        doc = self.project / "DESIGN.md"
        legacy = PLUGIN / "assets/style-archive/chatgpt/1.0.0"
        old = yaml.safe_load((legacy / "style.yaml").read_text())
        doc.write_text(f"# 设计说明\n\n初始风格为 {old['name']} 1.0.0。\n\n{old['description']}\n")
        shutil.copyfile(legacy / "tokens.css", css)
        self.cli("project", "validate", fail="project sync")
        self.assertEqual(len(self.cli("project", "sync")["updated"]), 2)
        self.assertIn("builtin:chatgpt@2.0.0", doc.read_text())
        self.assertIn("## 按场景应用交互规则", doc.read_text())
        self.assertIn("--yi-accent: #171717;", css.read_text())
        custom = css.read_text().replace("--yi-accent: #f5f5f5;", "--yi-accent: #83dcca;")
        css.write_text(custom)
        modified = doc.read_text().replace("中性黑白", "自定义")
        doc.write_text(modified)
        self.cli("project", "validate", fail="dark --yi-accent")
        self.assertEqual(len(self.cli("project", "sync")["issues"]), 2)
        self.assertTrue(self.cli("style", "activate", "builtin:claude-desktop")["issues"])
        self.assertEqual(css.read_text(), custom)
        self.assertEqual(doc.read_text(), modified)

    def test_original_templates_ignore_captured_pieces_and_old_versions_remain_pinned(self):
        self.cli("project", "init", "--style", "builtin:chatgpt@1.2.0")
        self.assertEqual(self.cli("template", "list")[0]["profile"], "chatgpt@1.2.0")
        self.assertTrue(self.cli("project", "resolve")["warnings"])
        source = self.root / "composer"
        source.mkdir()
        (source / "custom.css").write_text("/* 自定义 */")
        self.cli("template", "capture", "component", "composer", source,
                 "--profile", "builtin:chatgpt", "--template", "conversation")
        self.cli("style", "activate", "builtin:chatgpt")
        self.assertIn("captured", str(self.cli("template", "list")[0]["components"]))
        self.assertNotIn("captured", str(self.cli("template", "list", "--original")[0]["components"]))

    def test_style_templates_are_discoverable_and_vendored_with_the_profile(self):
        claude = self.cli("template", "list", "--profile", "builtin:claude-desktop")
        self.assertEqual([item["id"] for item in claude], ["tool-app", "website"])
        self.cli("style", "vendor", "builtin:chatgpt")
        chatgpt = self.cli("template", "list", "--profile", "project:chatgpt")[0]
        self.assertEqual(chatgpt["id"], "conversation")
        self.assertTrue(Path(chatgpt["entry"]).is_relative_to(self.project.resolve()))
        self.assertTrue(Path(chatgpt["entry"]).is_file())
        self.assertIn("status", {Path(component).name for component in chatgpt["components"]})
        self.assertEqual({Path(page).name for page in chatgpt["pages"]}, {"workspace", "focus", "settings"})
        self.assertEqual(self.cli("style", "vendor", "builtin:chatgpt"), [])
        templates = self.project / ".yi-ui/styles/chatgpt/2.0.0/templates"
        shutil.rmtree(templates / "_yi-ui")
        self.assertEqual(self.cli("style", "vendor", "builtin:chatgpt"), [str((templates / "_yi-ui").resolve())])
        self.assertTrue((templates / "_yi-ui/runtime/load.js").is_file())
        shutil.rmtree(templates)
        self.assertEqual(self.cli("style", "vendor", "builtin:chatgpt"), [str(templates.resolve())])
        self.assertTrue(Path(chatgpt["entry"]).is_file())

    def test_offline_assets_survive_export_clone_and_vendor_without_changing_history(self):
        output = self.root / "export"
        self.cli("style", "export", "builtin:claude-desktop", "--into", output)
        for path in output.glob("templates/*/pages/*/index.html"):
            self.assertIn('../../../_yi-ui/runtime/load.js', path.read_text())
        for path in output.glob("templates/*/components/icon-tooltip/controller.js"):
            self.assertIn('../../../_yi-ui/kit/tooltip.js', path.read_text())
        for name in ("kit/tooltip.js", "kit/sprite.js", "runtime/react.js", "runtime/vue.js", "runtime/load.js",
                     "runtime/theme.css"):
            self.assertEqual((output / "templates/_yi-ui" / name).read_bytes(), (PLUGIN / "assets" / name).read_bytes())

        draft = self.root / "draft"
        self.cli("style", "clone", "builtin:chatgpt", "compact", "--into", draft)
        entry = "preview/templates/conversation/pages/workspace/index.html"
        self.assertTrue((draft / entry).is_file())
        self.cli("style", "create", draft)
        self.cli("style", "export", "personal:compact", "--into", self.root / "copy")
        self.assertTrue((self.root / "copy" / entry).is_file())
        self.cli("style", "vendor", "personal:compact")
        templates = self.cli("template", "list", "--profile", "project:compact")
        self.assertEqual([item["id"] for item in templates], ["conversation"])
        self.assertEqual(templates[0]["profile"], "chatgpt@2.0.0")
        self.assertTrue((Path(templates[0]["path"]).parent / "_yi-ui/runtime/vue.js").is_file())

        frozen = self.root / "frozen"
        self.cli("style", "export", "builtin:chatgpt@1.4.0", "--into", frozen)
        self.assertTrue((frozen / "templates/_yi-ui/runtime/react.js").is_file())
        self.assertIn("../../../_yi-ui/runtime/load.js",
                      (frozen / "templates/conversation/pages/workspace/index.html").read_text())

        archived = self.root / "archive"
        self.cli("style", "export", "builtin:chatgpt@1.3.1", "--into", archived)
        self.assertFalse((archived / "templates/_yi-ui").exists())
        original = PLUGIN / "assets/style-archive/chatgpt/1.3.1/templates"
        for file in original.rglob("*"):
            if file.is_file():
                self.assertEqual((archived / "templates" / file.relative_to(original)).read_bytes(), file.read_bytes())

    def test_captured_template_component_keeps_its_own_dependencies(self):
        source = PLUGIN / "assets/style-profiles/chatgpt/templates/conversation/components/icon-tooltip"
        result = self.cli("template", "capture", "component", "tip", source, "--profile", "builtin:chatgpt",
                          "--template", "conversation")
        path = Path(result["path"])
        self.assertIn("./resources/templates/_yi-ui/kit/tooltip.js", (path / "controller.js").read_text())
        self.assertTrue((path / "resources/templates/_yi-ui/kit/tooltip.js").is_file())
        self.assertTrue((path / "resources/templates/_yi-ui/kit/sprite.js").is_file())
        self.assertFalse((path / "resources/templates/_yi-ui/runtime").exists())
        self.assertFalse((path / "resources/templates/conversation/components/composer").exists())

    def test_can_capture_a_page_and_component_under_their_style(self):
        source = self.root / "source"
        source.mkdir()
        (source / "index.html").write_text("<h1>示例</h1>")
        (source / ".env").write_text("demo=fake")
        options = ["--profile", "builtin:claude-desktop", "--template", "tool-app"]
        component = self.cli("template", "capture", "component", "date-filter", source, *options, "--scope", "personal")
        page = self.cli("template", "capture", "page", "reports", source, *options)
        component_path = Path(component["path"])
        page_path = Path(page["path"])
        self.assertTrue(component_path.is_relative_to(self.home.resolve()))
        self.assertTrue(page_path.is_relative_to(self.project.resolve()))
        self.assertFalse((component_path / ".env").exists())
        catalog = self.cli("template", "list", "--profile", "builtin:claude-desktop")[0]
        self.assertIn(str(component_path), catalog["components"])
        self.assertIn(str(page_path), catalog["pages"])
        self.cli("template", "capture", "page", "reports", source, *options, fail="同名条目已存在")
        self.cli("template", "capture", "page", "../outside", source, *options, fail="ID 无效")

    def test_doctor_detects_modern_web_guidance_without_running_it(self):
        skill = self.project / ".agents/skills/modern-web-guidance/SKILL.md"
        skill.parent.mkdir(parents=True)
        skill.write_text("---\nname: modern-web-guidance\nversion: 1.0.4\n---\n网页指南\n")
        (self.project / ".mwgrc").write_text('{"telemetry": false}')
        outcome = self.cli("doctor")
        self.assertIn({"path": str(skill.resolve()), "version": "1.0.4"}, outcome["modernWebGuidanceSkillFiles"])
        self.assertTrue(outcome["modernWebGuidanceProjectConfig"])

    def test_inheritance_versions_archiving_and_project_vendoring(self):
        draft = self.root / "draft"
        parent = self.cli("style", "show", "builtin:claude-desktop@1.3.1")
        self.cli("style", "clone", "builtin:claude-desktop@1.3.1", "compact", "--into", draft)
        self.cli("style", "create", draft)
        self.assertEqual(self.cli("style", "show", "compact")["colors"], parent["colors"])
        self.cli("style", "activate", "personal:compact@1.0.0")
        self.cli("project", "init", "--style", "builtin:claude-desktop", fail="style activate")
        data = yaml.safe_load((draft / "style.yaml").read_text())
        data["version"] = "1.1.0"
        data["density"] = {"default": "compact"}
        data["changelog"].append({"version": "1.1.0", "summary": "Add compact density."})
        (draft / "style.yaml").write_text(yaml.safe_dump(data))
        self.cli("style", "update", draft)
        self.assertEqual(self.cli("style", "show", "compact")["density"]["default"], "compact")
        self.assertEqual(self.cli("project", "resolve")["profile"]["version"], "1.0.0")
        self.assertEqual(len(self.cli("style", "vendor", "personal:compact@1.1.0")), 2)
        self.assertEqual(self.cli("style", "vendor", "personal:compact@1.1.0"), [])
        self.cli("style", "activate", "project:compact@1.1.0")
        resolved = self.cli("project", "resolve")
        self.assertEqual(resolved["profile"]["version"], "1.1.0")
        self.assertEqual(resolved["profile"]["density"]["default"], "compact")
        self.assertEqual(resolved["profile"]["interaction"]["compactFeedback"], parent["interaction"]["compactFeedback"])
        self.assertEqual([item["id"] for item in self.cli("template", "list")], ["tool-app", "website"])
        for resource in resolved["resources"]:
            self.assertTrue(Path(resource).is_relative_to(self.project.resolve() / ".yi-ui/styles"))
        self.cli("style", "archive", "compact")
        self.assertNotIn("personal:compact", self.cli("style", "list"))
        self.cli("style", "activate", "personal:compact", fail="已归档风格")
        self.cli("style", "restore", "compact")
        self.assertIn("personal:compact", self.cli("style", "list"))

    def test_explicit_parent_source_is_stable_when_an_identical_id_is_added(self):
        draft = self.root / "draft"
        self.cli("style", "clone", "builtin:claude-desktop@1.0.0", "compact", "--into", draft)
        self.cli("style", "create", draft)
        shadow = self.root / "shadow"
        self.cli("style", "export", "builtin:claude-desktop", "--into", shadow)
        yaml_path = shadow / "style.yaml"
        data = yaml.safe_load(yaml_path.read_text())
        data["tokens"]["space-1"] = "5px"
        yaml_path.write_text(yaml.safe_dump(data))
        css = shadow / "tokens.css"
        css.write_text(css.read_text().replace("--yi-space-1: 4px;", "--yi-space-1: 5px;"))
        self.cli("style", "create", shadow)
        self.assertEqual(self.cli("style", "show", "claude-desktop")["tokens"]["space-1"], "5px")
        self.assertEqual(self.cli("style", "show", "compact")["tokens"]["space-1"], "4px")

    def test_feedback_can_be_confirmed_without_modifying_profile(self):
        entry = self.cli("feedback", "add", "motion", "Prefer a shorter transition in the settings panel.")
        self.assertEqual(entry["status"], "candidate")
        accepted = self.cli("feedback", "status", entry["id"], "accepted")
        self.assertEqual(accepted["status"], "accepted")
        self.assertEqual(self.cli("feedback", "list")[0]["id"], entry["id"])
        self.assertFalse(self.home.exists())
