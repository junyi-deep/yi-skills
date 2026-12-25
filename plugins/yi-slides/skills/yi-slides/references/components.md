# 组件与主题

## 风格与密度

- **insight** 默认 dense。用[趋势聚焦](insight.md)制作讲解与自读兼顾的分析页。
- **keynote** 默认 comfortable。参照[发布会规范](keynote.md)。
- **technical** 默认 comfortable。用架构、局部代码、运行结果和测试证据讲清机制。参照[技术示例](../examples/components.json)，其中末页高级图表需要[制作端图形引擎](visuals.md)。
- **executive** 默认 comfortable。结论先行，突出决策条件、负责人和时间。参照[管理简报](../examples/executive.json)。
- 根字段 density 还可设 spacious。密度改变卡片内距、间距与字号，过长内容仍须拆页。
- 根字段 theme 可选。mode 为 light 或 dark。默认浅色。font 为单个本机字体名称，其余颜色字段使用六位十六进制。示例见下方。未知字段和非颜色表达式会被拒绝。正文、浅色数据图、暗色外框和投影环境需分别检查对比度。

```json
{"mode":"light","font":"PingFang SC","background":"#F1F2F3","surface":"#FFFFFF","ink":"#171719","muted":"#56565B","line":"#DEDEE0","accent":"#C72129"}
```

主题不会改写图表类别色。用 colors 单独管理跨页类别。页级 focus 必须是 title 中的文字，只强调首次出现的位置。卡片 meta 用于在标题旁标明单位、样本或范围。

## 数据与叙事组件

所有卡片需 title。可共用 width、key、step 和 meta。把下方的 type 与字段放进 [rows 中的 cards](format.md)，例如[趋势聚焦样例](../examples/insight-a.json)。

| type | 字段和限制 | 用法 |
| --- | --- | --- |
| kpi | value 为短文本。可选 body、spark 含 2–80 个非负数、emphasis 布尔值 | 同行全部用 kpi 时合成指标条。用 spark 表达同一指标走势 |
| trend | data 含 2–12 个 [短标签, 非负数]，可选 unit、annotation | 原生折线面积图，等距横轴、零基线。标签宜 2–4 字 |
| table | columns 含 2–10 个列名，rows 为 1–16 行等长数组，单元格为数字或非空文本 | highlight 为重点行号，不计表头。bar 为非负数列的列号，两者从 1 计。条长按该列最大值归一。body 为表下说明 |
| actions | items 含 2–6 个 [标签, 说明]，可选 highlight 从 1 计 | 按顺序说明判断与具体行动 |
| diagram | items 同上 | 顺序依赖图。放大后可拖动，按钮或加减号调整倍率。方向键移动，0 复位。复杂网络优先 scene 或 visual |
| timeline | items 同上 | 标签用时间或里程碑，说明写进展或依赖 |
| quote | body 引文，可选 author | 标明实际来源。模拟引用需声明 |
| callout | body 说明 | 突出风险、边界或关键判断 |
| formula | body 公式文本 | 支持 x^{2}、N_{总} 的上下标。复杂推导分卡分步或用本地图片 |
| snippet | code 文本，lines 为可选的高亮行号数组，从 1 计 | 保留缩进并按 Python 词法着色，其他语言建议用 code |
| diff | before、after 为前后文本 | 显示变更行，长文件先截取对应片段 |
| terminal | body 保留换行的命令和结果 | 只展示，不执行 |

## 图片与交互

同一稿件中的图片均需位于 JSON 所在目录或其子目录，使用 PNG、JPEG 或 WebP。只有整页 image 使用灰度处理，以下组件均保留原色。确认素材授权，移除截图中的身份凭据与私密字段。

| type | 字段和限制 | 交互与静态表现 |
| --- | --- | --- |
| picture、device | image 相对路径、alt 说明 | 前者展示原图，后者增加设备框 |
| gallery | items 含 2–6 个 [图片路径, 图片说明] | 同行展示便于对照 |
| hotspots | image、alt、items 含 1–8 个 [横坐标, 纵坐标, 注释] | 以原图左上角为原点，坐标用 0–100 百分数。点击标号突出注释，全部注释始终可读 |
| comparison | before、after 为本地图片路径，alt 为差异说明 | 同尺寸素材用滑杆拖动分界。静态稿默认各半，须在正文保留对比结论 |
| tabs | items 含 2–6 个 [标签, 说明] | 点击标签切换，打印与制作端导出展开全部内容。预留总高度 |
| branch | items 含 2–8 个 [跳转标题, 目标页 id] | 以稳定 id 跳转，打印保留分支名称，建议补充章节位置 |
| simulation | range 为 [最小整数, 最大整数, 默认值]，mul 为系数、add 为可选常量、unit 为结果单位 | 输出为输入乘 mul 再加 add。采用静态导出时显示初始结果。必须说明估算依据 |

示例卡片使用本地图片，放到已有网格中即可。

```json
{"type":"hotspots","title":"审批单","image":"assets/order.png","alt":"审批页面","items":[[35,28,"申请编号"],[82,75,"提交审批前复核金额"]]}
```

高级图形 visual 可通过「数据」查看原始数值。多系列折线、面积、分组或堆叠图可切换系列。独立对照图以折线或并排柱展示单项数值，保留缺测断点，原图和导出不受交互筛选影响。

交付前逐页运行审计并查看实际版式。每个组件的静态状态必须独立传达主张。交互或动画承载的信息用页级 fallback 补充概括，避免只有实际点击后才能得出结论。
