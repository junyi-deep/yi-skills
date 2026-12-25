---
name: yi-ui-project-init
description: 为新项目建立 yi-ui 产品上下文及设计系统，或为已有工程接入 yi-ui。识别或指定 React、Vue 及其版本约束，核对 shadcn 和 Tailwind CSS v4 配置。
---

# 初始化项目

每次新增或编辑 UI 都要按[控件使用规范](../../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

确认首个任务后按[页面组合](../../references/component-workflow.md)选模式和五项取值，查看参照截图，将组件来源、关键状态和验收条件记入 DESIGN.md 的手写区。

在首个任务中落实[紧凑布局与渐进式披露](../../references/compact-disclosure.md)，按首版功能从[场景交互规则](../../references/interaction-rules.md)选取验收场景。

按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`，切换台用 `builtin:cc-switch`。保留项目已确认的例外。

1. 运行 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <目录> doctor`，核对框架、包管理器、组件和 Token，再检查 [Impeccable](../yi-ui-impeccable-bridge/SKILL.md)。从目标包的依赖、锁文件、入口与 `components.json` 确认框架和实际版本，按[官方技能](../../references/upstream.md)读对应 CLI 的项目检测与别名规则。
2. 读取已有 `PRODUCT.md`、`DESIGN.md`、样式入口和组件。对于已有设计系统，确定沿用的语义 Token 和需要映射的 Profile 字段。定位可以查证的事实后，运行 [设计追问](../grill-me-design/SKILL.md) 的「初始化」阶段，厘清首要用户任务、首版范围和验收场景。把结果用于项目上下文与模板选择。
3. 运行 `--project <目录> project init [--style IDENTIFIER] [--framework react|vue] [--framework-version VERSION]` 固定活动风格、补齐缺失文档并输出档案路径。框架版本记录宿主约束，不会安装或切换运行时。约束与实际版本有冲突时先定位目标包和兼容风险，保留依赖锁。已有配置时用 `style activate` 切换活动风格。已有 DESIGN.md 需与解析结果比对，项目说明写在生成区块之外。Impeccable 可辅助梳理产品上下文，不能覆盖已选样式。
4. 按 [初始化流程](references/project-init-workflow.md) 把 Token 接入实际入口，运行 `project validate`，再核对项目原有启动和构建命令。
