# 输入与版式

使用 UTF-8 JSON，所有内容按纯文本处理。根对象要求 title（浏览器标题）、style（keynote 或 insight）和 slides（1–200 个页面）。一份稿用一种风格。

每页需要 title 和 lead（标题与解读），可选 source（出处、口径或示例声明）和 notes（讲稿）。讲稿嵌在文件中，同屏打开，观众也能看到。用 layout 选版式。

| 风格 | layout | 附加字段 |
| --- | --- | --- |
| keynote | cover | 点阵开场，标题尽量短 |
| keynote | statement（默认） | 观点或结尾，标题可用换行符断句 |
| keynote | number | value 为带单位的短字符串，如 "75%" |
| keynote | image | image 为 JSON 所在目录或子目录中的相对路径，alt 为图片说明。支持 JPEG、PNG、WebP，在本地内嵌并以灰度展示 |
| keynote | sequence | items 为 2–4 张流程卡片 |
| keynote | recap | rows 为功能总览，建议两行、每行 2–3 张 |
| insight | board（默认） | rows 为分析网格 |
| 两种 | visual | visual 为[图形规格](visuals.md)，包括 kind 或 intent、data、alt |
| 两种 | scene | scene、nodes，可选 steps、motion，见[分步场景](visuals.md) |
| 两种 | video | video 为本地 MP4 或 WebM，image 为静态图，alt 概括画面 |

## 网格

rows 包含 1–4 行。每行要求 cards（1–5 张卡片）。行的 height、卡片的 width 是 0.5–6 的相对权重，默认 1。例如同一行的两个宽度 2 和 1 分得可用宽度的三分之二与三分之一，行高同理。优先 3 行，给图表和长内容更多高度。具体对照[分析示例](../examples/insight.json)。

卡片通用字段为 title、type、width、step、key。只要求 title 和下表指定内容。step 是 0–19 的整数，默认 0，逐页从 0 连续递增，可让多张卡片属于同一步。未出现的卡片保留位置。key 是可选的跨页标识字符串，同一页不能重复，翻页时匹配前后两页可见的同名对象。

| type | 内容 |
| --- | --- |
| text（默认） | body 解释原因、影响或边界 |
| metric | value 为短字符串，可选 body 说明单位或基期 |
| bars | bars 为 2–6 个 [名称, 非负数]，可选 unit 为共用单位。条长按本图最大值归一，不能跨图比较长度 |
| ring | percent 为 0–100 的数值，body 解释分子和分母，可选 category 指定着色类别 |
| list | items 为 2–6 条短文本 |
| code | code 为保留换行的文本，展示关键行 |
| visual | visual 与整页图形使用相同规格，可放大查看 |

## 图表颜色

条形图按标签分配颜色，环图按 category（默认用标题）取色。一份稿内相同类别保持同色。默认依次分配蓝、青绿、琥珀、紫、玫红和青蓝，超过六类会复用颜色。根对象可选 colors，显式指定类别名称对应的色名。例如 `"colors":{"工具输出":"blue","历史对话":"teal"}`。色名支持 blue、teal、amber、violet、rose、cyan。只强调一个类别时，其他类别可指定同一种辅助色。图表保留文字与数值，避免单靠红绿区分。颜色只用于数据标记，正文、卡片和控件沿用中性色。

## 最小示例

```json
{"title":"交付计划","style":"insight","slides":[
  {"title":"本周先验证离线运行","lead":"会议室没有外网，演示前需要在目标设备上复测。",
   "rows":[{"cards":[
     {"title":"已完成","body":"图片与字体均在本地。"},
     {"title":"下一步","body":"断网刷新并从头播放。","step":1}
   ]}]}
]}
```

只设置受支持的字段。生成器检查结构，不自动改写、补齐或压缩文案。数字、表格、长代码要在浏览器里逐页检查。文字优先拆页，避免依赖自动缩字。
