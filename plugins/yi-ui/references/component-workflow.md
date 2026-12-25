# 先选组件，再实现和验收

每次新增或编辑 UI 都要按[控件使用规范](../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

在插件目录执行下列命令。目标项目用全局参数 `--project /项目路径` 指定。未指定风格时遵循项目锁定与继承规则。进入开发前按[组件架构](component-architecture.md)选定框架、版本和源码入口。

## 1. 用一句话确定页面任务

先看现有页面和组件目录。明确谁在何处完成哪个动作、成功后看到什么、失败后如何继续。运行 `doctor`，检查当前宿主能调用的 [Impeccable 工作流](../skills/yi-ui-impeccable-bridge/references/impeccable-integration.md)。按主任务选择一种模式。混合页面可按区域调整，沿用项目字体、颜色和控件几何。

| 模式 | 第一眼应看见 | 页面组合 |
| --- | --- | --- |
| Operate 操作 | 当前对象、状态、下一步 | agent-workspace、preferences、conversation、analytics、developer |
| Read 阅读 | 标题、正文、当前位置 | guide |
| Persuade 说服 | 产品实物、可核查证据、行动 | product |
| Experience 体验 | 主角和可控的演示 | launch |

## 2. 把偏好变成可以检查的选择

借鉴 [Taste Skill](https://github.com/Leonxlnx/taste-skill) 的参数化方法。读取 [页面组合](../assets/patterns/recipes.yaml) 的 dials，依次为下列五项。变化用具体行为描述。分数是起点，项目约束优先。避免将这些调节项渲染成页面内容。

| 项 | 1–3 | 4–6 | 7–10 |
| --- | --- | --- | --- |
| 布局变化 | 单轴对齐 | 主次分栏 | 允许非对称主视觉，窄屏回单轴 |
| 动效 | 即时或淡入 | 短状态过渡 | 一个分步演示，允许暂停和直接跳过 |
| 密度 | 每屏一个主张 | 分组阅读 | 高频信息同排，次要说明按需展开 |
| 组件丰富度 | 基础组件 | 组合输入、就地反馈 | 按需用可搜索选择、树、命令面板、批量编辑 |
| 装饰 | 依靠排版 | 一处强调 | 与内容相关的插图或品牌视觉 |

## 3. 读取真实示例

先按[官方技能](upstream.md)核实可用的组件与组合规则。选定实现后再查看动效、注册表或设计系统等专项资料。使用 `playground` 获取本地预览地址，加 `--open` 直接打开。也可在插件目录运行 `python3 -m http.server 8000 --directory assets`，在 [Playground](http://localhost:8000/playground/) 切换技术栈、风格和宽度。

```sh
python3 scripts/yi_ui.py --project /项目路径 component recommend 'Agent 参数配置'
python3 scripts/yi_ui.py registry list 模型 --framework react
python3 scripts/yi_ui.py registry inspect model-picker --framework vue
python3 scripts/yi_ui.py playground model-picker --framework vue --profile cc-switch --open
python3 scripts/yi_ui.py component search 模型选择
python3 scripts/yi_ui.py component inspect shared/model-picker
python3 scripts/yi_ui.py component preview model-picker --out picker.html
python3 scripts/yi_ui.py recipe list
python3 scripts/yi_ui.py recipe inspect agent-workspace
python3 scripts/yi_ui.py recipe preview agent-workspace --profile builtin:chatgpt --out agent.html
```

- 读推荐的组件路径、场景、状态、替代项和[规则编号](interaction-rules.md)。有同名项时用 `模板ID/组件ID` 或 `shared/组件ID`。模板组件返回原模板入口或独立预览地址，共享示例生成新的 HTML。只执行可信项目的预览。
- 打开最接近的页面组合和 references 中同风格截图。对照首屏、列宽、行距和展开状态。截图只作参照，实际尺寸取自当前 Profile。预览使用示例数据，业务请求、权限和异常需接入真实项目。
- 每个关键动作写一行「任务 → 组件与来源 → 状态 → 观察到的通过条件」。例如「改模型 → 项目 Combobox 加 model-picker 的最近选择 → 搜索无结果、中文输入、取消 → Esc 恢复原值，焦点留在输入框」。少量互斥项用单选或分段按钮，长列表再引入搜索。
- 先核对项目实现与当前风格模板，再从共享示例和 [Registry](component-architecture.md) 选需要的源码。React 使用 shadcn/ui，Vue 使用 shadcn-vue。沿用基础库的焦点、浮层和键盘语义。表格和浮层优先复用项目已有能力，新增依赖前核对框架版本、可访问性和包体成本。
- 按[模板流程](../skills/yi-ui-template-library/SKILL.md)沉淀时，每个组件单独建目录。可附 [component.yaml 示例](../assets/patterns/components/model-picker/component.yaml)，name 为必填名称，description 为可选说明，scenarios、features、states、rules、alternatives、dependencies 为列表。没有清单时回退到 README.md。保存后检索并复验。

## 4. 在项目实际入口验证

```sh
python3 scripts/yi_ui.py --project /项目路径 check http://localhost:5173/settings --expect '[role=combobox]' --probe '[role=combobox]' --shots review
```

需要 Node.js、项目可解析的 Playwright 和 Chromium。按项目包管理器准备，例如 `pnpm add -D @playwright/test` 和 `pnpm exec playwright install chromium`。未配备时使用宿主浏览器走相同场景并注明手测范围。也可给 check 传相对项目的本地文件。只在可信测试环境使用，探测会在每个视口实际点击指定控件，只指定可逆、无副作用的操作。

1. 读取 JSON 的 views 和 issues。覆盖 1440 浅色和深色、768 浅色、390 深色、320 减弱动效。检查页面宽度、已声明的颜色变量、指定组件、可识别图标的悬停与聚焦气泡、浮层边界、展开后 Esc 和忙碌按钮宽度。发现问题返回非零。
2. 对照实际截图和参照图，复核语义、对齐、空白和高频操作。手动走 Tab 顺序、动态菜单、触摸、慢请求、无数据、失败重试和重要风险。检查所有图标，包括 CSS 图标、图文按钮与禁用状态。自动探测无法判断提示语是否准确，不能覆盖所有状态。
3. 复核键盘快速切换、弹层开关中途反向、列表重排与减弱动效。更新两端共用的组件时分别在 React 和 Vue 实现复测相同操作。按影响修复并复跑同一场景，交付时列出证据和未验证项。仅审查时保留问题清单，不改项目。
