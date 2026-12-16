# 图表、Canvas 与视频

以下命令在技能目录执行。先写清这一页要回答的问题，标出来源和单位，再选最简洁的表达。要求精确查值时保留原始数字和文字解读。推理过程用分步场景，专业动画用本地成片。避免重复动画或为填满页面添加图形。

## 构建选择

常规页、bars、ring、scene、video 只用 Python 标准库。visual 需要 Node.js 22+ 和对应引擎。仓库开发环境已在根目录锁定版本。独立插件按需在用户可写目录安装，仅添加用到的引擎。

```sh
npm install --prefix "$HOME/.yi-slides/engines" --ignore-scripts --no-fund echarts@6.1.0 @antv/infographic@0.2.20 d3@7.9.0
python3 scripts/build.py --recommend '比较增减贡献和流向'
python3 scripts/build.py examples/scenes.json scenes.html
```

引擎首先从脚本所在项目解析，其次从 `YI_SLIDES_ENGINES` 指定的绝对目录或默认的 `~/.yi-slides/engines` 加载。构建时生成内嵌 SVG 图片，浏览器播放时无需安装依赖。没有引擎时可改用自带图表、分步节点或经核验的本地图片，并注明变更。构建器遇到缺失引擎或无效数据会停止，避免悄悄丢掉图表。

## 按表达目标选图

页面用 `"layout":"visual"`，网格卡片用 `"type":"visual"`。都需要 visual 对象，包括 kind 或 intent、data、alt。kind 优先，intent 使用下面的中文关键词。alt 概括读图结论。可选 unit 标明单位。每行一个数组，整体 1–500 行，投影时优先选择少数关键数据。参阅[完整示例](../examples/scenes.json)。

| intent | kind | 每行数据与限制 |
| --- | --- | --- |
| 趋势、累计趋势 | line、area | [时间标签, 数值…]，缺失用 null 断开。累计值须预先计算 |
| 分组比较、构成 | grouped、stacked | [类别, 数值…]，多列提供 series 名称数组，最多六列。堆叠使用同一单位 |
| 增减贡献 | waterfall | [项目, 变化量]，首行为初值，累计非负，自动补最终合计 |
| 占比、转化、面积占比 | pie、funnel、treemap | [名称, 非负值]，至少一项正值。漏斗按真实阶段排列 |
| 流向、关系 | sankey、network | [起点, 终点, 正权重]，桑基图须无环，检查中间节点收支。网络图用于展示关联方向 |
| 热度 | heatmap | [横轴类别, 纵轴类别, 数值] |
| 相关性、三维指标 | scatter、bubble | [名称, x, y]，气泡追加非负面积指标。另需 axes 两个轴名及单位 |
| 前后对比、排期 | dumbbell、gantt | [名称, 起点, 终点]，最多九行。空心点为起点。排期用同一起算日的数字，终点不早于起点 |
| 流程、时间线、路线、金字塔、循环 | process、timeline、roadmap、pyramid、cycle | [短标题, 说明]，2–8 项纯文本 |
| 层级、方案对比、矩阵 | hierarchy、comparison、matrix | 同上。层级额外给 root 总标题，对比恰好两项，矩阵四项 |

前七行用 ECharts，区间图用 D3，最后两行用 AntV Infographic。对比序列时使用一致的类别名称与 colors。截图检查标签截断、单位、方向、图例与图文是否相符。复杂图优先单独成页。

## 分步场景

```json
{"layout":"scene","title":"请求经过三个阶段","lead":"路由完成后交给执行器。",
 "scene":"request-routing","nodes":["入口","路由","执行器"],
 "steps":["收到请求","选定服务","执行任务"],
 "motion":{"preset":"flow","duration":1600,"trigger":"step"}}
```

- 传递与分流用 particle-flow、data-compression、request-routing、token-stream。节点关系用 network-growth、architecture-build、agent-orchestration。顺序与变化用 timeline-reveal、code-execution、comparison-morph。
- nodes 为 2–8 个短标签，steps 为 1–12 个讲解点，默认使用标题。当前步骤按顺序循环对应节点，建议每个节点一步。它们解释机制，不能暗示粒子数量就是测量值。
- preset 支持 flow、draw、pulse。trigger 为 step 时逐步播放，page 仅入页播放。duration 为 200–15000 毫秒，默认 1800。方向键推进或回退，R 重播，M 减弱动效。离页取消绘制，系统减少动态效果和打印保留静态结果。
- 逐步验证快速连按、反向切换、末步重播及打印。让文字标签独立表达结论。检查浏览器中的 `window.yiSlides.audit()`，同时人工复核标签碰撞、数据与叙事顺序。

## 专业动画与视频

[制作脚本](../scripts/render_clip.py)会运行本地制作项目，只处理可信代码。准备 ffmpeg 与对应工程的 CLI，输出目录放在 deck.json 旁，必须是新目录。按需用 --time 指定静态帧的秒数。GSAP、Three.js、Motion Canvas、Manim、Lottie 或 Rive 动画可先在制作工程中导出 MP4 或 WebM，再走 file 入口。

```sh
python3 scripts/render_clip.py hyperframes ./动画项目 ./片段一 --time 0.5
python3 scripts/render_clip.py remotion ./视频项目 ./片段二 --entry src/index.tsx --composition Demo
python3 scripts/render_clip.py file ./讲解.webm ./片段三
```

将输出的 layout、video 和 image 合并到页面，另写 title、lead、alt。已有视频与静态图可直接填写相对路径，必须位于 JSON 所在目录内。视频与图片都将嵌入 HTML。优先短片，留意文件大小和目标设备解码能力。手动播放，离页暂停，打印或解码失败时使用静态图。讲解重点和必要字幕不能只靠声音传达。
