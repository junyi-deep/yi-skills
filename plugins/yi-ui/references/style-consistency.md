# 让实现与所选模板一致

每次新增或编辑 UI 都要按[控件使用规范](../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

## 选择可追溯的风格

1. 先看本次用户要求与明确确认的项目例外。用户指定内置 ChatGPT 或织语时用 `builtin:chatgpt`，指定 Claude Desktop 或拾页时用 `builtin:claude-desktop`，指定 CC Switch 或切换台时用 `builtin:cc-switch`。核对来源以免误用同名个人档案。未点名时保留项目锁定的来源、版本和继承链。项目明确指定的历史版本继续有效。
2. 用 `python3 scripts/yi_ui.py --project <目录> project resolve` 核对 reference、resources、warnings 和 issues。新建项目用 `project init --style builtin:chatgpt` 等命令明确选定。已有项目明确要求切换时用 `style activate builtin:chatgpt`。只有需要兼容历史档案时才读取 style-archive，不能把它作为当前风格的参考。若用户仅要求修改局部，不切换整个项目的默认值。
3. 逐层读取 resources 指向的 style.yaml、tokens.css、DESIGN.md 和相关布局、交互、动效与反例。执行 `template list --original` 找到同版本随附模板，查阅具体页面、共享基础样式、组件 CSS 和交互实现。对照普通 `template list` 的结果识别项目与个人沉淀的同名替换。需要比较最新内置基准时加对应的 `--profile`，例如 `--profile builtin:cc-switch`。
4. 颜色、字体、间距、圆角与时长取自解析后的语义变量。组件形状、状态和断点对照同版模板。项目已有主题映射必须保留语义，不能让脚手架默认主色、外部技能配色、品牌印象或过期设计说明反向覆盖指定风格。发现文字与实现矛盾时先列出具体差异，按用户目标与同版模板修正，并同步归档规范。

## 核对当前内置样式

| 检查面 | [织语](../assets/style-profiles/chatgpt/DESIGN.md) | [拾页](../assets/style-profiles/claude-desktop/DESIGN.md) |
| --- | --- | --- |
| 主体与按钮 | 画布、侧栏、文字、反相发送键、焦点均为灰阶，危险色只给风险语义 | 暖纸与墨色，陶色用于标记、主要操作及少量明确的编辑强调 |
| 选择与停留 | 当前模式和历史记录用 accent-soft，悬停用 hover | 当前项目和会话用 accent-soft，普通导航保持墨色 |
| 阅读与输入 | 无衬线正文，用户气泡，圆形发送键，输入只有轻投影 | 长回复和样张用衬线字体，多行输入区无投影 |
| 密度与反馈 | 清单标题和计数同排，代码预览按需展开；状态图标跟随输入区 | 工具操作聚合成行，官网摘要按需展开；反馈紧贴触发位置 |
| 临时层 | 图标菜单、右上用量摘要和历史搜索浮于正文 | 回复方式带说明与勾号，设置预览提供分段单选和检索组合框 |

[切换台](../assets/style-profiles/cc-switch/DESIGN.md) 对照 [switchboard 模板](../assets/style-profiles/cc-switch/templates/switchboard/README.md)。先确认应用、连接模式和生效对象，再看额度和检测状态。橙色标识主操作，直连、路由、聚合分别用蓝、青、紫，同时保留文字或图形。宽屏将供应商、额度、检测与操作按列对齐，窄屏优先保留当前选择和错误恢复。检测失败时保留上一次生效配置。

## 同步并验证

- 用对应框架的 Playground 预览核对同一状态，然后在目标应用重复该操作。特别检查从 shadcn 语义变量到档案变量的[主题映射](component-architecture.md)，以及动态浮层和图标气泡。
- 先核对应用真正导入的 CSS、主题选择器与加载顺序。对已初始化的项目，`project sync` 刷新可识别且未经手改的生成内容。保留手写段落和既有组件接口。出现 issues 时按差异逐项合并，勿整份覆盖自定义文件。使用 `project validate` 再查。
- 在浅、深主题分别检查最终计算样式。对照画布、侧栏、正文、按钮前背景、选中与悬停、边界与焦点、浮层及危险态。检查应用内其他样式表、框架主题、内联样式是否覆盖 `--yi-*` 或写死色值。静态命令不能证明应用已正确接线。
- 检查字体层次、窄屏触控、长文本、键盘焦点恢复、输入法、历史恢复、保存失败与减弱动效。把实际采用的风格来源和版本、保留的用户例外、验证范围与未测项交代清楚。
