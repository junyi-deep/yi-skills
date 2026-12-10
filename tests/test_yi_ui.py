import json
import os
from pathlib import Path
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
        self.cli("project", "validate", fail="may only override")

    def test_empty_project_receives_the_versioned_tokens_and_component_directory(self):
        result = self.cli("project", "init")
        self.assertIn("src/styles/tokens.css", result["created"])
        source = Path(result["resources"][0]) / "tokens.css"
        self.assertEqual((self.project / "src/styles/tokens.css").read_bytes(), source.read_bytes())
        self.assertTrue((self.project / "src/components").is_dir())
        self.assertEqual(self.cli("project", "init")["created"], [])

    def test_inheritance_versions_archiving_and_project_vendoring(self):
        draft = self.root / "draft"
        self.cli("style", "clone", "builtin:claude-desktop@1.0.0", "compact", "--into", draft)
        self.cli("style", "create", draft)
        self.assertEqual(self.cli("style", "show", "compact")["colors"]["light"]["accent"], "#225943")
        self.cli("style", "activate", "personal:compact@1.0.0")
        self.cli("project", "init", "--style", "builtin:claude-desktop", fail="use style activate")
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
        for resource in resolved["resources"]:
            self.assertTrue(Path(resource).is_relative_to(self.project.resolve() / ".yi-ui/styles"))
        self.cli("style", "archive", "compact")
        self.assertNotIn("personal:compact", self.cli("style", "list"))
        self.cli("style", "activate", "personal:compact", fail="archived")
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
