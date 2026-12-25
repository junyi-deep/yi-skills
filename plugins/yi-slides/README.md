# yi-slides

把材料、定稿或已有 PPTX 制作成可离线播放的 16:9 演示稿。可以直接请求「用 yi-slides 把复盘做成 Insight 紧凑汇报，重点标红，给我观众版 HTML 和可编辑 PPTX」。

## 选择工作方式

- 默认[引导制作](skills/yi-slides/workflows/guided.md)，逐题访谈、材料核验、共创骨架、纯文字初稿、逐章审查、整稿制作和人工终审。在目标、骨架、各章和终稿处等待确认。工作记录放在[项目目录](skills/yi-slides/references/workspace.md)。
- [技能入口](skills/yi-slides/SKILL.md)按[当前意图](skills/yi-slides/workflows/routing.md)进入快速制作、策划、审稿、样稿设计、局部改页、导入、导出或验收。支持「从上次未决问题继续」「只重做第 3 页」「只导出讲义」。
- 内置 10 个[整稿场景和 33 个版式组合](skills/yi-slides/templates/index.json)。可用同一内容比较风格、保存品牌主题和脱敏模板，按稳定页面 ID [修订及比较版本](skills/yi-slides/workflows/enhance.md)。

## 看样稿

以下命令在本插件根目录运行，输出到尚不存在的文件。基础 HTML 只需 Python 3.9+。高级图形和多格式导出依赖在制作端按需安装。

```sh
cd skills/yi-slides
python3 scripts/build.py examples/insight-a.json 紧凑汇报.html --audience
python3 scripts/build.py examples/keynote.json 演讲者.html --presenter
python3 scripts/build.py examples/executive.json 管理简报.html --audience
python3 scripts/templates.py --gallery -o 版式总览.html
python3 scripts/templates.py --create review --minutes 20 -o 方案评审.json
python3 scripts/doctor.py
```

| 风格 | 适用场合 | 样稿 |
| --- | --- | --- |
| Insight | 浅灰底、白色紧凑分区、蓝色趋势和原有分类色，重点标红 | [趋势聚焦](skills/yi-slides/examples/insight-a.json)、[分步分析](skills/yi-slides/examples/insight.json) |
| Keynote | 大数字、流程与现场演讲 | [发布会](skills/yi-slides/examples/keynote.json) |
| Technical | 代码、架构图、参数试验和交互分支 | [技术讲解](skills/yi-slides/examples/components.json) |
| Executive | 决策依据、风险和行动计划 | [管理简报](skills/yi-slides/examples/executive.json) |

[输入格式](skills/yi-slides/references/format.md)和 [JSON Schema](skills/yi-slides/schemas/deck.schema.json)定义整稿、章节和页面。新稿用 schemaVersion 1，默认移除讲稿。旧稿省略版本时继续嵌入讲稿。分发给观众请显式使用 --audience。任何取得演讲者文件的人都能读到备注。

## 制作与播放

- 参考[组件与主题](skills/yi-slides/references/components.md)选择表格、指标、趋势、图文、截图热点、对照拖动、代码高亮、公式、流程图和标签页。按[动效规范](skills/yi-slides/references/motion.md)设置转场、分步和同一对象的跨页对应。
- [图表与动画](skills/yi-slides/references/visuals.md)包含 23 种高级图形和 10 类 Canvas 机制场景。高级图形由制作端引擎生成 SVG。可用 [render_clip.py](skills/yi-slides/scripts/render_clip.py) 准备本地视频和静态帧。
- 打开 HTML，滚轮、方向键和触控可逐步播放，PageUp 和 PageDown 按整页切换。点击页码或键入数字回车跳转，Home 和 End 到首尾。O 搜索缩略图，V 连续阅读，S 打开演讲者窗口，? 查看快捷键。[播放与排练指南](skills/yi-slides/references/player.md)介绍双屏、计时、标注与观众屏控制。

## 导入、导出和验收

在上述技能目录运行。导入仅重建可识别内容，复杂母版和动画需按[原页映射](skills/yi-slides/workflows/import.md)复核。导出前按[依赖与格式说明](skills/yi-slides/references/export.md)准备环境。

```sh
python3 scripts/import_pptx.py 原稿.pptx 新项目 --brand
python3 scripts/doctor.py --audit examples/insight-a.json --screens 检查截图
python3 scripts/export.py examples/insight-a.json 汇报.pdf
python3 scripts/export.py examples/insight-a.json 高清.pptx
python3 scripts/export.py examples/insight-a.json 协作.pptx --format editable
```

浏览器可打印、另存 PDF 和下载单页或整稿 PNG。制作端另支持讲义、Markdown 与无声静态帧 MP4。高清 PPTX 以整页图片呈现。可编辑 PPTX 重建文本、形状、表格和受支持的原生图表，复杂对象局部定格。逐页查看导出报告和[验收清单](skills/yi-slides/workflows/audit.md)，注意换机字体、画面差异和素材授权。
