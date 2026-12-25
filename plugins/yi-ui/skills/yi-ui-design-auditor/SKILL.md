---
name: yi-ui-design-auditor
description: 审查 yi-ui 界面的设计一致性、信息层级、可访问性、键盘、响应式、动效、组件状态、深色模式与 Token 使用。
---

# 设计审查

每次新增或编辑 UI 都要按[控件使用规范](../../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

先核对目标包的实际框架版本、组件入口、`components.json` 和加载的主题。按[官方技能](../../references/upstream.md)复查与当前框架有关的组合、事件和动效。对照 Playground 与业务页面，用户交付环境的实际行为优先。

按[浏览器检查步骤](../../references/component-workflow.md)运行 check 并对照截图。接入 [Impeccable](../yi-ui-impeccable-bridge/references/impeccable-integration.md) 的 critique 和 audit，分别检查设计判断和技术缺陷。

逐一验证[紧凑布局与渐进式披露](../../references/compact-disclosure.md)。逐个悬停与键盘聚焦图标操作，包括带文字、菜单内、模态框内和动态生成的控件。确认说明作用的气泡真实可见且未被裁切。操作折叠、切换、加载、停止、成功与异常，记录窄屏、键盘焦点、可访问提示和开启减少动效时的结果。

按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`，切换台用 `builtin:cc-switch`。保留项目已确认的例外。

依次检验[场景与设计判断](../../references/design-principles.md)中的内容特异性、灰阶层级、容器必要性和选项行为。给出复现步骤、前后可观察差异和验证证据，避免只评价「高级感」。

按 [质量标准](../../references/quality-standards.md) 检查设计档案和在浏览器中操作真实界面。读取当前 DESIGN.md 和 Profile 后再判断偏差。审核范围保留用户明确确认的设计选择。

每条问题记录严重度、出现位置、复现条件和影响、修复建议、项目或全局范围、是否应纳入风格。优先阻碍主流程和键盘操作的问题。如果缺少运行环境，标明尚未执行的浏览器检查。明确要求修复时才修改界面。
