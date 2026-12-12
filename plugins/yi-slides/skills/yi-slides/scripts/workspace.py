"""在用户项目中创建或补齐 yi-slides 工作文件，保留已有内容。"""
import argparse
from pathlib import Path


FILES = {
    "progress.md": """# 制作进度

- 当前阶段  1 · 目标访谈
- 授权范围  默认逐阶段确认
- 当前版本与审阅稿路径
- 已完成
- 下一步
- 下一个待确认的问题

| 章节文件 | 状态 | 修订版 | 确认记录 | 受影响页与待办 |
| --- | --- | --- | --- | --- |
""",
    "decisions.md": """# 决策记录

| 编号与日期 | 阶段及范围 | 修订版 | 用户决定或授权依据 | 替代的决定及原因 |
| --- | --- | --- | --- | --- |
""",
    "brief.md": """# 演示目标

- 一句话目标
- 受众、决策者与认知基础
- 主题、范围与排除项
- 主要目的与次要目的
- 希望听众记住、改变判断或采取的行动
- 场景、时长与限制
- 推荐风格及理由
- 未决问题
""",
    "materials.md": """# 材料索引

| 编号 | 来源及位置 | 时间范围 | 主要内容与案例 | 引用限制 |
| --- | --- | --- | --- | --- |
""",
    "evidence.md": """# 观点与证据

| 观点 | 材料编号 | 事实与口径 | 信息性质与可信程度 | 反证或缺口 | 处理方式 | 引用页 |
| --- | --- | --- | --- | --- | --- | --- |
""",
    "outline.md": """# 叙事骨架

- 叙事主线
- 演讲与答疑时间
- 预计总页数

| 章节 | 目的与核心问题 | 听众应形成的判断 | 主要内容 | 支撑材料 | 前后衔接 | 页数与时长 |
| --- | --- | --- | --- | --- | --- | --- |

## 逐页主张

| 页码 | 所属章节 | 一句话主张 | 材料编号 |
| --- | --- | --- | --- |
""",
    "design.md": """# 视觉与播放设计

- 选定风格与依据
- 字号、对齐与布局
- 图表映射、单位与类别颜色
- 分步讲解、跨页对象与动效
- 全局复查及浏览器验收结果
""",
}

CHAPTER = """# {name}

- 章节任务
- 修订版

## 第 1 页

- 页面标题
- 核心观点
- 屏幕正文
- 事实依据与材料编号
- 口述讲解
- 前后衔接
- 待确认事项

## 本章自审与修改记录
"""


def name(value):
    if (not value.strip() or value in (".", "..") or Path(value).anchor
            or any(ch in value for ch in "/\\\r\n\0")):
        raise argparse.ArgumentTypeError("请使用单个项目名或章节名，不要包含目录或换行")
    return value


def initialize(project, title, chapters):
    base = project.resolve() / ".yi-slides"
    root = base / title
    for directory in (base, root, root / "chapters", root / "assets"):
        if directory.is_symlink():
            raise ValueError(f"工作目录不能是符号链接：{directory}")
        directory.mkdir(exist_ok=True)
    files = dict(FILES)
    for chapter in chapters:
        files[f"chapters/{chapter}.md"] = CHAPTER.format(name=chapter)
    for relative, content in files.items():
        path = root / relative
        if path.is_symlink() or (path.exists() and not path.is_file()):
            raise ValueError(f"工作文件路径不可用：{path}")
        try:
            with path.open("x", encoding="utf-8") as stream:
                stream.write(content)
        except FileExistsError:
            continue
    return root


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path, help="已有的用户项目目录")
    parser.add_argument("title", type=name, help="演示项目名")
    parser.add_argument("--chapter", type=name, action="append", default=[],
                        help="添加章节草稿，如 01-背景。可重复使用，不含 .md")
    args = parser.parse_args()
    try:
        root = initialize(args.project, args.title, args.chapter)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print(f"工作目录已就绪：{root}")


if __name__ == "__main__":
    main()
