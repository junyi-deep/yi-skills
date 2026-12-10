# yi-ui

Junyi 的个人前端设计与交互系统。内置 Claude Desktop Inspired Tool UI 1.0，包含暖中性色、浅色与深色主题、键盘交互、渐进式披露和克制的动效。设计值及示例为自定义。

## 使用

添加本仓库市场并按需安装，参见 [仓库安装说明](../../README.zh-CN.md)。

Claude Code 也可使用 `/plugin install yi-ui --marketplace junyi-deep/yi-skills`。

| Claude Code | Codex / DSH 技能 | 用法 |
| --- | --- | --- |
| 自然语言选择 `yi-ui` | `yi-ui-orchestrator` | 按用户目标选择工作流 |
| `/yi-ui:init` | `yi-ui-project-init` | 建立项目上下文与风格配置 |
| `/yi-ui:style list` | `yi-ui-style-studio` | 创建、比较、切换、派生和导出风格 |
| `/yi-ui:build 订单工作区` | `yi-ui-frontend-builder` | 用项目的风格开发或改进界面 |
| 请求设计交互 | `yi-ui-interaction-designer` | 设计披露、输入、导航及状态反馈 |
| `/yi-ui:evolve 降低设置页动效` | `yi-ui-style-curator` | 记录反馈与发布确认的风格改动 |
| `/yi-ui:audit` | `yi-ui-design-auditor` | 检查设计质量、键盘及可访问性 |
| `/yi-ui:doctor` | `yi-ui-impeccable-bridge` | 检查项目、依赖与宿主中的 Impeccable |

Codex 用 `$yi-ui-orchestrator` 或对应技能名称。DSH 可从当前会话的技能入口调用，也可用自然语言指定技能。Impeccable 由用户独立安装，`doctor` 可识别常见位置，宿主的可用技能与 Hook 状态应在相应界面确认。 [Impeccable 集成](skills/yi-ui-impeccable-bridge/references/impeccable-integration.md)

## 本地 Playground

在插件目录运行 `python3 -m http.server 8000`，打开 [Design Playground](http://localhost:8000/assets/templates/tool-app/)。配色和间距来自随插件发布的 Token；示例设置保存在当前浏览器中。

## 风格管理 CLI

Python 3.10+。从插件目录执行，依赖可装进单独的虚拟环境。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python scripts/yi_ui.py --project /path/to/project doctor
python scripts/yi_ui.py style list
python scripts/yi_ui.py style clone builtin:claude-desktop@1.0.0 claude-compact --into ./claude-compact
python scripts/yi_ui.py style create ./claude-compact
python scripts/yi_ui.py --project /path/to/project project init --style personal:claude-compact
python scripts/yi_ui.py --project /path/to/project style vendor personal:claude-compact
python scripts/yi_ui.py --project /path/to/project style activate project:claude-compact@1.0.0
python scripts/yi_ui.py --project /path/to/project project validate
```

个人库使用 `~/.yi-ui` 或 `YI_UI_HOME`。项目配置和允许的覆盖存放在目标项目 `.yi-ui`。Profile 以独立版本目录保存，各版本带有从元数据生成的 CHANGELOG.md，沿用固定的父档案版本。初始化保留已存在的 PRODUCT.md、DESIGN.md 和配置，并为真正的空项目创建 `src/styles/tokens.css` 与组件目录。已有项目的 Token 与组件由开发技能检查后按技术栈接入。 [Profile 结构](skills/yi-ui-style-studio/references/style-profile-schema.md)
