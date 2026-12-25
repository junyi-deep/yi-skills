# 选择版式与复用品牌

先检索[轻量索引](../templates/index.json)，再加载对应资源。scenarios 每项依次为标识、名称、推荐风格、叙事节点和所需证据。layouts 每项为标识、名称、实现方式和内容槽位，多个组合共享基础布局。

- 远距离演讲选 [Keynote](../references/keynote.md)，紧凑汇报选 [Insight](../references/insight.md)。汇报重点标红，图表类别沿用原色。同页优先强调一个结论。
- 代码、调用链、边界与原理选 [Technical](../examples/components.json)，管理决策选 [Executive](../examples/executive.json)。主题、密度、动效独立控制，参考[组件](../references/components.md)。
- 先确认用户给的是强制模板还是一次性的视觉参考。按原模板制作时复核品牌色、字形、页脚和构图。提取主题只复用视觉参数，不能声称保留了 Office 母版。
- 用户要求比较时用相同事实生成候选，只读示例。选封面、信息最密页和一个核心图表进行对照。风格替换不自动改文案，若不合适，先拆分布局再验收。

从技能目录运行以下命令。选择模板时可以只看目录或先做离线预览。

```sh
python3 scripts/templates.py --list
python3 scripts/templates.py --find 评审
python3 scripts/templates.py --gallery -o 版式总览.html
python3 scripts/templates.py --create review --minutes 20 -o 评审骨架.json
python3 scripts/templates.py --create report-a -o 汇报样例.json
python3 scripts/templates.py --preview deck.json --style insight -o 预览.html
python3 scripts/templates.py --save deck.json -o 企业模板.json
python3 scripts/templates.py --brand deck.json -o 主题.json
python3 scripts/revise.py 新稿.json --theme 主题.json -o 品牌稿.json
```

场景草稿按章节安排时长并预留约 15% 答疑。保存模板时清除正文、真实数值、讲稿、素材路径、证据和页面标识。保留风格、主题和版式骨架，媒体槽需重新提供，示例数据须逐项替换。用新目录保存模板并记录版本号与用途。分享前复查自定义字体等品牌信息。
