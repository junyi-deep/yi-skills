"""从本地动画项目或成片产生离线演示素材。"""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile


def render(args):
    project = args.source.resolve(strict=True)
    output = args.directory.resolve()
    if output.exists():
        raise ValueError("输出目录已存在，请指定新目录")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as scratch:
        folder = Path(scratch) / "clip"
        folder.mkdir()
        if args.engine == "file":
            if project.suffix.lower() not in (".mp4", ".webm"):
                raise ValueError("请提供 MP4 或 WebM 成片")
            video = folder / ("scene" + project.suffix.lower())
            shutil.copyfile(project, video)
        else:
            video = folder / "scene.mp4"
            local = project / "node_modules/.bin" / args.engine
            tool = str(local) if local.is_file() else args.engine
            if args.engine == "hyperframes":
                command = [tool, "render", ".", "--output", str(video)]
            else:
                if not args.composition or args.composition.startswith("-"):
                    raise ValueError("Remotion 需要 --composition 指定合成 ID")
                command = [tool, "render", str((project / args.entry).resolve(strict=True)),
                           args.composition, str(video)]
                if args.browser:
                    command.append("--browser-executable=" + str(args.browser.resolve(strict=True)))
            subprocess.run(command, cwd=project, check=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(args.time), "-i", str(video),
                        "-frames:v", "1", str(folder / "poster.png")], check=True)
        if not (folder / "poster.png").is_file():
            raise ValueError("未取得静态帧，请检查 --time 是否超过视频时长")
        folder.rename(output)
    return {"layout": "video", "video": f"{output.name}/{video.name}", "image": f"{output.name}/poster.png"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=["hyperframes", "remotion", "file"])
    parser.add_argument("source", type=Path, help="本地制作项目或已生成的视频")
    parser.add_argument("directory", type=Path, help="演示输入文件旁的新素材目录")
    parser.add_argument("--entry", default="src/index.ts")
    parser.add_argument("--composition")
    parser.add_argument("--browser", type=Path, help="Remotion 使用的本地 Chromium")
    parser.add_argument("--time", type=float, default=0, help="静态帧秒数")
    try:
        print(json.dumps(render(parser.parse_args()), ensure_ascii=False))
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
