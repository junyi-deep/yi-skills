---
name: yi-ui-frontend-builder
description: 使用 yi-ui 或现有 yi-ui 项目的设计规范开发功能、创建前端页面或定向改进已有 UI，并验证交互与响应式行为。
---

# 前端开发

先做[组件推荐与页面对照](../../references/component-workflow.md)，再写代码。记录模式、五项取值、组件来源与必测状态。按 [Impeccable 阶段](../yi-ui-impeccable-bridge/references/impeccable-integration.md)规划、实测、修复并复验。

新建或改造界面时，落实[紧凑布局与渐进式披露](../../references/compact-disclosure.md)。按[场景交互规则](../../references/interaction-rules.md)核对组件的触发条件、状态变化与失败恢复，在实际页面验证对应行为。

涉及内置风格时先按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。明确指定织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`。不得用历史档案、同名副本或外部默认主题替代。

先按[场景与设计判断](../../references/design-principles.md)写下本页的真实任务、第一操作和要保留的上下文。先完成主路径，再对比截图做减法，复测长内容与窄屏。

1. 读取 `PRODUCT.md`、`DESIGN.md` 和当前页面实现。通过 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <目录> project resolve` 取得继承后的 Profile 和资源路径。需要搭建空项目时进入 [项目初始化](../yi-ui-project-init/SKILL.md)。
2. 记录用户完成任务的动作及成功条件，选择布局、密度与操作呈现方式。重构现有界面时，先复现当前问题，再运行 [设计追问](../grill-me-design/SKILL.md) 的「界面重构」阶段，厘清真实阻碍、可改动范围和回归场景。
3. 按 [开发流程](references/frontend-workflow.md) 复用并扩展组件。需要现成页面或组件时查 [模板库](../yi-ui-template-library/SKILL.md)。涉及浏览器原生能力、兼容性或交互性能时参考 [Modern Web Guidance 接入](../yi-ui-impeccable-bridge/references/modern-web-guidance.md)。复杂行为先读取 [交互设计](../yi-ui-interaction-designer/SKILL.md)。
4. 从正常入口运行页面，在浏览器操作主流程、键盘和关键状态。用 [设计审查](../yi-ui-design-auditor/SKILL.md) 核查回归；只有形成可复用规则时才更新设计文档。
