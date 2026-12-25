# 从确认稿导出

用同一个 `deck.json` 生成各格式。先确认页码、用途、是否需要编辑和讲稿范围。已有 JSON 时直接导出，不重新访谈或改写内容。示例均从技能目录运行，实际调用时传入脚本和工作文件的绝对路径。文件名和旁边的 `.report.json` 都不能已存在。

## 依赖

`python3 scripts/export.py --doctor` 列出本机能力。Markdown 只用 Python 3.9+ 标准库。其余格式依赖 Node.js 22+、Playwright 和配套的 Chromium。按需加装 `pdf-lib`（PDF）或 `pptxgenjs`（PowerPoint），只在准备环境时联网。优先解析脚本所在项目，再使用 `YI_SLIDES_ENGINES` 指向的安装目录，默认是 `~/.yi-slides/engines`。有高级图形时另按[图形说明](visuals.md)安装相应引擎。

```sh
npm install --prefix "$HOME/.yi-slides/engines" --ignore-scripts --no-fund playwright@1.65.2 pdf-lib@1.17.1 pptxgenjs@4.0.1
"$HOME/.yi-slides/engines/node_modules/.bin/playwright" install chromium
```

在仓库开发时使用 `pnpm install --frozen-lockfile` 和 `pnpm exec playwright install chromium`。需要对 PowerPoint 回渲染时安装 LibreOffice 并将 `soffice` 加入 PATH。PDF 画面比对另需 Poppler 的 `pdftoppm`。视频需要带 H.264 编码器的 `ffmpeg` 和 `ffprobe`。

## 交付选择

```sh
python3 scripts/export.py deck.json 报告.pdf
python3 scripts/export.py deck.json 讲义.pdf --format handout
python3 scripts/export.py deck.json 封面.png --pages 1 --width 3840
python3 scripts/export.py deck.json 选页 --format png --pages 1,3-6
python3 scripts/export.py deck.json 高清.pptx --steps
python3 scripts/export.py deck.json 协作.pptx --format editable --notes
python3 scripts/export.py deck.json 含视频.pptx --embed-video
python3 scripts/export.py deck.json 正文.md --no-notes
python3 scripts/export.py deck.json 轮播.mp4 --steps --seconds 4
```

- 默认每张页面取最终状态。用 `--steps` 拆成逐步画面，`--no-steps` 取消。Canvas 定格，视频保留封面，失去交互会遗漏的信息须在正文或静态摘要中补足。保留真正的动画与交互时交付离线 HTML。
- `--pages` 从 1 起计，按给定次序选取，不重复。页面中的原页号和总数不变，报告逐帧记录源页、稳定标识和步骤。PNG 单文件只能输出一个画面，多张使用无扩展名的新目录。图片默认宽 1920，可设 320–7680，等比 16:9。
- 默认不带讲稿。明确授权后才用 `--notes`、`--format handout` 或项目的 `export.notes`。讲义 PDF 在有讲稿的页面下方加文字，纸张随讲稿加长。PowerPoint 的备注和 Markdown 的讲稿对接收者可见。PNG、MP4 始终不含讲稿。发给观众时显式传 `--no-notes`，交付前复核正文、图例、来源和图片本身是否含内部资料。
- 高清 PowerPoint 每页为整张图片。可编辑版按浏览器排版位置重建文本、部分卡片形状、独立图片、原生表格和带数据工作簿的图表。支持条形图、环图、趋势组件、折线、面积、分组、堆叠和饼图。公式、场景、微型趋势线、复杂图形、含缺测值的折线等按区域保留静态图。检查报告 `rasterized` 字段。原生图表样式由办公软件重绘，字体未嵌入，换机要检查中文字体和换行。以原样投影为主时优先高清版。
- `--embed-video` 在高清版或可编辑版 PowerPoint 内嵌本地 MP4 与封面，建议使用相同比例的静态帧。WebM 请先转码。导出后在播放设备验证声音与解码，媒体会随文件一起分发。
- `--no-sources` 省略每页的 `source` 字段。仅在确认可省略来源且正文仍保留必要口径、限制与模拟数据声明时使用。
- Markdown 转录公开的文字、表格行和图表数据，省略原图路径、工作记录、内部证据编号及动画。按原始页面组织，不拆步骤。
- MP4 为无声静态帧轮播，默认取每页 `duration` 或 5 秒，拆步时每步使用该时长。`--seconds` 统一覆盖，最短 0.1 秒。编码器将奇数尺寸补齐到偶数。
- JSON 根级 `export` 可设置 `pages`、`steps`、`width`、`seconds`、`notes`，命令行优先。未设置导出格式时由后缀推断，`.pptx` 默认为高清版，`.pdf` 默认为普通版。

## 核验与重做

1. 先检查 `success`、`warnings` 和逐帧映射。浏览器在断网环境下检查布局、资源和空白页。PDF 另回读纸张与页数，PNG 回读字节和尺寸，视频回读时长。PowerPoint 检查包内引用、页数、备注隔离，原生版额外核对标题、表格、图表和工作簿数量。
2. PowerPoint 经 LibreOffice 打开转为临时 PDF 后记录 `officeRendered`。有 Poppler 时逐页检查空白，普通 PDF 与 PowerPoint 的缩略图和浏览器画面对照，记录 `previewVerified` 及每个 RGB 通道的平均误差。平均误差超过 18/255 时提示复查。讲义纸张加长，跳过同尺寸画面比对。
3. 缺少回渲染工具时报告未完成的检查。附加 `--strict` 会在出现警告时仅保留报告。错误或警告先处理源数据、版式、字体或依赖，换新文件名重做。自动比对不能代替逐页目视检查，表格溢出、字体替换、图例错位和数据含义尤其需要复核。报告仅供制作端留存。
