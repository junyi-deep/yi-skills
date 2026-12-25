"""检查业务源码中的原生交互控件。配合浏览器检查运行时创建的可见控件。"""
from pathlib import Path
import os
import re

SUGGEST = {
    "select": "Select / Combobox", "option": "SelectItem", "optgroup": "SelectGroup",
    "datalist": "Combobox", "button": "Button", "input": "Input / Checkbox / Switch",
    "textarea": "Textarea", "dialog": "Dialog / AlertDialog / Sheet",
    "details": "Collapsible / Accordion", "summary": "CollapsibleTrigger / AccordionTrigger",
    "meter": "Progress", "progress": "Progress", "table": "Table", "label": "Label",
    "checkbox": "Checkbox", "radio": "RadioGroup", "range": "Slider",
    "date": "DatePicker", "color": "ColorPicker", "time": "TimePicker",
    "month": "DatePicker", "week": "DatePicker", "datetime-local": "DateTimePicker",
    "alert": "AlertDialog", "confirm": "AlertDialog", "prompt": "Dialog + Input",
    "NativeSelect": "Select", "NativeSelectOption": "SelectItem",
}
TAGS = "select|option|optgroup|datalist|button|input|textarea|dialog|details|summary|meter|progress|table|label"
TAG = re.compile(r"<\s*(" + TAGS + r"|NativeSelect(?:Option)?)(?=[\s/>])")
CREATE = re.compile(r"""\b(?:(?:createElement|h|jsx|jsxs|createVNode|createElementVNode)\s*\(|createElementNS\s*\(\s*[^,()\n]+,)\s*['"`](""" +
                    TAGS + r""")['"`]""")
SYSTEM = re.compile(r"""(?<![.\w])(?:(?:window|globalThis)\s*\.\s*)?(alert|confirm|prompt)\s*\(""")
SELECTOR = re.compile(r"""<(?:Input|[\w-]+Input)\b[^<>]*?\s:?type\s*=\s*[{\s]*['"`]+(date|time|datetime-local|color|month|week|checkbox|radio|range)['"`]""")
ROLE = re.compile(r"""<(?:div|span|li)\b[^<>]*?\srole\s*=\s*[{\s]*["'](button|switch|checkbox|radio|combobox|slider|menuitem|tab)["']""")
DYNAMIC = re.compile(r"""<(?:component|Component|Box|Primitive|Slot|Button)\b[^<>]*?\s:?(?:as|is)\s*=\s*[{\s]*['"`]+(""" + TAGS + r""")['"`]""")
IGNORE = re.compile(r"<!--[\s\S]*?-->|/\*[\s\S]*?\*/|^\s*//[^\n]*", re.M)
SUFFIXES = {".tsx", ".jsx", ".vue", ".html", ".htm", ".js", ".ts", ".mjs", ".svelte", ".astro"}
SKIP = {"node_modules", "__pycache__", "dist", "coverage", "build", ".git"}


def issues_in(path):
    path = Path(path)
    if path.suffix.lower() not in SUFFIXES:
        return []
    content = IGNORE.sub(lambda m: "\n" * m[0].count("\n"), path.read_text(encoding="utf-8"))
    issues = []
    for rule in (TAG, CREATE, SYSTEM, SELECTOR, ROLE, DYNAMIC):
        for match in rule.finditer(content):
            name = match[1]
            hint = SUGGEST.get(name, {"slider": "Slider", "switch": "Switch", "combobox": "Combobox",
                                    "tab": "TabsTrigger", "menuitem": "DropdownMenuItem"}.get(name))
            issues.append({"path": str(path), "line": content.count("\n", 0, match.start()) + 1,
                           "control": name, "message": f"业务层禁止原生或模拟控件 {name}，请使用 {hint}"})
    return sorted(issues, key=lambda entry: entry["line"])


def check_controls(paths):
    visited = set()
    issues = []
    for source in paths:
        root = Path(source)
        if root.is_symlink() or not root.exists():
            raise ValueError(f"检查路径不存在或为符号链接：{root}")
        if root.is_file():
            candidates = [root]
        else:
            candidates = []
            for directory, folders, names in os.walk(root):
                here = Path(directory)
                folders[:] = sorted(name for name in folders if name not in SKIP and not name.startswith(".")
                                    and not (here.name == "components" and name == "ui"))
                candidates.extend(here / name for name in sorted(names))
        for file in candidates:
            if file.suffix.lower() not in SUFFIXES or file.is_symlink() or not file.is_file() or file in visited:
                continue
            visited.add(file)
            issues.extend(issues_in(file))
    if not visited:
        raise ValueError("未找到可检查的界面源码，请指定业务组件文件或目录。")
    return {"files": len(visited), "issues": issues}


def require_controls(files):
    for file in files:
        issues = issues_in(file)
        if issues:
            entry = issues[0]
            raise ValueError(f"{entry['path']}:{entry['line']} {entry['message']}")
