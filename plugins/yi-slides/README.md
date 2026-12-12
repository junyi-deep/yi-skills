# yi-slides

生成浏览器可直接打开的 16:9 单文件 HTML 演示稿。两套风格均为浅色，正文以黑白灰为主，图表按类别着色。Keynote 以演讲节奏为主，Insight 用高密度卡片、图表和完整解释支持独立阅读。安装后可直接请求「使用 yi-slides，按 Insight 风格把这份复盘做成网页演示稿」。

## 制作流程

1. 逐题访谈，确认听众、目的、主题和范围。
2. 按目标收集材料，核对观点与证据，缺少依据时补充材料或修正目标。
3. 共同调整章节、逐页主张、支撑材料和时间分配，确认骨架。
4. 智能体完成纯文字初稿，此时不画图或设计页面。
5. 双方逐章审查，确认每章的观点、数据和正文。
6. 智能体根据定稿制作图表与整份 HTML，再统一优化风格并验收。
7. 用户审阅完整演示稿，微调并确认最终版本。

默认在目标、骨架、每章内容和最终版本处等待确认。可明确要求「只讨论骨架」「从第三章继续审稿」或「快速生成，跳过逐章确认」。制作进度留在用户项目的 [`.yi-slides/<项目名>/`](skills/yi-slides/references/workspace.md)，默认只交付演示稿。重新初始化会保留已有文件。查看[访谈示例](skills/yi-slides/references/dialogue.md)和[制作与验收](skills/yi-slides/references/production.md)。

## 从现有数据生成示例

阅读[技能入口](skills/yi-slides/SKILL.md)、[输入格式](skills/yi-slides/references/format.md)和[动效选型](skills/yi-slides/references/motion.md)。只需 Python 3.9+ 标准库，不需要构建工具或联网。以下命令在插件根目录执行，输出路径须尚未存在。

```sh
python3 skills/yi-slides/scripts/build.py skills/yi-slides/examples/keynote.json keynote.html
python3 skills/yi-slides/scripts/build.py skills/yi-slides/examples/insight.json insight.html
```

在现代浏览器中打开生成文件。左右键、空格、底部按钮或水平滑动按步切换，Home 和 End 到首尾。R 重播当前页，M 切换动效，N 同屏查看讲稿，F 切换全屏。点击卡片或用 Tab、回车放大，Esc 关闭。系统减少动态效果优先。演示稿按屏幕等比缩放，手机建议横屏。讲稿会随文件一起分发。
