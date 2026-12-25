"""列出制作环境，按需构建并用离线浏览器检查整稿。"""
import argparse
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from build import build
from export import tools
from model import normalize, require
from revise import read, write

HERE = Path(__file__).resolve().parent


def browser(*args):
    check = subprocess.run(["node", str(HERE / "audit.cjs"), *args],
                           capture_output=True, text=True, timeout=240)
    require(check.returncode == 0, check.stderr.strip()[-1000:] or "浏览器验收失败")
    return json.loads(check.stdout)


def review(source, output):
    deck = normalize(read(source))
    pages = deck["slides"]
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "deck.html"
        path.write_text(build(deck, source.resolve().parent, audience=True), encoding="utf-8")
        report = browser(str(path), str(output) if output else "")
    report["pages"] = len(pages)
    report["seconds"] = sum(page.get("duration", 0) for page in pages)
    report["unbudgeted"] = [p["id"] for p in pages if not p.get("duration")]
    report["withoutEvidence"] = [p["id"] for p in pages if not (p.get("evidence") or p.get("source"))]
    report["budget"] = deck.get("presenter", {}).get("duration")
    if report["budget"] and report["budget"] < report["seconds"]:
        report["issues"].append({"reason": "排练时长超过总预算"})
    if output:
        write(output / "report.json", report)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--audit", type=Path, help="检查 JSON 对应的观众稿")
    parser.add_argument("--screens", type=Path, help="保存逐页截图和验收报告到新目录")
    args = parser.parse_args()
    try:
        if args.audit:
            if args.screens:
                args.screens.mkdir(parents=True, exist_ok=False)
            report = review(args.audit, args.screens)
        else:
            require(not args.screens, "--screens 需要一起指定 --audit")
            report = {"python": sys.version.split()[0], **tools()}
            if report["node"]:
                report.update(browser("--engines"))
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 1 if report.get("issues") else 0
    except (OSError, TypeError, ValueError, KeyError, subprocess.SubprocessError) as e:
        parser.error(str(e))


if __name__ == "__main__":
    sys.exit(main())
