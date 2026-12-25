---
name: yi-ui-frontend-builder
description: 使用 yi-ui 设计规范创建或改进 React 与 Vue 页面，复用 shadcn/ui、shadcn-vue、Tailwind CSS v4 和 Motion 组件，验证交互与响应式行为。
---

# 前端开发

每次新增或编辑 UI 都要按[控件使用规范](../../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

先做[组件推荐与页面对照](../../references/component-workflow.md)，再写代码。记录模式、五项取值、组件来源与必测状态。按 [Impeccable 阶段](../yi-ui-impeccable-bridge/references/impeccable-integration.md)规划、实测、修复并复验。

新建或改造界面时，落实[紧凑布局与渐进式披露](../../references/compact-disclosure.md)。按[场景交互规则](../../references/interaction-rules.md)核对组件的触发条件、状态变化与失败恢复，在实际页面验证对应行为。

按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`，切换台用 `builtin:cc-switch`。保留项目已确认的例外。

先按[场景与设计判断](../../references/design-principles.md)写下本页的真实任务、第一操作和要保留的上下文。先完成主路径，再对比截图做减法，复测长内容与窄屏。

1. 读取 `PRODUCT.md`、`DESIGN.md` 和当前页面实现。通过 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <目录> project resolve` 取得继承后的 Profile 和资源路径。需要搭建空项目时进入 [项目初始化](../yi-ui-project-init/SKILL.md)。
2. 记录用户完成任务的动作及成功条件，选择布局、密度与操作呈现方式。重构现有界面时，先复现当前问题，再运行 [设计追问](../grill-me-design/SKILL.md) 的「界面重构」阶段，厘清真实阻碍、可改动范围和回归场景。
3. 按[组件架构](../../references/component-architecture.md)从 Playground 选择实际框架的源码或 Registry 条目。读[对应的官方技能](../../references/upstream.md)，React 用 `index.tsx`，Vue 用 `index.vue`。再按 [开发流程](references/frontend-workflow.md) 复用并扩展组件。需要现成页面或组件时查 [模板库](../yi-ui-template-library/SKILL.md)。涉及浏览器原生能力、兼容性或交互性能时参考 [Modern Web Guidance 接入](../yi-ui-impeccable-bridge/references/modern-web-guidance.md)。复杂行为先读取 [交互设计](../yi-ui-interaction-designer/SKILL.md)。
4. 从目标包的正常入口启动应用并运行构建。用真实数据边界验证焦点、触屏、主题、图标气泡、重复操作和失败恢复。用 [设计审查](../yi-ui-design-auditor/SKILL.md) 核查回归；只有形成可复用规则时才更新设计文档。
