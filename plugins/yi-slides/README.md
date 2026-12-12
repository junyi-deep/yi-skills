# yi-slides

生成浏览器可直接打开的 16:9 单文件 HTML 演示稿。两套风格均为浅色，正文以黑白灰为主，图表按类别着色。Keynote 以演讲节奏为主，Insight 用高密度卡片、图表和完整解释支持独立阅读。安装后可直接请求「使用 yi-slides，按 Insight 风格把这份复盘做成网页演示稿」。

阅读[技能入口](skills/yi-slides/SKILL.md)、[输入格式](skills/yi-slides/references/format.md)和[动效选型](skills/yi-slides/references/motion.md)。只需 Python 3.9+ 标准库，不需要构建工具或联网。以下命令在插件根目录执行，输出路径须尚未存在。

```sh
python3 skills/yi-slides/scripts/build.py skills/yi-slides/examples/keynote.json keynote.html
python3 skills/yi-slides/scripts/build.py skills/yi-slides/examples/insight.json insight.html
```

在现代浏览器中打开生成文件。左右键、空格、底部按钮或水平滑动按步切换，Home 和 End 到首尾。R 重播当前页，M 切换动效，N 同屏查看讲稿，F 切换全屏。点击卡片或用 Tab、回车放大，Esc 关闭。系统减少动态效果优先。演示稿按屏幕等比缩放，手机建议横屏。讲稿会随文件一起分发。
