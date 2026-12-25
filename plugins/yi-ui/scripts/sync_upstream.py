"""从固定的 GitHub 提交同步 yi-ui 的官方技能参考，默认仅离线检查。"""

import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parents[1] / "references" / "upstream"
LOCK = ROOT / "lock.json"
COMMON = (
    "SKILL.md", "cli.md", "customization.md", "mcp.md",
    "rules/composition.md", "rules/forms.md", "rules/icons.md", "rules/styling.md",
)
REPOS = {"shadcn": "shadcn-ui/ui", "shadcn-vue": "unovue/shadcn-vue", "motion": "motiondivision/ai-kit"}
# 显式列出可写入的路径。锁文件仅记录版本与摘要，不从上游递归复制代码。
SOURCES = {
    "shadcn": {
        "LICENSE.md": "LICENSE.md",
        **{item: "skills/shadcn/" + item for item in COMMON + (
            "design-system.md", "design-system-page.md", "registry.md",
            "rules/base-vs-radix.md", "rules/chat.md", "rules/ui-sdk.md",
            "assets/showcase/color-pair.tsx", "assets/showcase/preview-states.css",
            "assets/showcase/state-matrix.tsx", "scripts/showcase-coverage.mjs",
        )},
    },
    "shadcn-vue": {"LICENSE": "LICENSE", **{item: "skills/shadcn-vue/" + item for item in COMMON}},
    "motion": {
        "SKILL.md": "plugins/motion/skills/motion/SKILL.md",
        "motion-ai.json": "packages/motion-ai/package.json",
        **{"animate/" + item: "skills/animate/" + item for item in (
            "SKILL.md", "base-ui.md", "css-or-motion.md", "motion.md", "react.md", "vue.md",
        )},
    },
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def download(item):
    name, target, commit = item
    remote = SOURCES[name][target]
    url = f"https://raw.githubusercontent.com/{REPOS[name]}/{commit}/{remote}"
    with urlopen(url, timeout=30) as response:
        raw = response.read(1024 * 1024)
    require(0 < len(raw) < 1024 * 1024, f"文件大小异常 {url}")
    text = raw.decode("utf-8").replace("\r\n", "\n")
    # 同步后的文本在不同系统上生成相同摘要。
    return (name, target), (re.sub(r"[ \t]+$", "", text, flags=re.M).rstrip() + "\n").encode("utf-8")


def sync(updates, restore):
    require(not ROOT.is_symlink() and not LOCK.is_symlink(), "快照及清单不能使用符号链接")
    lock = json.loads(LOCK.read_text(encoding="utf-8")) if LOCK.is_file() else {}
    require(isinstance(lock, dict) and lock.keys() <= REPOS.keys(), "快照清单格式错误")
    require(not ROOT.exists() or not any(file.is_symlink() for file in ROOT.rglob("*")), "快照不能含符号链接")
    for name in REPOS:
        if name in updates:
            lock[name] = {"repo": REPOS[name], "commit": updates[name], "files": {}}
        entry = lock.get(name)
        require(isinstance(entry, dict) and entry.get("repo") == REPOS[name], f"{name} 缺少或未匹配官方仓库")
        require(re.fullmatch("[0-9a-f]{40}", str(entry.get("commit"))), f"{name} 需要完整的提交 SHA")
        require(isinstance(entry.get("files"), dict), f"{name} 文件清单无效")
        if name not in updates:
            require(entry["files"].keys() == SOURCES[name].keys(), f"{name} 文件清单与同步范围不符")

    jobs = [(name, target, lock[name]["commit"]) for name in SOURCES if name in updates or restore
            for target in SOURCES[name]]
    with ThreadPoolExecutor(max_workers=5) as pool:
        received = dict(pool.map(download, jobs))

    for name, targets in SOURCES.items():
        hashes = lock[name]["files"]
        for target in targets:
            file = ROOT / name / target
            body = received[(name, target)] if (name, target) in received else file.read_bytes()
            if target.endswith("SKILL.md"):
                skill = "animate" if target.startswith("animate/") else name
                require(body.startswith(f"---\nname: {skill}\n".encode()), f"技能声明不符 {file}")
            if target.startswith("LICENSE"):
                require(b"MIT License" in body and b"Copyright" in body, f"请重新核对许可 {file}")
            if target == "motion-ai.json":
                require(json.loads(body).get("license") == "MIT", "请重新核对 Motion 授权")
            digest = sha256(body).hexdigest()
            if name in updates:
                hashes[target] = digest
            else:
                require(hashes[target] == digest, f"文件摘要不符 {file}")

    # 全部文件通过校验后再替换，下载失败或版本不符时不动已有快照。
    if jobs:
        with TemporaryDirectory(dir=ROOT.parent) as staging:
            for (name, target), body in received.items():
                file = ROOT / name / target
                file.parent.mkdir(parents=True, exist_ok=True)
                tmp = Path(staging) / "incoming"
                tmp.write_bytes(body)
                tmp.replace(file)
            if updates:
                tmp = Path(staging) / "lock.json"
                tmp.write_text(json.dumps(lock, indent=2, sort_keys=True) + "\n", encoding="utf-8")
                tmp.replace(LOCK)
    for name, item in sorted(lock.items()):
        print(f"{name} · {item['repo']}@{item['commit']} · 已核对 {len(item['files'])} 个文件")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--check", action="store_true", help="离线核对锁定版本、文件与 SHA-256 摘要（默认）")
    group.add_argument("--restore", action="store_true", help="从锁定版本重新下载并恢复快照")
    group.add_argument("--update", metavar="名称=提交", action="append", help="指定新提交并更新快照与清单，可重复")
    args = parser.parse_args()
    try:
        updates = {}
        for pair in args.update or []:
            name, _, commit = pair.partition("=")
            require(name in REPOS and name not in updates, f"未知或重复的来源 {name}")
            updates[name] = commit
        sync(updates, args.restore)
    except (OSError, ValueError) as error:
        sys.exit(f"上游技能校验或同步失败：{error}")


if __name__ == "__main__":
    main()
