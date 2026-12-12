# yi-ui

Junyi 的个人前端设计与交互系统。内置 Claude Desktop 灵感和 ChatGPT 灵感两套风格档案。各风格包含独立编写的页面、组件和设计变量，可在不同项目中复用。

## 使用

添加本仓库市场并按需安装，参见 [仓库安装说明](../../README.md)。

Claude Code 也可使用 `/plugin install yi-ui --marketplace junyi-deep/yi-skills`。

| Claude Code | Codex / DSH 技能 | 用法 |
| --- | --- | --- |
| 自然语言选择 `yi-ui` | `yi-ui-orchestrator` | 按用户目标选择工作流 |
| `/yi-ui:grill-me-design` | `grill-me-design` | 独立访谈，逐步澄清界面需求与验收条件 |
| `/yi-ui:init` | `yi-ui-project-init` | 建立项目上下文与风格配置 |
| `/yi-ui:style list` | `yi-ui-style-studio` | 创建、比较、切换、派生和导出风格 |
| `/yi-ui:build 订单工作区` | `yi-ui-frontend-builder` | 用项目的风格开发或改进界面 |
| `/yi-ui:template` | `yi-ui-template-library` | 查找模板并保存页面与组件 |
| 请求设计交互 | `yi-ui-interaction-designer` | 设计披露、输入、导航及状态反馈 |
| `/yi-ui:evolve 降低设置页动效` | `yi-ui-style-curator` | 记录反馈与发布确认的风格改动 |
| `/yi-ui:audit` | `yi-ui-design-auditor` | 检查设计质量、键盘及可访问性 |
| `/yi-ui:doctor` | `yi-ui-impeccable-bridge` | 检查项目、Impeccable 和 Modern Web Guidance |

Codex 用 `$yi-ui-orchestrator` 或对应技能名称。DSH 可从当前会话的技能入口调用，也可用自然语言指定技能。

## 设计追问

可单独调用 `grill-me-design` 讨论界面方案。它先从已有材料找事实，再逐次追问会改变设计的决定。项目初始化聚焦用户任务与首版范围，界面重构聚焦现有阻碍和回归，沉淀变更聚焦适用范围及复用边界。 [设计追问技能](skills/grill-me-design/SKILL.md)

## 可选外部技能

安装 yi-ui 不触发检查或安装外部技能。`doctor` 只读检查当前环境中的 Impeccable 和 Modern Web Guidance。开发工作流按需参考已启用的技能。安装软件包或启用钩子由用户决定。

- [Impeccable](skills/yi-ui-impeccable-bridge/references/impeccable-integration.md) 用于设计评估与细化。
- [Modern Web Guidance](skills/yi-ui-impeccable-bridge/references/modern-web-guidance.md) 用于网页技术选型、可访问性和浏览器兼容性。

## 本地设计预览

在插件目录运行 `python3 -m http.server 8000 --directory assets`，打开 [风格与模板](http://localhost:8000/style-profiles/)。

| 风格 | 模板 |
| --- | --- |
| Claude Desktop 灵感 | [工具工作区](assets/style-profiles/claude-desktop/templates/tool-app/README.md)、[产品官网](assets/style-profiles/claude-desktop/templates/website/README.md) |
| ChatGPT 灵感 | [智能体工作台](assets/style-profiles/chatgpt/templates/conversation/README.md) |

模板位于 `assets/style-profiles/<风格>/templates/<模板>/`，其中 `pages/` 存页面，`components/` 存可复用组件。用 `template list` 找入口，用 `template capture page` 或 `template capture component` 保存可复用实现。 [模板工作流](references/template-workflow.md)

## 风格管理命令

Python 3.10+。从插件目录执行，依赖可装进单独的虚拟环境。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python scripts/yi_ui.py --project /path/to/project doctor
python scripts/yi_ui.py style list
python scripts/yi_ui.py style clone builtin:claude-desktop@1.1.0 claude-compact --into ./claude-compact
python scripts/yi_ui.py style create ./claude-compact
python scripts/yi_ui.py --project /path/to/project project init --style personal:claude-compact
python scripts/yi_ui.py --project /path/to/project style vendor personal:claude-compact
python scripts/yi_ui.py --project /path/to/project style activate project:claude-compact@1.0.0
python scripts/yi_ui.py --project /path/to/project project validate
```

个人库使用 `~/.yi-ui` 或 `YI_UI_HOME`。项目配置和允许的覆盖存放在目标项目 `.yi-ui`。风格档案以独立版本目录保存，各版本带有从元数据生成的 CHANGELOG.md，沿用固定的父档案版本。初始化保留已存在的 PRODUCT.md、DESIGN.md 和配置，并为真正的空项目创建 `src/styles/tokens.css` 与组件目录。已有项目的 Token 与组件由开发技能检查后按技术栈接入。 [风格档案结构](skills/yi-ui-style-studio/references/style-profile-schema.md)

## 1.1 风格档案

[场景与设计判断](references/design-principles.md)说明如何选布局、菜单和反馈。织语使用黑白灰阶，拾页使用暖纸色与陶色。两套档案均提供键盘搜索和动效规格。用量、任务和回复均为本地演示。织语的历史存储在当前浏览器；拾页的会话在刷新后重置。

新项目默认选择 1.1.0。已固定到 1.0.0 的内置档案继续提供原变量和设计文档，最新模板请使用 1.1.0。用 `style activate builtin:chatgpt@1.1.0` 或 `style activate builtin:claude-desktop@1.1.0` 切换，再核对项目内已复制的变量和文档；脚本不会覆盖已有文件。
